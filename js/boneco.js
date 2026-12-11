// Bonequinho de quimono que faz cada técnica do currículo, desenhado em 3D e visto meio de frente.
// O corpo tem esqueleto 3D (quadril, tronco, cabeça, braços e pernas). Cada técnica (lida em
// js/data/tecnicas.js) vira uma sequência de poses-chave: guarda → prepara → golpe (com o caminho do
// golpe e a marca de impacto) → volta.
//
// Cada parte do corpo aponta para [g, s]:
//   g = ângulo visto de lado: 0 = para baixo, 90 = para a frente, 180 = para cima, negativo = para trás;
//   s = quanto abre para fora (90 = para o lado de fora, negativo = cruzando para dentro).
// Pernas usam o referencial do quadril; braços, o do tronco. rot = giro do quadril (0 = de frente
// para o alvo, que fica à direita; positivo = o lado direito vai para a frente).
//
// Chutes e golpes são escritos "do lado que golpeia" (R, k, s, ak, ao) e convertidos para direita/esquerda
// por rel(): assim o mesmo chute serve para a perna de trás (direita) e a da frente (esquerda), sempre
// na mesma guarda (perna esquerda na frente), com o peito virado para quem olha.
import { explicar } from './data/tecnicas.js';

const L = { tronco: 26, pescoco: 3, cabeca: 7.2, braco: 13.5, antebraco: 13, coxa: 21.5, canela: 21, pe: 8, quadril: 4.6, ombro: 7.6 };
const rad = (g) => (g * Math.PI) / 180;
const NS = 'http://www.w3.org/2000/svg';
const CAM = { A: 38, E: 19 }; // câmera: 38° para a frente do lado direito, um pouco de cima

// ---------- vetores ----------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function comb(...pares) {
  const r = [0, 0, 0];
  for (let i = 0; i < pares.length; i += 2) {
    r[0] += pares[i][0] * pares[i + 1];
    r[1] += pares[i][1] * pares[i + 1];
    r[2] += pares[i][2] * pares[i + 1];
  }
  return r;
}

// ---------- poses ----------
const seg = (v) => (typeof v === 'number' ? [v, 0] : v);
function norm(o) {
  const r = { ...o };
  for (const k of ['a', 'b', 'c', 'd']) if (r[k]) r[k] = r[k].map(seg);
  return r;
}
// "lado que golpeia" → direita/esquerda
function rel(o, lado) {
  const r = {};
  for (const k in o) {
    const v = o[k];
    if (k === 'R') r.rot = v * lado;
    else if (k === 'inc' || k === 'tw') r[k] = v * lado;
    else if (k === 'k') r[lado > 0 ? 'c' : 'd'] = v;
    else if (k === 's') r[lado > 0 ? 'd' : 'c'] = v;
    else if (k === 'ak') r[lado > 0 ? 'a' : 'b'] = v;
    else if (k === 'ao') r[lado > 0 ? 'b' : 'a'] = v;
    else if (k === 'mk') r[lado > 0 ? 'ma' : 'mb'] = v;
    else if (k === 'mo') r[lado > 0 ? 'mb' : 'ma'] = v;
    else r[k] = v;
  }
  return r;
}
const PERNA = (lado) => (lado > 0 ? 'c' : 'd');
const BRACO = (lado) => (lado > 0 ? 'a' : 'b');

const CINT = [[-42, 12], [58, -18]]; // punho na cintura
const ESTICADO = [[80, -12], [83, -14]]; // braço esticado na frente, altura do plexo
const PE_PRONTO = [[3, 90], 0, [90, 12]];
const PRONTO = { x: 0, z: 0, lift: 0, rot: 0, t: 0, inc: 0, tw: 0, a: [[16, 26], [70, -34]], b: [[16, 26], [70, -34]], ma: 'p', mb: 'p', c: PE_PRONTO, d: PE_PRONTO };

// guarda de luta, perna esquerda na frente. GT: quem chuta é a perna de trás; GF: a da frente.
const GT = { R: -40, t: 4, inc: 0, tw: 0, lift: 0, k: [[-22, 40], [-6, 40], [70, 8]], s: [[20, 40], [4, 40], [90, 40]], ak: [[30, 12], [148, -40]], ao: [[44, 6], [126, -22]], mk: 'p', mo: 'p' };
const GF = { ...GT, R: 40, k: GT.s, s: GT.k, ak: GT.ao, ao: GT.ak };
const APOIO = [[8, 0], [-6, 0], [90, 0]];
const ENCOLHIDA = [[88, 12], [-74, 12], [30, 12]];
const AGACHA = { k: [[30, 40], [-28, 40], [78, 8]], s: [[36, 40], [-22, 40], [90, 40]], t: 12 };

// ---------- esqueleto ----------
function quadros(p) {
  const r = rad(p.rot || 0);
  const F = [Math.cos(r), 0, -Math.sin(r)];
  const U = [0, 1, 0];
  const R = [Math.sin(r), 0, Math.cos(r)];
  const w = rad(p.tw || 0);
  const R1 = comb(R, Math.cos(w), F, Math.sin(w));
  const F1 = comb(F, Math.cos(w), R, -Math.sin(w));
  const tt = rad(p.t || 0);
  const U2 = comb(U, Math.cos(tt), F1, Math.sin(tt));
  const F2 = comb(F1, Math.cos(tt), U, -Math.sin(tt));
  const ii = rad(p.inc || 0);
  const U3 = comb(U2, Math.cos(ii), R1, -Math.sin(ii));
  const R3 = comb(R1, Math.cos(ii), U2, Math.sin(ii));
  return { F, U, R, Ft: F2, Ut: U3, Rt: R3 };
}
function dirSeg(sg, lado, F, U, R) {
  const g = rad(sg[0]);
  const s = rad(sg[1]);
  const h = Math.sin(g);
  return comb(F, h * Math.cos(s), U, -Math.cos(g), R, Math.abs(h) * Math.sin(s) * lado);
}

export function esqueleto(p) {
  const q = quadros(p);
  const perna = (spec, lado) => {
    const quadril = mul(q.R, L.quadril * lado);
    const joelho = add(quadril, mul(dirSeg(spec[0], lado, q.F, q.U, q.R), L.coxa));
    const tornozelo = add(joelho, mul(dirSeg(spec[1], lado, q.F, q.U, q.R), L.canela));
    const dp = dirSeg(spec[2], lado, q.F, q.U, q.R);
    return { quadril, joelho, tornozelo, ponta: add(tornozelo, mul(dp, L.pe)), calcanhar: add(tornozelo, mul(dp, -2.2)) };
  };
  const pc = perna(p.c, 1);
  const pd = perna(p.d, -1);
  let chao = Infinity;
  for (const x of [pc, pd]) chao = Math.min(chao, x.tornozelo[1] - 2.4, x.ponta[1] - 1, x.calcanhar[1] - 1.3);
  const H = [p.x || 0, -chao + (p.lift || 0), p.z || 0];
  const W = (v) => add(H, v);
  const mundo = (x) => ({ quadril: W(x.quadril), joelho: W(x.joelho), tornozelo: W(x.tornozelo), ponta: W(x.ponta), calcanhar: W(x.calcanhar) });
  const pesc = mul(q.Ut, L.tronco);
  const baseOmbro = add(pesc, mul(q.Ut, -3.4));
  const braco = (spec, lado) => {
    const ombro = add(baseOmbro, mul(q.Rt, L.ombro * lado));
    const d1 = dirSeg(spec[0], lado, q.Ft, q.Ut, q.Rt);
    const d2 = dirSeg(spec[1], lado, q.Ft, q.Ut, q.Rt);
    const cot = add(ombro, mul(d1, L.braco));
    const pulso = add(cot, mul(d2, L.antebraco));
    return { ombro: W(ombro), cot: W(cot), pulso: W(pulso), mao: W(add(pulso, mul(d2, 2.3))), dedos: W(add(pulso, mul(d2, 6.6))) };
  };
  // o rosto procura o alvo (à direita), virando até 105° para cada lado (olhar por cima do ombro)
  let psi = Math.atan2(q.Rt[0], q.Ft[0]);
  psi = Math.max(-rad(105), Math.min(rad(105), psi));
  const Fh = comb(q.Ft, Math.cos(psi), q.Rt, Math.sin(psi));
  return {
    H, q, Fh,
    pesc: W(pesc),
    cab: W(add(pesc, mul(q.Ut, L.pescoco + L.cabeca * 0.9))),
    cintura: W(mul(q.Ut, 4)),
    a: braco(p.a, 1), b: braco(p.b, -1),
    c: mundo(pc), d: mundo(pd),
  };
}

function ponto3(sk, quem) {
  if (quem === 'jc' || quem === 'jd') return sk[quem[1]].joelho;
  if (quem === 'a' || quem === 'b') return sk[quem].mao;
  const pe = sk[quem];
  return [(pe.tornozelo[0] + pe.ponta[0]) / 2, (pe.tornozelo[1] + pe.ponta[1]) / 2, (pe.tornozelo[2] + pe.ponta[2]) / 2];
}

// ---------- sequência ----------
function plantarEm(antes, depois, perna) {
  const a = esqueleto(antes)[perna].tornozelo;
  const b = esqueleto({ ...depois, x: 0, z: 0 })[perna].tornozelo;
  return { x: a[0] - b[0], z: a[2] - b[2] };
}
class Seq {
  constructor(inicio) {
    const p = norm({ x: 0, z: 0, lift: 0, t: 0, inc: 0, tw: 0, ...inicio });
    this.k = [{ p, dur: 0 }];
    this.cur = p;
  }
  // o.plantar = 'c' | 'd': aquele pé fica no lugar (o corpo se ajusta em volta dele)
  to(over, dur, o = {}) {
    const p = { ...this.cur, ...norm(over) };
    if (o.plantar) Object.assign(p, plantarEm(this.cur, p, o.plantar));
    this.k.push({ p, dur, ease: o.ease || 'io', bate: o.bate || null, rastro: o.rastro || null, fade: !!o.fade });
    this.cur = p;
    return this;
  }
  hold(dur) { return this.to({}, dur); }
}

// ---------- chutes ----------
// Valores do lado que chuta. R: giro do quadril; o alvo fica em s = R para a perna que chuta.
const CH = {
  ap: { cam: { R: 0, t: -4, k: [[104, 0], [12, 0], [60, 0]] }, ext: { R: 6, t: -9, k: [[86, 0], [86, 0], [162, 0]] } },
  miro: { cam: { R: 0, t: -6, k: [[114, 0], [-6, 0], [96, 0]] }, ext: { R: 14, t: -16, k: [[90, 0], [90, 0], [178, 0]] }, avanca: 7 },
  dolio: { cam: { R: 30, t: -8, inc: 10, k: [[92, 36], [90, 150], [90, 150]] }, ext: { R: 80, t: -14, inc: 22, k: [[97, 80], [97, 80], [97, 80]] }, volta: { R: 72, k: [[92, 70], [90, 186], [90, 186]] } },
  bandal: { cam: { R: 14, t: -6, inc: 6, k: [[76, 38], [62, 128], [64, 128]] }, ext: { R: 54, t: -10, inc: 14, k: [[86, 54], [86, 54], [88, 54]] }, volta: { R: 50, k: [[80, 50], [70, 160], [70, 160]] } },
  iop: { cam: { R: 74, t: 2, inc: 10, k: [[142, 26], [-34, 22], [80, 0]] }, ext: { R: 96, t: -2, inc: 44, k: [[92, 96], [92, 96], [74, 6]] } },
  rurio: { cam: { R: 74, t: 2, inc: 10, k: [[142, 26], [-34, 22], [86, 40]] }, ext: { R: 96, t: -2, inc: 40, k: [[96, 70], [96, 70], [96, 70]] }, gancho: { R: 100, inc: 40, k: [[96, 98], [90, 205], [90, 205]] } },
  nerio: { sobe: { R: -6, t: -4, k: [[112, 56], [104, 56], [112, 56]] }, cam: { R: -2, t: -10, k: [[168, 24], [168, 24], [176, 24]] }, ext: { R: 4, t: 8, k: [[98, 0], [94, 0], [100, 0]] } },
  apoligui: { cam: { R: 2, t: 0, k: [[162, 0], [162, 0], [176, 0]] } },
  pitro: { cam: { R: -22, t: -2, k: [[98, -32], [12, -32], [60, -32]] }, ext: { R: -34, t: -8, k: [[86, 34], [86, 34], [104, 58]] } },
  // meia-lua: o pé faz um arco largo de fora para dentro (an) ou de dentro para fora (bakat)
  an: { arco: [[[42, 64], [42, 64], [80, 64]], [[128, 52], [128, 52], [128, 52]], [[152, 6], [152, 6], [152, 6]], [[112, -48], [112, -48], [112, -48]], [[40, -30], [30, -30], [90, -30]]], bate: 2 },
  bakat: { arco: [[[42, -46], [42, -46], [80, -46]], [[128, -40], [128, -40], [128, -40]], [[152, 6], [152, 6], [152, 6]], [[118, 62], [118, 62], [118, 62]], [[40, 40], [30, 40], [90, 40]]], bate: 3 },
  pyojok: { arco: [[[42, 64], [42, 64], [80, 64]], [[126, 50], [126, 50], [126, 50]], [[118, -4], [118, -4], [118, -4]], [[100, -40], [100, -40], [100, -40]], [[40, -26], [30, -26], [90, -26]]], bate: 2, alvo: true },
};
CH.chute = CH.dolio;

const MEIA_VOLTA = new Set(['tuit']);

function chute(s, tc, o) {
  const m = tc.mods;
  const id = tc.id;
  const frente = m.has('apbal') || m.has('jajun') || m.has('duiro');
  const lado = frente ? -1 : 1;
  const kp = PERNA(lado);
  const sp = PERNA(-lado);
  const P = (x) => rel(x, lado);
  const noAr = m.has('tuio') || m.has('modum') || m.has('dubal') || m.has('nare') || ['nare', 'gaui', 'ilja', 'gongjung'].includes(id);
  const G = frente ? GF : GT;
  let off = Math.round(((s.cur.rot || 0) * lado - G.R) / 360) * 360; // voltas já dadas
  const Rr = (x) => (x.R !== undefined ? { ...x, R: x.R + off } : x);
  const K = (x, dur, op = {}) => s.to(P(Rr(x)), dur, { plantar: op.noAr ? null : sp, ...op });
  const imp = (perna = kp) => ({ ease: 'out', bate: perna, rastro: perna });
  const sup = noAr ? ENCOLHIDA : APOIO;
  const L0 = noAr ? 17 : 0;

  // 1. guarda e deslocamento antes
  if (o.primeiro) s.to(P(m.has('bacuo') ? (frente ? GT : GF) : G), 0).hold(220);
  else if (!o.vemDoAr) K({ ...G }, 260);
  if (m.has('bacuo')) {
    s.to(P(Rr({ R: 0, lift: 7, k: [[6, 0], [0, 0], [90, 0]], s: [[6, 0], [0, 0], [90, 0]] })), 140);
    s.to(P(Rr({ ...G, lift: 0 })), 140);
  }
  for (const k of ['cro', 'rangorun', 'nagamio', 'gatchin']) {
    if (!m.has(k)) continue;
    const passo = { ...G, s: [[34, 40], [10, 40], [90, 40]] };
    s.to(P(Rr(passo)), 170, { plantar: kp }).to(P(Rr(G)), 170, { plantar: sp });
    break;
  }
  if (m.has('micro')) s.to({ x: s.cur.x + 9 }, 240);
  if (m.has('murmio') || m.has('duiro')) {
    const tras = frente ? { ...G, s: [[-40, 40], [-14, 40], [72, 8]] } : { ...G, k: [[-40, 40], [-14, 40], [72, 8]] };
    s.to(P(Rr(tras)), 170, { plantar: frente ? kp : sp }).to(P(Rr(G)), 170, { plantar: frente ? sp : kp });
  }
  if (m.has('jajun')) s.to(P(Rr({ ...G, s: [[4, 10], [-4, 10], [80, 10]], lift: 3 })), 150, { plantar: kp }).to(P({ lift: 0 }), 60);

  // 2. salto
  if (noAr) {
    if (m.has('modum')) s.to(P(Rr({ R: 0, t: 12, k: [[30, 4], [-28, 4], [90, 0]], s: [[30, 4], [-28, 4], [90, 0]] })), 170);
    else s.to(P(Rr({ ...AGACHA })), 160);
    if (m.has('dubal')) s.to(P(Rr({ R: G.R / 2, lift: 13, t: 0, s: [[104, 0], [12, 0], [60, 0]], k: [[20, 20], [-40, 20], [60, 0]] })), 160).to(P({ lift: 18, s: ENCOLHIDA }), 110);
  }

  // 3. giro antes do chute
  const vezes = m.has('sebom') ? 3 : m.has('kodup') ? 2 : 1;
  const giraMeia = MEIA_VOLTA.has(id) || (m.has('mondolio') && ['iop', 'rurio'].includes(id));
  if (giraMeia && id !== 'tuit') off -= 360; // gira de costas até o lado do chute
  if ((m.has('mondolio') && !giraMeia && id !== 'tuit') || m.has('bandero')) {
    const dir = -1; // Mondoliõ e Banderô: gira de costas para o alvo
    const r0 = (s.cur.rot || 0) * lado;
    s.to(P({ R: r0 + dir * 180, t: 8, k: [[40, 20], [-30, 20], [70, 0]], s: sup, lift: L0 + (noAr ? 2 : 0) }), 170, { plantar: noAr ? null : sp });
    off += dir * 360;
    K({ R: G.R + 30, t: 4, lift: L0 + (noAr ? 3 : 0) }, 140, { noAr });
  }

  // 4. o chute
  if (id === 'nare' || id === 'gongjung' || (m.has('sebom') && noAr)) {
    // vários chutes no mesmo salto, trocando de perna
    const base = id === 'gongjung' || id === 'nare' ? CH.dolio : CH[id] || CH.dolio;
    const n = m.has('sebom') ? 3 : 2;
    let l = lado;
    s.to(P(Rr({ ...base.cam, s: ENCOLHIDA, lift: 18 })), 150);
    for (let i = 0; i < n; i++) {
      const ext = rel({ ...base.ext, R: base.ext.R + off * l * lado, k: base.ext.k, s: ENCOLHIDA, lift: 22 }, l);
      s.to(ext, 125, imp(PERNA(l))).hold(80);
      if (i < n - 1) {
        l = -l;
        s.to(rel({ ...base.cam, R: (base.cam.R ?? 0) + off * l * lado, k: base.cam.k, s: ENCOLHIDA, lift: 20 }, l), 120);
      }
    }
    s.to(P(Rr({ ...AGACHA, lift: 0 })), 190);
    if (!o.semPouso) s.to(P(Rr(G)), 220);
    return;
  }

  if (id === 'gaui') {
    s.to(P(Rr({ R: 0, t: 0, k: [[80, 0], [-20, 0], [60, 0]], s: [[-30, 0], [-80, 0], [10, 0]], lift: 17 })), 150)
      .to(P(Rr({ R: 0, t: 6, k: [[90, 0], [90, 0], [165, 0]], s: [[-80, 0], [-84, 0], [-10, 0]], lift: 22 })), 130, imp())
      .hold(150)
      .to(P(Rr({ ...AGACHA, lift: 0 })), 200);
    if (!o.semPouso) s.to(P(Rr(G)), 220);
    return;
  }

  if (id === 'ilja') {
    s.to(P(Rr({ ...CH.iop.cam, s: ENCOLHIDA, lift: 20, x: s.cur.x + 6 })), 170)
      .to(P(Rr({ ...CH.iop.ext, inc: 74, s: ENCOLHIDA, lift: 26, x: s.cur.x + 14 })), 140, imp())
      .hold(150)
      .to(P(Rr({ ...AGACHA, R: 70, lift: 0, inc: 0 })), 220);
    if (!o.semPouso) s.to(P(Rr(G)), 240);
    return;
  }

  if (id === 'tuit') {
    // chute para trás: vira de costas olhando por cima do ombro e empurra o calcanhar para trás
    K({ R: -110, t: 10, k: [[40, 0], [-24, 0], [60, 0]], s: sup, lift: L0 }, 150, { noAr });
    K({ R: -180, t: 26, k: [[90, 0], [-60, 0], [34, 0]], s: sup, lift: L0 + 2 }, 130, { noAr });
    for (let i = 0; i < vezes; i++) {
      K({ R: -180, t: 42, k: [[-96, 0], [-96, 0], [-6, 0]], lift: L0 + 3 }, 115, { noAr, ...imp() }).hold(150);
      if (i < vezes - 1) K({ R: -180, t: 26, k: [[90, 0], [-60, 0], [34, 0]] }, 130, { noAr });
    }
    K({ R: -190, t: 20, k: [[86, 0], [-52, 0], [40, 0]] }, 140, { noAr });
    if (noAr) s.to(P(Rr({ ...AGACHA, R: -250, lift: 0 })), 200);
    if (!o.semPouso) { off -= 360; K({ ...G }, 280); }
    return;
  }

  const k = CH[id] || CH.dolio;

  if (k.arco) {
    // meia-lua: perna quase esticada em arco; no Pyojõk a outra mão fica de alvo
    const alvo = k.alvo ? { ao: [[82, -14], [86, -16]], mo: 'm' } : {};
    const R0 = id === 'bakat' ? 10 : -10;
    k.arco.forEach((perna, i) => {
      const ultimo = i === k.arco.length - 1;
      K({ R: R0 + (i - 2) * 6 * (id === 'bakat' ? 1 : -1), t: -6, k: perna, s: ultimo && noAr ? AGACHA.s : sup, lift: ultimo ? 0 : L0 + (i ? 3 : 0), ...alvo }, i === 0 ? 170 : i === k.bate ? 130 : 150, i === k.bate ? { noAr, ...imp() } : { noAr, rastro: i > 0 && i < k.bate ? kp : null });
      if (i === k.bate) s.hold(110);
    });
    if (!o.semPouso) K({ ...G, ao: G.ao, mo: 'p' }, 230);
    return;
  }

  if (k.sobe) K({ ...k.sobe, s: sup, lift: L0 }, 160, { noAr });
  K({ ...k.cam, s: sup, lift: L0 + (noAr ? 2 : 0) }, k.ext ? 170 : 340, { noAr });
  if (!k.ext) {
    s.hold(180);
    K({ R: 0, t: 0, k: [[20, 0], [10, 0], [90, 0]] }, 280, { noAr });
    if (!o.semPouso) K({ ...G }, 220);
    return;
  }
  for (let i = 0; i < vezes; i++) {
    if (k.gancho) {
      K({ ...k.ext, lift: L0 + 4 }, 110, { noAr, rastro: kp });
      K({ ...k.gancho, lift: L0 + 4 }, 120, { noAr, ...imp() });
    } else {
      if (k.avanca) s.to(P(Rr({ ...k.ext, lift: L0 + 4, x: s.cur.x + k.avanca })), 125, imp());
      else K({ ...k.ext, lift: L0 + 4 }, id === 'nerio' ? 150 : 115, { noAr, ...imp() });
    }
    s.hold(id === 'nerio' ? 80 : 150);
    if (i < vezes - 1) K({ ...(k.volta || k.cam), lift: L0 + 3 }, 140, { noAr });
  }
  if (id === 'nerio') {
    K({ R: 6, t: 2, k: [[46, 0], [40, 0], [92, 0]], lift: 0 }, 160, { noAr });
    if (!o.semPouso) K({ ...G }, 240);
    return;
  }
  K({ ...(k.volta || k.cam), lift: noAr ? 8 : 0 }, 150, { noAr });
  if (noAr) s.to(P(Rr({ ...AGACHA, R: k.ext.R - 20, lift: 0 })), 190);
  if (!o.semPouso) {
    if (m.has('mondolio') && giraMeia) off -= 360;
    K({ ...G }, 240);
  }
}

// ---------- técnicas de mão ----------
// Base de cada técnica, do lado que golpeia: R (giro), pernas k (lado que golpeia) e s.
function base(tc) {
  const baro = tc.mmao.has('baro') || tc.id === 'kokki';
  switch (tc.base) {
    case 'apkubi': {
      const frente = [[50, 6], [6, 6], [90, 0]];
      const tras = [[-36, 8], [-36, 8], [90, 34]];
      // Barô: a mão que golpeia é a do lado da perna de trás
      return baro ? { lado: -1, R: -4, k: tras, s: frente, firme: 'k' } : { lado: 1, R: 8, k: frente, s: tras, firme: 's' };
    }
    case 'tuitkubi':
      return { lado: -1, R: 70, t: -2, k: [[30, 70], [6, 70], [90, 70]], s: [[-22, 70], [8, 0], [90, 4]], firme: 's' };
    case 'jutchum': {
      const p = [[44, 80], [2, 80], [90, 10]];
      return ['iop', 'bakat'].includes(tc.dir) || tc.id === 'kundol' ? { lado: -1, R: 90, k: p, s: p } : { lado: 1, R: 0, k: p, s: p };
    }
    case 'moa': return { lado: 1, R: 0, k: [[1, 90], 0, [90, 8]], s: [[1, 90], 0, [90, 8]] };
    case 'hakdari': return { lado: -1, R: 30, k: [[16, 0], [-14, 0], [90, 0]], s: [[78, 84], [24, -120], [60, -110]], firme: 'k' };
    default: return { lado: 1, R: 0, k: PE_PRONTO, s: PE_PRONTO };
  }
}

// Braços do lado que golpeia (ak) e do outro (ao): antes (pre) e no fim do golpe (fim)
function bracos(tc) {
  const a = tc.altura;
  const d = tc.dir;
  const m = tc.mmao;
  switch (tc.id) {
    case 'jirgui': {
      const fim = m.has('jetchio') ? [[42, -6], [152, -12]] : m.has('dolio') ? [[86, 62], [90, -84]] : a === 'olgul' ? [[104, -12], [104, -14]] : ESTICADO;
      return { pre: { ak: m.has('dolio') ? [[-56, 46], [60, 40]] : CINT, ao: ESTICADO }, fim: { ak: fim, ao: CINT }, tw: m.has('baro') ? 24 : 14 };
    }
    case 'maki':
      if (tc.arma === 'sonnal2') return { pre: { ak: [[62, -96], [166, -40]], ao: [[-48, 30], [30, 40]] }, fim: { ak: [[56, 40], [156, 14]], ao: [[26, 14], [92, -86]] }, mk: 'm', mo: 'm' };
      if (a === 'are') return { pre: { ak: [[62, -82], [160, -30]], ao: [[42, -6], [44, -6]] }, fim: { ak: [[30, 14], [34, 12]], ao: CINT } };
      if (a === 'olgul') return { pre: { ak: [[30, -12], [62, -44]], ao: [[132, -22], [112, -62]] }, fim: { ak: [[156, 42], [110, -82]], ao: CINT } };
      if (d === 'iop') return { pre: { ak: [[62, -82], [160, -40]], ao: ESTICADO }, fim: { ak: [[72, 100], [150, 100]], ao: CINT } };
      if (d === 'bakat' || tc.arma === 'sonnal1' || m.has('dung')) return { pre: { ak: [[40, -46], [72, -72]], ao: ESTICADO }, fim: { ak: [[46, 52], [162, 26]], ao: CINT } };
      return { pre: { ak: [[76, 100], [152, 122]], ao: ESTICADO }, fim: { ak: [[50, 16], [160, -36]], ao: CINT } };
    case 'tchigui':
      if (tc.arma === 'palkub') return { pre: { ak: [[30, -84], [112, -120]], ao: [[64, 70], [120, 140]] }, fim: { ak: [[90, 92], [90, -90]], ao: [[70, 36], [92, -92]] }, mo: 'm' };
      if (tc.arma === 'dungjumok') return { pre: { ak: [[52, -62], [120, -100]], ao: ESTICADO }, fim: { ak: [[96, -8], [118, -8]], ao: CINT } };
      if (d === 'an') return { pre: { ak: [[96, 120], [160, 140]], ao: ESTICADO }, fim: { ak: [[86, 20], [90, -56]], ao: CINT } };
      if (d === 'bakat') return { pre: { ak: [[70, -80], [150, -62]], ao: ESTICADO }, fim: { ak: [[88, 56], [90, 70]], ao: CINT } };
      return { pre: { ak: CINT, ao: ESTICADO }, fim: { ak: ESTICADO, ao: CINT } };
    case 'kaljebi': return { pre: { ak: CINT, ao: ESTICADO }, fim: { ak: [[92, -10], [94, -12]], ao: CINT }, mk: 'm', tw: 20 };
    case 'tok': return { pre: { ak: CINT, ao: ESTICADO }, fim: { ak: [[54, -8], [150, -10]], ao: CINT }, mk: 'm', tw: 18 };
    case 'kokki': return { pre: { ak: [[112, -10], [112, -10]], ao: [[112, -10], [112, -10]] }, fim: { ak: [[40, 10], [30, -30]], ao: [[40, 10], [30, -30]] }, joelho: true, mk: 'm', mo: 'm' };
    case 'kumgang': return { pre: { ak: [[30, -12], [62, -44]], ao: [[62, -82], [160, -30]] }, fim: { ak: [[156, 42], [110, -82]], ao: [[30, 14], [34, 12]] } };
    case 'kundol': return { pre: { ak: [[60, -60], [110, -120]], ao: [[60, -60], [110, -120]] }, fim: { ak: [[90, 90], [90, 96]], ao: [[90, 90], [90, 96]] } };
    default: return { pre: { ak: CINT, ao: ESTICADO }, fim: { ak: ESTICADO, ao: CINT } };
  }
}

function mao(s, tc, o) {
  const b = base(tc);
  const br = bracos(tc);
  const lado = b.lado;
  const P = (x) => rel(x, lado);
  const aberta = ['sonnal1', 'sonnal2', 'batang', 'agui'].includes(tc.arma) || tc.id === 'kaljebi' || br.mk === 'm';
  const mk = aberta ? 'm' : 'p';
  const mo = br.mo || 'p';
  const firme = b.firme ? PERNA(b.firme === 'k' ? lado : -lado) : null;
  const pernas = { R: b.R, t: b.t || 0, inc: 0, lift: 0, k: b.k, s: b.s };
  if (o.primeiro) s.to({ ...PRONTO }, 0).hold(260);
  s.to(P({ ...pernas, tw: -(br.tw ?? 12), ...br.pre, mk, mo }), 380, { plantar: firme });
  const ak = BRACO(lado);
  if (br.joelho) {
    // joelhada: as mãos puxam para baixo e o joelho de trás sobe ao encontro
    s.to(P({ ...br.fim, t: 10, k: [[112, 0], [12, 0], [60, 0]], s: APOIO }), 180, { ease: 'out', bate: 'j' + PERNA(lado), rastro: null, plantar: PERNA(-lado) })
      .hold(320)
      .to(P({ ...pernas, ...br.pre, t: 0 }), 260, { plantar: PERNA(-lado) });
    return;
  }
  s.to(P({ ...br.fim, tw: 6 }), 170, { ease: 'out', bate: ak, rastro: ak }).hold(280);
  const n = tc.mmao.has('sebom') ? 3 : tc.mmao.has('dubon') ? 2 : 1;
  for (let i = 1; i < n; i++) {
    const vez = i % 2 === 1;
    s.to(P({ ak: vez ? CINT : br.fim.ak, ao: vez ? br.fim.ak : CINT, tw: vez ? -6 : 6 }), 170, { ease: 'out', bate: vez ? BRACO(-lado) : ak, rastro: vez ? BRACO(-lado) : ak }).hold(220);
  }
  s.hold(160);
}

function passo(s, tc, o) {
  const m = tc.mods;
  const P = (x) => rel(x, 1);
  if (o.primeiro) s.to(P(GT), 0).hold(220);
  const frente = () => s.to(P({ ...GT, s: [[34, 40], [10, 40], [90, 40]] }), 170, { plantar: 'c' }).to(P(GT), 170, { plantar: 'd' }).hold(120);
  const tras = () => s.to(P({ ...GT, k: [[-40, 40], [-14, 40], [72, 8]] }), 170, { plantar: 'd' }).to(P(GT), 170, { plantar: 'c' }).hold(120);
  if (m.has('bacuo')) {
    s.to(P({ R: 0, lift: 7, k: [[6, 0], [0, 0], [90, 0]], s: [[6, 0], [0, 0], [90, 0]] }), 150).to(P({ ...GF, lift: 0 }), 150).hold(240)
      .to(P({ R: 0, lift: 7, k: [[6, 0], [0, 0], [90, 0]], s: [[6, 0], [0, 0], [90, 0]] }), 150).to(P({ ...GT, lift: 0 }), 150).hold(180);
  }
  if (m.has('micro')) s.to({ x: s.cur.x + 10 }, 260).hold(120).to({ x: s.cur.x - 10 }, 260).hold(120);
  if (m.has('nagamio') || m.has('cro') || m.has('rangorun') || m.has('gatchin')) { frente(); frente(); }
  if (m.has('murmio')) { tras(); tras(); }
}

// Monta a sequência inteira de uma técnica (com as combinações)
const compiladas = new Map();
export function compilar(nome) {
  if (compiladas.has(nome)) return compiladas.get(nome);
  const e = explicar(nome);
  if (!e?.anim?.length) return null;
  const tcs = e.anim;
  const t0 = tcs[0];
  const s = new Seq(t0.tipo === 'mao' ? PRONTO : t0.tipo === 'chute' && (t0.mods.has('apbal') || t0.mods.has('jajun') || t0.mods.has('duiro')) ? rel(GF, -1) : rel(GT, 1));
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
  s.hold(560);
  const ini = s.k[0].p;
  const voltas = Math.round(((s.cur.rot || 0) - (ini.rot || 0)) / 360) * 360;
  s.to({ ...ini, rot: (ini.rot || 0) + voltas }, 460, { fade: true });
  // tempos
  let acc = 0;
  const ks = s.k.map((k) => { acc += k.dur; return { ...k, fim: acc, ini: acc - k.dur }; });
  const seq = { ks, total: acc, impactos: [], caixas: new Map() };
  for (const k of ks) if (k.bate) seq.impactos.push({ t: k.fim, p3: ponto3(esqueleto(k.p), k.bate) });
  let x0 = Infinity;
  let x1 = -Infinity;
  for (const k of ks) { x0 = Math.min(x0, k.p.x || 0); x1 = Math.max(x1, k.p.x || 0); }
  seq.xMeio = (x0 + x1) / 2;
  // ângulo que mostra melhor: meia-lua e chutes que sobem reto, mais de frente ou mais de lado; mão, mais de lado
  const ids = tcs.map((tc) => tc.id);
  seq.cam = tcs.every((tc) => tc.tipo === 'mao') ? (tcs[0].base === 'jutchum' && base(tcs[0]).R === 0 ? { A: 62, E: 16 } : { A: 22, E: 16 })
    : ['an', 'bakat', 'pyojok'].includes(ids[0]) ? { A: 64, E: 18 }
      : ['apoligui', 'nerio'].includes(ids[0]) && ids.length === 1 ? { A: 22, E: 17 }
        : { ...CAM };
  compiladas.set(nome, seq);
  return seq;
}

// ---------- câmera ----------
function camera(A, E) {
  const a = rad(A);
  const e = rad(E);
  return { A, E, dir: [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], dx: [Math.cos(a), 0, -Math.sin(a)], dy: [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)] };
}
const proj = (cam, p) => [dot(p, cam.dx), -dot(p, cam.dy), dot(p, cam.dir)];

// Caixa (quadrada, chão embaixo) que cabe o movimento inteiro, vista das câmeras pedidas
function caixa(seq, cams) {
  const chave = cams.map((c) => `${c.A}/${c.E}`).join(',');
  if (seq.caixas.has(chave)) return seq.caixas.get(chave);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const marca = (cam, p, folga = 0) => {
    const [x, y] = proj(cam, p);
    x0 = Math.min(x0, x - folga); x1 = Math.max(x1, x + folga); y0 = Math.min(y0, y - folga); y1 = Math.max(y1, y + folga);
  };
  for (let t = 0; t <= seq.total; t += 30) {
    const sk = esqueleto(poseEm(seq, t).pose);
    for (const cam of cams) {
      for (const q of [sk.c, sk.d]) for (const p of [q.joelho, q.tornozelo, q.ponta, q.calcanhar]) marca(cam, p, 5);
      for (const q of [sk.a, sk.b]) for (const p of [q.cot, q.mao, q.dedos]) marca(cam, p, 5);
      marca(cam, sk.cab, L.cabeca + 3);
      marca(cam, sk.H, 12);
    }
  }
  for (const cam of cams) for (const im of seq.impactos) marca(cam, im.p3, 13);
  const lado = Math.max(100, x1 - x0, y1 - y0 + 4);
  const r = [f1((x0 + x1) / 2 - lado / 2), f1(y1 + 4 - lado), f1(lado), f1(lado)];
  seq.caixas.set(chave, r);
  return r;
}

// ---------- tempo → pose ----------
const EASE = {
  io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  out: (k) => 1 - Math.pow(1 - k, 3),
};
function lerpFundo(a, b, k) {
  if (Array.isArray(b)) return b.map((v, i) => lerpFundo(a?.[i], v, k));
  if (typeof b === 'number') return (a ?? b) + (b - (a ?? b)) * k;
  return k < 0.5 ? a ?? b : b;
}
function mistura(p, q, k) {
  const r = {};
  for (const key in q) r[key] = lerpFundo(p[key], q[key], k);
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

// ---------- desenho ----------
const f1 = (n) => Math.round(n * 10) / 10;
const pt = (q) => `${f1(q[0])} ${f1(q[1])}`;
const linha = (pts) => 'M' + pts.map(pt).join('L');
const el = (tag, attrs, pai) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  pai?.appendChild(e);
  return e;
};
let contaSvg = 0;

function criarSvg(cor) {
  const svg = el('svg', { class: 'bn', 'aria-hidden': 'true' });
  const id = 'bnc' + ++contaSvg;
  const clip = el('clipPath', { id }, el('defs', {}, svg));
  const r = { clip: el('circle', { r: L.cabeca - 0.3 }, clip) };
  r.chao = el('ellipse', { class: 'bn-chao' }, svg);
  r.sombra = el('ellipse', { class: 'bn-sombra' }, svg);
  r.corpo = el('g', { class: 'bn-corpo' }, svg);
  const parte = () => el('g', { class: 'bn-p' }, r.corpo);
  const tr = (g, w) => el('path', { class: 'bn-tr', 'stroke-width': w }, g);
  const dk = (g, w) => el('path', { class: 'bn-dk', 'stroke-width': w }, g);
  const pele = (g, w) => el('path', { class: 'bn-pele', 'stroke-width': w }, g);
  r.p = {};
  for (const k of ['c', 'd']) {
    const g = parte();
    r.p[k] = { g, tr: tr(g, 10), dk: dk(g, 7.4), peTr: tr(g, 6.2), pe: pele(g, 3.8) };
  }
  for (const k of ['a', 'b']) {
    const g = parte();
    r.p[k] = { g, tr: tr(g, 8.2), dk: dk(g, 5.8), maoTr: tr(g, 7.8), mao: pele(g, 5.4) };
  }
  {
    const g = parte();
    r.p.tronco = {
      g,
      tr: el('path', { class: 'bn-tr bn-cheio', 'stroke-width': 11.6 }, g),
      dk: el('path', { class: 'bn-dk bn-cheio', 'stroke-width': 9 }, g),
      gola: el('path', { class: 'bn-gola' }, g),
      faixaTr: tr(g, 5.2),
      faixa: el('path', { class: 'bn-faixa', 'stroke-width': 3.2, style: `stroke:${cor}` }, g),
      noTr: tr(g, 3.6),
      no: el('path', { class: 'bn-faixa', 'stroke-width': 1.9, style: `stroke:${cor}` }, g),
    };
  }
  {
    const g = parte();
    r.p.cab = {
      g,
      pescTr: tr(g, 6.8),
      pesc: pele(g, 4.6),
      cab: el('circle', { class: 'bn-cab', r: L.cabeca }, g),
      cabelo: el('circle', { class: 'bn-cabelo', r: L.cabeca + 0.4, 'clip-path': `url(#${id})` }, g),
    };
  }
  r.rastro = el('path', { class: 'bn-rastro' }, svg);
  r.rastro2 = el('path', { class: 'bn-rastro bn-rastro2' }, svg);
  r.seta = el('path', { class: 'bn-seta' }, svg);
  r.imp = el('g', { class: 'bn-impacto' }, svg);
  r.anel = el('circle', { r: 3, class: 'bn-anel' }, r.imp);
  r.raios = el('path', { class: 'bn-raios' }, r.imp);
  return { svg, r };
}

function desenhar(fig, t) {
  const { seq, r, cam } = fig;
  const { pose, seg, prog } = poseEm(seq, t);
  const sk = esqueleto(pose);
  const P = (p) => proj(cam, p);
  const prof = (...ps) => ps.reduce((s, p) => s + dot(p, cam.dir), 0) / ps.length;
  const ordem = [];

  // pernas: calça do quadril ao tornozelo, pé descalço
  for (const k of ['c', 'd']) {
    const q = sk[k];
    const d = linha([q.quadril, q.joelho, q.tornozelo].map(P));
    const pe = linha([q.calcanhar, q.ponta].map(P));
    const e = r.p[k];
    e.tr.setAttribute('d', d);
    e.dk.setAttribute('d', d);
    e.peTr.setAttribute('d', pe);
    e.pe.setAttribute('d', pe);
    ordem.push({ g: e.g, z: prof(q.quadril, q.joelho, q.tornozelo), membro: true });
  }
  // braços: manga até o pulso; mão fechada (punho) ou aberta (faca da mão)
  for (const k of ['a', 'b']) {
    const q = sk[k];
    const d = linha([q.ombro, q.cot, q.pulso].map(P));
    const aberta = pose[k === 'a' ? 'ma' : 'mb'] === 'm';
    const m = aberta ? linha([q.pulso, q.dedos].map(P)) : linha([q.mao, q.mao].map(P));
    const e = r.p[k];
    e.tr.setAttribute('d', d);
    e.dk.setAttribute('d', d);
    e.maoTr.setAttribute('d', m);
    e.mao.setAttribute('d', m);
    e.maoTr.setAttribute('stroke-width', aberta ? 5.8 : 7.8);
    e.mao.setAttribute('stroke-width', aberta ? 3.4 : 5.4);
    ordem.push({ g: e.g, z: prof(q.ombro, q.cot, q.pulso) + 0.4, membro: true });
  }
  // tronco: casaco (ombros e quadril ligados), gola em V, faixa dando a volta na cintura
  const { q } = sk;
  const oD = sk.a.ombro;
  const oE = sk.b.ombro;
  const qD = sk.c.quadril;
  const qE = sk.d.quadril;
  const peito = add(sk.pesc, mul(q.Ut, -5));
  const corpo = `${linha([oE, oD, qD, qE].map(P))}Z${linha([sk.H, peito].map(P))}`;
  const T = r.p.tronco;
  T.tr.setAttribute('d', corpo);
  T.dk.setAttribute('d', corpo);
  const deFrente = dot(q.Ft, cam.dir);
  if (deFrente > 0.12) {
    const v = add(add(sk.pesc, mul(q.Ut, -9)), mul(q.Ft, 3));
    const gl = add(add(sk.pesc, mul(q.Rt, -2.8)), mul(q.Ut, -0.6));
    const gr = add(add(sk.pesc, mul(q.Rt, 2.8)), mul(q.Ut, -0.6));
    const baixo = add(add(sk.cintura, mul(q.Ft, 5.2)), mul(q.Rt, -2.6));
    T.gola.setAttribute('d', `${linha([gl, v, gr].map(P))}${linha([v, baixo].map(P))}`);
  } else T.gola.setAttribute('d', '');
  const rx = 7.6;
  const rz = 5.4;
  const th = Math.atan2(rz * dot(q.Ft, cam.dir), rx * dot(q.Rt, cam.dir));
  const arco = [];
  for (let i = 0; i <= 12; i++) {
    const a = th - Math.PI / 2 + (Math.PI * i) / 12;
    arco.push(P(add(sk.cintura, add(mul(q.Rt, rx * Math.cos(a)), mul(q.Ft, rz * Math.sin(a))))));
  }
  const fx = linha(arco);
  T.faixaTr.setAttribute('d', fx);
  T.faixa.setAttribute('d', fx);
  if (deFrente > 0.05) {
    const no = add(sk.cintura, mul(q.Ft, rz));
    const ponta1 = add(add(no, [0, -7.5, 0]), add(mul(q.Rt, 1.4), mul(q.Ft, 1)));
    const ponta2 = add(add(no, [0, -6.3, 0]), add(mul(q.Rt, -1.6), mul(q.Ft, 1)));
    const d = `${linha([add(no, mul(q.Rt, -1.8)), add(no, mul(q.Rt, 1.8))].map(P))}${linha([no, ponta1].map(P))}${linha([no, ponta2].map(P))}`;
    T.noTr.setAttribute('d', d);
    T.no.setAttribute('d', d);
  } else {
    T.noTr.setAttribute('d', '');
    T.no.setAttribute('d', '');
  }
  const zTronco = prof(sk.H, sk.pesc);
  ordem.push({ g: T.g, z: zTronco });
  // cabeça: pescoço, rosto e o cabelo do lado de trás (mostra para onde ela olha)
  const C = r.p.cab;
  const pc = P(sk.cab);
  const pesc = linha([sk.pesc, sk.cab].map(P));
  C.pescTr.setAttribute('d', pesc);
  C.pesc.setAttribute('d', pesc);
  C.cab.setAttribute('cx', f1(pc[0]));
  C.cab.setAttribute('cy', f1(pc[1]));
  r.clip.setAttribute('cx', f1(pc[0]));
  r.clip.setAttribute('cy', f1(pc[1]));
  const olha = dot(sk.Fh, cam.dir);
  const tras = [-dot(sk.Fh, cam.dx), dot(sk.Fh, cam.dy)];
  const cima = [dot(q.Ut, cam.dx), -dot(q.Ut, cam.dy)];
  const k2 = 1.6 + 3.8 * Math.max(0, olha);
  C.cabelo.setAttribute('cx', f1(pc[0] + tras[0] * 4.2 + cima[0] * k2));
  C.cabelo.setAttribute('cy', f1(pc[1] + tras[1] * 4.2 + cima[1] * k2));
  ordem.push({ g: C.g, z: Math.max(prof(sk.cab), zTronco + 0.5) });

  // ordem de desenho: de trás para a frente
  ordem.sort((x, y) => x.z - y.z);
  const chave = ordem.map((o) => o.g === r.p.c.g ? 'c' : o.g === r.p.d.g ? 'd' : o.g === r.p.a.g ? 'a' : o.g === r.p.b.g ? 'b' : o.g === T.g ? 't' : 'h').join('');
  if (chave !== fig.ordem) {
    for (const o of ordem) r.corpo.appendChild(o.g);
    fig.ordem = chave;
  }
  for (const o of ordem) if (o.membro) o.g.classList.toggle('longe', o.z < zTronco);
  r.corpo.style.opacity = seg.fade ? f1(1 - 0.94 * Math.sin(Math.PI * prog)) : '';

  // chão e sombra
  const sinE = Math.sin(rad(cam.E));
  const centro = P([seq.xMeio, 0, 0]);
  r.chao.setAttribute('cx', f1(centro[0]));
  r.chao.setAttribute('cy', f1(centro[1]));
  r.chao.setAttribute('rx', 34);
  r.chao.setAttribute('ry', f1(34 * sinE));
  const alto = Math.max(0, pose.lift || 0);
  const sb = P([sk.H[0], 0, sk.H[2]]);
  const rs = 15 * (1 - Math.min(0.6, alto / 40));
  r.sombra.setAttribute('cx', f1(sb[0]));
  r.sombra.setAttribute('cy', f1(sb[1]));
  r.sombra.setAttribute('rx', f1(rs));
  r.sombra.setAttribute('ry', f1(rs * sinE + 0.8));

  // caminho do golpe: rastro do pé ou da mão, com ponta de seta
  if (seg.rastro && prog > 0 && (!fig.parado || fig.congelado)) {
    let ini = seg.ini;
    const i = seq.ks.indexOf(seg);
    if (seq.ks[i - 1]?.rastro === seg.rastro) ini = seq.ks[i - 1].ini;
    const pts = [];
    for (let j = 0; j <= 14; j++) {
      const tt = ini + ((t - ini) * j) / 14;
      pts.push(P(ponto3(esqueleto(poseEm(seq, tt).pose), seg.rastro)));
    }
    const op = 1 - Math.max(0, prog - 0.7) / 0.3;
    r.rastro.setAttribute('d', linha(pts));
    r.rastro2.setAttribute('d', linha(pts.slice(7)));
    r.rastro.style.opacity = f1(0.45 * op);
    r.rastro2.style.opacity = f1(0.85 * op);
    const [a, b] = [pts[12], pts[14]];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const n = Math.hypot(dx, dy);
    if (n > 0.6) {
      const ux = dx / n;
      const uy = dy / n;
      const tip = [b[0] + ux * 3.5, b[1] + uy * 3.5];
      r.seta.setAttribute('d', `M${pt(tip)}L${pt([b[0] - uy * 3.2, b[1] + ux * 3.2])}L${pt([b[0] + uy * 3.2, b[1] - ux * 3.2])}Z`);
      r.seta.style.opacity = f1(0.9 * op);
    } else r.seta.style.opacity = 0;
  } else {
    r.rastro.style.opacity = 0;
    r.rastro2.style.opacity = 0;
    r.seta.style.opacity = 0;
  }

  // marca de impacto
  let marca = null;
  for (const im of seq.impactos) {
    const dt = t - im.t;
    if (dt >= 0 && dt < 360) { marca = { im, k: dt / 360 }; break; }
  }
  if (fig.parado && !fig.congelado && seq.impactos[0]) marca = { im: seq.impactos[0], k: 0.35 };
  if (marca) {
    const [x, y] = P(marca.im.p3);
    const k = marca.k;
    r.imp.style.opacity = f1(1 - k);
    r.anel.setAttribute('cx', f1(x));
    r.anel.setAttribute('cy', f1(y));
    r.anel.setAttribute('r', f1(3 + 11 * k));
    const ang = [-60, -20, 20, 60, 100, 140];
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
    f.tempo += (agora - (f.ultimo ?? agora)) * f.vel;
    f.ultimo = agora;
    desenhar(f, f.tempo % f.seq.total);
  }
  for (const f of figuras) if (!f.visivel) f.ultimo = null;
  rodando = algum && !document.hidden;
  if (rodando) requestAnimationFrame(quadro);
}
function ligar() {
  if (!rodando && figuras.size) { rodando = true; requestAnimationFrame(quadro); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) ligar(); });

// Arrastar para o lado gira a câmera em volta do boneco
function permitirGiro(f) {
  let ini = null;
  f.host.addEventListener('pointerdown', (e) => {
    ini = { x: e.clientX, A: f.cam.A };
    f.host.setPointerCapture?.(e.pointerId);
  });
  f.host.addEventListener('pointermove', (e) => {
    if (!ini) return;
    const dx = (e.clientX - ini.x) * (f.espelho ? 1 : -1);
    const c0 = f.seq.cam;
    const A = Math.max(c0.A - 120, Math.min(c0.A + 120, ini.A + dx * 0.6));
    f.cam = camera(A, c0.E);
    if (f.parado) desenhar(f, f.tParado ?? 0);
  });
  const fim = () => { ini = null; };
  f.host.addEventListener('pointerup', fim);
  f.host.addEventListener('pointercancel', fim);
  f.host.addEventListener('dblclick', () => { f.cam = camera(f.seq.cam.A, f.seq.cam.E); if (f.parado) desenhar(f, f.tParado ?? 0); });
}

// Coloca um boneco em cada [data-tec] dentro de raiz. opções: vel (1 = normal), girar (arrastar gira).
// A cor da faixa vem de data-cor.
export function montar(raiz, { vel = 1, girar = false } = {}) {
  raiz.querySelectorAll('[data-tec]:not([data-ok])').forEach((host, i) => {
    const seq = compilar(host.dataset.tec);
    host.dataset.ok = '1';
    if (!seq) return;
    const { svg, r } = criarSvg(host.dataset.cor || '#fff');
    const c0 = seq.cam;
    const cams = girar ? [-120, -80, -40, 0, 40, 80, 120].map((d) => camera(c0.A + d, c0.E)) : [camera(c0.A, c0.E)];
    svg.setAttribute('viewBox', caixa(seq, cams).join(' '));
    host.appendChild(svg);
    const f = { host, svg, r, seq, vel, cam: camera(c0.A, c0.E), tempo: (i * 370) % seq.total, visivel: !obs, parado: reduz() };
    host._boneco = f;
    figuras.add(f);
    if (f.parado) f.tParado = seq.impactos[0]?.t ?? seq.total * 0.4;
    desenhar(f, f.parado ? f.tParado : f.tempo);
    if (girar) permitirGiro(f);
    obs?.observe(host);
  });
  ligar();
}

// Congela o boneco num instante (ms) — para revisar as poses
export function mostrarEm(host, t) {
  const f = host?._boneco;
  if (!f) return;
  f.parado = f.congelado = true;
  f.tParado = t;
  desenhar(f, t);
}

export function velocidade(host, vel) {
  const f = host?._boneco;
  if (f) f.vel = vel;
}

// Mostra a técnica do outro lado (imagem no espelho: a outra perna, a outra mão)
export function espelhar(host, sim) {
  const f = host?._boneco;
  if (!f) return;
  f.espelho = sim;
  f.svg.classList.toggle('espelho', sim);
}

export function duracao(host) {
  return host?._boneco?.seq.total || 0;
}
