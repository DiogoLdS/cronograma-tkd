// Cronômetro de rounds / circuito, com bip e tela sempre acesa.
import { esc, icon } from './ui.js';

export const PRESETS = [
  { id: 'tabata', nome: 'Tabata', trabalho: 20, descanso: 10, rounds: 8, prep: 10 },
  { id: 'circuito', nome: 'Circuito (5 estações × 3)', trabalho: 60, descanso: 15, rounds: 15, prep: 10 },
  { id: 'luta', nome: 'Luta (rounds)', trabalho: 90, descanso: 30, rounds: 3, prep: 10 },
  { id: 'luta-kids', nome: 'Luta crianças', trabalho: 45, descanso: 30, rounds: 4, prep: 10 },
  { id: 'alongamento', nome: 'Alongamento', trabalho: 30, descanso: 10, rounds: 10, prep: 5 },
];

let ctx = null;
function bip(freq = 880, dur = 0.15, vol = 0.4) {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    o.type = 'square';
    g.gain.value = vol;
    o.connect(g).connect(ctx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.stop(ctx.currentTime + dur + 0.02);
  } catch {}
  if (navigator.vibrate) navigator.vibrate(dur > 0.3 ? 400 : 80);
}

let estado = null;
let intervalo = null;
let wakeLock = null;

function mmss(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function telaTimer(cfgSalva) {
  const cfg = cfgSalva || PRESETS[0];
  return `
  <section class="timer" id="timer">
    <div class="presets stagger">${PRESETS.map((p) => `<button class="preset ${p.id === cfg.id ? 'on' : ''}" data-act="timer-preset" data-id="${p.id}"><b>${esc(p.nome)}</b><small>${p.trabalho}s · ${p.descanso}s · ${p.rounds}×</small></button>`).join('')}</div>
    <div class="relogio" id="relogio" data-fase="">
      <svg class="anel" viewBox="0 0 220 220" aria-hidden="true">
        <circle class="anel-fundo" cx="110" cy="110" r="96" pathLength="100"/>
        <circle class="anel-prog" id="anel" cx="110" cy="110" r="96" pathLength="100" style="--p:1"/>
      </svg>
      <div class="rel-centro">
        <div class="rel-fase" id="rel-fase">Pronto</div>
        <div class="rel-tempo" id="rel-tempo">${mmss(cfg.trabalho)}</div>
        <div class="rel-round" id="rel-round">Round 1 de ${cfg.rounds}</div>
      </div>
    </div>
    <div class="linha-botoes">
      <button class="btn btn-acento" data-act="timer-play" id="btn-play">${icon('play')}<span>Começar</span></button>
      <button class="btn" data-act="timer-reset">${icon('zerar')}<span>Zerar</span></button>
    </div>
    <details class="card ajustar"><summary>${icon('ajustes')}<span>Ajustar os tempos</span>${icon('baixo', 'abre')}</summary>
      <form class="timer-cfg" data-form="timer-cfg">
        <label>Trabalho<input type="number" name="trabalho" min="5" max="900" value="${cfg.trabalho}"><small>seg</small></label>
        <label>Descanso<input type="number" name="descanso" min="0" max="900" value="${cfg.descanso}"><small>seg</small></label>
        <label>Rounds<input type="number" name="rounds" min="1" max="60" value="${cfg.rounds}"></label>
        <label>Preparar<input type="number" name="prep" min="0" max="60" value="${cfg.prep}"><small>seg</small></label>
      </form>
    </details>
    <p class="dica">A tela fica acesa enquanto o cronômetro roda. Bip nos 3 últimos segundos e em cada troca.</p>
  </section>`;
}

function lerCfg() {
  const f = document.querySelector('[data-form="timer-cfg"]');
  const n = (k, d) => Math.max(0, Number(f?.elements[k]?.value) || d);
  return { trabalho: n('trabalho', 20) || 20, descanso: n('descanso', 10), rounds: n('rounds', 8) || 1, prep: n('prep', 10) };
}

function pintar() {
  const fase = document.getElementById('rel-fase');
  if (!fase || !estado) return;
  const rel = document.getElementById('relogio');
  const nomes = { prep: 'Prepara', trabalho: 'Vai!', descanso: 'Descansa', fim: 'Fim!', pausa: 'Pausado' };
  fase.textContent = estado.pausado ? nomes.pausa : nomes[estado.fase];
  document.getElementById('rel-tempo').textContent = mmss(estado.restante);
  document.getElementById('rel-round').textContent = `Round ${Math.max(1, estado.round)} de ${estado.cfg.rounds}`;
  rel.dataset.fase = estado.fase;
  rel.classList.toggle('pausado', !!estado.pausado);
  const total = { prep: estado.cfg.prep, trabalho: estado.cfg.trabalho, descanso: estado.cfg.descanso }[estado.fase] || 1;
  document.getElementById('anel')?.style.setProperty('--p', estado.fase === 'fim' ? 0 : Math.max(0, estado.restante / total).toFixed(3));
  const b = document.getElementById('btn-play');
  if (b) b.innerHTML = estado.fase === 'fim' ? `${icon('zerar')}<span>De novo</span>` : estado.pausado ? `${icon('play')}<span>Continuar</span>` : `${icon('pausa')}<span>Pausar</span>`;
}

async function acordar(on) {
  try {
    if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {}
}

function tick() {
  if (!estado || estado.pausado) return;
  const agora = Date.now();
  estado.restante -= (agora - estado.ultimo) / 1000;
  estado.ultimo = agora;
  const seg = Math.ceil(estado.restante);
  if (seg !== estado.ultSeg) {
    estado.ultSeg = seg;
    if (seg <= 3 && seg > 0) bip(660, 0.1, 0.3);
  }
  if (estado.restante <= 0) {
    const c = estado.cfg;
    if (estado.fase === 'prep' || estado.fase === 'descanso') {
      estado.fase = 'trabalho';
      estado.round++;
      estado.restante = c.trabalho;
      bip(1046, 0.45);
    } else if (estado.fase === 'trabalho') {
      if (estado.round >= c.rounds) {
        estado.fase = 'fim';
        estado.restante = 0;
        bip(523, 0.8);
        parar(false);
      } else if (c.descanso > 0) {
        estado.fase = 'descanso';
        estado.restante = c.descanso;
        bip(440, 0.45);
      } else {
        estado.round++;
        estado.restante = c.trabalho;
        bip(1046, 0.45);
      }
    }
  }
  pintar();
}

function parar(limpar = true) {
  clearInterval(intervalo);
  intervalo = null;
  acordar(false);
  if (limpar) estado = null;
}

export function timerPlay() {
  if (!estado || estado.fase === 'fim') {
    const cfg = lerCfg();
    estado = { cfg, fase: cfg.prep > 0 ? 'prep' : 'trabalho', round: cfg.prep > 0 ? 0 : 1, restante: cfg.prep > 0 ? cfg.prep : cfg.trabalho, ultimo: Date.now(), pausado: false };
    bip(880, 0.08, 0.2);
    clearInterval(intervalo);
    intervalo = setInterval(tick, 200);
    acordar(true);
  } else {
    estado.pausado = !estado.pausado;
    estado.ultimo = Date.now();
    acordar(!estado.pausado);
  }
  pintar();
}

export function timerReset() {
  parar(true);
  const cfg = lerCfg();
  const fase = document.getElementById('rel-fase');
  if (!fase) return;
  fase.textContent = 'Pronto';
  document.getElementById('rel-tempo').textContent = mmss(cfg.trabalho);
  document.getElementById('rel-round').textContent = `Round 1 de ${cfg.rounds}`;
  document.getElementById('relogio').dataset.fase = '';
  document.getElementById('relogio').classList.remove('pausado');
  document.getElementById('anel')?.style.setProperty('--p', 1);
  document.getElementById('btn-play').innerHTML = `${icon('play')}<span>Começar</span>`;
}

export function timerSaiu() {
  parar(true);
}
