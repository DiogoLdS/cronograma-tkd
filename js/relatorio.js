// Relatório do mês: para o professor (e a coordenação da escola). Não é para os pais.
// Conta as aulas dadas, a presença, quem entrou, saiu ou passou de faixa, o que foi treinado
// e quem ajudou nas aulas.

import * as store from './store.js';
import * as P from './planejador.js';
import * as perguntas from './perguntas.js';
import { CATEGORIAS } from './data/aulas.js';
import { FAIXAS } from './data/curriculo.js';
import { hoje, MESES } from './datas.js';

export const mesAtual = () => hoje().slice(0, 7);
export const nomeMes = (m) => {
  const [a, b] = m.split('-').map(Number);
  return `${MESES[b - 1].replace(/^./, (c) => c.toUpperCase())} de ${a}`;
};
export function mesVizinho(m, passo) {
  let [a, b] = m.split('-').map(Number);
  b += passo;
  if (b < 1) { b = 12; a--; }
  if (b > 12) { b = 1; a++; }
  return `${a}-${String(b).padStart(2, '0')}`;
}

export const PAPEIS = {
  formando: 'Se preparando para a faixa preta',
  professor: 'Faixa preta, quer dar aula',
  outro: 'Ajudante',
};

// Aulas da turma no mês, até hoje
function sessoesDoMes(t, m) {
  const h = hoje();
  const out = [];
  for (const c of P.ciclos(t)) {
    if (c.fim.slice(0, 7) < m || c.inicio.slice(0, 7) > m) continue;
    for (const s of P.planejarCiclo(t, c)) if (s.data.slice(0, 7) === m && s.data <= h) out.push(s);
  }
  return out;
}

// Quem era da turma e estava treinando naquele dia
function turmaNoDia(t, d) {
  return store.alunosDaTurma(t.id).filter((a) => (!a.criadoEm || a.criadoEm <= d) && (store.ativo(a) || (a.statusDesde && a.statusDesde > d)));
}

const somar = (alvo, obj) => {
  for (const [k, n] of Object.entries(obj)) alvo[k] = (alvo[k] || 0) + n;
  return alvo;
};

export function ajudasNoMes(m) {
  const conta = {};
  for (const t of store.get().turmas) {
    for (const [d, ids] of Object.entries(t.ajudantesEm || {})) if (d.slice(0, 7) === m && d <= hoje()) for (const id of ids) conta[id] = (conta[id] || 0) + 1;
  }
  return conta;
}

export function relatorio(m) {
  const s = store.get();
  const turmas = s.turmas.map((t) => {
    const ses = sessoesDoMes(t, m);
    const dadas = ses.filter((x) => x.registro?.status !== 'nao_teve');
    const comChamada = dadas.filter((x) => Array.isArray(x.registro?.presentes));
    const pcts = comChamada.map((x) => {
      const base = turmaNoDia(t, x.data);
      return base.length ? base.filter((a) => x.registro.presentes.includes(a.id)).length / base.length : null;
    }).filter((x) => x !== null);
    const cats = {};
    for (const x of dadas) for (const p of x.partes || []) cats[p.cat] = (cats[p.cat] || 0) + 1;
    return {
      t,
      aulas: dadas.length,
      canceladas: ses.length - dadas.length,
      chamadas: comChamada.length,
      presenca: pcts.length ? Math.round((pcts.reduce((a, b) => a + b, 0) / pcts.length) * 100) : null,
      pesoPresenca: pcts.length,
      cats,
    };
  });
  const noMes = (d) => !!d && d.slice(0, 7) === m;
  const als = s.alunos;
  const comPeso = turmas.filter((x) => x.presenca !== null);
  const pesoTotal = comPeso.reduce((n, x) => n + x.pesoPresenca, 0);
  const atual = m === mesAtual();
  return {
    m,
    atual,
    turmas,
    aulas: turmas.reduce((n, x) => n + x.aulas, 0),
    canceladas: turmas.reduce((n, x) => n + x.canceladas, 0),
    presenca: pesoTotal ? Math.round(comPeso.reduce((n, x) => n + x.presenca * x.pesoPresenca, 0) / pesoTotal) : null,
    cats: turmas.reduce((acc, x) => somar(acc, x.cats), {}),
    novos: als.filter((a) => noMes(a.criadoEm)),
    sairam: als.filter((a) => a.status === 'saiu' && noMes(a.statusDesde)),
    afastados: als.filter((a) => a.status === 'afastado' && noMes(a.statusDesde)),
    promovidos: als.flatMap((a) => (a.historico || []).filter((h) => noMes(h.data)).map((h) => ({ a, h }))),
    ajudas: Object.entries(ajudasNoMes(m)).map(([id, n]) => ({ x: s.ajudantes.find((y) => y.id === id), n })).filter(({ x }) => x).sort((a, b) => b.n - a.n),
    // a situação de agora só faz sentido no mês corrente
    atencao: atual ? {
      sumindo: perguntas.alunosSumindo().map(({ a }) => a),
      deOlho: als.filter((a) => store.ativo(a) && a.atencao?.length),
      restricao: als.filter((a) => store.ativo(a) && perguntas.restricaoAtiva(a)),
    } : null,
  };
}

export const nomeFaixa = (h) => `${FAIXAS[h.para]?.nome || ''}${h.para === 10 && h.dan ? ` ${h.dan}º Dan` : ''}`;

// O mesmo relatório em texto, para copiar e colar onde o professor quiser
export function emTexto(r) {
  const s = store.get();
  const L = [];
  const lista = (arr) => arr.map((a) => a.nome).join(', ');
  L.push(`Relatório de ${nomeMes(r.m).toLowerCase()}${r.atual ? ' (até hoje)' : ''}`);
  L.push('');
  L.push(`Aulas dadas: ${r.aulas}${r.canceladas ? ` (${r.canceladas} sem aula)` : ''}${r.presenca !== null ? ` · presença média ${r.presenca}%` : ''}`);
  for (const x of r.turmas) {
    if (!x.aulas && !x.canceladas) continue;
    const esc = s.escolas.length > 1 ? `${store.escola(x.t.escolaId)?.nome || ''} · ` : '';
    L.push(`• ${esc}${x.t.nome}: ${x.aulas} ${x.aulas === 1 ? 'aula' : 'aulas'}${x.presenca !== null ? `, presença ${x.presenca}%` : ''}`);
  }
  const cats = Object.entries(r.cats).sort((a, b) => b[1] - a[1]);
  if (cats.length) L.push('', `Treinos: ${cats.map(([k, n]) => `${CATEGORIAS[k]?.nome || k} ${n}`).join(', ')}`);
  L.push('');
  L.push(`Alunos: ${r.novos.length} ${r.novos.length === 1 ? 'entrou' : 'entraram'}, ${r.sairam.length} ${r.sairam.length === 1 ? 'parou' : 'pararam'}, ${r.afastados.length} ${r.afastados.length === 1 ? 'afastado' : 'afastados'}, ${r.promovidos.length} ${r.promovidos.length === 1 ? 'passou' : 'passaram'} de faixa`);
  if (r.promovidos.length) L.push(`Passaram de faixa: ${r.promovidos.map(({ a, h }) => `${a.nome} (${nomeFaixa(h)})`).join(', ')}`);
  if (r.novos.length) L.push(`Entraram: ${lista(r.novos)}`);
  if (r.sairam.length) L.push(`Pararam: ${lista(r.sairam)}`);
  if (r.atencao) {
    const at = [];
    if (r.atencao.sumindo.length) at.push(`sumindo: ${lista(r.atencao.sumindo)}`);
    if (r.atencao.restricao.length) at.push(`com restrição: ${r.atencao.restricao.map((a) => `${a.nome}${a.restricao.texto ? ` (${a.restricao.texto})` : ''}`).join(', ')}`);
    if (r.atencao.deOlho.length) at.push(`em reforço: ${lista(r.atencao.deOlho)}`);
    if (at.length) L.push('', `Atenção: ${at.join('; ')}`);
  }
  if (r.ajudas.length) L.push('', `Ajudantes: ${r.ajudas.map(({ x, n }) => `${x.nome} ${n} ${n === 1 ? 'aula' : 'aulas'}`).join(', ')}`);
  return L.join('\n');
}
