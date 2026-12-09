// Datas sempre como texto 'AAAA-MM-DD' (horário local), para não ter problema de fuso.

export const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const DIAS_SEMANA_LONGO = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function hoje() {
  return paraTexto(new Date());
}
export function paraTexto(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
export function paraData(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function somarDias(s, n) {
  const d = paraData(s);
  d.setDate(d.getDate() + n);
  return paraTexto(d);
}
export function diffDias(a, b) {
  // b - a em dias
  return Math.round((paraData(b) - paraData(a)) / 86400000);
}
export function diaSemana(s) {
  return paraData(s).getDay();
}
export function formatar(s, { semana = true, ano = false } = {}) {
  if (!s) return '';
  const d = paraData(s);
  let txt = `${d.getDate()} de ${MESES[d.getMonth()]}`;
  if (ano) txt += ` de ${d.getFullYear()}`;
  if (semana) txt = `${DIAS_SEMANA[d.getDay()]}, ${txt}`;
  return txt;
}
export function formatarCurto(s) {
  const d = paraData(s);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return paraTexto(new Date(ano, mes - 1, dia));
}

export function feriadosDoAno(ano, { nacionais = true, rs = true } = {}) {
  const lista = [];
  if (nacionais) {
    const p = pascoa(ano);
    const fixos = [
      ['01-01', 'Confraternização Universal'], ['04-21', 'Tiradentes'], ['05-01', 'Dia do Trabalho'],
      ['09-07', 'Independência'], ['10-12', 'Nossa Senhora Aparecida'], ['11-02', 'Finados'],
      ['11-15', 'Proclamação da República'], ['11-20', 'Consciência Negra'], ['12-25', 'Natal'],
    ];
    for (const [md, nome] of fixos) lista.push({ data: `${ano}-${md}`, nome });
    lista.push({ data: somarDias(p, -48), nome: 'Carnaval (segunda)' });
    lista.push({ data: somarDias(p, -47), nome: 'Carnaval (terça)' });
    lista.push({ data: somarDias(p, -2), nome: 'Sexta-feira Santa' });
    lista.push({ data: somarDias(p, 60), nome: 'Corpus Christi' });
  }
  if (rs) lista.push({ data: `${ano}-09-20`, nome: 'Revolução Farroupilha (RS)' });
  return lista.sort((a, b) => a.data.localeCompare(b.data));
}

const cacheFeriados = new Map();
export function feriadoEm(data, cfg) {
  const ano = Number(data.slice(0, 4));
  const chave = `${ano}-${cfg.nacionais}-${cfg.rs}`;
  if (!cacheFeriados.has(chave)) {
    const m = new Map();
    for (const f of feriadosDoAno(ano, cfg)) m.set(f.data, f.nome);
    cacheFeriados.set(chave, m);
  }
  return cacheFeriados.get(chave).get(data) || null;
}

export function mesesEntre(de, ate) {
  const out = [];
  let d = paraData(de);
  d = new Date(d.getFullYear(), d.getMonth(), 1);
  const fim = paraData(ate);
  while (d <= fim) {
    out.push({ ano: d.getFullYear(), mes: d.getMonth() });
    d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  }
  return out;
}
