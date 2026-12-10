// Motor do cronograma.
// Para cada turma e cada ciclo (do início das aulas até o exame), escolhe a categoria de cada aula:
//  - equilibrando as categorias (nunca a mesma categoria duas aulas seguidas),
//  - mudando o peso conforme a fase (base → desenvolvimento → reta final),
//  - respeitando o que o professor fixou ("quero que a próxima aula seja X"),
//  - dando foco extra para as faixas que o professor marcou (a turma pode ser dividida),
//  - usando as avaliações opcionais "como foram" para reforçar o que está fraco,
//  - e os sinais da semana (dificuldades anotadas, aula com pouca gente) para repetir o que precisa.
// O que já passou fica registrado e não muda; o resto se reorganiza sozinho.

import * as store from './store.js';
import { AULAS, CATS_ROTACAO } from './data/aulas.js';
import { curriculoDe, grupoDoNivel, FAIXAS, NIVEL_NOMES_DECORADOS } from './data/curriculo.js';
import { hoje, somarDias, diffDias, diaSemana, feriadoEm } from './datas.js';
import { sinaisDaSemana } from './semana.js';

export const FASES = {
  base: { nome: 'Base', desc: 'Começo do ciclo: fundamentos, condicionamento e novas técnicas.' },
  desenvolvimento: { nome: 'Desenvolvimento', desc: 'Meio do ciclo: técnica, poom-se e luta em equilíbrio.' },
  reta: { nome: 'Reta final', desc: 'Últimas 4 semanas: poom-se, técnicas do exame e simulado.' },
};

const PESOS_FASE = {
  base: { tecnica: 3, poomsae: 1.6, luta: 1.2, condicionamento: 2, alongamento: 1, jogos: 1.5 },
  desenvolvimento: { tecnica: 3, poomsae: 2.5, luta: 2, condicionamento: 1.3, alongamento: 0.8, jogos: 1 },
  reta: { tecnica: 2.6, poomsae: 3.6, luta: 1.2, condicionamento: 0.6, alongamento: 0.8, jogos: 0.6 },
};
const MULT_PUBLICO = {
  criancas: { jogos: 2, luta: 0.8, condicionamento: 0.8 },
  pre: { jogos: 1.3 },
  adolescentes: { jogos: 0.4, luta: 1.2, condicionamento: 1.2 },
  misto: { jogos: 1.4 },
};

// ---------- datas e ciclos ----------

export function ehFolga(data, turma) {
  const s = store.get();
  const cfg = { nacionais: s.config.feriadosNacionais, rs: s.config.feriadosRS };
  const fer = cfg.nacionais || cfg.rs ? feriadoEm(data, cfg) : null;
  if (fer) return fer;
  for (const f of s.folgas) {
    if (f.escolaId && turma && f.escolaId !== turma.escolaId) continue;
    if (data >= f.de && data <= (f.ate || f.de)) return f.motivo || 'Sem aula';
  }
  return null;
}

export function datasDeAula(turma, de, ate) {
  const datas = [];
  if (!turma.dias?.length || !de || !ate || de > ate) return datas;
  let d = de;
  let guard = 0;
  while (d <= ate && guard++ < 800) {
    if (turma.dias.includes(diaSemana(d)) && !ehFolga(d, turma)) datas.push(d);
    d = somarDias(d, 1);
  }
  return datas;
}

// Ciclos: do dia seguinte a um exame até a véspera do próximo
export function ciclos(turma) {
  const exames = store.examesOrdenados();
  const out = [];
  let anterior = null;
  for (const ex of exames) {
    let inicio = anterior ? somarDias(anterior.data, 1) : somarDias(ex.data, -200);
    if (turma.inicio && turma.inicio > inicio) inicio = turma.inicio;
    const fim = somarDias(ex.data, -1);
    out.push({ exame: ex, inicio, fim });
    anterior = ex;
  }
  return out;
}

export function cicloAtual(turma, ref = hoje()) {
  const cs = ciclos(turma);
  return cs.find((c) => ref <= c.fim) || cs[cs.length - 1] || null;
}

// ---------- ajuda ----------

function niveisDaTurma(turma) {
  const set = new Set(store.alunosAtivos(turma.id).map((a) => a.nivel));
  return [...set].sort((a, b) => a - b);
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

function focosAtivos(turma, data, exameData) {
  return (turma.focos || []).filter((f) => (!f.desde || f.desde <= data) && data <= (f.ate || exameData));
}

function montarGrupos(turma, niveis, data, exameData) {
  const base = niveis.length ? niveis : [-1];
  const usados = new Set();
  const grupos = [];
  for (const f of focosAtivos(turma, data, exameData)) {
    const ns = f.niveis.filter((n) => base.includes(n) && !usados.has(n));
    if (!ns.length) continue;
    ns.forEach((n) => usados.add(n));
    grupos.push({ chave: 'foco:' + f.id, niveis: ns, foco: f });
  }
  const resto = base.filter((n) => !usados.has(n));
  if (resto.length) grupos.unshift({ chave: 'todos', niveis: resto, foco: null });
  return grupos;
}

function novoHist() {
  return { cont: {}, vezes: {}, ult: null, ult2: null, n: 0, desde: {}, total: 0 };
}
function histGrupo(histN, niveis) {
  const hs = niveis.map((n) => (histN[n] ||= novoHist()));
  const cont = {};
  for (const c of [...CATS_ROTACAO, 'simulado']) cont[c] = hs.reduce((s, h) => s + (h.cont[c] || 0), 0) / hs.length;
  const n = hs.reduce((s, h) => s + h.n, 0) / hs.length;
  const moda = (k) => {
    const m = {};
    hs.forEach((h) => h[k] && (m[h[k]] = (m[h[k]] || 0) + 1));
    return Object.entries(m).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  };
  // há quantas aulas cada categoria não aparece (pior caso entre as faixas do grupo)
  const desde = {};
  for (const c of CATS_ROTACAO) desde[c] = Math.max(...hs.map((h) => h.desde[c] ?? h.total));
  return { cont, n, ult: moda('ult'), ult2: moda('ult2'), desde };
}
// Memória com "esquecimento": o equilíbrio olha mais para as últimas ~10 aulas do que para o ciclo inteiro.
// Assim, quando a fase muda, nenhuma categoria fica semanas sem aparecer só porque "sobrou" do começo do ciclo.
const ESQUECER = 0.9;
function registrarHist(histN, niveis, cat) {
  for (const n of niveis) {
    const h = (histN[n] ||= novoHist());
    for (const c in h.cont) h.cont[c] *= ESQUECER;
    h.n = h.n * ESQUECER + 1;
    h.cont[cat] = (h.cont[cat] || 0) + 1;
    h.vezes[cat] = (h.vezes[cat] || 0) + 1;
    h.ult2 = h.ult;
    h.ult = cat;
    h.total++;
    for (const c of CATS_ROTACAO) h.desde[c] = (h.desde[c] ?? h.total - 1) + 1;
    h.desde[cat] = 0;
  }
}

// Variedade mínima: nenhuma das 6 categorias fica mais que ~8 aulas sem aparecer
const MAX_SEM_APARECER = 8;

// Avaliações opcionais "como foram": nivel -> cat -> [notas 1..3]
function notasRecentes(turma, ateData) {
  const notas = {};
  const desde = somarDias(ateData, -45);
  for (const [data, reg] of Object.entries(turma.registros || {})) {
    if (data < desde || data >= ateData || !reg.avaliacao) continue;
    for (const [nivel, nota] of Object.entries(reg.avaliacao)) {
      const parte = (reg.partes || []).find((p) => p.niveis.includes(Number(nivel))) || reg.partes?.[0];
      if (!parte) continue;
      ((notas[nivel] ||= {})[parte.cat] ||= []).push(nota);
    }
  }
  return notas;
}

// Alunos marcados para reforço (lista "De olho"): quantos por faixa e categoria.
export function atencaoPorNivel(turma) {
  const out = {};
  for (const a of store.alunosAtivos(turma.id)) {
    for (const f of a.atencao || []) {
      if (!CATS_ROTACAO.includes(f.cat)) continue;
      const m = (out[a.nivel] ||= {});
      m[f.cat] = (m[f.cat] || 0) + 1;
    }
  }
  return out;
}

function pesosPara(grupo, fase, turma, notas, atencao, semana) {
  const p = { ...PESOS_FASE[fase] };
  const mp = MULT_PUBLICO[turma.publico] || {};
  for (const [c, m] of Object.entries(mp)) p[c] *= m;
  const maxNivel = Math.max(...grupo.niveis);
  if (maxNivel >= 0 && maxNivel <= 1) p.luta *= 0.7; // branca/cinza: luta sem contato, menos frequente
  if (grupo.foco) p[grupo.foco.cat] = (p[grupo.foco.cat] || 1) * (grupo.foco.intensidade === 'forte' ? 4 : 2);
  for (const c of CATS_ROTACAO) {
    const vals = grupo.niveis.flatMap((n) => notas[n]?.[c] || []);
    if (!vals.length) continue;
    const media = vals.reduce((s, v) => s + v, 0) / vals.length;
    if (media < 1.8) p[c] *= 1.6;
    else if (media > 2.6) p[c] *= 0.85;
  }
  // aulas futuras: cada aluno em reforço puxa um pouco mais daquela categoria (até +60%)
  if (atencao) {
    for (const c of CATS_ROTACAO) {
      const n = grupo.niveis.reduce((s, nv) => s + (atencao[nv]?.[c] || 0), 0);
      if (n) p[c] *= 1 + Math.min(0.6, 0.2 * n);
    }
  }
  // sinais da semana (resumo da semana): a turma toda
  if (semana) for (const c of CATS_ROTACAO) if (semana[c]) p[c] *= semana[c];
  return p;
}

function escolherCat(grupo, fase, turma, notas, h, atencao, semana) {
  const p = pesosPara(grupo, fase, turma, notas, atencao, semana);
  const soma = Object.values(p).reduce((s, v) => s + v, 0);
  let melhor = null;
  let melhorScore = -Infinity;
  for (const c of CATS_ROTACAO) {
    let score = (p[c] / soma) * (h.n + 1) - (h.cont[c] || 0);
    if (c === h.ult) score -= 100; // nunca repetir a categoria da aula anterior
    if (c === h.ult2) score -= 0.25;
    const semAparecer = h.desde?.[c] ?? 0;
    if (semAparecer >= MAX_SEM_APARECER && p[c] > 0) score += (semAparecer - MAX_SEM_APARECER + 1) * 0.8;
    if (score > melhorScore + 1e-9) {
      melhorScore = score;
      melhor = c;
    }
  }
  return melhor;
}

export function aulasDisponiveis() {
  const s = store.get();
  const ocultas = s.config.aulasOcultas || [];
  return [...AULAS, ...(s.aulasCustom || [])].filter((a) => !ocultas.includes(a.id));
}

// cache dos planos (limpo a cada mudança nos dados)
const cache = new Map();
store.aoMudar(() => cache.clear());

function escolherAula(cat, turma, niveis, uso, data, excluir = []) {
  const todas = aulasDisponiveis().filter((a) => a.cat === cat && !excluir.includes(a.id));
  const grupos = new Set(niveis.filter((n) => n >= 0).map(grupoDoNivel));
  let cands = todas.filter((a) => {
    const okPublico = !a.publico?.length || turma.publico === 'misto' || a.publico.includes(turma.publico);
    const okNivel = !a.niveis?.length || !grupos.size || a.niveis.some((g) => grupos.has(g));
    return okPublico && okNivel;
  });
  if (!cands.length) cands = todas;
  if (!cands.length) return null;
  cands.sort((a, b) => (uso[a.id] || 0) - (uso[b.id] || 0) || hash(turma.id + data + a.id) - hash(turma.id + data + b.id));
  return cands[0].id;
}

// ---------- plano do ciclo ----------

export function planejarCiclo(turma, ciclo) {
  if (!ciclo) return [];
  const chave = `${turma.id}|${ciclo.inicio}|${ciclo.fim}|${hoje()}`;
  if (cache.has(chave)) return cache.get(chave);
  const r = planejarCicloSemCache(turma, ciclo);
  cache.set(chave, r);
  return r;
}

function planejarCicloSemCache(turma, ciclo) {
  const datas = datasDeAula(turma, ciclo.inicio, ciclo.fim);
  const total = datas.length;
  const niveis = niveisDaTurma(turma);
  const hojeStr = hoje();
  const atencao = atencaoPorNivel(turma);
  const semana = sinaisDaSemana(turma, hojeStr).mult;
  const ateSemana = somarDias(hojeStr, 14); // os sinais da semana valem para as próximas 2 semanas
  const histN = {};
  const uso = {};
  const hojeTxt = hoje();
  const exameData = ciclo.exame.data;

  // onde vai o simulado e a revisão final
  const livres = datas.map((d, i) => ({ d, i })).filter(({ d }) => !turma.registros?.[d] && !turma.overrides?.[d]);
  const simulados = {};
  const ultima = datas[total - 1];
  if (ultima && diffDias(ultima, exameData) <= 7 && livres.some((x) => x.d === ultima)) simulados[ultima] = 's-revisao-final';
  const perto = (lo, hi, alvo) =>
    livres.filter(({ d }) => d !== ultima && diffDias(d, exameData) >= lo && diffDias(d, exameData) <= hi)
      .sort((a, b) => Math.abs(diffDias(a.d, exameData) - alvo) - Math.abs(diffDias(b.d, exameData) - alvo))[0];
  const meio = perto(7, 16, 12) || (total >= 3 ? perto(3, 6, 5) : null);
  if (meio) simulados[meio.d] = 's-simulado';

  const sessoes = [];
  datas.forEach((data, i) => {
    const diasAte = diffDias(data, exameData);
    const fase = diasAte <= 28 ? 'reta' : i / Math.max(1, total) < 0.4 ? 'base' : 'desenvolvimento';
    const reg = turma.registros?.[data];
    const sessao = { data, idx: i, total, fase, passado: data < hojeTxt, hoje: data === hojeTxt, registro: reg || null, fixada: !!turma.overrides?.[data] };

    if (reg) {
      sessao.partes = (reg.partes || []).map((p) => ({ ...p }));
      if (reg.status !== 'nao_teve') {
        for (const p of sessao.partes) {
          p.rot = Object.fromEntries(p.niveis.map((n) => [n, histN[n]?.vezes[p.cat] || 0]));
          registrarHist(histN, p.niveis.length ? p.niveis : [-1], p.cat);
          if (p.aulaId) uso[p.aulaId] = (uso[p.aulaId] || 0) + 1;
        }
      }
      sessoes.push(sessao);
      return;
    }

    const ov = turma.overrides?.[data] || {};
    const notas = notasRecentes(turma, data);
    let grupos = montarGrupos(turma, niveis, data, exameData);

    // divisão manual feita pelo professor
    if (ov.divisao?.length) {
      const usados = new Set(ov.divisao.flatMap((d) => d.niveis));
      const base = niveis.length ? niveis : [-1];
      const resto = base.filter((n) => !usados.has(n));
      grupos = [
        ...(resto.length ? [{ chave: 'todos', niveis: resto, foco: null }] : []),
        ...ov.divisao.map((d, k) => ({ chave: 'div:' + k, niveis: d.niveis, foco: null, catFixa: d.cat })),
      ];
    }

    const partes = grupos.map((g) => {
      const h = histGrupo(histN, g.niveis);
      let cat = g.catFixa || ov.cat || null;
      if (!cat && simulados[data]) cat = 'simulado';
      if (!cat) cat = escolherCat(g, fase, turma, notas, h, data >= hojeStr ? atencao : null, data > hojeStr && data <= ateSemana ? semana : null);
      return { niveis: g.niveis.filter((n) => n >= 0), cat, foco: g.foco?.id || null, _g: g };
    });

    // junta grupos que ficaram com a mesma categoria
    const juntas = [];
    for (const p of partes) {
      const j = juntas.find((x) => x.cat === p.cat);
      if (j) {
        j.niveis = [...new Set([...j.niveis, ...p.niveis])].sort((a, b) => a - b);
        j._todos = j._todos.concat(p._g.niveis);
      } else juntas.push({ ...p, _todos: [...p._g.niveis] });
    }

    for (const p of juntas) {
      if (p.cat === 'simulado' && simulados[data] && !ov.aulaId) p.aulaId = simulados[data];
      else if (ov.aulaId && aulasDisponiveis().find((a) => a.id === ov.aulaId && a.cat === p.cat)) p.aulaId = ov.aulaId;
      else p.aulaId = escolherAula(p.cat, turma, p.niveis, uso, data, ov.pular || []);
      p.rot = Object.fromEntries(p.niveis.map((n) => [n, histN[n]?.vezes[p.cat] || 0]));
      registrarHist(histN, p._todos, p.cat);
      if (p.aulaId) uso[p.aulaId] = (uso[p.aulaId] || 0) + 1;
      delete p._g;
      delete p._todos;
    }
    sessao.partes = juntas;
    sessao.dividida = juntas.length > 1;
    sessoes.push(sessao);
  });
  return sessoes;
}

export function planoAtual(turma) {
  const c = cicloAtual(turma);
  return { ciclo: c, sessoes: planejarCiclo(turma, c) };
}

export function sessaoEm(turma, data) {
  for (const c of ciclos(turma)) {
    if (data >= c.inicio && data <= c.fim) return planejarCiclo(turma, c).find((s) => s.data === data) || null;
  }
  return null;
}

export function proximaSessao(turma, aPartirDe = hoje()) {
  const cs = ciclos(turma).filter((c) => c.fim >= aPartirDe);
  for (const c of cs) {
    const s = planejarCiclo(turma, c).find((x) => x.data >= aPartirDe && x.registro?.status !== 'nao_teve' && !x.registro);
    if (s) return s;
  }
  return null;
}

// Guarda o que já passou como "prevista" (aconteceu como planejado, a menos que o professor diga outra coisa)
export function consolidar() {
  const s = store.get();
  const hojeTxt = hoje();
  let mudou = false;
  for (const t of s.turmas) {
    const desde = t.consolidadoAte || t.criadoEm?.slice(0, 10) || hojeTxt;
    if (desde >= hojeTxt) continue;
    for (const c of ciclos(t)) {
      if (c.fim < desde || c.inicio >= hojeTxt) continue;
      for (const ses of planejarCiclo(t, c)) {
        if (ses.data < desde || ses.data >= hojeTxt || ses.registro) continue;
        t.registros[ses.data] = { status: 'prevista', partes: ses.partes.map(({ niveis, cat, aulaId }) => ({ niveis, cat, aulaId })) };
        delete t.overrides[ses.data];
        mudou = true;
      }
    }
    t.consolidadoAte = hojeTxt;
    mudou = true;
  }
  if (mudou) store.salvar();
}

// ---------- conteúdo por faixa de cada parte da aula ----------

function rotacionar(lista, inicio, qtd) {
  if (!lista.length) return [];
  const out = [];
  for (let k = 0; k < Math.min(qtd, lista.length); k++) out.push(lista[(inicio + k) % lista.length]);
  return out;
}

export function conteudoDaParte(parte, turma) {
  const alunos = store.alunosAtivos(turma.id);
  return parte.niveis.map((nivel) => {
    const dan = Math.min(...alunos.filter((a) => a.nivel === nivel).map((a) => a.dan || 1), 10) || 1;
    // do 3º Dan para cima o PDF só traz poom-se: o treino técnico segue o programa do 3º Dan
    const c = nivel === 10 && dan >= 3 ? { ...curriculoDe(10, 2), poomse: curriculoDe(10, dan).poomse } : curriculoDe(nivel, dan);
    const rot = parte.rot?.[nivel] || 0;
    const nomes = nivel >= NIVEL_NOMES_DECORADOS;
    const linhas = [];
    const it = (sec) => c[sec]?.itens || [];
    switch (parte.cat) {
      case 'tecnica': {
        if (!nomes) {
          const mao = [...it('kibon'), ...it('son'), ...it('jaiu_sull')];
          const pe = [...it('bal'), ...it('mit')];
          if (mao.length) linhas.push({ rot: 'Mão', itens: rotacionar(mao, rot * 3, 3) });
          if (pe.length) linhas.push({ rot: 'Chutes', itens: rotacionar(pe, rot * 2, 3) });
        } else {
          const pe = [...it('bal'), ...it('mit')];
          linhas.push({ rot: 'Chutes (falar o nome)', itens: rotacionar(pe, rot * 3, 3) });
          const extra = [...it('kiokpa'), ...it('hosin')];
          if (extra.length && rot % 2 === 1) linhas.push({ rot: it('hosin').length ? 'Quebramento / Defesa pessoal' : 'Quebramento', itens: rotacionar(extra, rot, 2) });
        }
        break;
      }
      case 'poomsae': {
        linhas.push({ rot: 'Poom-se', itens: it('poomse'), poomse: c.poomse?.poomseIds || [] });
        if (c.poomse?.extra?.length && rot % 2 === 1) linhas.push({ rot: 'Revisar (extra)', itens: c.poomse.extra, poomse: c.poomse.extraIds || [] });
        break;
      }
      case 'luta': {
        const l = [...it('nolim'), ...it('kyorugi')];
        linhas.push({ rot: 'Luta', itens: rotacionar(l, rot * 2, 3) });
        break;
      }
      case 'simulado': {
        linhas.push({ rot: 'Poom-se', itens: [...it('poomse'), ...(c.poomse?.extra || [])] });
        linhas.push({ rot: nomes ? 'Chutes — pelo nome' : 'Técnicas — examinador mostra', itens: [nomes ? 'Chutes do currículo' : 'Técnicas de mão e chutes do currículo'] });
        const outros = [];
        if (it('kyorugi').length) outros.push('Luta');
        if (it('kiokpa').length) outros.push('Quebramento');
        if (it('hosin').length) outros.push('Defesa pessoal');
        if (outros.length) linhas.push({ rot: 'Também', itens: outros });
        break;
      }
      case 'condicionamento': {
        const pe = [...it('bal')];
        if (pe.length) linhas.push({ rot: 'Na estação de chutes', itens: rotacionar(pe, rot * 2, 2) });
        break;
      }
      case 'jogos': {
        if (nomes) {
          const pe = it('bal');
          if (pe.length) linhas.push({ rot: 'Nomes para usar no jogo', itens: rotacionar(pe, rot * 2, 2) });
        }
        break;
      }
      default:
        break;
    }
    return { nivel, faixa: FAIXAS[nivel], linhas };
  });
}

// ---------- sugestões automáticas de foco ----------

export function sugestoesDeFoco(turma) {
  const alunos = store.alunosAtivos(turma.id);
  const porNivel = {};
  for (const a of alunos) (porNivel[a.nivel] ||= []).push(a);
  const out = [];
  const mapa = { poomse: 'poomsae', mao: 'tecnica', chutes: 'tecnica', nomes: 'tecnica', luta: 'luta', kiokpa: 'tecnica', hosin: 'tecnica' };
  for (const [nivel, lista] of Object.entries(porNivel)) {
    for (const item of Object.keys(mapa)) {
      const avaliados = lista.filter((a) => a.check?.[item] !== undefined);
      if (avaliados.length < Math.max(1, Math.ceil(lista.length / 2))) continue;
      const fracos = avaliados.filter((a) => (a.check[item] || 0) < 1).length;
      if (fracos / lista.length >= 0.5) out.push({ nivel: Number(nivel), item, cat: mapa[item], fracos, total: lista.length });
    }
  }
  // pelas avaliações "como foram"
  const notas = notasRecentes(turma, somarDias(hoje(), 1));
  for (const [nivel, cats] of Object.entries(notas)) {
    for (const [cat, vals] of Object.entries(cats)) {
      const media = vals.reduce((s, v) => s + v, 0) / vals.length;
      if (vals.length >= 2 && media < 1.8 && !out.some((o) => o.nivel === Number(nivel) && o.cat === cat)) {
        out.push({ nivel: Number(nivel), cat, porNotas: true, media });
      }
    }
  }
  // pelos alunos em reforço: se boa parte da faixa está na lista "De olho" da mesma coisa, vale um foco
  const at = atencaoPorNivel(turma);
  for (const [nivel, cats] of Object.entries(at)) {
    const total = porNivel[nivel]?.length || 0;
    for (const [cat, n] of Object.entries(cats)) {
      if (n >= 2 && n / total >= 0.4 && !out.some((o) => o.nivel === Number(nivel) && o.cat === cat)) out.push({ nivel: Number(nivel), cat, porAtencao: true, fracos: n, total });
    }
  }
  const jaTem = (turma.focos || []).map((f) => f.cat + ':' + f.niveis.join(','));
  return out.filter((o) => !jaTem.some((j) => j.startsWith(o.cat + ':') && j.split(':')[1].split(',').includes(String(o.nivel))));
}
