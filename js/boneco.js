// Bonequinho de tinta que faz cada técnica do currículo, de lado.
// Cada técnica (lida em js/data/tecnicas.js) vira uma sequência de poses: base → carrega → golpe
// (com marca de impacto) → volta. Ângulos em graus: 0 = para baixo, 90 = para a frente, 180 = para cima.
// Braço "a" e perna "c" ficam do lado de quem olha (tinta forte); "b" e "d" do outro lado (tinta clara).
import { explicar } from './data/tecnicas.js';

const L = { tronco: 27, pescoco: 3, cabeca: 8, braco: 14, antebraco: 13.5, coxa: 22, canela: 22, pe: 7.5 };
const rad = (g) => (g * Math.PI) / 180;
const dir = (g) => [Math.sin(rad(g)), Math.cos(rad(g))];
const NS = 'http://www.w3.org/2000/svg';

// ---------- poses ----------
const CINTURA = [-45, 40];
const PRONTO = { x: 0, lift: 0, vira: 1, t: 0, a: [18, 70], b: [14, 66], ma: 'p', mb: 'p', c: [3, 0, 90], d: [-3, 0, 90], zc: 0 };
const PERNAS_GUARDA_T = { c: [-20, -10, 75], d: [22, 4, 90] }; // perna de trás do lado de quem olha
const PERNAS_GUARDA_F = { c: [22, 4, 90], d: [-20, -10, 75] }; // perna da frente do lado de quem olha
const GUARDA_T = { ...PRONTO, t: 6, a: [25, 155], b: [45, 150], ...PERNAS_GUARDA_T };
const GUARDA_F = { ...PRONTO, t: 6, a: [45, 150], b: [25, 155], ...PERNAS_GUARDA_F };
const APOIO = [5, 0, 90];
const ENCOLHIDA = [78, -78, 40]; // perna de apoio recolhida no salto

function pernasDaBase(base, frentePerto) {
  const f = (frente, tras) => (frentePerto ? { c: frente, d: tras } : { c: tras, d: frente });
  switch (base) {
    case 'apkubi': return f([50, 4, 90], [-36, -36, 62]);
    case 'tuitkubi': return f([30, 18, 90], [18, -28, 60]);
    case 'jutchum': return { c: [40, -12, 90], d: [36, -14, 90] };
    case 'moa': return { c: [1, 0, 90], d: [-1, 0, 90] };
    case 'hakdari': return { c: [62, -62, 30], d: [10, -6, 90] };
    default: return { c: [4, 0, 90], d: [-4, 0, 90] }; // narani / sem base
  }
}

// ---------- sequência ----------
class Seq {
  constructor(inicio) {
    this.k = [{ p: { ...inicio }, dur: 0 }];
    this.cur = { ...inicio };
  }
  to(over, dur, o = {}) {
    const p = { ...this.cur, ...over };
    this.k.push({ p, dur, ease: o.ease || 'io', bate: o.bate || null, rastro: o.rastro || null });
    this.cur = p;
    return this;
  }
  hold(dur) { return this.to({}, dur); }
}

// ---------- chutes ----------
const CH = {
  ap: { cam: { c: [100, 12, 70], t: -2 }, ext: { c: [86, 86, 160], t: -8 } },
  bandal: { cam: { c: [90, -25, 55], t: -8 }, ext: { c: [86, 86, 100], t: -14 } },
  dolio: { cam: { c: [96, -50, 40], t: -14 }, ext: { c: [96, 96, 105], t: -24 } },
  iop: { cam: { c: [108, -62, 20], t: -28 }, ext: { c: [92, 92, 8], t: -48 } },
  miro: { cam: { c: [104, 0, 80], t: -6 }, ext: { c: [88, 86, 175], t: -12 }, avanca: 6 },
  rurio: { cam: { c: [108, -62, 20], t: -28 }, ext: { c: [114, 114, 40], t: -40 }, gancho: { c: [104, 35, 70], t: -40 } },
  nerio: { cam: { c: [168, 168, 250], t: -14 }, ext: { c: [100, 100, 160], t: -6 }, fim: { c: [45, 40, 100], t: 0 } },
  apoligui: { cam: { c: [155, 155, 230], t: -3 }, sem: true },
  pitro: { cam: { c: [95, -30, 60], t: 8 }, ext: { c: [76, 76, 140], t: 12, zc: -0.8 } },
  an: { arco: 1 },
  bakat: { arco: -1 },
  pyojok: { arco: 1, alvo: true },
};
CH.chute = CH.dolio;
CH.gongjung = CH.dolio;

function chute(s, tc, o) {
  const m = tc.mods;
  const id = tc.id;
  const noAr = m.has('tuio') || m.has('modum') || m.has('dubal') || ['nare', 'gaui', 'ilja', 'gongjung'].includes(id) || (m.has('sebom') && m.has('tuio'));
  const meiaVolta = id === 'tuit' || (m.has('mondolio') && ['iop', 'rurio', 'tuit'].includes(id));
  const giroInteiro = (m.has('mondolio') && !meiaVolta) || m.has('bandero');
  const guarda = m.has('apbal') || m.has('jajun') || m.has('duiro') ? GUARDA_F : GUARDA_T;
  const L0 = noAr ? 16 : 0;
  const sup = noAr ? { d: ENCOLHIDA } : { d: APOIO };

  // 1. deslocamento antes
  if (o.primeiro) s.to({ ...guarda }, 0).hold(160);
  else if (!o.vemDoAr) s.to({ ...guarda, x: s.cur.x, lift: 0, vira: 1 }, 240);
  if (m.has('bacuo')) {
    if (o.primeiro) s.to({ ...GUARDA_F }, 0);
    s.to({ lift: 7, c: [6, 0, 90], d: [6, 0, 90] }, 130).to({ lift: 0, ...PERNAS_GUARDA_T }, 130);
  }
  for (const k of ['cro', 'rangorun', 'nagamio', 'gatchin']) if (m.has(k)) { s.to({ x: s.cur.x + 6, d: [28, 6, 90] }, 150).to({ x: s.cur.x + 6, ...PERNAS_GUARDA_T }, 150); break; }
  if (m.has('micro')) s.to({ x: s.cur.x + 8 }, 220);
  if (m.has('murmio') || m.has('duiro')) s.to({ x: s.cur.x - 6, c: [-28, -14, 75] }, 150).to({ x: s.cur.x - 6, ...(guarda === GUARDA_F ? PERNAS_GUARDA_F : PERNAS_GUARDA_T) }, 150);
  if (m.has('jajun')) s.to({ x: s.cur.x + 8, d: [10, 2, 90], lift: 3 }, 150).to({ lift: 0 }, 60);

  // 2. salto (agacha e sobe)
  if (noAr) {
    if (m.has('modum')) s.to({ c: [30, -30, 90], d: [30, -30, 90], t: 10 }, 160);
    else s.to({ c: [28, -22, 90], d: [30, -26, 90], t: 10 }, 150);
    if (m.has('dubal')) s.to({ lift: 14, d: [100, 15, 70], c: [20, -40, 60], t: 0 }, 150).to({ lift: 18, d: ENCOLHIDA }, 110);
  }

  // 3. giro
  if (giroInteiro) s.to({ vira: 0.08, t: 8, ...sup, lift: L0 }, 130).to({ vira: -1 }, 100).to({ vira: -0.08 }, 100).to({ vira: 1 }, 110);

  const vezes = m.has('sebom') ? 3 : m.has('kodup') ? 2 : 1;
  const imp = (perna = 'c') => ({ ease: 'out', bate: perna, rastro: perna });

  if (meiaVolta) {
    const ext = id === 'rurio' ? { c: [-114, -114, -40], t: 38 } : { c: [-92, -92, id === 'tuit' ? -10 : -6], t: id === 'tuit' ? 40 : 48 };
    s.to({ vira: 0.06, t: 10, c: [30, -40, 60], ...sup, lift: L0 }, 160).to({ vira: -1, c: [70, -70, 10], t: 25, lift: L0 + 4 }, 120);
    for (let i = 0; i < vezes; i++) {
      if (id === 'rurio') s.to(ext, 110, { rastro: 'c' }).to({ c: [-104, -35, -70] }, 110, imp());
      else s.to({ ...ext, lift: L0 + 4 }, 120, imp());
      s.hold(110);
      if (i < vezes - 1) s.to({ c: [70, -70, 10] }, 130);
    }
    s.to({ c: [60, -60, 30] }, 140);
    if (!o.semPouso) s.to({ vira: 0.06, lift: 0 }, 150).to({ ...guarda, x: s.cur.x, vira: 1 }, 200);
    else s.to({ vira: 1 }, 220);
    return;
  }

  if (CH[id]?.arco) {
    const k = CH[id];
    const alvo = k.alvo ? { b: [92, 92], mb: 'm' } : {};
    s.to({ c: [40, 40, 110], zc: k.arco, ...sup, lift: L0, ...alvo }, 160)
      .to({ c: [k.alvo ? 122 : 150, k.alvo ? 122 : 150, 200], zc: 0, lift: L0 + 3 }, 150, imp())
      .to({ c: [70, 70, 120], zc: -k.arco }, 150, { rastro: 'c' })
      .to({ c: [30, 10, 90], zc: 0, lift: 0 }, 150);
    if (!o.semPouso) s.to({ ...guarda, x: s.cur.x, mb: 'p' }, 220);
    return;
  }

  if (id === 'nare' || (m.has('sebom') && noAr)) {
    const k = id === 'nare' ? CH.dolio : CH[id] || CH.dolio;
    const pernas = id === 'nare' ? ['c', 'd'] : ['c', 'd', 'c'];
    s.to({ ...k.cam, d: ENCOLHIDA, lift: 18 }, 150);
    for (const p of pernas) {
      const ext = { c: p === 'c' ? k.ext.c : ENCOLHIDA, d: p === 'd' ? k.ext.c : ENCOLHIDA, t: k.ext.t, lift: 22 };
      s.to(ext, 120, imp(p)).hold(70);
    }
    s.to({ c: [40, -40, 90], d: [30, -30, 90], lift: 0 }, 180).to({ ...guarda, x: s.cur.x }, 200);
    return;
  }

  if (id === 'gaui') {
    s.to({ c: [70, -40, 60], d: [-40, -60, 40], lift: 16 }, 150)
      .to({ c: [88, 88, 160], d: [-82, -82, -20], lift: 20 }, 130, imp())
      .hold(120).to({ c: [30, -30, 90], d: [20, -30, 90], lift: 0 }, 200).to({ ...guarda, x: s.cur.x }, 200);
    return;
  }
  if (id === 'ilja') {
    s.to({ c: [108, -62, 20], d: [70, -90, 20], lift: 20, x: s.cur.x + 6, t: -40 }, 170)
      .to({ c: [92, 92, 8], lift: 26, x: s.cur.x + 12, t: -68 }, 140, imp())
      .hold(120).to({ c: [30, -30, 90], d: [20, -30, 90], lift: 0, t: 6 }, 220).to({ ...guarda, x: s.cur.x }, 200);
    return;
  }

  const k = CH[id] || CH.dolio;
  s.to({ ...k.cam, ...sup, lift: L0 + (noAr ? 2 : 0) }, k.sem ? 320 : 180);
  if (k.sem) {
    s.hold(160).to({ c: [20, 10, 90], t: 0 }, 260);
    if (!o.semPouso) s.to({ ...guarda, x: s.cur.x }, 200);
    return;
  }
  for (let i = 0; i < vezes; i++) {
    const avanca = k.avanca ? { x: s.cur.x + k.avanca } : {};
    if (k.gancho) s.to({ ...k.ext, lift: L0 + 4 }, 110, { rastro: 'c' }).to({ ...k.gancho, lift: L0 + 4 }, 110, imp());
    else s.to({ ...k.ext, ...avanca, lift: L0 + 4 }, id === 'nerio' ? 150 : 120, imp());
    s.hold(id === 'nerio' ? 60 : 110);
    if (i < vezes - 1) s.to({ ...k.cam, lift: L0 + 2 }, 140);
  }
  if (k.fim) s.to({ ...k.fim, lift: 0 }, 150);
  else s.to({ ...k.cam, lift: noAr ? 8 : 0 }, 150);
  if (!o.semPouso) s.to({ ...guarda, x: s.cur.x, lift: 0 }, 220);
}

// ---------- técnicas de mão ----------
function braços(tc) {
  const a = tc.altura;
  const d = tc.dir;
  const m = tc.mmao;
  switch (tc.id) {
    case 'jirgui': {
      const fim = m.has('jetchio') ? [55, 150] : m.has('dolio') ? [92, 128] : a === 'olgul' ? [112, 112] : [82, 82];
      return { pre: { a: m.has('dolio') ? [-75, 20] : CINTURA, b: [82, 82] }, fim: { a: fim, b: CINTURA } };
    }
    case 'maki':
      if (tc.arma === 'sonnal2') return { pre: { a: [-70, 172], b: [-50, 60] }, fim: { a: [45, 165], b: [42, 95] } };
      if (a === 'are') return { pre: { a: [140, -40], b: [55, 40] }, fim: { a: [35, 30], b: CINTURA } };
      if (a === 'olgul') return { pre: { a: [35, 60], b: [150, -30] }, fim: { a: [160, 100], b: CINTURA } };
      if (d === 'bakat' || d === 'iop') return { pre: { a: [15, 115], b: [70, 80] }, fim: { a: [42, 165], b: CINTURA } };
      return { pre: { a: [-80, 172], b: [70, 80] }, fim: { a: [42, 165], b: CINTURA } };
    case 'tchigui':
      if (tc.arma === 'palkub') return { pre: { a: [30, -60], b: [60, 170] }, fim: { a: [90, -80], b: [70, -55] } };
      if (tc.arma === 'dungjumok') return { pre: { a: [130, -50], b: [80, 85] }, fim: { a: [108, 118], b: CINTURA } };
      if (d === 'an') return { pre: { a: [-95, 175], b: [80, 85] }, fim: { a: [98, 92], b: CINTURA } };
      return { pre: { a: [140, -40], b: [80, 85] }, fim: { a: [95, 95], b: CINTURA } };
    case 'kaljebi': return { pre: { a: CINTURA, b: [82, 82] }, fim: { a: [98, 98], b: CINTURA } };
    case 'tok': return { pre: { a: CINTURA, b: [82, 82] }, fim: { a: [70, 140], b: CINTURA } };
    case 'kokki': return { pre: { a: [100, 100], b: [100, 100] }, fim: { a: [55, 15], b: [55, 15] }, joelho: true };
    case 'kumgang': return { pre: { a: [35, 60], b: [140, -40] }, fim: { a: [160, 100], b: [35, 30] } };
    case 'kundol': return { pre: { a: [60, -70], b: [60, -70] }, fim: { a: [90, -85], b: [-88, 85] } };
    default: return { pre: { a: CINTURA, b: [82, 82] }, fim: { a: [82, 82], b: CINTURA } };
  }
}

function mao(s, tc, o) {
  const barô = tc.mmao.has('baro');
  const pernas = pernasDaBase(tc.base, !barô);
  const br = braços(tc);
  const aberta = ['sonnal1', 'sonnal2', 'batang', 'agui'].includes(tc.arma) || tc.id === 'kaljebi';
  const mao2 = tc.arma === 'sonnal2' ? 'm' : 'p';
  if (o.primeiro) s.to({ ...PRONTO }, 0).hold(200);
  s.to({ ...pernas, ...br.pre, t: tc.base === 'tuitkubi' ? -4 : 0, ma: aberta ? 'm' : 'p', mb: mao2, x: s.cur.x, lift: 0, vira: 1, zc: 0 }, 380);
  if (br.joelho) {
    s.to({ ...br.fim, c: [105, -10, 60], d: [6, 0, 90] }, 170, { ease: 'out', bate: 'jc' }).hold(320).to({ ...pernas, ...br.pre }, 260);
    return;
  }
  s.to(br.fim, 170, { ease: 'out', bate: 'a', rastro: 'a' }).hold(260);
  const n = tc.mmao.has('sebom') ? 3 : tc.mmao.has('dubon') ? 2 : 1;
  for (let i = 1; i < n; i++) {
    const vez = i % 2 === 1;
    s.to({ a: vez ? CINTURA : br.fim.a, b: vez ? br.fim.a : CINTURA }, 160, { ease: 'out', bate: vez ? 'b' : 'a', rastro: vez ? 'b' : 'a' }).hold(200);
  }
  s.hold(160);
}

function passo(s, tc, o) {
  const m = tc.mods;
  if (o.primeiro) s.to({ ...GUARDA_T }, 0).hold(200);
  const frente = () => s.to({ x: s.cur.x + 7, d: [30, 6, 90] }, 160).to({ x: s.cur.x + 7, ...PERNAS_GUARDA_T }, 160).hold(120);
  const tras = () => s.to({ x: s.cur.x - 7, c: [-30, -14, 75] }, 160).to({ x: s.cur.x - 7, ...PERNAS_GUARDA_T }, 160).hold(120);
  if (m.has('bacuo')) {
    s.to({ lift: 7, c: [6, 0, 90], d: [6, 0, 90] }, 140).to({ lift: 0, ...PERNAS_GUARDA_F, a: [45, 150], b: [25, 155] }, 140).hold(220)
      .to({ lift: 7, c: [6, 0, 90], d: [6, 0, 90] }, 140).to({ lift: 0, ...PERNAS_GUARDA_T, a: [25, 155], b: [45, 150] }, 140).hold(160);
  }
  if (m.has('micro')) s.to({ x: s.cur.x + 9 }, 260).hold(120).to({ x: s.cur.x - 9 }, 260).hold(120);
  if (m.has('nagamio') || m.has('cro') || m.has('rangorun') || m.has('gatchin')) { frente(); frente(); }
  if (m.has('murmio')) { tras(); tras(); }
}

// Monta a sequência inteira de uma técnica (com as combinações) e o que acontece em cada instante
const compiladas = new Map();
export function compilar(nome) {
  if (compiladas.has(nome)) return compiladas.get(nome);
  const e = explicar(nome);
  if (!e?.anim?.length) return null;
  const tcs = e.anim;
  const s = new Seq(tcs[0].tipo === 'mao' ? PRONTO : tcs[0].mods?.has('apbal') || tcs[0].mods?.has('jajun') || tcs[0].mods?.has('duiro') || tcs[0].mods?.has('bacuo') ? GUARDA_F : GUARDA_T);
  let vemDoAr = false;
  tcs.forEach((tc, i) => {
    const prox = tcs[i + 1];
    const semPouso = tc.tipo === 'chute' && prox?.tipo === 'chute' && (tc.mods.has('soko') || prox.mods.has('soko'));
    const o = { primeiro: i === 0, semPouso, vemDoAr };
    vemDoAr = semPouso;
    if (tc.tipo === 'chute') chute(s, tc, o);
    else if (tc.tipo === 'mao') mao(s, tc, o);
    else passo(s, tc, o);
  });
  s.hold(520);
  s.to({ ...s.k[0].p }, 420);
  // tempos
  let acc = 0;
  const ks = s.k.map((k) => { acc += k.dur; return { ...k, fim: acc, ini: acc - k.dur }; });
  const total = acc;
  const seq = { ks, total, impactos: [] };
  for (const k of ks) if (k.bate) seq.impactos.push({ t: k.fim, ponto: ponta(esqueleto(k.p), k.bate) });
  // enquadramento: a caixa que cabe o movimento inteiro (quadrada, chão embaixo)
  let x0 = Infinity, x1 = -Infinity, y0 = 0;
  for (let t = 0; t <= total; t += 25) {
    const sk = esqueleto(poseEm(seq, t).pose);
    const pts = [sk.quadril, sk.pescoco, sk.a.mao, sk.b.mao, sk.a.dedos, sk.b.dedos, sk.c.joelho, sk.c.ponta, sk.c.tornozelo, sk.d.ponta, sk.d.tornozelo, sk.d.joelho];
    for (const [x, y] of pts) { x0 = Math.min(x0, x - 5); x1 = Math.max(x1, x + 5); y0 = Math.min(y0, y - 5); }
    x0 = Math.min(x0, sk.cabeca[0] - L.cabeca - 4); x1 = Math.max(x1, sk.cabeca[0] + L.cabeca + 4); y0 = Math.min(y0, sk.cabeca[1] - L.cabeca - 4);
  }
  for (const im of seq.impactos) { x0 = Math.min(x0, im.ponto[0] - 14); x1 = Math.max(x1, im.ponto[0] + 14); y0 = Math.min(y0, im.ponto[1] - 14); }
  const lado = Math.max(104, x1 - x0, 6 - y0);
  seq.caixa = [f1((x0 + x1) / 2 - lado / 2), f1(6 - lado), f1(lado), f1(lado)];
  compiladas.set(nome, seq);
  return seq;
}

// ---------- tempo → pose ----------
const EASE = {
  io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  out: (k) => 1 - Math.pow(1 - k, 3),
};
const lerp = (a, b, k) => a + (b - a) * k;
function mistura(p, q, k) {
  const r = {};
  for (const key in q) {
    const a = p[key];
    const b = q[key];
    if (Array.isArray(b)) r[key] = b.map((v, i) => lerp(a?.[i] ?? v, v, k));
    else if (typeof b === 'number') r[key] = lerp(a ?? b, b, k);
    else r[key] = k < 0.5 ? a ?? b : b;
  }
  return r;
}
function poseEm(seq, t) {
  const ks = seq.ks;
  let i = 1;
  while (i < ks.length - 1 && t > ks[i].fim) i++;
  const k = ks[i];
  const prog = k.dur ? Math.min(1, Math.max(0, (t - k.ini) / k.dur)) : 1;
  return { pose: mistura(ks[i - 1].p, k.p, (EASE[k.ease] || EASE.io)(prog)), seg: k, prog };
}

// ---------- esqueleto ----------
function esqueleto(p) {
  const v = Math.abs(p.vira) < 0.02 ? 0.02 * Math.sign(p.vira || 1) : p.vira;
  const perna = ([th, sh, pe]) => {
    const k = dir(th);
    const c = dir(sh);
    const joelho = [k[0] * L.coxa, k[1] * L.coxa];
    const tornozelo = [joelho[0] + c[0] * L.canela, joelho[1] + c[1] * L.canela];
    const f = dir(pe);
    return { joelho, tornozelo, ponta: [tornozelo[0] + f[0] * L.pe, tornozelo[1] + f[1] * L.pe] };
  };
  const pc = perna(p.c);
  const pd = perna(p.d);
  const chao = Math.max(pc.tornozelo[1], pd.tornozelo[1], pc.ponta[1] - 1, pd.ponta[1] - 1);
  const quadril = [p.x, -chao - (p.lift || 0)];
  const W = (pt) => [quadril[0] + pt[0] * v, quadril[1] + pt[1]];
  const td = [Math.sin(rad(p.t)), -Math.cos(rad(p.t))];
  const ao = (d) => [td[0] * d, td[1] * d];
  const ombro = ao(L.tronco - 3);
  const braco = ([u, f]) => {
    const a = dir(u);
    const b = dir(f);
    const cot = [ombro[0] + a[0] * L.braco, ombro[1] + a[1] * L.braco];
    const mao = [cot[0] + b[0] * L.antebraco, cot[1] + b[1] * L.antebraco];
    return { cot: W(cot), mao: W(mao), dedos: W([mao[0] + b[0] * 5.5, mao[1] + b[1] * 5.5]) };
  };
  const frente = [Math.cos(rad(p.t)), Math.sin(rad(p.t))];
  return {
    v,
    quadril,
    pescoco: W(ao(L.tronco)),
    cabeca: W(ao(L.tronco + L.pescoco + L.cabeca)),
    ombro: W(ombro),
    faixa: [W([-frente[0] * 4.6 + td[0] * 2, -frente[1] * 4.6 + td[1] * 2]), W([frente[0] * 4.6 + td[0] * 2, frente[1] * 4.6 + td[1] * 2])],
    a: braco(p.a), b: braco(p.b),
    c: { joelho: W(pc.joelho), tornozelo: W(pc.tornozelo), ponta: W(pc.ponta) },
    d: { joelho: W(pd.joelho), tornozelo: W(pd.tornozelo), ponta: W(pd.ponta) },
  };
}
function ponta(sk, quem) {
  if (quem === 'jc') return sk.c.joelho;
  if (quem === 'a' || quem === 'b') return sk[quem].mao;
  const pe = sk[quem];
  return [(pe.tornozelo[0] + pe.ponta[0]) / 2, (pe.tornozelo[1] + pe.ponta[1]) / 2];
}

// ---------- desenho ----------
const f1 = (n) => Math.round(n * 10) / 10;
const pt = (q) => `${f1(q[0])} ${f1(q[1])}`;
const el = (tag, attrs, pai) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  pai?.appendChild(e);
  return e;
};

function criarSvg(cor, caixa) {
  const svg = el('svg', { viewBox: caixa.join(' '), class: 'bn', 'aria-hidden': 'true' });
  const [cx, , w] = caixa;
  el('path', { d: `M${f1(cx + 4)} 1.8C${f1(cx + w * 0.3)} .6 ${f1(cx + w * 0.65)} 2.8 ${f1(cx + w - 4)} 1.2`, class: 'bn-chao' }, svg);
  const r = {
    sombra: el('ellipse', { cx: 0, cy: 2, rx: 16, ry: 2.2, class: 'bn-sombra' }, svg),
    rastro: el('path', { class: 'bn-rastro', d: '' }, svg),
  };
  const longe = el('g', { class: 'bn-longe' }, svg);
  r.d = el('path', { class: 'bn-membro' }, longe);
  r.b = el('path', { class: 'bn-membro' }, longe);
  r.mb = el('path', { class: 'bn-mao' }, longe);
  r.tronco = el('path', { class: 'bn-tronco' }, svg);
  r.faixaHalo = el('path', { class: 'bn-faixa-halo' }, svg);
  r.faixa = el('path', { class: 'bn-faixa', style: `stroke:${cor}` }, svg);
  r.pontasHalo = el('path', { class: 'bn-pontas-halo' }, svg);
  r.pontas = el('path', { class: 'bn-pontas', style: `stroke:${cor}` }, svg);
  r.cabeca = el('circle', { r: L.cabeca, class: 'bn-cabeca' }, svg);
  const perto = el('g', { class: 'bn-perto' }, svg);
  r.c = el('path', { class: 'bn-membro' }, perto);
  r.a = el('path', { class: 'bn-membro' }, perto);
  r.ma = el('path', { class: 'bn-mao' }, perto);
  r.imp = el('g', { class: 'bn-impacto' }, svg);
  r.anel = el('circle', { r: 3, class: 'bn-anel' }, r.imp);
  r.raios = el('path', { class: 'bn-raios' }, r.imp);
  return { svg, r };
}

function maoPath(braco, forma) {
  return forma === 'm' ? `M${pt(braco.mao)}L${pt(braco.dedos)}` : `M${pt(braco.mao)}L${pt(braco.mao)}`;
}

function desenhar(fig, t) {
  const { seq, r } = fig;
  const { pose, seg, prog } = poseEm(seq, t);
  const sk = esqueleto(pose);
  r.c.setAttribute('d', `M${pt(sk.quadril)}L${pt(sk.c.joelho)}L${pt(sk.c.tornozelo)}L${pt(sk.c.ponta)}`);
  r.c.style.strokeWidth = f1(6.4 * (1 + 0.35 * (pose.zc || 0)));
  r.d.setAttribute('d', `M${pt(sk.quadril)}L${pt(sk.d.joelho)}L${pt(sk.d.tornozelo)}L${pt(sk.d.ponta)}`);
  r.a.setAttribute('d', `M${pt(sk.ombro)}L${pt(sk.a.cot)}L${pt(sk.a.mao)}`);
  r.b.setAttribute('d', `M${pt(sk.ombro)}L${pt(sk.b.cot)}L${pt(sk.b.mao)}`);
  r.ma.setAttribute('d', maoPath(sk.a, pose.ma));
  r.ma.classList.toggle('aberta', pose.ma === 'm');
  r.mb.setAttribute('d', maoPath(sk.b, pose.mb));
  r.mb.classList.toggle('aberta', pose.mb === 'm');
  r.tronco.setAttribute('d', `M${pt(sk.quadril)}L${pt(sk.pescoco)}`);
  const fx = `M${pt(sk.faixa[0])}L${pt(sk.faixa[1])}`;
  r.faixa.setAttribute('d', fx);
  r.faixaHalo.setAttribute('d', fx);
  const no = sk.faixa[1];
  const pontas = `M${pt(no)}l${f1(1.2 * sk.v)} 6M${pt(no)}l${f1(3.4 * sk.v)} 5.2`;
  r.pontas.setAttribute('d', pontas);
  r.pontasHalo.setAttribute('d', pontas);
  r.cabeca.setAttribute('cx', f1(sk.cabeca[0]));
  r.cabeca.setAttribute('cy', f1(sk.cabeca[1]));
  const alto = Math.max(0, pose.lift || 0);
  r.sombra.setAttribute('cx', f1(sk.quadril[0]));
  r.sombra.setAttribute('rx', f1(16 * (1 - Math.min(0.6, alto / 40))));

  // rastro do pé ou da mão que bate
  if (seg.rastro && prog > 0 && !fig.parado) {
    const pts = [];
    for (let i = 0; i <= 5; i++) {
      const tt = Math.max(seg.ini - 40, t - i * 22);
      pts.push(ponta(esqueleto(poseEm(seq, tt).pose), seg.rastro));
    }
    r.rastro.setAttribute('d', 'M' + pts.map(pt).join('L'));
    r.rastro.style.opacity = f1(0.55 * (1 - Math.max(0, prog - 0.6) / 0.4));
  } else r.rastro.style.opacity = 0;

  // marca de impacto
  let marca = null;
  for (const im of seq.impactos) {
    const dt = t - im.t;
    if (dt >= 0 && dt < 340) { marca = { im, k: dt / 340 }; break; }
  }
  if (fig.parado && !fig.congelado && seq.impactos[0]) marca = { im: seq.impactos[0], k: 0.35 };
  if (marca) {
    const [x, y] = marca.im.ponto;
    const k = marca.k;
    r.imp.style.opacity = f1(1 - k);
    r.anel.setAttribute('cx', f1(x));
    r.anel.setAttribute('cy', f1(y));
    r.anel.setAttribute('r', f1(3 + 11 * k));
    const ang = [-60, -20, 20, 60, 100];
    const r1 = 5 + 6 * k;
    const r2 = r1 + 4 + 3 * (1 - k);
    r.raios.setAttribute('d', ang.map((g) => {
      const a = rad(g);
      return `M${f1(x + Math.cos(a) * r1)} ${f1(y + Math.sin(a) * r1)}L${f1(x + Math.cos(a) * r2)} ${f1(y + Math.sin(a) * r2)}`;
    }).join(''));
  } else r.imp.style.opacity = 0;
}

// ---------- vários bonecos na tela, um relógio só ----------
const figuras = new Set();
let rodando = false;
const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const obs = typeof IntersectionObserver !== 'undefined'
  ? new IntersectionObserver((es) => es.forEach((e) => { const f = e.target._boneco; if (f) f.visivel = e.isIntersecting; if (e.isIntersecting) ligar(); }), { rootMargin: '80px' })
  : null;

function quadro(agora) {
  let algum = false;
  for (const f of figuras) {
    if (!f.svg.isConnected) { figuras.delete(f); obs?.unobserve(f.host); continue; }
    if (!f.visivel || f.parado) continue;
    algum = true;
    if (f.pausa) continue;
    f.tempo += (agora - (f.ultimo ?? agora)) * f.vel;
    f.ultimo = agora;
    desenhar(f, f.tempo % f.seq.total);
  }
  for (const f of figuras) if (!f.visivel || f.pausa) f.ultimo = null;
  rodando = algum && !document.hidden;
  if (rodando) requestAnimationFrame(quadro);
}
function ligar() {
  if (!rodando && figuras.size) { rodando = true; requestAnimationFrame(quadro); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) ligar(); });

// Coloca um boneco em cada [data-tec] dentro de raiz. opções: vel (1 = normal), cor da faixa em data-cor.
export function montar(raiz, { vel = 1 } = {}) {
  raiz.querySelectorAll('[data-tec]:not([data-ok])').forEach((host, i) => {
    const seq = compilar(host.dataset.tec);
    host.dataset.ok = '1';
    if (!seq) return;
    const { svg, r } = criarSvg(host.dataset.cor || '#fff', seq.caixa);
    host.appendChild(svg);
    const f = { host, svg, r, seq, vel, tempo: (i * 370) % seq.total, visivel: !obs, parado: reduz() };
    host._boneco = f;
    figuras.add(f);
    desenhar(f, f.parado ? (seq.impactos[0]?.t ?? seq.total * 0.4) : f.tempo);
    obs?.observe(host);
  });
  ligar();
}

// Congela o boneco num instante (ms) — para revisar as poses
export function mostrarEm(host, t) {
  const f = host?._boneco;
  if (!f) return;
  f.parado = f.congelado = true;
  desenhar(f, t);
}

export function velocidade(host, vel) {
  const f = host?._boneco;
  if (f) f.vel = vel;
}
