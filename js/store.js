// Estado do app: fica salvo no próprio celular (localStorage). Backup em arquivo pela tela "Mais".

const CHAVE = 'tkd-cronograma-v1';
let estado = null;
const ouvintes = new Set();

export function uid() {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

function padrao() {
  return {
    versao: 1,
    escolas: [],
    turmas: [],
    alunos: [],
    exames: [
      { id: uid(), data: '2026-12-18', nome: 'Exame de dezembro 2026', provisoria: false },
      { id: uid(), data: '2027-07-09', nome: 'Exame de julho 2027', provisoria: true },
      { id: uid(), data: '2027-12-17', nome: 'Exame de dezembro 2027', provisoria: true },
    ],
    folgas: [
      { id: uid(), de: '2026-12-19', ate: '2027-02-16', motivo: 'Férias escolares de verão', provisoria: true },
      { id: uid(), de: '2027-07-12', ate: '2027-07-23', motivo: 'Férias escolares de inverno', provisoria: true },
    ],
    config: { feriadosNacionais: true, feriadosRS: true },
    aulasCustom: [],
    aprendido: {},
    respostas: {}, // perguntas que o app fez sobre os alunos: chave -> { r, em }
    ajudantes: [], // quem circula entre as turmas para ajudar (faixas pretas, quem vai fazer a preta)
    criadoEm: new Date().toISOString(),
  };
}

function migrar(e) {
  const p = padrao();
  for (const k of Object.keys(p)) if (e[k] === undefined) e[k] = p[k];
  for (const t of e.turmas) {
    t.overrides ||= {};
    t.registros ||= {};
    t.focos ||= [];
  }
  for (const a of e.alunos) {
    a.check ||= {};
    a.atencao ||= [];
  }
  return e;
}

export function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    estado = bruto ? migrar(JSON.parse(bruto)) : padrao();
  } catch (err) {
    console.error('Erro ao carregar dados', err);
    estado = padrao();
  }
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  return estado;
}

export function get() {
  return estado;
}

export function salvar() {
  estado.atualizadoEm = new Date().toISOString();
  localStorage.setItem(CHAVE, JSON.stringify(estado));
  for (const fn of ouvintes) fn(estado);
}

// Muda o estado e salva: mudar(s => { s.escolas.push(...) })
export function mudar(fn) {
  fn(estado);
  salvar();
}

export function aoMudar(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}

export function exportar() {
  return JSON.stringify({ app: 'tkd-cronograma', exportadoEm: new Date().toISOString(), dados: estado }, null, 1);
}

export function importar(texto) {
  const obj = JSON.parse(texto);
  const dados = obj?.dados || obj;
  if (!dados || !Array.isArray(dados.escolas) || !Array.isArray(dados.turmas)) {
    throw new Error('Esse arquivo não parece um backup deste app.');
  }
  estado = migrar(dados);
  salvar();
}

export function apagarTudo() {
  estado = padrao();
  salvar();
}

// ---------- atalhos ----------
export const escola = (id) => estado.escolas.find((e) => e.id === id);
export const turma = (id) => estado.turmas.find((t) => t.id === id);
export const aluno = (id) => estado.alunos.find((a) => a.id === id);
export const alunosDaTurma = (turmaId) => estado.alunos.filter((a) => a.turmaId === turmaId).sort((a, b) => b.nivel - a.nivel || a.nome.localeCompare(b.nome));
// Quem está treinando: sem os afastados (lesão, viagem) e sem quem parou. É o que o cronograma usa.
export const ativo = (a) => !a.status || a.status === 'ativo';
export const alunosAtivos = (turmaId) => alunosDaTurma(turmaId).filter(ativo);
export const turmasDaEscola = (escolaId) => estado.turmas.filter((t) => t.escolaId === escolaId);
export const examesOrdenados = () => [...estado.exames].sort((a, b) => a.data.localeCompare(b.data));
