// Resumo da semana: o que aconteceu nas aulas e o que o app vai fazer por causa disso.
// Os "sinais" daqui entram no planejador: dificuldade de vários alunos e aula com pouca gente
// fazem o assunto voltar mais nas próximas aulas.
import * as store from './store.js';
import { hoje, somarDias } from './datas.js';

const CATS = ['tecnica', 'poomsae', 'luta', 'condicionamento', 'alongamento'];
const NOMES = { tecnica: 'Técnica', poomsae: 'Poom-se', luta: 'Luta', condicionamento: 'Fôlego', alongamento: 'Flexibilidade', jogos: 'Jogos', simulado: 'Simulado' };

function registrosEntre(turma, de, ate) {
  return Object.entries(turma.registros || {})
    .filter(([d]) => d >= de && d <= ate)
    .sort(([a], [b]) => a.localeCompare(b));
}

// Sinais para o planejador (olhando 14 dias) + os motivos em palavras
export function sinaisDaSemana(turma, ate = hoje()) {
  const regs = registrosEntre(turma, somarDias(ate, -13), ate);
  const ativos = store.alunosAtivos(turma.id);
  const nAtivos = Math.max(1, ativos.length);
  const idsAtivos = new Set(ativos.map((a) => a.id));
  const dif = {};
  const dst = {};
  for (const [, r] of regs) {
    for (const [id, n] of Object.entries(r.notas || {})) {
      if (!idsAtivos.has(id)) continue;
      for (const c of n.dif || []) (dif[c] ||= new Set()).add(id);
      for (const c of n.dst || []) (dst[c] ||= new Set()).add(id);
    }
  }
  const mult = {};
  const motivos = [];
  for (const c of CATS) {
    const n = dif[c]?.size || 0;
    if (n >= 2 || (n >= 1 && n / nAtivos >= 0.25)) {
      mult[c] = (mult[c] || 1) * (1 + Math.min(1, 0.25 * n + 0.25));
      motivos.push({ cat: c, tipo: 'mais', texto: `${n} ${n === 1 ? 'aluno' : 'alunos'} com dificuldade em ${NOMES[c]}` });
    } else if ((dst[c]?.size || 0) >= 3 && !n) {
      mult[c] = (mult[c] || 1) * 0.9;
      motivos.push({ cat: c, tipo: 'menos', texto: `turma indo bem em ${NOMES[c]}` });
    }
  }
  for (const [d, r] of regs) {
    if (!Array.isArray(r.presentes) || r.status === 'nao_teve') continue;
    const pct = r.presentes.filter((id) => idsAtivos.has(id)).length / nAtivos;
    if (pct >= 0.6) continue;
    for (const p of r.partes || []) {
      if (!CATS.includes(p.cat)) continue;
      mult[p.cat] = (mult[p.cat] || 1) * 1.6;
      motivos.push({ cat: p.cat, tipo: 'repete', texto: `a aula de ${NOMES[p.cat]} de ${d.slice(8)}/${d.slice(5, 7)} teve ${Math.round(pct * 100)}% da turma` });
    }
  }
  return { mult, motivos };
}

// Resumo dos últimos 7 dias de uma turma
export function resumoDaTurma(turma, ate = hoje()) {
  const de = somarDias(ate, -6);
  const regs = registrosEntre(turma, de, ate);
  const ativos = store.alunosAtivos(turma.id);
  const nAtivos = Math.max(1, ativos.length);
  let feitas = 0;
  let canceladas = 0;
  let somaPres = 0;
  let comChamada = 0;
  const cats = {};
  const dif = {};
  const dst = {};
  const diarios = [];
  for (const [d, r] of regs) {
    if (r.status === 'nao_teve') {
      canceladas++;
      continue;
    }
    feitas++;
    for (const p of r.partes || []) cats[p.cat] = (cats[p.cat] || 0) + 1;
    if (Array.isArray(r.presentes)) {
      comChamada++;
      somaPres += r.presentes.length / nAtivos;
    }
    for (const [id, n] of Object.entries(r.notas || {})) {
      for (const c of n.dif || []) (dif[id] ||= new Set()).add(c);
      for (const c of n.dst || []) (dst[id] ||= new Set()).add(c);
    }
    if (r.diario) diarios.push({ data: d, texto: r.diario });
  }
  const nome = (id) => store.aluno(id)?.nome || '?';
  return {
    de,
    ate,
    feitas,
    canceladas,
    presenca: comChamada ? Math.round((somaPres / comChamada) * 100) : null,
    cats,
    dificuldades: Object.entries(dif).map(([id, s]) => ({ id, nome: nome(id), cats: [...s] })),
    destaques: Object.entries(dst).map(([id, s]) => ({ id, nome: nome(id), cats: [...s] })),
    diarios,
    sinais: sinaisDaSemana(turma, ate),
  };
}

export { NOMES as NOMES_SEMANA };
