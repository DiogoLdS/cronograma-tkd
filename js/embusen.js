// Poom-se desenhado: o caminho no chão (embusen) com cada movimento aceso, um de cada vez.
// Coordenadas esquemáticas: x = esquerda(-)/direita(+), y = para a frente; F = para onde o aluno está virado.
// N = frente (onde estava a banca no Jumbi), L = direita, O = esquerda, S = costas.
// Só entram aqui os poom-ses já conferidos movimento por movimento.

const P = (x, y, f) => ({ x, y, f });

// Linhas do desenho no chão (王: três linhas deitadas e uma em pé)
const WANG = [
  [[-2.3, 0], [2.3, 0]],
  [[-2.3, 1], [2.3, 1]],
  [[-2.3, 2], [2.3, 2]],
  [[0, 0], [0, 2]],
];

export const EMBUSEN = {
  teguk1: {
    linhas: WANG,
    pos: [
      P(-1, 0, 'O'), P(-2, 0, 'O'), P(1, 0, 'L'), P(2, 0, 'L'),
      P(0, 1, 'N'), P(0, 1, 'N'),
      P(1, 1, 'L'), P(2, 1, 'L'), P(-1, 1, 'O'), P(-2, 1, 'O'),
      P(0, 2, 'N'), P(0, 2, 'N'),
      P(-1, 2, 'O'), P(-1.5, 2, 'O'), P(-2, 2, 'O'),
      P(1, 2, 'L'), P(1.5, 2, 'L'), P(2, 2, 'L'),
      P(0, 1, 'S'), P(0, 0, 'S'),
    ],
  },
  teguk2: {
    linhas: WANG,
    pos: [
      P(-1, 0, 'O'), P(-2, 0, 'O'), P(1, 0, 'L'), P(2, 0, 'L'),
      P(0, 0.5, 'N'), P(0, 1, 'N'),
      P(-1, 1, 'O'), P(-1.5, 1, 'O'), P(-2, 1, 'O'),
      P(1, 1, 'L'), P(1.5, 1, 'L'), P(2, 1, 'L'),
      P(0, 1.5, 'N'), P(0, 2, 'N'),
      P(1, 2, 'L'), P(-1, 2, 'O'),
      P(0, 1.65, 'S'), P(0, 1.4, 'S'), P(0, 1.15, 'S'), P(0, 0.9, 'S'), P(0, 0.65, 'S'), P(0, 0.4, 'S'), P(0, 0.15, 'S'),
    ],
  },
};

// Faixas coloridas (desenho esquemático: confere com o jeito da sua escola)
const GONG = [
  [[-2.3, 0], [2.3, 0]],
  [[-2.3, 2], [2.3, 2]],
  [[0, 0], [0, 2]],
];
const MAIS = {
  jung_so_namu: { linhas: GONG, pos: [P(-1, 0, 'O'), P(-2, 0, 'O'), P(1, 0, 'L'), P(2, 0, 'L'), P(0, 0.5, 'N'), P(0, 0.9, 'N'), P(0, 1.3, 'N'), P(0, 1.7, 'N'), P(0, 2, 'N'), P(-1, 2, 'O'), P(-2, 2, 'O'), P(1, 2, 'L'), P(2, 2, 'L'), P(0, 1.6, 'S'), P(0, 1.3, 'S'), P(0, 1, 'S'), P(0, 0.7, 'S'), P(0, 0.4, 'S'), P(-1, 0, 'O'), P(-2, 0, 'O'), P(1, 0, 'L'), P(2, 0, 'L')] },
  teguk3: { linhas: WANG, pos: [P(-1, 0, 'O'), P(-1.5, 0, 'O'), P(-2, 0, 'O'), P(1, 0, 'L'), P(1.5, 0, 'L'), P(2, 0, 'L'), P(0, 0.5, 'N'), P(0, 1, 'N'), P(-1, 1, 'O'), P(-1.2, 1, 'O'), P(1, 1, 'L'), P(1.2, 1, 'L'), P(0, 1.5, 'N'), P(0, 2, 'N'), P(-1, 2, 'O'), P(-1.5, 2, 'O'), P(-2, 2, 'O'), P(1, 2, 'L'), P(1.5, 2, 'L'), P(2, 2, 'L'), P(0, 1.5, 'S'), P(0, 1.5, 'S'), P(0, 1, 'S'), P(0, 1, 'S'), P(0, 0.75, 'S'), P(0, 0.5, 'S'), P(0, 0.5, 'S'), P(0, 0.25, 'S'), P(0, 0, 'S'), P(0, 0, 'S')] },
  teguk4: { linhas: WANG, pos: [P(-1, 0, 'O'), P(-2, 0, 'O'), P(1, 0, 'L'), P(2, 0, 'L'), P(0, 0.4, 'N'), P(0, 0.55, 'N'), P(0, 0.7, 'N'), P(0, 0.8, 'N'), P(0, 0.9, 'N'), P(0, 1, 'N'), P(-1, 1, 'O'), P(-1.3, 1, 'O'), P(-1, 1, 'O'), P(1, 1, 'L'), P(1.3, 1, 'L'), P(1, 1, 'L'), P(0, 1.5, 'N'), P(0, 1.75, 'N'), P(0, 2, 'N'), P(-1, 2, 'O'), P(-1, 2, 'O'), P(1, 2, 'L'), P(1, 2, 'L'), P(0, 1.5, 'S'), P(0, 1.5, 'S'), P(0, 1, 'S'), P(0, 1, 'S')] },
  teguk5: { linhas: WANG, pos: [P(-1, 0, 'O'), P(-0.8, 0, 'O'), P(1, 0, 'L'), P(0.8, 0, 'L'), P(0, 0.3, 'N'), P(0, 0.3, 'N'), P(0, 0.45, 'N'), P(0, 0.6, 'N'), P(0, 0.6, 'N'), P(0, 0.75, 'N'), P(0, 0.85, 'N'), P(0, 0.85, 'N'), P(0, 1, 'N'), P(-1, 1, 'O'), P(-1.6, 1, 'O'), P(1, 1, 'L'), P(1.6, 1, 'L'), P(0, 1.4, 'N'), P(0, 1.4, 'N'), P(0, 1.7, 'N'), P(0, 2, 'N'), P(0, 2, 'N'), P(-1, 2, 'O'), P(-1.5, 2, 'O'), P(-2, 2, 'O'), P(1, 2, 'L'), P(1.5, 2, 'L'), P(2, 2, 'L'), P(0, 1.5, 'S'), P(0, 1.5, 'S'), P(0, 1.2, 'S'), P(0, 0.9, 'S')] },
  teguk6: { linhas: WANG, pos: [P(-1, 0, 'O'), P(-1.4, 0, 'O'), P(-1, 0, 'O'), P(1, 0, 'L'), P(1.4, 0, 'L'), P(1, 0, 'L'), P(0, 0.6, 'N'), P(0, 0.85, 'N'), P(-1, 1, 'O'), P(-1, 1, 'O'), P(-1.5, 1, 'O'), P(-2, 1, 'O'), P(1, 1, 'L'), P(1, 1, 'L'), P(1.5, 1, 'L'), P(2, 1, 'L'), P(0, 1.3, 'N'), P(0, 1.7, 'N'), P(0, 1.9, 'N'), P(1, 2, 'L'), P(1.4, 2, 'L'), P(1, 2, 'L'), P(-1, 2, 'O'), P(-1.4, 2, 'O'), P(-1, 2, 'O'), P(0, 1.7, 'N'), P(0, 1.4, 'N'), P(0, 1.05, 'N'), P(0, 1.05, 'N'), P(0, 0.7, 'N'), P(0, 0.7, 'N')] },
  teguk7: { linhas: WANG, pos: [P(-1, 0, 'O'), P(-1.3, 0, 'O'), P(-1, 0, 'O'), P(1, 0, 'L'), P(1.3, 0, 'L'), P(1, 0, 'L'), P(0, 0.5, 'N'), P(0, 1, 'N'), P(-1, 1, 'O'), P(-1, 1, 'O'), P(1, 1, 'L'), P(1, 1, 'L'), P(0, 1, 'N'), P(0, 1.4, 'N'), P(0, 1.8, 'N'), P(-1, 2, 'O'), P(-1.4, 2, 'O'), P(-1.8, 2, 'O'), P(-1.4, 2, 'O'), P(1, 2, 'L'), P(1.4, 2, 'L'), P(1.8, 2, 'L'), P(1.4, 2, 'L'), P(0, 1.6, 'S'), P(0, 1.45, 'S'), P(0, 1.3, 'S'), P(0, 1, 'S'), P(0, 0.85, 'S'), P(0, 0.7, 'S'), P(0, 0.4, 'S'), P(0, 0.2, 'S')] },
};
Object.assign(EMBUSEN, MAIS);

export const LADO = { N: 'para a frente', L: 'para a direita', O: 'para a esquerda', S: 'para trás' };
const ANG = { N: 0, L: 90, S: 180, O: 270 };

const U = 62; // pixels por passo
const X0 = 2.7;
const Y0 = 2.45;
const px = (x) => ((x + X0) * U).toFixed(1);
const py = (y) => ((Y0 - y) * U).toFixed(1);

export function temDesenho(id, movs) {
  return !!EMBUSEN[id] && EMBUSEN[id].pos.length === movs.length;
}

// SVG do caminho; o movimento atual é ligado depois por atualizar()
export function desenhoSvg(id) {
  const e = EMBUSEN[id];
  const w = (X0 * 2 * U).toFixed(0);
  const h = ((Y0 + 0.5) * U).toFixed(0);
  const linhas = e.linhas.map(([[x1, y1], [x2, y2]]) => `<path class="em-chao" d="M${px(x1)} ${py(y1)} L${px(x2)} ${py(y2)}"/>`).join('');
  const pontos = e.pos.map((p, i) => `<circle class="em-ponto" data-i="${i}" cx="${px(p.x)}" cy="${py(p.y)}" r="5"/>`).join('');
  return `<svg class="em-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Desenho do poom-se no chão">
    <defs><filter id="em-tinta" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></defs>
    <g filter="url(#em-tinta)">${linhas}</g>
    <text class="em-frente" x="${px(0)}" y="14" text-anchor="middle">FRENTE</text>
    <path class="em-feito" d=""/>
    <path class="em-novo" d="" pathLength="1"/>
    ${pontos}
    <g class="em-inicio" transform="translate(${px(0)} ${py(0)})"><circle r="9"/><text y="4" text-anchor="middle">준</text></g>
    <g class="em-eu" style="transform:translate(${px(0)}px,${py(0)}px)"><g class="em-rot"><path d="M0 -21 L9 -6 L-9 -6 Z"/><circle r="11"/></g><text class="em-num" y="4" text-anchor="middle"></text></g>
    <g class="em-kihap" style="transform:translate(${px(0)}px,${py(0)}px)"><circle r="16"/><circle r="26"/><text y="-30" text-anchor="middle">기합</text></g>
  </svg>`;
}

// Liga o movimento i (-1 = posição de Jumbi)
export function atualizar(svg, id, i, movs) {
  const e = EMBUSEN[id];
  const p = i >= 0 ? e.pos[i] : P(0, 0, 'N');
  const eu = svg.querySelector('.em-eu');
  eu.style.transform = `translate(${px(p.x)}px,${py(p.y)}px)`;
  // gira pelo caminho mais curto
  const rot = eu.querySelector('.em-rot');
  const antes = Number(rot.dataset.ang || 0);
  let delta = ((ANG[p.f] - antes) % 360 + 540) % 360 - 180;
  if (delta === -180 && i >= 0) delta = 180;
  rot.dataset.ang = antes + delta;
  rot.style.transform = `rotate(${antes + delta}deg)`;
  eu.querySelector('.em-num').textContent = i >= 0 ? String(movs[i].n).split(/[-/]/)[0] : '';
  const feitos = [P(0, 0, 'N'), ...e.pos.slice(0, i + 1)];
  const caminho = (lista) => lista.map((q, k) => `${k ? 'L' : 'M'}${px(q.x)} ${py(q.y)}`).join(' ');
  svg.querySelector('.em-feito').setAttribute('d', feitos.length > 2 ? caminho(feitos.slice(0, -1)) : '');
  const novo = svg.querySelector('.em-novo');
  novo.setAttribute('d', feitos.length > 1 ? caminho(feitos.slice(-2)) : '');
  novo.classList.remove('traca');
  void novo.getBoundingClientRect();
  novo.classList.add('traca');
  svg.querySelectorAll('.em-ponto').forEach((c) => c.classList.toggle('on', Number(c.dataset.i) <= i));
  const k = svg.querySelector('.em-kihap');
  k.style.transform = `translate(${px(p.x)}px,${py(p.y)}px)`;
  k.classList.remove('on');
  if (i >= 0 && movs[i].k) requestAnimationFrame(() => k.classList.add('on'));
}
