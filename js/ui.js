// Pedacinhos de interface reaproveitados em todas as telas:
// ícones desenhados (traço), carimbos das categorias, faixas desenhadas, folha de baixo (modal), avisos.
import { FAIXAS } from './data/curriculo.js';
import { CATEGORIAS } from './data/aulas.js';

export const $ = (sel, el = document) => el.querySelector(sel);
export const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ---------- ícones (24×24, traço) ----------
const IC = {
  inicio: '<path d="M2.5 10.2c3.2-.8 6.4-3 9.5-6.2 3.1 3.2 6.3 5.4 9.5 6.2"/><path d="M5 9.6V20h14V9.6"/><path d="M10 20v-5.2h4V20"/>',
  turmas: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.8-3.6 3.2-5.5 6-5.5s5.2 1.9 6 5.5"/><path d="M15.5 5.6a3 3 0 1 1 1.6 5.6"/><path d="M17.5 14.2c1.9.6 3.1 2.4 3.6 5.3"/>',
  aulas: '<path d="M12 6.5C9.8 4.9 6.9 4.4 3.5 4.8v13.6c3.4-.4 6.3.1 8.5 1.7 2.2-1.6 5.1-2.1 8.5-1.7V4.8c-3.4-.4-6.3.1-8.5 1.7z"/><path d="M12 6.5v13.6"/>',
  curriculo: '<path d="M2.5 9.5h19M2.5 13h19"/><path d="M9.5 8h5v6.5h-5z"/><path d="M10.5 14.5 8 21M13.5 14.5 16.5 20.5"/>',
  mais: '<path d="M4 7h16M4 12h11M4 17h7"/>',
  voltar: '<path d="M15 4.5 7.5 12l7.5 7.5"/>',
  recado: '<path d="M3.5 10v4h3.2L14 18.5v-13L6.7 10z"/><path d="M17 9.2a3.6 3.6 0 0 1 0 5.6"/><path d="M19.4 6.6a7.4 7.4 0 0 1 0 10.8"/><path d="M6.7 14l1.3 5h2.6l-1-4.2"/>',
  seta: '<path d="M9 4.5 16.5 12 9 19.5"/>',
  baixo: '<path d="M5 9l7 7 7-7"/>',
  add: '<path d="M12 5v14M5 12h14"/>',
  editar: '<path d="M4 20h4.2L19.5 8.7l-4.2-4.2L4 15.8z"/><path d="M13.6 6.2l4.2 4.2"/>',
  lixo: '<path d="M4 7h16M9.5 7V4.5h5V7"/><path d="M6.2 7l.9 13h9.8l.9-13"/><path d="M10 11v5.5M14 11v5.5"/>',
  check: '<path d="M4.5 12.8l4.8 4.7L19.8 6.8"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  calendario: '<path d="M4 6h16v14H4z"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8 14h2M12 14h2M16 14h.5M8 17h2M12 17h2"/>',
  relogio: '<circle cx="12" cy="13.2" r="7.6"/><path d="M12 9.2v4.2l2.8 2M9.8 2.8h4.4M18.6 6.4l1.4-1.4"/>',
  alvo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><path d="M12 12l7-7M16 4.5V8h3.5"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><path d="M13 4.5h4v5h-4zM7 14.5h4v5H7z"/>',
  chamada: '<path d="M8 4.5H5.5V21h13V4.5H16"/><path d="M8 3h8v3H8z"/><path d="M8.5 13l2.3 2.3L15.5 10.5"/>',
  trocar: '<path d="M4 8.5h14.5l-3.5-3.5M20 15.5H5.5l3.5 3.5"/>',
  dividir: '<path d="M12 21v-7.5M12 13.5 5.5 4M12 13.5 18.5 4M5.5 4v4M5.5 4h4M18.5 4v4M18.5 4h-4"/>',
  espelho: '<path d="M12 3v18M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
  pino: '<path d="M9 3.5h6l-1 5.5 3.5 3.5h-11L10 9z"/><path d="M12 12.5V21"/>',
  baixar: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
  subir: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 20h14"/>',
  grafico: '<path d="M3.5 20.5h17"/><path d="M6.5 20.5v-6M11 20.5V6M15.5 20.5v-9M20 20.5v-12"/>',
  escola: '<path d="M2.5 9.3 12 4l9.5 5.3"/><path d="M5 9v11h14V9"/><path d="M9.5 20v-5.5h5V20M2.5 20h19"/>',
  info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 11v5.8M12 7.6v.3"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  medalha: '<circle cx="12" cy="15.2" r="5.2"/><path d="M8.6 11.2 5.8 3.5h4l2.2 5 2.2-5h4l-2.8 7.7"/><path d="M12 13v4.4"/>',
  play: '<path d="M7.5 4.8v14.4L19 12z"/>',
  pausa: '<path d="M8.5 5v14M15.5 5v14"/>',
  zerar: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4v5h5"/>',
  raio: '<path d="M13.5 2.5 5 13.5h6.2l-1 8 8.5-11.2h-6.3z"/>',
  busca: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',
  dicionario: '<path d="M5 4.5h11.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h11.5"/><path d="M9 8h6M9 11h4"/>',
  instalar: '<path d="M7 2.5h10v19H7z"/><path d="M12 7v7.5M9.2 11.8 12 14.6l2.8-2.8M10.5 18.5h3"/>',
  backup: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5 3.8 3.8 0 0 1-.3 7.5z"/><path d="M12 11v5.5M9.8 13.2 12 11l2.2 2.2"/>',
  pessoa: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.9-4.2 3.9-6.4 7.5-6.4s6.6 2.2 7.5 6.4"/>',
  olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  olhoFechado: '<path d="M3.5 9.5C5.6 12.3 8.5 14 12 14s6.4-1.7 8.5-4.5"/><path d="M6.5 12.6 4.8 15M10 14l-.6 3M14 14l.6 3M17.5 12.6l1.7 2.4"/>',
  promover: '<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/><path d="M5 21h14"/>',
  cancelar: '<circle cx="12" cy="12" r="8.6"/><path d="M6 6l12 12"/>',
  caneta: '<path d="M14.5 4.5 19.5 9.5 9 20H4v-5z"/><path d="M4 20l3.5-3.5"/>',
  sorriso: '<circle cx="12" cy="12" r="8.6"/><path d="M8 14.2c2.4 2.7 5.6 2.7 8 0M9 9.5v.6M15 9.5v.6"/>',
  estrela: '<path d="M12 3.5l2.6 5.5 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z"/>',
  lista: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.2 6.5h.6M4.2 12h.6M4.2 17.5h.6"/>',
  fogo: '<path d="M12 21c-3.8 0-6.5-2.6-6.5-6.2 0-3.2 2.2-5 3.4-7.3.4 1.6 1.3 2.6 2.4 3 0-3.1 1.4-5.8 3.9-7.5-.2 3.4 3.3 5.3 3.3 10.3 0 4.6-2.8 7.7-6.5 7.7z"/>',
};

export function icon(nome, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[nome] || ''}</svg>`;
}

// ---------- carimbo (selo) da categoria: letra coreana num carimbo de tinta ----------
export function selo(cat, cls = '') {
  const c = CATEGORIAS[cat];
  if (!c) return '';
  return `<span class="selo ${cls}" style="--cc:${c.cor}" aria-hidden="true"><b>${c.marca}</b></span>`;
}

export function catChip(cat, { grande = false } = {}) {
  const c = CATEGORIAS[cat];
  if (!c) return '';
  return `<span class="cat ${grande ? 'cat-g' : ''}" style="--cc:${c.cor}">${selo(cat)}<span>${esc(grande ? c.nomeLongo : c.nome)}</span></span>`;
}

// ---------- faixa desenhada (com nó e pontas) ----------
export function faixaSvg(nivel, { dan = null, cls = '' } = {}) {
  const f = FAIXAS[nivel];
  if (!f) return '';
  const borda = nivel === 0 ? '#b7ad9c' : 'rgba(0,0,0,.32)';
  const n = nivel === 10 && dan ? Math.min(dan, 10) : 0;
  const passo = n > 5 ? 1.05 : 1.6;
  const listras = Array.from({ length: n }, (_, k) => `<path d="M${(33.2 + k * passo).toFixed(2)} 14.6l1.9 3.9" stroke="#d9a72c" stroke-width="${n > 5 ? 0.75 : 1}"/>`).join('');
  return `<svg class="faixa-svg ${cls}" viewBox="0 0 48 22" aria-hidden="true">
    <path d="M1 7h46v6H1z" fill="${f.cor}" stroke="${borda}" stroke-width=".7"/>
    <path d="M1 9h18M29 9h18M1 11h18M29 11h18" stroke="rgba(0,0,0,.14)" stroke-width=".45"/>
    <path d="M21.5 12.5 16.2 21l4.1.6 4-7.6z" fill="${f.cor}" stroke="${borda}" stroke-width=".7"/>
    <path d="M26 12.5l6.6 7.8-3.6 1.3-4.6-7z" fill="${f.cor}" stroke="${borda}" stroke-width=".7"/>
    ${listras}
    <path d="M19.8 5h8.4v10.2h-8.4z" fill="${f.cor}" stroke="${borda}" stroke-width=".7"/>
    <path d="M19.8 5h8.4v10.2h-8.4z" fill="rgba(0,0,0,.13)"/>
    <path d="M20.6 8.2c2.2 1.4 4.6 1.4 6.8 0" stroke="rgba(0,0,0,.25)" stroke-width=".6" fill="none"/>
  </svg>`;
}

export function faixaChip(nivel, { curto = false, dan = null } = {}) {
  const f = FAIXAS[nivel];
  if (!f) return '';
  const nome = curto ? f.nome.replace(' claro', '').replace(' escuro', ' esc.') : f.nome;
  const extra = nivel === 10 && dan ? ` · ${dan}º Dan` : '';
  return `<span class="faixa" title="${esc(f.nome)}">${faixaSvg(nivel, { dan })}<span>${esc(nome)}${extra}</span></span>`;
}

// pedacinho de faixa (inclinado), para listas compactas
export function faixaPonto(nivel) {
  const f = FAIXAS[nivel];
  if (!f) return '';
  return `<span class="ponto ${nivel === 0 ? 'ponto-branca' : ''}" title="${esc(f.nome)}" style="--fc:${f.cor}"></span>`;
}

export function barraFaixas(niveis) {
  if (!niveis.length) return '<div class="barra vazia">Sem alunos ainda</div>';
  const cont = {};
  niveis.forEach((n) => (cont[n] = (cont[n] || 0) + 1));
  const partes = Object.keys(cont)
    .map(Number)
    .sort((a, b) => a - b)
    .map((n) => `<span style="flex:${cont[n]};--fc:${FAIXAS[n].cor}" class="${n === 0 ? 'seg-branca' : ''}" title="${esc(FAIXAS[n].nome)}: ${cont[n]}"></span>`)
    .join('');
  return `<div class="barra">${partes}</div>`;
}

export function legendaFaixas(niveis) {
  const cont = {};
  niveis.forEach((n) => (cont[n] = (cont[n] || 0) + 1));
  return `<div class="legenda">${Object.keys(cont)
    .map(Number)
    .sort((a, b) => a - b)
    .map((n) => `<span>${faixaPonto(n)}${esc(FAIXAS[n].nome)} <b>${cont[n]}</b></span>`)
    .join('')}</div>`;
}

// ---------- ilustração para telas vazias: mancha de tinta + ícone ----------
const MANCHAS = [
  'M62 9c21-3 43 9 50 29 6 19-3 42-25 51-22 9-54 6-69-10C3 63 4 38 18 23 29 12 43 11 62 9z',
  'M58 6c25 0 47 14 52 35 4 20-9 40-31 47-23 8-52 2-66-14C0 59 6 33 22 19 33 10 43 6 58 6z',
];
export function ilustra(nome, cor = 'var(--verm)') {
  const m = MANCHAS[nome.length % MANCHAS.length];
  return `<svg class="ilustra" viewBox="0 0 120 100" aria-hidden="true" style="--ic:${cor}">
    <path d="${m}" class="ilu-mancha"/>
    <path d="M18 84c22 5 58 6 86-2" class="ilu-traco"/>
    <g transform="translate(34 22) scale(2.2)" class="ilu-ic">${IC[nome] || IC.info}</g>
  </svg>`;
}

export function vazio(ic, titulo, texto, botao = '') {
  return `<div class="vazio">${ilustra(ic)}<h3>${esc(titulo)}</h3><p>${esc(texto)}</p>${botao}</div>`;
}

// ---------- rostinhos desenhados (avaliação opcional) ----------
export function rosto(n) {
  const boca = { 1: 'M8 16.2c2.4-2.4 5.6-2.4 8 0', 2: 'M8.3 15h7.4', 3: 'M8 13.8c2.4 3 5.6 3 8 0' }[n];
  return `<svg class="ic rosto" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="${boca}"/><path d="M9 9.4v.8M15 9.4v.8"/></svg>`;
}

// ---------- aviso rápido ----------
let toastTimer = null;
export function toast(msg) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.innerHTML = `<span class="toast-selo"></span><span>${esc(msg)}</span>`;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

// ---------- folha que sobe de baixo ----------
export function abrirModal(html, aoMontar) {
  fecharModal(true);
  const fundo = document.createElement('div');
  fundo.className = 'modal-fundo';
  fundo.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><span class="modal-alca"></span><button class="modal-x" data-act="fechar-modal" aria-label="Fechar">${icon('x')}</button>${html}</div>`;
  fundo.addEventListener('click', (e) => {
    if (e.target === fundo) fecharModal();
  });
  document.body.appendChild(fundo);
  document.body.classList.add('com-modal');
  requestAnimationFrame(() => requestAnimationFrame(() => fundo.classList.add('aberto')));
  const modal = $('.modal', fundo);
  if (aoMontar) aoMontar(modal);
  const foco = $('[autofocus]', modal);
  if (foco) setTimeout(() => foco.focus(), 320);
  return modal;
}

export function fecharModal(instantaneo = false) {
  const abertos = $$('.modal-fundo:not(.saindo)');
  if (!abertos.length) return;
  for (const m of abertos) {
    if (instantaneo || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      m.remove();
      continue;
    }
    m.classList.add('saindo');
    m.classList.remove('aberto');
    setTimeout(() => m.remove(), 260);
  }
  if (!$$('.modal-fundo:not(.saindo)').length || instantaneo) document.body.classList.remove('com-modal');
}

export function confirmar(msg, textoOk = 'Confirmar', perigo = false) {
  return new Promise((resolve) => {
    const m = abrirModal(`
      <h3>Tem certeza?</h3>
      <p class="leve">${esc(msg)}</p>
      <div class="linha-botoes">
        <button class="btn" data-r="0">Cancelar</button>
        <button class="btn ${perigo ? 'btn-perigo' : 'btn-pri'}" data-r="1">${esc(textoOk)}</button>
      </div>`);
    m.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]');
      if (!b) return;
      fecharModal();
      resolve(b.dataset.r === '1');
    });
  });
}

export function dadosDoForm(form) {
  const fd = new FormData(form);
  const out = {};
  for (const [k, v] of fd.entries()) {
    if (k.endsWith('[]')) (out[k.slice(0, -2)] ||= []).push(v);
    else out[k] = v;
  }
  return out;
}
