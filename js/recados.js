// Recados do administrador para todo mundo que usa o app.
// O canal são as "issues" do repositório no GitHub: cada issue ABERTA criada pelo administrador
// vira um recado (título + texto). Fechar a issue tira o recado do app.
// Uma linha "Exame: 09/07/2027 Exame de julho" no texto vira um botão para colocar a data no app.

import { esc } from './ui.js';

const DONO = 'DiogoLdS';
const API = `https://api.github.com/repos/${DONO}/cronograma-tkd/issues?creator=${DONO}&state=open&per_page=20`;
const CHAVE = 'tkd-recados';
const CHAVE_LIDOS = 'tkd-recados-lidos';
const INTERVALO = 3 * 60 * 60 * 1000; // procura no máximo a cada 3 horas

function ler(chave, padrao) {
  try { return JSON.parse(localStorage.getItem(chave)) ?? padrao; } catch { return padrao; }
}
function gravar(chave, v) {
  try { localStorage.setItem(chave, JSON.stringify(v)); } catch { /* sem espaço: tudo bem */ }
}

// "Exame: 09/07/2027 Exame de julho 2027" ou "Exame: 2027-07-09 ..."
const RE_EXAME = /^\s*exame\s*:\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*(.*)$|^\s*exame\s*:\s*(\d{4})-(\d{2})-(\d{2})\s*(.*)$/i;

function lerExames(texto) {
  const exames = [];
  const resto = [];
  for (const linha of String(texto || '').split(/\r?\n/)) {
    const m = RE_EXAME.exec(linha);
    if (!m) {
      resto.push(linha);
      continue;
    }
    const [d, mes, ano, nome] = m[1] ? [m[1], m[2], m[3], m[4]] : [m[7], m[6], m[5], m[8]];
    const data = `${ano}-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (!Number.isNaN(Date.parse(data))) exames.push({ data, nome: nome.trim() });
  }
  return { exames, texto: resto.join('\n').trim() };
}

async function buscar() {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(API, { headers: { Accept: 'application/vnd.github+json' }, signal: ctl.signal, cache: 'no-store' });
    if (!r.ok) throw new Error('GitHub respondeu ' + r.status);
    const issues = await r.json();
    return issues
      .filter((i) => !i.pull_request && i.user?.login === DONO)
      .map((i) => {
        const { exames, texto } = lerExames(i.body);
        return { n: i.number, titulo: i.title, texto, exames, data: (i.created_at || '').slice(0, 10) };
      });
  } finally {
    clearTimeout(t);
  }
}

// Lista guardada (funciona sem internet)
export const lista = () => ler(CHAVE, {}).lista || [];
const lidos = () => ler(CHAVE_LIDOS, []);
export const naoLidos = () => lista().filter((r) => !lidos().includes(r.n));
export function marcarLido(n) {
  const l = lidos();
  if (!l.includes(n)) gravar(CHAVE_LIDOS, [...l, n].slice(-100));
}

// Procura recados novos. Devolve true se a lista mudou.
export async function atualizar({ forcar = false } = {}) {
  const d = ler(CHAVE, {});
  if (!forcar && d.checado && Date.now() - d.checado < INTERVALO) return false;
  let nova;
  try {
    nova = await buscar();
  } catch (err) {
    // sem internet ou GitHub ocupado: tenta de novo daqui a 15 minutos
    gravar(CHAVE, { ...d, checado: Date.now() - INTERVALO + 15 * 60 * 1000 });
    throw err;
  }
  const mudou = JSON.stringify(nova) !== JSON.stringify(d.lista || []);
  gravar(CHAVE, { checado: Date.now(), lista: nova });
  return mudou;
}

// Texto do recado com quebras de linha e links clicáveis (tudo escapado antes)
export function textoHtml(texto) {
  return esc(texto)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('');
}
