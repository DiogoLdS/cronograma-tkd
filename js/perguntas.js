// O app de olho nos alunos: a partir da chamada (presença, dificuldade, destaque), do checklist e das
// datas de exame, ele faz perguntas ao professor. A resposta muda o que o app faz:
// situação do aluno (afastado / parou), lista "De olho" (reforço), checklist do exame e peso das categorias.

import * as store from './store.js';
import * as P from './planejador.js';
import { checkItensDe } from './data/curriculo.js';
import { CATEGORIAS } from './data/aulas.js';
import { hoje, somarDias, diffDias, formatarCurto } from './datas.js';

// O que dá para marcar em cada aluno na chamada
export const MARCAS = {
  tecnica: { nome: 'Técnica', cor: CATEGORIAS.tecnica.cor },
  poomsae: { nome: 'Poom-se', cor: CATEGORIAS.poomsae.cor },
  luta: { nome: 'Luta', cor: CATEGORIAS.luta.cor },
  condicionamento: { nome: 'Fôlego', cor: CATEGORIAS.condicionamento.cor },
  alongamento: { nome: 'Flexibilidade', cor: CATEGORIAS.alongamento.cor },
  comportamento: { nome: 'Foco / atenção', cor: '#8a6a1c' },
};

// O que fazer com quem está na lista "De olho"
export const DICA_ATENCAO = {
  tecnica: 'Corrigir um detalhe por vez e deixar ao lado de um colega mais graduado.',
  poomsae: 'Revisar o poom-se em blocos curtos, perto de você.',
  luta: 'Distância e tempo sem contato primeiro; parceiro do mesmo tamanho.',
  condicionamento: 'Respeitar o ritmo: menos repetições e mais pausas, sem expor.',
  alongamento: 'Elogiar a evolução, não a amplitude.',
  comportamento: 'Dar uma função na aula: contar, segurar a raquete, puxar o kihap.',
};

// categoria -> item do checklist do exame
function itemDoChecklist(cat, nivel, dan) {
  const itens = checkItensDe(nivel, dan || 1);
  const cand = { tecnica: ['chutes', 'mao'], poomsae: ['poomse'], luta: ['luta'] }[cat] || [];
  return cand.find((k) => itens.includes(k)) || null;
}

const nomeMarca = (cat) => (MARCAS[cat]?.nome || cat).toLowerCase();
const respondida = (chave) => store.get().respostas?.[chave];

// Chamadas feitas de uma turma, da mais antiga para a mais nova
function chamadas(t) {
  const h = hoje();
  return Object.entries(t.registros || {})
    .filter(([d, r]) => d <= h && Array.isArray(r.presentes) && r.status !== 'nao_teve')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([data, r]) => ({ data, presentes: r.presentes, notas: r.notas || {} }));
}

// Resumo de um aluno para a ficha: presença e marcas dos últimos 60 dias
export function resumoAluno(a) {
  const t = store.turma(a.turmaId);
  if (!t) return null;
  const chs = chamadas(t).filter((c) => !a.criadoEm || c.data >= a.criadoEm);
  const veio = chs.filter((c) => c.presentes.includes(a.id));
  const desde = somarDias(hoje(), -60);
  const dif = {};
  const dst = {};
  for (const c of chs) {
    if (c.data < desde) continue;
    for (const k of c.notas[a.id]?.dif || []) dif[k] = (dif[k] || 0) + 1;
    for (const k of c.notas[a.id]?.dst || []) dst[k] = (dst[k] || 0) + 1;
  }
  return { chamadas: chs.length, veio: veio.length, ultima: veio.at(-1)?.data || null, dif, dst };
}

function pergunta(base) {
  return { prioridade: 1, ...base };
}

export function perguntasDaTurma(t) {
  const h = hoje();
  const out = [];
  const chs = chamadas(t);
  const ativos = store.alunosAtivos(t.id);
  const ciclo = P.cicloAtual(t);
  const ex = ciclo && ciclo.exame.data >= h ? ciclo.exame : null;
  const diasExame = ex ? diffDias(h, ex.data) : null;

  for (const a of ativos) {
    // 1) faltas seguidas
    {
      const chave = `faltas:${a.id}`;
      const corte = respondida(chave)?.em;
      const depois = chs.filter((c) => (!corte || c.data > corte) && (!a.statusDesde || c.data >= a.statusDesde) && (!a.criadoEm || c.data >= a.criadoEm));
      let seguidas = 0;
      for (let i = depois.length - 1; i >= 0 && !depois[i].presentes.includes(a.id); i--) seguidas++;
      if (seguidas >= 3) {
        const ultima = [...chs].reverse().find((c) => c.presentes.includes(a.id));
        out.push(pergunta({
          chave, turmaId: t.id, alunoId: a.id, prioridade: 3,
          texto: `${a.nome} faltou nas últimas ${seguidas} aulas. Está tudo bem?`,
          sub: ultima ? `Veio pela última vez em ${formatarCurto(ultima.data)}.` : 'Ainda não apareceu em nenhuma chamada.',
          opcoes: [['volta', 'Vai voltar'], ['afastado', 'Afastado por um tempo'], ['saiu', 'Parou de treinar']],
        }));
      }
    }

    // 2) dificuldade repetida e 3) destaque repetido, nas últimas 5 semanas
    const desde = somarDias(h, -35);
    const cont = { dif: {}, dst: {} };
    for (const tipo of ['dif', 'dst']) {
      for (const c of chs) {
        if (c.data < desde) continue;
        for (const cat of c.notas[a.id]?.[tipo] || []) {
          const chave = `${tipo}:${a.id}:${cat}`;
          if (respondida(chave)?.em && c.data <= respondida(chave).em) continue;
          (cont[tipo][cat] ||= []).push(c.data);
        }
      }
    }
    for (const [cat, datas] of Object.entries(cont.dif)) {
      if (datas.length < 2 || (a.atencao || []).some((f) => f.cat === cat)) continue;
      out.push(pergunta({
        chave: `dif:${a.id}:${cat}`, turmaId: t.id, alunoId: a.id, prioridade: 2,
        texto: cat === 'comportamento'
          ? `${a.nome} teve dificuldade de foco em ${datas.length} aulas. Como está?`
          : `${a.nome} teve dificuldade em ${nomeMarca(cat)} em ${datas.length} aulas. Está indo bem?`,
        sub: `Marcado na chamada: ${datas.map(formatarCurto).join(', ')}.`,
        opcoes: [['melhorando', 'Está melhorando'], ['reforco', cat === 'comportamento' ? 'Precisa de atenção' : 'Ainda tem dificuldade']],
      }));
    }
    for (const [cat, datas] of Object.entries(cont.dst)) {
      const item = itemDoChecklist(cat, a.nivel, a.dan);
      if (datas.length < 2 || !item || a.check?.[item] === 2) continue;
      out.push(pergunta({
        chave: `dst:${a.id}:${cat}`, turmaId: t.id, alunoId: a.id,
        texto: `${a.nome} se destacou em ${nomeMarca(cat)} ${datas.length} vezes. Já dá para marcar que domina, no checklist do exame?`,
        sub: `Destaque em ${datas.map(formatarCurto).join(', ')}.`,
        opcoes: [['domina', 'Sim, domina'], ['nao', 'Ainda não']],
      }));
    }

    // 4) aluno novo: está acompanhando?
    if (a.criadoEm && !respondida(`novo:${a.id}`)) {
      const dias = diffDias(a.criadoEm, h);
      const veio = chs.filter((c) => c.data >= a.criadoEm && c.presentes.includes(a.id)).length;
      if (dias >= 14 && dias <= 60 && veio >= 2) {
        out.push(pergunta({
          chave: `novo:${a.id}`, turmaId: t.id, alunoId: a.id,
          texto: `${a.nome} começou há ${Math.round(dias / 7)} semanas. Está acompanhando a turma?`,
          sub: `Veio em ${veio} ${veio === 1 ? 'aula' : 'aulas'} desde que entrou.`,
          opcoes: [['bem', 'Está acompanhando'], ['ajuda', 'Precisa de ajuda']],
        }));
      }
    }

    // 5) quem está em reforço há 3 semanas: melhorou?
    for (const f of a.atencao || []) {
      const chave = `rev:${a.id}:${f.cat}`;
      const ultimo = [f.desde, respondida(chave)?.em].filter(Boolean).sort().at(-1);
      if (diffDias(ultimo, h) < 21) continue;
      out.push(pergunta({
        chave, turmaId: t.id, alunoId: a.id, cat: f.cat,
        texto: `Faz ${Math.round(diffDias(f.desde, h) / 7)} semanas que ${a.nome} está no reforço de ${nomeMarca(f.cat)}. Já melhorou?`,
        opcoes: [['melhorou', 'Melhorou'], ['ainda', 'Ainda não']],
      }));
    }

    // 6) exame chegando e pouca presença
    if (ex && diasExame <= 35 && a.naoVaiExame !== ex.id && a.nivel < 10) {
      const chave = `exame:${a.id}:${ex.id}`;
      const doCiclo = chs.filter((c) => c.data >= ciclo.inicio && (!a.criadoEm || c.data >= a.criadoEm));
      const veio = doCiclo.filter((c) => c.presentes.includes(a.id)).length;
      if (!respondida(chave) && doCiclo.length >= 4 && veio / doCiclo.length < 0.5) {
        out.push(pergunta({
          chave, turmaId: t.id, alunoId: a.id, prioridade: 2,
          texto: `Faltam ${diasExame} dias para o exame e ${a.nome} veio em ${veio} de ${doCiclo.length} aulas. Vai fazer o exame?`,
          opcoes: [['vai', 'Vai fazer'], ['reforco', 'Vai, mas precisa de reforço'], ['nao', 'Não desta vez']],
        }));
      }
    }
  }

  // 7) exame chegando e checklist da turma vazio
  if (ex && diasExame <= 30 && ativos.length) {
    const chave = `ck:${t.id}:${ex.id}`;
    const comCheck = ativos.filter((a) => Object.keys(a.check || {}).length).length;
    if (!respondida(chave) && comCheck < ativos.length / 2) {
      out.push(pergunta({
        chave, turmaId: t.id,
        texto: `Faltam ${diasExame} dias para o exame. Quer passar o checklist dos alunos da ${t.nome}?`,
        sub: 'Com ele o app sabe quem está pronto e onde reforçar.',
        opcoes: [['abrir', 'Abrir os alunos'], ['depois', 'Agora não']],
      }));
    }
  }

  return out.sort((a, b) => b.prioridade - a.prioridade);
}

export function todasPerguntas() {
  return store.get().turmas.flatMap(perguntasDaTurma).sort((a, b) => b.prioridade - a.prioridade);
}

function marcarAtencao(a, cat) {
  a.atencao ||= [];
  if (!a.atencao.some((f) => f.cat === cat)) a.atencao.push({ cat, desde: hoje() });
}

// Aplica a resposta. Devolve { msg, ir? } para a tela avisar o que mudou.
export function responder(chave, op) {
  const [tipo, id, extra] = chave.split(':');
  let msg = 'Anotado.';
  let ir = null;
  store.mudar((s) => {
    s.respostas ||= {};
    s.respostas[chave] = { r: op, em: hoje() };
    const a = tipo === 'ck' ? null : store.aluno(id);
    const nome = a?.nome || '';
    switch (tipo) {
      case 'faltas':
        if (op === 'afastado') {
          a.status = 'afastado';
          a.statusDesde = hoje();
          msg = `${nome}: afastado por um tempo. Sai das contas do cronograma e volta automaticamente quando aparecer na chamada.`;
        } else if (op === 'saiu') {
          a.status = 'saiu';
          a.statusDesde = hoje();
          msg = `${nome} saiu da chamada e do cronograma. Dá para desfazer na ficha do aluno.`;
        } else msg = 'Combinado. Só pergunto de novo se faltar mais 3 aulas seguidas.';
        break;
      case 'dif': {
        if (op === 'reforco') {
          marcarAtencao(a, extra);
          const item = itemDoChecklist(extra, a.nivel, a.dan);
          if (item) a.check[item] = a.check[item] === 2 ? 1 : (a.check[item] ?? 0);
          msg = extra === 'comportamento'
            ? `${nome} entrou na lista "De olho". Nas aulas aparece uma dica para envolver na aula.`
            : `${nome} entrou no reforço de ${nomeMarca(extra)}: aparece em "De olho" nas aulas e a turma vai ter um pouco mais de ${nomeMarca(extra)}.`;
        } else msg = 'Que bom! Sigo acompanhando pela chamada.';
        break;
      }
      case 'dst': {
        const item = itemDoChecklist(extra, a.nivel, a.dan);
        if (op === 'domina' && item) {
          a.check[item] = 2;
          a.atencao = (a.atencao || []).filter((f) => f.cat !== extra);
          msg = `Checklist de ${nome} atualizado: domina ${nomeMarca(extra)}.`;
        }
        break;
      }
      case 'novo':
        if (op === 'ajuda') {
          marcarAtencao(a, 'tecnica');
          msg = `${nome} entrou no reforço de técnica (o básico). Daqui a 3 semanas eu pergunto de novo.`;
        } else msg = 'Ótimo!';
        break;
      case 'rev':
        if (op === 'melhorou') {
          a.atencao = (a.atencao || []).filter((f) => f.cat !== extra);
          const item = itemDoChecklist(extra, a.nivel, a.dan);
          if (item && (a.check[item] ?? 0) < 1) a.check[item] = 1;
          msg = `${nome} saiu do reforço de ${nomeMarca(extra)}.`;
        } else msg = 'Continua no reforço. Pergunto de novo em 3 semanas.';
        break;
      case 'exame':
        if (op === 'nao') {
          a.naoVaiExame = extra;
          msg = `${nome} não entra nas contas deste exame.`;
        } else if (op === 'reforco') {
          marcarAtencao(a, 'poomsae');
          msg = `${nome} entrou no reforço de poom-se até o exame.`;
        }
        break;
      case 'ck':
        if (op === 'abrir') ir = `#/turma/${id}?aba=alunos`;
        break;
    }
  });
  return { msg, ir };
}
