// O app de olho nos alunos: a partir da chamada (presença, dificuldade, destaque), do checklist e das
// datas de exame, ele faz perguntas ao professor. A resposta muda o que o app faz:
// situação do aluno (afastado / parou), lista "De olho" (reforço), checklist do exame e peso das categorias.

import * as store from './store.js';
import * as P from './planejador.js';
import { checkItensDe, curriculoDe, CHECK_ITENS } from './data/curriculo.js';
import { CATEGORIAS, aulaPorId, textoDaAula } from './data/aulas.js';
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

// ---------- aluno sumindo ----------
// Aviso antes das 3 faltas seguidas: 2 faltas seguidas de quem vinha, ou presença caindo
// (vinha quase sempre e nas últimas 4 aulas veio em 1 ou nenhuma). Só para o professor.
export function sinalSumindo(a) {
  if (!store.ativo(a)) return null;
  const t = store.turma(a.turmaId);
  if (!t) return null;
  const desde = [a.statusDesde, respondida(`faltas:${a.id}`)?.em, respondida(`sumindo:${a.id}`)?.em].filter(Boolean).sort().at(-1);
  const todas = chamadas(t).filter((c) => !a.criadoEm || c.data >= a.criadoEm);
  const depois = todas.filter((c) => !desde || c.data > desde);
  let seguidas = 0;
  for (let i = depois.length - 1; i >= 0 && !depois[i].presentes.includes(a.id); i--) seguidas++;
  const ultima = [...todas].reverse().find((c) => c.presentes.includes(a.id))?.data || null;
  if (seguidas >= 3) return { nivel: 'sumiu', seguidas, ultima, texto: `faltou nas últimas ${seguidas} aulas` };
  if (!ultima) return null;
  if (seguidas === 2) return { nivel: 'sumindo', seguidas, ultima, texto: `faltou nas 2 últimas aulas (veio pela última vez em ${formatarCurto(ultima)})` };
  const rec = todas.slice(-4);
  const ant = todas.slice(-12, -4);
  if (rec.length === 4 && ant.length >= 4 && (!desde || rec[0].data > desde)) {
    const vr = rec.filter((c) => c.presentes.includes(a.id)).length;
    const va = ant.filter((c) => c.presentes.includes(a.id)).length;
    if (vr <= 1 && va / ant.length >= 0.7) return { nivel: 'sumindo', seguidas, ultima, texto: `vinha em ${va} de ${ant.length} aulas; nas últimas 4, veio em ${vr === 0 ? 'nenhuma' : 'só 1'}` };
  }
  return null;
}

export const alunosSumindo = () => store.get().alunos.map((a) => ({ a, x: sinalSumindo(a) })).filter(({ x }) => x?.nivel === 'sumindo');

// ---------- plano de volta ----------
// Quem volta depois de faltar: o que a turma fez enquanto ele não veio e o que priorizar.
const vezes = (n) => (n === 1 ? '1 vez' : `${n} vezes`);
function proximoExameDa(t, ref) {
  const c = P.ciclos(t).find((x) => x.exame.data >= ref);
  return c ? c.exame : null;
}
export function planoDeVolta(a, ref = hoje()) {
  const t = store.turma(a.turmaId);
  if (!t || a.status === 'saiu') return null;
  const chs = chamadas(t).filter((c) => c.data < ref && (!a.criadoEm || c.data >= a.criadoEm));
  const ultima = [...chs].reverse().find((c) => c.presentes.includes(a.id))?.data;
  if (!ultima) return null; // nunca veio: é aluno novo, não está "voltando"
  const faltou = chs.filter((c) => c.data > ultima).length;
  const dias = diffDias(ultima, ref);
  if (faltou < 2 && !(faltou >= 1 && dias >= 14)) return null;

  const perdidas = [];
  for (const c of P.ciclos(t)) {
    if (c.fim <= ultima || c.inicio >= ref) continue;
    for (const s of P.planejarCiclo(t, c)) if (s.data > ultima && s.data < ref && s.registro?.status !== 'nao_teve') perdidas.push(s);
  }
  const cats = {};
  const tecnicas = [];
  for (const s of perdidas) {
    const minhas = (s.partes || []).filter((p) => !p.niveis?.length || p.niveis.includes(a.nivel));
    for (const p of minhas.length ? minhas : s.partes || []) {
      cats[p.cat] = (cats[p.cat] || 0) + 1;
      if (p.cat !== 'tecnica' || !p.niveis?.includes(a.nivel)) continue;
      const meu = P.conteudoDaParte(p, t).find((x) => x.nivel === a.nivel);
      for (const l of meu?.linhas || []) for (const it of l.itens) if (!tecnicas.includes(it)) tecnicas.push(it);
    }
  }
  const c = curriculoDe(a.nivel, a.dan || 1);
  const itens = [];
  if (dias >= 21) itens.push(`Ficou ${Math.round(dias / 7)} semanas sem treinar: na primeira aula, metade da intensidade no fôlego e nos chutes fortes.`);
  if (restricaoAtiva(a, ref)) itens.push('Está com restrição: veja o que evitar em "Cuidado nesta aula".');
  if (cats.poomsae) itens.push(`A turma treinou poom-se ${vezes(cats.poomsae)}. Repasse ${c.poomse?.itens?.at(-1) || 'o poom-se'} com ele em partes, perto de você ou de um ajudante.`);
  if (tecnicas.length) itens.push(`Técnicas que a turma viu: ${tecnicas.slice(0, 4).join(', ')}${tecnicas.length > 4 ? '…' : ''}. Mostre uma ou duas antes de ele entrar no ritmo da turma.`);
  if (cats.luta && dias >= 14) itens.push('Na luta, faça par com alguém do mesmo tamanho e mais calmo nas primeiras aulas.');
  const ex = proximoExameDa(t, ref);
  if (ex && diffDias(ref, ex.data) <= 45 && a.naoVaiExame !== ex.id) {
    const falta = checkItensDe(a.nivel, a.dan || 1).filter((k) => a.check?.[k] !== 2).map((k) => CHECK_ITENS[k].toLowerCase());
    itens.push(`Exame em ${diffDias(ref, ex.data)} dias. ${falta.length ? `Ainda falta firmar: ${falta.join(', ')}.` : 'O checklist dele está todo em "domina".'}`);
  }
  if (faltou >= 4) itens.push('Um “que bom que você voltou” na chegada ajuda ele a ficar.');
  if (!itens.length) itens.push('Nada de especial: a turma seguiu o plano normal. Só confira se ele lembra o básico da faixa.');
  const partes = Object.entries(cats).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${n} de ${(CATEGORIAS[k]?.nome || k).toLowerCase()}`);
  const resumo = `Faltou ${faltou === 1 ? '1 aula' : faltou + ' aulas'} (${dias} dias sem vir, desde ${formatarCurto(ultima)})${partes.length ? ': ' + partes.join(', ') : ''}.`;
  return { ultima, dias, faltou, cats, itens, resumo };
}

// ---------- lesão ou restrição ----------
// O que o aluno deve evitar, como achar isso no plano da aula e o que fazer no lugar.
export const RESTRICOES = {
  saltos: { nome: 'Saltos', re: /tui[oõ]|salt|pul[aoi]|polichinel|burpee|corda|modum|dubal|nar[eê]|gongjung|gaui|il ja|voador/i, troca: 'Faz o mesmo chute sem saltar, parado ou com um passo.' },
  giros: { nome: 'Giros', re: /mondoli|bander|tuit tchagui|\b360|\b540|com giro|girando o corpo/i, troca: 'Troca o chute com giro pelo mesmo chute sem giro (o Tuit Tchagui vira Iõp Tchagui).' },
  altos: { nome: 'Chutes altos', re: /tchagui|chute|oligui|alongamento/i, troca: 'Chuta só até a cintura (Montong) e alonga sem forçar.' },
  contato: { nome: 'Luta e contato', re: /luta|kyorugi|combate|contato|nolim|sparring|disputa/i, troca: 'Na luta, faz distância e tempo sem contato, ou ajuda como juiz e no cronômetro.' },
  impacto: { nome: 'Bater no aparador', re: /raquete|aparador|escudo|quebramento|kiokpa|t[aá]bua|saco/i, troca: 'Faz o golpe no ar, sem bater no aparador.' },
  corrida: { nome: 'Corrida', re: /corr[aei]|corrid|pique|pega-pega|pega pega|estafeta|revezamento|sprint/i, troca: 'Nos jogos de corrida, faz a versão andando ou ajuda a organizar.' },
  maos: { nome: 'Socos e apoio nas mãos', re: /jirgui|soco|t[eé]cnicas de m[aã]o| m[aã]o |flex[aã]o|flex[oõ]es|prancha|apoio|rolamento|caranguejo|urso|parada de m[aã]o/i, troca: 'Sem socos no aparador e sem flexão: no lugar, abdominal ou chute.' },
};

export function restricaoAtiva(a, data = hoje()) {
  const r = a?.restricao;
  if (!r || (!r.texto && !r.evitar?.length)) return null;
  return !r.ate || r.ate >= data ? r : null;
}

// Para a página da aula: o que do plano de hoje bate com a restrição do aluno
export function riscosDaAula(a, ses, t) {
  const r = restricaoAtiva(a, ses.data);
  if (!r) return null;
  const minhas = (ses.partes || []).filter((p) => !p.niveis?.length || p.niveis.includes(a.nivel));
  let texto = '';
  for (const p of minhas.length ? minhas : ses.partes || []) {
    const aula = aulaPorId(p.aulaId, store.get().aulasCustom);
    texto += ` ${CATEGORIAS[p.cat]?.nomeLongo || ''} ${aula ? textoDaAula(aula) : ''} ${p.texto || ''}`;
    if (p.cat === 'luta') texto += ' luta';
    const meu = P.conteudoDaParte(p, t).find((x) => x.nivel === a.nivel);
    for (const l of meu?.linhas || []) texto += ` ${l.rot} ${l.itens.join(' ')}`;
  }
  return { r, conflitos: (r.evitar || []).filter((k) => RESTRICOES[k]?.re.test(texto)) };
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

    // 5b) a restrição tinha data para acabar
    if (a.restricao?.ate && a.restricao.ate < h) {
      const chave = `rest:${a.id}:${a.restricao.ate}`;
      if (!respondida(chave)) {
        out.push(pergunta({
          chave, turmaId: t.id, alunoId: a.id, prioridade: 2,
          texto: `A restrição de ${a.nome}${a.restricao.texto ? ` (${a.restricao.texto})` : ''} era até ${formatarCurto(a.restricao.ate)}. Já está liberado?`,
          opcoes: [['liberado', 'Está liberado'], ['mais', 'Mais uma semana']],
        }));
      }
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
      case 'rest':
        if (op === 'liberado') {
          delete a.restricao;
          msg = `${nome} está liberado para treinar normal.`;
        } else {
          a.restricao.ate = somarDias(hoje(), 7);
          msg = `Restrição de ${nome} vale até ${formatarCurto(a.restricao.ate)}.`;
        }
        break;
      case 'sumindo':
        msg = 'Certo. Só aviso de novo se ele faltar outra vez.';
        break;
    }
  });
  return { msg, ir };
}
