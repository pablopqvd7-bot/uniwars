'use strict';
/* UNIWARS · personajes: datos, sistema de poses y dibujo vectorial */
const FOOT = 6;
const CHAR_ORDER = ['jake', 'payton', 'ramses', 'lee', 'kukulkan', 'raj'];
const isCat = id => id === 'jake' || id === 'kukulkan' || id === 'raj';

const CHARS = {
  jake: {
    id: 'jake', name: 'JAKE', animal: 'LOBO', style: 'Cazador veloz', special: 'ZARPAZO AULLANTE',
    blurb: 'Rápido y feroz. Zarpazos que cruzan media arena.',
    stats: { fuerza: 7, velocidad: 8, defensa: 5, agilidad: 7 },
    pal: { fur: '#8d97a8', furD: '#4f5767', furL: '#c9d0dc', belly: '#ece6d6', eye: '#ffb703', outfit: '#17171c', outfit2: '#ffd60a', wrap: '#d62828', nose: '#101014', claw: '#f4f1e8', out: '#1b1d26' },
    palAlt: { fur: '#a0714a', furD: '#5d3b21', furL: '#d9a877', belly: '#f1dfc4', outfit: '#1d3a8a', outfit2: '#f4f4f4', wrap: '#f4a300' },
    B: { thigh: 35, shin: 36, torso: 50, uarm: 27, farm: 26, neck: 22, hs: 1.0, scale: 1.13, shortLen: .55,
      tw: { hip: 30, waist: 27, chest: 38, sh: 40 }, bulge: 1.1, bellyIn: .2,
      th: { thigh: 9, knee: 7, ankle: 5.5, uarm: 7, wrist: 5.5 } },
    idle: { fa: [40, 105], ba: [24, 112], fl: [16, 16], bl: [-18, 22], lean: 6, bounce: 3 },
    walk: { swing: 30, rate: 11 },
    ai: { range: 90, spMin: 110, spMax: 250, aggr: .7 },
    atk: {
      punch: { dmg: 6, su: .07, ac: .07, rc: .16, reach: 66, y: -118, h: 36, kb: 170, stun: .3,
        wind: { fa: [12, 128], lean: 1, fl: [10, 16], bl: [-20, 22] },
        hit: { fa: [94, 4], ba: [36, 112], lean: 16, fl: [28, 26], bl: [-28, 18] } },
      kick: { dmg: 9, su: .12, ac: .08, rc: .22, reach: 84, y: -92, h: 34, kb: 230, stun: .36,
        wind: { fl: [-22, 70], bl: [-8, 10], lean: -2, fa: [50, 110], ba: [20, 100] },
        hit: { fl: [88, 6], bl: [-6, 6], lean: -10, fa: [70, 95], ba: [-40, 95] } },
      special: { type: 'claw', dmg: 15, su: .17, ac: .12, rc: .32, reach: 100, y: -108, h: 74, kb: 300, stun: .45, lunge: 560, cd: 2.6, hits: 1 }
    }
  },
  payton: {
    id: 'payton', name: 'PAYTON', animal: 'TIBURÓN', style: 'Torpedo escurridizo', special: 'MORDISCO TORPEDO',
    blurb: 'Ágil y letal. Se lanza como torpedo con sus fauces abiertas.',
    stats: { fuerza: 6, velocidad: 9, defensa: 4, agilidad: 8 },
    pal: { fur: '#5f8fb5', furD: '#2c5273', furL: '#a2c9e4', belly: '#eef5f8', eye: '#0b0b0f', outfit: '#ff7b00', outfit2: '#15151a', wrap: '#ffd60a', nose: '#12202e', claw: '#ffffff', out: '#10202f' },
    palAlt: { fur: '#4fae8a', furD: '#206b50', furL: '#9fdcc2', outfit: '#7b2cbf', outfit2: '#f4f4f4', wrap: '#ff4d6d' },
    B: { thigh: 35, shin: 37, torso: 52, uarm: 27, farm: 27, neck: 23, hs: 1.02, scale: 1.14, shortLen: .6,
      tw: { hip: 28, waist: 26, chest: 42, sh: 46 }, bulge: 1.06, bellyIn: -.15,
      th: { thigh: 8.5, knee: 6.8, ankle: 5.3, uarm: 7, wrist: 5.5 } },
    idle: { fa: [48, 100], ba: [34, 108], fl: [14, 22], bl: [-16, 26], lean: 8, bounce: 5 },
    walk: { swing: 34, rate: 12.5 },
    ai: { range: 85, spMin: 140, spMax: 330, aggr: .85 },
    atk: {
      punch: { dmg: 5, su: .06, ac: .06, rc: .13, reach: 64, y: -116, h: 36, kb: 140, stun: .26,
        wind: { fa: [20, 120], lean: 4, fl: [12, 20], bl: [-18, 26] },
        hit: { fa: [92, 3], ba: [50, 100], lean: 18, fl: [30, 28], bl: [-30, 20] } },
      kick: { dmg: 8, su: .11, ac: .07, rc: .2, reach: 82, y: -70, h: 40, kb: 210, stun: .34,
        wind: { fl: [-30, 60], bl: [-8, 14], lean: -6, fa: [60, 100], ba: [10, 100] },
        hit: { fl: [80, 2], bl: [-10, 12], lean: -14, fa: [95, 60], ba: [-50, 80] } },
      special: { type: 'bite', dmg: 14, su: .2, ac: .22, rc: .36, reach: 100, y: -96, h: 70, kb: 340, stun: .45, lunge: 820, lift: -170, cd: 2.8, hits: 1 }
    }
  },
  ramses: {
    id: 'ramses', name: 'RAMSES', animal: 'COCODRILO', style: 'Tanque de las ciénagas', special: 'LATIGAZO DE COLA',
    blurb: 'Lento pero devastador. Su cola barre todo a ras de suelo.',
    stats: { fuerza: 10, velocidad: 3, defensa: 9, agilidad: 3 },
    pal: { fur: '#5c9a3c', furD: '#2c5a22', furL: '#9fd070', belly: '#e6d98a', eye: '#ffd23f', outfit: '#f1ead0', outfit2: '#e6b422', wrap: '#e6b422', nose: '#16260f', claw: '#f8f4dc', out: '#14240f' },
    palAlt: { fur: '#8a7a3a', furD: '#4a3f1a', furL: '#c9b868', belly: '#f0e2b0', outfit: '#3a2a6b', outfit2: '#e6b422', wrap: '#c1121f' },
    B: { thigh: 34, shin: 35, torso: 52, uarm: 28, farm: 27, neck: 22, hs: 1.06, scale: 1.12, shortLen: .5,
      tw: { hip: 40, waist: 38, chest: 48, sh: 50 }, bulge: 1.05, bellyIn: .25,
      th: { thigh: 11, knee: 8.5, ankle: 6.5, uarm: 8.5, wrist: 6.5 } },
    idle: { fa: [34, 100], ba: [22, 108], fl: [20, 14], bl: [-22, 20], lean: 3, bounce: 2 },
    walk: { swing: 20, rate: 8 },
    ai: { range: 100, spMin: 60, spMax: 150, aggr: .6 },
    atk: {
      punch: { dmg: 8, su: .13, ac: .08, rc: .26, reach: 74, y: -120, h: 46, kb: 220, stun: .36,
        wind: { fa: [172, 8], lean: -6, fl: [18, 16], bl: [-24, 22] },
        hit: { fa: [72, 14], ba: [30, 100], lean: 22, fl: [32, 30], bl: [-30, 22] } },
      kick: { dmg: 12, su: .2, ac: .1, rc: .3, reach: 88, y: -72, h: 60, kb: 290, stun: .42,
        wind: { fl: [74, 105], bl: [-6, 14], lean: -6, fa: [60, 100], ba: [10, 100] },
        hit: { fl: [78, 4], bl: [-4, 10], lean: -12, fa: [50, 90], ba: [-30, 90] } },
      special: { type: 'tail', dmg: 20, su: .3, ac: .14, rc: .44, reach: 150, y: -34, h: 56, kb: 380, stun: .55, lunge: 0, cd: 3.4, hits: 1, pop: -300 }
    }
  },
  lee: {
    id: 'lee', name: 'LEE', animal: 'OSO PANDA', style: 'Maestro acrobático', special: 'PATADA TORNADO',
    blurb: 'El más ágil. Combos veloces y una patada giratoria doble.',
    stats: { fuerza: 5, velocidad: 7, defensa: 6, agilidad: 10 },
    pal: { fur: '#f4f4ef', furD: '#b9bcc4', furL: '#ffffff', belly: '#ffffff', limb: '#26272e', eye: '#ffffff', outfit: '#d62828', outfit2: '#ffd60a', wrap: '#f2f2f2', nose: '#0f0f12', claw: '#ffffff', out: '#101114' },
    palAlt: { outfit: '#1c6ed5', outfit2: '#f4f4f4', wrap: '#ffd60a' },
    B: { thigh: 34, shin: 35, torso: 48, uarm: 26, farm: 26, neck: 22, hs: 1.04, scale: 1.12, shortLen: .95,
      tw: { hip: 38, waist: 38, chest: 46, sh: 48 }, bulge: 1.1, bellyIn: .1,
      th: { thigh: 10, knee: 7.5, ankle: 6, uarm: 8, wrist: 6 } },
    idle: { fa: [58, 88], ba: [-6, 130], fl: [12, 18], bl: [-20, 30], lean: 4, bounce: 6 },
    walk: { swing: 32, rate: 12 },
    ai: { range: 90, spMin: 90, spMax: 200, aggr: .8 },
    atk: {
      punch: { dmg: 5, su: .05, ac: .05, rc: .11, reach: 62, y: -120, h: 34, kb: 120, stun: .24,
        wind: { fa: [20, 120], lean: 0, fl: [10, 20], bl: [-22, 30] },
        hit: { fa: [92, 2], ba: [10, 110], lean: 12, fl: [24, 26], bl: [-30, 26] } },
      kick: { dmg: 8, su: .09, ac: .07, rc: .17, reach: 80, y: -112, h: 36, kb: 190, stun: .3,
        wind: { fl: [30, 100], bl: [-10, 14], lean: -4, fa: [70, 100], ba: [20, 100] },
        hit: { fl: [104, 8], bl: [-4, 8], lean: -18, fa: [120, 50], ba: [-40, 70] } },
      special: { type: 'spin', dmg: 8, su: .12, ac: .3, rc: .26, reach: 96, y: -100, h: 96, kb: 230, stun: .4, lunge: 470, lift: -330, cd: 2.8, hits: 2 }
    }
  },
  kukulkan: {
    id: 'kukulkan', name: 'KUKULKAN', animal: 'JAGUAR', style: 'Cazador emplumado', special: 'SALTO DEL JAGUAR',
    blurb: 'Acecha en cuclillas y cae desde el cielo con las garras por delante.',
    stats: { fuerza: 8, velocidad: 7, defensa: 4, agilidad: 9 },
    marks: 'rosette',
    pal: { fur: '#d9962b', furD: '#7b4a10', furL: '#f4c964', belly: '#f7e8c6', spot: '#1a0f05', eye: '#5be39a', outfit: '#127a5c', outfit2: '#ffd60a', wrap: '#1fb58a', nose: '#2b1414', claw: '#f4efe0', out: '#2a1606' },
    palAlt: { fur: '#2f2b36', furD: '#15131b', furL: '#5d566c', belly: '#3d3948', spot: '#7a7090', outfit: '#7b2cbf', wrap: '#e6b422', eye: '#ffd23f' },
    B: { thigh: 35, shin: 36, torso: 50, uarm: 27, farm: 26, neck: 22, hs: 1.02, scale: 1.14, shortLen: .5,
      tw: { hip: 30, waist: 26, chest: 41, sh: 44 }, bulge: 1.1, bellyIn: .2,
      th: { thigh: 9.5, knee: 7.4, ankle: 5.6, uarm: 7.4, wrist: 5.6 } },
    idle: { fa: [30, 112], ba: [10, 122], fl: [26, 30], bl: [-26, 36], lean: 14, bounce: 5 },
    walk: { swing: 34, rate: 12 },
    ai: { range: 95, spMin: 140, spMax: 300, aggr: .85 },
    atk: {
      punch: { dmg: 6, su: .06, ac: .07, rc: .14, reach: 64, y: -116, h: 40, kb: 150, stun: .26,
        wind: { fa: [10, 132], ba: [0, 130], lean: 10, fl: [24, 30], bl: [-26, 36] },
        hit: { fa: [98, 6], ba: [72, 10], lean: 22, fl: [34, 30], bl: [-34, 30] } },
      kick: { dmg: 8, su: .1, ac: .08, rc: .2, reach: 82, y: -96, h: 36, kb: 210, stun: .32,
        wind: { fl: [-18, 80], bl: [-10, 14], lean: 4, fa: [40, 110], ba: [20, 110] },
        hit: { fl: [92, 6], bl: [-8, 10], lean: -14, fa: [60, 100], ba: [-50, 90] } },
      special: { type: 'pounce', dmg: 15, su: .16, ac: .28, rc: .3, reach: 80, y: -70, h: 130, kb: 320, stun: .45, lunge: 400, lift: -600, cd: 2.8, hits: 1 }
    }
  },
  raj: {
    id: 'raj', name: 'RAJ', animal: 'TIGRE', style: 'Rey de la jungla', special: 'RUGIDO SÍSMICO',
    blurb: 'Imponente y elegante. Su rugido lanza una onda que arrasa el frente.',
    stats: { fuerza: 9, velocidad: 5, defensa: 7, agilidad: 6 },
    marks: 'stripes',
    pal: { fur: '#ec8a2b', furD: '#a8520f', furL: '#ffb85c', belly: '#fff2dc', spot: '#17100a', eye: '#ffc21a', outfit: '#2a2e78', outfit2: '#ffd24a', wrap: '#17171c', nose: '#e8788a', claw: '#fff6e0', out: '#2b1305' },
    palAlt: { fur: '#f2eee6', furD: '#b9b3a8', furL: '#ffffff', belly: '#ffffff', spot: '#3c5a86', eye: '#7fd8ff', outfit: '#8a1c1c', wrap: '#3c5a86' },
    B: { thigh: 36, shin: 37, torso: 53, uarm: 28, farm: 27, neck: 22, hs: 1.06, scale: 1.16, shortLen: .95,
      tw: { hip: 34, waist: 30, chest: 48, sh: 52 }, bulge: 1.06, bellyIn: .1,
      th: { thigh: 10, knee: 7.8, ankle: 5.8, uarm: 8, wrist: 6 } },
    idle: { fa: [46, 96], ba: [34, 104], fl: [12, 10], bl: [-14, 14], lean: 2, bounce: 2 },
    walk: { swing: 24, rate: 9 },
    ai: { range: 105, spMin: 70, spMax: 200, aggr: .65 },
    atk: {
      punch: { dmg: 7, su: .09, ac: .07, rc: .2, reach: 72, y: -112, h: 44, kb: 200, stun: .32,
        wind: { fa: [165, 40], lean: -6, fl: [14, 12], bl: [-18, 16] },
        hit: { fa: [78, 22], ba: [30, 100], lean: 16, fl: [26, 24], bl: [-24, 18] } },
      kick: { dmg: 10, su: .15, ac: .09, rc: .26, reach: 90, y: -64, h: 44, kb: 260, stun: .38,
        wind: { fl: [-34, 72], bl: [-6, 10], lean: -8, fa: [60, 100], ba: [20, 100] },
        hit: { fl: [72, 2], bl: [-8, 8], lean: -16, fa: [90, 60], ba: [-60, 70] } },
      special: { type: 'roar', dmg: 15, su: .32, ac: .2, rc: .4, reach: 210, y: -105, h: 120, kb: 460, stun: .5, lunge: 0, cd: 3.2, hits: 1 }
    }
  }
};
for (const id of CHAR_ORDER) CHARS[id].palFull = id;

/* ---------- Estadísticas derivadas ---------- */
function derive(ch) {
  const s = ch.stats;
  return {
    spd: 130 + s.velocidad * 18,
    jv: 620 + s.agilidad * 28,
    atkMult: .7 + s.fuerza * .06,
    defMult: 1.25 - s.defensa * .05,
    aspd: .82 + s.agilidad * .035
  };
}

/* ---------- Poses ---------- */
const BASE = { rot: 0, pivot: -85, dx: 0, dy: 0, lean: 0, head: 0, fa: [40, 105], ba: [24, 112], fl: [16, 16], bl: [-18, 22],
  tail: 165, curl: -4, mouth: 0, brow: 0, eye: 'open', grounded: true, fx: 0, claws: 0, ear: 0, sash: 0 };
const SMOOTH = ['lean', 'head', 'tail', 'curl', 'mouth', 'brow'];
const SMOOTHA = ['fa', 'ba', 'fl', 'bl'];
function clonePose(p) { const r = Object.assign({}, p); for (const k of SMOOTHA) r[k] = p[k].slice(); return r; }
function applyOv(P, o) { for (const k in o) P[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; return P; }
function mixPose(a, b, k) {
  const r = Object.assign({}, b);
  for (const key of SMOOTH) r[key] = lerp(a[key], b[key], k);
  for (const key of SMOOTHA) r[key] = [lerp(a[key][0], b[key][0], k), lerp(a[key][1], b[key][1], k)];
  return r;
}
function smoothPose(prev, tgt, k) { return prev ? mixPose(prev, tgt, k) : clonePose(tgt); }

function atkE(a) {
  let t = a.t;
  if (t < a.su) return -.25 * eOut(t / a.su);
  t -= a.su;
  if (t < a.ac) return lerp(-.25, 1, eOut(t / (a.ac * .4)));
  t -= a.ac;
  return 1 - eIO(t / a.rc);
}

function idlePose(f, t) {
  const c = f.ch, I = c.idle, P = clonePose(BASE), sd = f.seed || 0;
  applyOv(P, { fa: I.fa, ba: I.ba, fl: I.fl, bl: I.bl, lean: I.lean });
  const s = Math.sin(t * 2.6 + sd), s2 = Math.sin(t * 2.6 + 1.2 + sd);
  P.lean += s * 1.4; P.fl[1] += s2 * I.bounce; P.bl[1] += s2 * I.bounce;
  P.fa[1] += s * 4; P.ba[1] += s2 * 4; P.fa[0] += s * 2;
  P.tail = 165 + Math.sin(t * 1.8 + sd) * 8; P.curl = -3 + Math.sin(t * 1.8 + 1 + sd) * 2;
  P.ear = Math.max(0, Math.sin(t * .9 + sd * 3) * 8 - 7.2);
  P.sash = Math.sin(t * 3 + sd) * .3;
  P.eye = ((t + sd) % 3.4) < .12 ? 'blink' : 'open';
  P.brow = f.fight ? .55 : 0;
  return P;
}

function walkPose(f, t) {
  const c = f.ch, P = idlePose(f, t), w = c.walk, ph = f.walkPh, s = Math.sin(ph), co = Math.cos(ph);
  P.fl = [s * w.swing + 6, 10 + 42 * Math.max(0, co)];
  P.bl = [-s * w.swing - 6, 10 + 42 * Math.max(0, -co)];
  P.fa = [c.idle.fa[0] - s * 16, c.idle.fa[1]];
  P.ba = [c.idle.ba[0] + s * 16, c.idle.ba[1]];
  P.lean = c.idle.lean + 4;
  P.tail = 165 + Math.sin(ph) * 10; P.sash = Math.sin(ph) * .5;
  return P;
}

function jumpPose(f, t) {
  const P = idlePose(f, t), up = f.vy < 0;
  P.grounded = false;
  P.fl = up ? [44, 80] : [20, 36]; P.bl = up ? [-8, 70] : [-14, 28];
  P.fa = up ? [125, 55] : [75, 70]; P.ba = up ? [100, 60] : [50, 80];
  P.lean = up ? 8 : 2; P.mouth = .25; P.tail = up ? 150 : 185;
  return P;
}

function blockPose(f, t) {
  const P = idlePose(f, t);
  P.fa = [50, 122]; P.ba = [36, 128]; P.lean = 12; P.head = 4;
  P.fl = [30, 46]; P.bl = [-22, 42]; P.eye = 'open'; P.brow = .9;
  return P;
}

function hitPose(f, t) {
  const P = idlePose(f, t), k = Math.exp(-f.st * 7), h = f.heavy ? 1.5 : 1;
  applyOv(P, { lean: -4 - 24 * k * h, head: -26 * k * h, fa: [26 - 50 * k, 40], ba: [-6, 70 - 30 * k], fl: [-6, 30], bl: [-24, 34], mouth: .8, eye: 'hurt', brow: 0 });
  P.rot = -7 * k * h;
  if (f.y < -2) { P.grounded = false; P.rot = -20 * k * h; }
  P.tail = 180;
  return P;
}

function winPose(f, t) {
  const P = idlePose(f, t), s = f.st;
  applyOv(P, { fa: [172, 8], ba: [30, 100], lean: -4, head: -8, eye: 'happy', mouth: .6, brow: 0 });
  P.fa[0] += Math.sin(s * 9) * 6;
  const u = (s * 1.3) % 1;
  if (u < .5) { const h = Math.sin(u * TAU); P.grounded = false; P.dy = -34 * h; P.fl = [20, 30]; P.bl = [-18, 36]; }
  return P;
}

function koPose(f, t) {
  const P = idlePose(f, t), s = f.st;
  P.eye = 'hurt'; P.mouth = .8; P.brow = 0;
  if (s < .55) { /* pierde el equilibrio */
    const u = s / .55, sw = Math.sin(s * 20);
    P.lean = -6 - 30 * eIO(u) + sw * 7; P.head = -8 * u + sw * 10;
    P.fa = [70 + sw * 70, 50]; P.ba = [40 - sw * 70, 60];
    P.fl = [10 + sw * 12, 30]; P.bl = [-14 - sw * 12, 34];
    P.eye = 'dizzy'; P.mouth = .5; P.tail = 190;
  } else if (s < 1.05) { /* caída */
    const u = (s - .55) / .5, k = eIn(u);
    P.grounded = false; P.rot = -90 * k; P.pivot = 0; P.dx = -26 * k; P.dy = -18 * k;
    P.lean = -26 * (1 - k); P.fa = [lerp(90, 130, k), 30]; P.ba = [lerp(30, 20, k), 40];
    P.fl = [lerp(10, 8, k), lerp(30, 10, k)]; P.bl = [-12, 14]; P.head = -10 * k;
    P.eye = 'dizzy'; P.mouth = .6; P.tail = lerp(190, 100, k);
  } else { /* desmayado */
    const u = s - 1.05, bounce = u < .3 ? 6 * Math.sin(u / .3 * Math.PI) : 0;
    P.grounded = false; P.rot = -90 + bounce + Math.sin(s * 2.2) * .8; P.pivot = 0; P.dx = -26; P.dy = -18 + (u < .3 ? -8 * Math.sin(u / .3 * Math.PI) : 0);
    P.lean = 0; P.fa = [130, 24]; P.ba = [20, 14]; P.fl = [8, 10]; P.bl = [-12, 14]; P.head = -12;
    P.eye = 'x'; P.mouth = .35 + Math.sin(s * 2.2) * .1; P.tail = 100; P.curl = 3;
  }
  return P;
}

function specialPose(f, P, a, d, e, t) {
  const type = d.type, tt = a.t - a.su;
  if (type === 'claw') {
    if (e < 0) { const w = applyOv(clonePose(P), { lean: -8, fa: [155, 50], ba: [120, 60], fl: [30, 55], bl: [-26, 40], mouth: .3, claws: 1 }); return mixPose(P, w, -e / .25); }
    const h = applyOv(clonePose(P), { lean: 30, fa: [105, 8], ba: [80, 14], fl: [44, 24], bl: [-40, 30], mouth: 1, head: 6, brow: 1, claws: 1 });
    const R = mixPose(P, h, e); R.fx = e; R.claws = 1; R.eye = 'open'; return R;
  }
  if (type === 'bite') {
    if (e < 0) { const w = applyOv(clonePose(P), { lean: -14, fa: [-40, 40], ba: [-30, 50], fl: [26, 60], bl: [-24, 50], mouth: .4 }); return mixPose(P, w, -e / .25); }
    const h = applyOv(clonePose(P), { lean: 0, fa: [178, 0], ba: [172, 0], fl: [-8, 5], bl: [-14, 5], head: 0, brow: 1, tail: 104, curl: 2 });
    const R = mixPose(P, h, e);
    R.rot = 76 * e; R.pivot = -85; R.dy = -26 * e; R.grounded = false; R.fx = e;
    const snap = clamp((tt - a.ac * .55) / (a.ac * .18), 0, 1);
    R.mouth = tt < 0 ? .4 : (tt < a.ac ? 1 - snap : lerp(0, 0, 1)); R.mouth = Math.max(R.mouth, 0);
    return R;
  }
  if (type === 'tail') {
    if (e < 0) {
      const w = applyOv(clonePose(P), { lean: -10, fa: [40, 110], ba: [30, 120], fl: [24, 50], bl: [-24, 50], mouth: .3 });
      const R = mixPose(P, w, -e / .25); R.tail = 165 + (-e / .25) * 40; R.curl = -6; return R;
    }
    const h = applyOv(clonePose(P), { lean: 20, fa: [34, 100], ba: [24, 110], fl: [34, 44], bl: [-34, 52], head: -4, mouth: .8, brow: 1 });
    const R = mixPose(P, h, e); R.tail = 165 - e * 150; R.curl = 4 + 10 * (1 - e); R.fx = e; return R;
  }
  if (type === 'pounce') {
    if (e < 0) { const w = applyOv(clonePose(P), { lean: 20, fa: [10, 95], ba: [0, 100], fl: [50, 102], bl: [-50, 106], mouth: .2, brow: 1, claws: 1, tail: 190 }); return mixPose(P, w, -e / .25); }
    const h = applyOv(clonePose(P), { lean: 6, fa: [84, 6], ba: [70, 10], fl: [-14, 30], bl: [-34, 52], mouth: 1, brow: 1, claws: 1, tail: 170, curl: 4 });
    const R = mixPose(P, h, Math.min(1, e * 1.2)); R.rot = 38 * e; R.pivot = -85; R.dy = -8 * e; R.grounded = false; R.claws = 1; R.fx = e; R.eye = 'open'; return R;
  }
  if (type === 'roar') {
    if (e < 0) { const w = applyOv(clonePose(P), { lean: -16, fa: [34, 60], ba: [24, 64], fl: [22, 30], bl: [-22, 34], head: -6, mouth: .3, brow: .5 }); return mixPose(P, w, -e / .25); }
    const h = applyOv(clonePose(P), { lean: -8, head: -22, fa: [8, 60], ba: [-4, 70], fl: [26, 26], bl: [-26, 30], mouth: 1, brow: 1 });
    const R = mixPose(P, h, e); R.dx = Math.sin(a.t * 70) * 2.2 * Math.max(0, e); R.fx = e; R.eye = 'open'; return R;
  }
  /* spin */
  if (e < 0) { const w = applyOv(clonePose(P), { lean: -4, fa: [100, 100], ba: [100, 100], fl: [30, 70], bl: [-20, 60], mouth: .2 }); return mixPose(P, w, -e / .25); }
  const h = applyOv(clonePose(P), { lean: 0, fa: [160, 30], ba: [-30, 90], fl: [96, 4], bl: [14, 100], brow: 1, mouth: .7 });
  const R = mixPose(P, h, Math.min(1, e * 1.4));
  const sp = clamp((a.t - a.su * .3) / (a.ac + a.su * .5), 0, 1);
  R.rot = 360 * eIO(sp); R.pivot = -92; R.grounded = false; R.dy = -26 * Math.sin(Math.PI * sp); R.fx = e;
  return R;
}

function atkPose(f, t) {
  const c = f.ch, a = f.atk, d = c.atk[a.kind], P = idlePose(f, t), e = atkE(a);
  P.brow = .8;
  if (a.kind === 'special') return specialPose(f, P, a, d, e, t);
  if (e < 0) { const w = applyOv(clonePose(P), d.wind); return mixPose(P, w, -e / .25); }
  const h = applyOv(clonePose(P), d.hit); h.mouth = .45;
  const R = mixPose(P, h, e); R.fx = e;
  if (f.y < -4) { R.grounded = false; }
  return R;
}

function poseFor(f, t) {
  switch (f.state) {
    case 'walk': return walkPose(f, t);
    case 'jump': return jumpPose(f, t);
    case 'block': return blockPose(f, t);
    case 'hit': return hitPose(f, t);
    case 'win': return winPose(f, t);
    case 'ko': return koPose(f, t);
    case 'atk': { const P = atkPose(f, t); if (f.y < -4 && f.atk.kind !== 'special') P.grounded = false; return P; }
    default: return idlePose(f, t);
  }
}

/* ---------- Geometría del esqueleto ---------- */
function solve(ch, P) {
  const B = ch.B;
  const ext = a => B.thigh * Math.cos(a[0] * DEG) + B.shin * Math.cos((a[0] - a[1]) * DEG);
  const hipY = P.grounded ? -(Math.max(ext(P.fl), ext(P.bl)) + FOOT) : -(B.thigh + B.shin) * .9 - FOOT;
  const hip = { x: 0, y: hipY };
  const lean = P.lean * DEG;
  const dir = { x: Math.sin(lean), y: -Math.cos(lean) };
  const nf = { x: -dir.y, y: dir.x };
  const sh = { x: hip.x + dir.x * B.torso, y: hip.y + dir.y * B.torso };
  const leg = (a, ox) => {
    const hp = { x: hip.x + ox, y: hip.y }, k = a[0] * DEG, s = (a[0] - a[1]) * DEG;
    const kn = { x: hp.x + Math.sin(k) * B.thigh, y: hp.y + Math.cos(k) * B.thigh };
    const an = { x: kn.x + Math.sin(s) * B.shin, y: kn.y + Math.cos(s) * B.shin };
    return { hip: hp, knee: kn, ank: an, s };
  };
  const arm = (a, side) => {
    const s0 = { x: sh.x - dir.x * 8 + nf.x * side * 3, y: sh.y - dir.y * 8 + nf.y * side * 3 };
    const u = a[0] * DEG, f = (a[0] + a[1]) * DEG;
    const el = { x: s0.x + Math.sin(u) * B.uarm, y: s0.y + Math.cos(u) * B.uarm };
    const wr = { x: el.x + Math.sin(f) * B.farm, y: el.y + Math.cos(f) * B.farm };
    return { sh: s0, el, wr, f, u };
  };
  const head = { x: sh.x + dir.x * B.neck, y: sh.y + dir.y * B.neck };
  return { hip, sh, dir, nf, fl: leg(P.fl, 3), bl: leg(P.bl, -3), fa: arm(P.fa, 1), ba: arm(P.ba, -1), head, lean: P.lean };
}

/* ---------- Dibujo ---------- */
function capsulePath(c, a, b, r0, r1) {
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  c.beginPath();
  c.arc(a.x, a.y, r0, ang + Math.PI / 2, ang - Math.PI / 2);
  c.arc(b.x, b.y, r1, ang - Math.PI / 2, ang + Math.PI / 2);
  c.closePath();
}
function limb(c, a, b, r0, r1, col, out) {
  capsulePath(c, a, b, r0, r1);
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
  if (ny > 0 || (ny === 0 && nx < 0)) { nx = -nx; ny = -ny; }
  const r = (r0 + r1) / 2;
  c.fillStyle = lg(c, mx + nx * r, my + ny * r, mx - nx * r, my - ny * r, [[0, shade(col, .22)], [.5, col], [1, shade(col, -.32)]]);
  c.fill(); c.lineWidth = 2.2; c.strokeStyle = out; c.lineJoin = 'round'; c.stroke();
}
function lerpP(a, b, t) { return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }; }

/* manchas (jaguar) y rayas (tigre) sobre los miembros */
function marks(c, ch, a, b, r, pal, back) {
  if (!ch.marks) return;
  const col = back ? shade(pal.spot, -.2) : pal.spot;
  let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
  if (ch.marks === 'rosette') {
    [[.2, .35], [.5, -.3], [.8, .3]].forEach(([t, o]) => {
      const p = lerpP(a, b, t), x = p.x + nx * r * o, y = p.y + ny * r * o;
      ell(c, x, y, r * .36, r * .3, col); ell(c, x, y, r * .14, r * .11, back ? shade(pal.fur, -.28) : pal.fur);
    });
  } else {
    [.16, .4, .64, .88].forEach(t => band(c, a, b, t, r * .92, 2.4, col, col));
  }
}

function drawFoot(c, ch, L, pal, back) {
  const col = back ? shade(pal.limb || pal.fur, -.28) : (pal.limb || pal.fur), o = pal.out;
  c.save(); c.translate(L.ank.x, L.ank.y); c.rotate(-L.s);
  if (ch.id === 'payton') {
    smoothPath(c, P2([[-5, -3], [10, -3], [21, 4], [9, 7.5], [-5, 6]])); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  } else if (ch.id === 'ramses') {
    smoothPath(c, P2([[-6, -3], [10, -3], [16, 2], [14, 6.5], [-5, 7]])); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
    for (let i = 0; i < 3; i++) poly(c, [[14, -.5 + i * 2.8], [20, .8 + i * 2.8], [14, 1.9 + i * 2.8]], pal.claw, o, .9);
  } else {
    smoothPath(c, P2([[-5, -3], [8, -3], [14, 1], [14, 5.5], [0, 7.5], [-6, 4.5]])); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
    if (isCat(ch.id)) for (let i = 0; i < 3; i++) poly(c, [[13, 0 + i * 2.5], [18, 1 + i * 2.5], [13, 2 + i * 2.5]], pal.claw, o, .8);
  }
  c.restore();
}

function drawLeg(c, ch, L, pal, back) {
  const B = ch.B, th = B.th, o = pal.out, base = pal.limb || pal.fur, col = back ? shade(base, -.28) : base;
  limb(c, L.knee, L.ank, th.knee, th.ankle, col, o);
  limb(c, L.hip, L.knee, th.thigh, th.knee, col, o);
  marks(c, ch, L.knee, L.ank, th.knee, pal, back); marks(c, ch, lerpP(L.hip, L.knee, .4), L.knee, th.thigh, pal, back);
  /* venda en el tobillo */
  const w0 = lerpP(L.knee, L.ank, .62);
  limb(c, w0, L.ank, th.ankle + 1.2, th.ankle + 1.2, back ? shade(pal.wrap, -.25) : pal.wrap, o);
  drawFoot(c, ch, L, pal, back);
  /* pantalón / short */
  const sl = B.shortLen, e = sl <= 1 ? lerpP(L.hip, L.knee, sl) : L.knee;
  limb(c, L.hip, e, th.thigh + 2.4, th.thigh + (sl > .9 ? 2.2 : 3), back ? shade(pal.outfit, -.22) : pal.outfit, o);
  const trim = ch.id === 'ramses' ? pal.outfit2 : (ch.id === 'jake' || ch.id === 'payton' || ch.id === 'kukulkan' || ch.id === 'raj') ? pal.outfit2 : null;
  if (trim) band(c, L.hip, e, .9, th.thigh + 3.2, 3.2, back ? shade(trim, -.25) : trim, o);
}

/* banda fina perpendicular a un miembro, en la posición t */
function band(c, a, b, t, r, w, col, o) {
  const p = lerpP(a, b, t); let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
  c.beginPath(); c.moveTo(p.x + nx * r, p.y + ny * r); c.lineTo(p.x - nx * r, p.y - ny * r);
  c.lineCap = 'butt'; c.lineWidth = w + 2.4; c.strokeStyle = o; c.stroke();
  c.lineWidth = w; c.strokeStyle = col; c.stroke(); c.lineCap = 'round';
}

function drawHand(c, ch, A, pal, back, P) {
  const dx = Math.sin(A.f), dy = Math.cos(A.f), cx = A.wr.x + dx * 4, cy = A.wr.y + dy * 4, o = pal.out;
  const dk = v => back ? shade(v, -.25) : v, base = pal.limb || pal.fur;
  c.save(); c.translate(cx, cy); c.rotate(Math.atan2(dy, dx));
  if (isCat(ch.id)) {
    const cl = P.claws ? 1.8 : 1;
    for (let i = -1; i <= 1; i++) poly(c, [[6, i * 3.3 - 1.7], [6 + 7 * cl, i * 3.8], [6, i * 3.3 + 1.7]], pal.claw, o, 1);
    ell(c, 0, 0, 8.5, 7.5, dk(pal.fur), o, 2.2);
  } else if (ch.id === 'payton') {
    ell(c, 0, 0, 9.5, 8.5, dk(pal.wrap), o, 2.2);
    c.fillStyle = dk(pal.outfit2); c.fillRect(-9, -2, 8, 4);
    ell(c, 2.5, -3, 3, 2, 'rgba(255,255,255,.55)');
  } else if (ch.id === 'ramses') {
    ell(c, 0, 0, 9.5, 8.5, dk(pal.fur), o, 2.2);
    for (let i = -1; i <= 1; i++) poly(c, [[7, i * 3.6 - 1.5], [13, i * 3.8], [7, i * 3.6 + 1.5]], pal.claw, o, .9);
  } else {
    ell(c, 0, 0, 9, 8, dk(base), o, 2.2);
    ell(c, 2, -3, 2.6, 1.8, 'rgba(255,255,255,.25)');
  }
  c.restore();
}

function drawArm(c, ch, A, pal, back, P) {
  const th = ch.B.th, o = pal.out, base = pal.limb || pal.fur, col = back ? shade(base, -.28) : base;
  if (ch.id === 'payton') { /* aleta lateral en el antebrazo */
    const a = lerpP(A.el, A.wr, .25), b = lerpP(A.el, A.wr, .8);
    let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (ny > 0) { nx = -nx; ny = -ny; }
    poly(c, [[a.x, a.y], [lerp(a.x, b.x, .35) + nx * 16, lerp(a.y, b.y, .35) + ny * 16], [b.x, b.y]], back ? shade(pal.furD, -.2) : pal.furD, o, 1.8);
  }
  limb(c, A.sh, A.el, th.uarm, th.uarm - 1, col, o);
  limb(c, A.el, A.wr, th.uarm - 1, th.wrist, col, o);
  marks(c, ch, A.sh, A.el, th.uarm, pal, back); marks(c, ch, A.el, lerpP(A.el, A.wr, .45), th.uarm - 1, pal, back);
  const w0 = lerpP(A.el, A.wr, .48);
  limb(c, w0, A.wr, th.wrist + 1.6, th.wrist + 1.6, back ? shade(pal.wrap, -.25) : pal.wrap, o);
  const ab = (ch.id === 'ramses' || ch.id === 'raj') ? pal.outfit2 : ch.id === 'kukulkan' ? pal.wrap : null;
  if (ab) { const g = lerpP(A.sh, A.el, .35); limb(c, g, lerpP(A.sh, A.el, .6), th.uarm + 1.5, th.uarm + 1.5, back ? shade(ab, -.25) : ab, o); }
  drawHand(c, ch, A, pal, back, P);
}

function drawTail(c, ch, P, S, pal) {
  const o = pal.out, hip = S.hip;
  if (ch.id === 'lee') { ell(c, hip.x - 17, hip.y - 4, 7.5, 7, shade(pal.fur, -.05), o, 2); return; }
  const N = 7, Ls = ch.id === 'ramses' ? 15 : (ch.id === 'kukulkan' || ch.id === 'raj') ? 13 : 12;
  let x = hip.x - 6, y = hip.y - 2; const pts = [{ x, y }];
  for (let i = 0; i < N; i++) {
    const a = (P.tail + P.curl * i) * DEG;
    x += Math.cos(a) * Ls; y += Math.sin(a) * Ls; pts.push({ x, y });
  }
  let R;
  if (ch.id === 'jake') R = [5, 9, 12.5, 14, 12.5, 8.5, 3.5, 1.5];
  else if (ch.id === 'payton') R = [8, 7.5, 7, 6, 5, 4, 3, 2.5];
  else if (ch.id === 'kukulkan' || ch.id === 'raj') R = [5.5, 6.5, 7, 7, 6.5, 6, 5, 3.5];
  else R = [11, 10, 9, 8, 6.5, 5, 3.5, 2];
  const nrm = i => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
    let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; return { x: nx / l, y: ny / l };
  };
  if (ch.id === 'ramses') { /* púas dorsales */
    for (let i = 0; i < N; i++) {
      const n = nrm(i), m = lerpP(pts[i], pts[i + 1], .5), sg = n.y > 0 ? -1 : 1, d = { x: pts[i + 1].x - pts[i].x, y: pts[i + 1].y - pts[i].y }, dl = Math.hypot(d.x, d.y) || 1;
      const r = R[i] + 4.5;
      poly(c, [[m.x - d.x / dl * 4 + n.x * sg * R[i] * .6, m.y - d.y / dl * 4 + n.y * sg * R[i] * .6], [m.x + n.x * sg * r, m.y + n.y * sg * r], [m.x + d.x / dl * 4 + n.x * sg * R[i] * .6, m.y + d.y / dl * 4 + n.y * sg * R[i] * .6]], pal.furD, o, 1.4);
    }
  }
  const L = [], Rr = [];
  for (let i = 0; i <= N; i++) { const n = nrm(i); L.push({ x: pts[i].x + n.x * R[i], y: pts[i].y + n.y * R[i] }); Rr.push({ x: pts[i].x - n.x * R[i], y: pts[i].y - n.y * R[i] }); }
  const shape = L.concat(Rr.reverse());
  smoothPath(c, shape);
  const e = pts[N], b0 = pts[0];
  let col0 = pal.fur, col1 = pal.fur;
  if (ch.id === 'jake') { col1 = pal.furL; }
  const g = lg(c, b0.x, b0.y, e.x, e.y, ch.id === 'jake' ? [[0, pal.furD], [.35, pal.fur], [.8, pal.furL], [1, '#ffffff']] : ch.marks ? [[0, pal.fur], [.76, pal.fur], [.8, pal.spot], [1, pal.spot]] : [[0, pal.fur], [1, shade(pal.fur, -.2)]]);
  c.fillStyle = g; c.fill(); c.lineWidth = 2.2; c.strokeStyle = o; c.stroke();
  if (ch.id === 'jake') { /* mechones */
    c.strokeStyle = pal.furD; c.lineWidth = 1.2;
    for (let i = 1; i < N - 1; i += 1) { const n = nrm(i), p = pts[i]; c.beginPath(); c.moveTo(p.x + n.x * R[i] * .5, p.y + n.y * R[i] * .5); c.lineTo(p.x + n.x * R[i] * .9 + 3, p.y + n.y * R[i] * .9); c.stroke(); }
  }
  if (ch.marks) {
    for (let i = 1; i < N - 1; i++) {
      const n = nrm(i), p = pts[i];
      if (ch.marks === 'rosette') { ell(c, p.x + n.x * R[i] * .3, p.y + n.y * R[i] * .3, R[i] * .4, R[i] * .33, pal.spot); ell(c, p.x + n.x * R[i] * .3, p.y + n.y * R[i] * .3, R[i] * .15, R[i] * .12, pal.fur); }
      else band(c, pts[i], pts[i + 1], .5, R[i] * .95, 2.8, pal.spot, pal.spot);
    }
  }
  if (ch.id === 'payton') { /* aleta caudal */
    const a = Math.atan2(e.y - pts[N - 1].y, e.x - pts[N - 1].x), ca = Math.cos(a), sa = Math.sin(a);
    const q = (u, v) => [e.x + ca * u - sa * v, e.y + sa * u + ca * v];
    poly(c, [q(-2, 0), q(8, -20), q(15, -22), q(10, -8), q(16, 0), q(10, 8), q(15, 22), q(8, 20)], pal.furD, o, 2);
  }
}

function drawEye(c, x, y, r, mode, style, pal, brow, lineCol) {
  const lc = lineCol || pal.out;
  c.lineCap = 'round';
  if (mode === 'blink') { c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.lineWidth = 2.2; c.strokeStyle = lc; c.stroke(); return; }
  if (mode === 'hurt') { c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r * .8, y); c.lineTo(x - r, y + r); c.lineWidth = 2.4; c.strokeStyle = lc; c.stroke(); return; }
  if (mode === 'x') { c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.lineWidth = 2.4; c.strokeStyle = lc; c.stroke(); return; }
  if (mode === 'happy') { c.beginPath(); c.arc(x, y + r * .5, r, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 2.4; c.strokeStyle = lc; c.stroke(); return; }
  if (mode === 'dizzy') {
    c.beginPath();
    for (let a = 0; a < 12; a += .4) { const rr = a / 12 * r * 1.2; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; a === 0 ? c.moveTo(px, py) : c.lineTo(px, py); }
    c.lineWidth = 1.8; c.strokeStyle = lc; c.stroke(); return;
  }
  if (style === 'wolf') {
    ell(c, x, y, r * 1.25, r * (1 - brow * .25), pal.eye, pal.out, 1.6);
    ell(c, x + r * .25, y, r * .38, r * .72 * (1 - brow * .2), '#0a0a0a');
    ell(c, x + r * .5, y - r * .3, r * .22, r * .22, '#fff');
  } else if (style === 'shark') {
    ell(c, x, y, r, r, '#050507'); ell(c, x + r * .3, y - r * .35, r * .3, r * .3, '#fff');
  } else if (style === 'croc') {
    ell(c, x, y, r, r * (1 - brow * .3), pal.eye, pal.out, 1.6);
    ell(c, x + r * .1, y, r * .22, r * .85 * (1 - brow * .3), '#0a0a0a');
  } else if (style === 'cat') {
    ell(c, x, y, r * 1.2, r * (.95 - brow * .22), pal.eye, pal.out, 1.6); ell(c, x + r * .2, y, r * .3, r * .8 * (1 - brow * .2), '#0a0a0a'); ell(c, x + r * .5, y - r * .35, r * .2, r * .2, '#fff');
  } else {
    ell(c, x, y, r * .95, r * 1.1, '#ffffff'); ell(c, x + r * .25, y + r * .05, r * .55, r * .65, '#0a0a0c'); ell(c, x + r * .45, y - r * .25, r * .22, r * .22, '#fff');
  }
}

function toothRow(c, x0, x1, y, dir, n, h, col, o) {
  const st = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * st, hh = h * (i % 2 ? .75 : 1);
    poly(c, [[a, y], [a + st * .5, y + dir * hh], [a + st, y]], col, o, .7);
  }
}

function headWolf(c, P, pal, B) {
  const o = pal.out, m = P.mouth;
  /* gola de pelaje */
  poly(c, [[-14, 0], [-26, 2], [-20, 7], [-28, 13], [-17, 13], [-18, 20], [-8, 16], [-3, 22], [2, 12]], pal.furL, o, 1.6);
  /* oreja lejana */
  poly(c, [[-13, -12], [-11 - P.ear, -33], [-1, -14]], pal.furD, o, 1.8);
  /* mandíbula */
  c.save(); c.translate(8, 6); c.rotate(m * .5);
  smoothPath(c, P2([[0, -1], [14, 1], [24, 0], [26, 3], [14, 7], [1, 6]])); c.fillStyle = pal.belly; c.fill(); c.lineWidth = 1.8; c.strokeStyle = o; c.stroke();
  if (m > .1) { poly(c, [[19, 0], [21, -4], [23, 0]], '#fff', o, .6); }
  c.restore();
  if (m > .08) { c.beginPath(); c.moveTo(8, 5); c.lineTo(34, 4); c.lineTo(8 + Math.cos(m * .5) * 26, 6 + Math.sin(m * .5) * 26); c.closePath(); c.fillStyle = '#5a1020'; c.fill(); }
  /* cráneo */
  smoothPath(c, P2([[-16, -2], [-14, -13], [-3, -18], [9, -14], [13, -5], [9, 6], [-2, 12], [-13, 9]]));
  c.fillStyle = lg(c, -10, -18, 10, 12, [[0, pal.furL], [.5, pal.fur], [1, pal.furD]]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  /* hocico */
  smoothPath(c, P2([[5, -9], [20, -8], [33, -4], [37, 0], [34, 3], [20, 5], [6, 7]]));
  c.fillStyle = lg(c, 0, -9, 0, 7, [[0, pal.fur], [.7, pal.furL], [1, pal.belly]]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  ell(c, 36, -1.6, 3.6, 2.8, pal.nose, null); ell(c, 35, -2.6, 1.2, .8, 'rgba(255,255,255,.7)');
  c.beginPath(); c.moveTo(34, 3.6); c.quadraticCurveTo(22, 6.5, 9, 6); c.lineWidth = 1.5; c.strokeStyle = o; c.stroke();
  if (m > .08) { poly(c, [[29, 3.5], [30.5, 8 + m * 2], [32, 3.5]], '#fff', o, .7); poly(c, [[20, 5], [21.5, 8.5 + m * 2], [23, 5]], '#fff', o, .7); }
  /* mejilla */
  poly(c, [[-4, 5], [3, 15], [0, 9], [8, 17], [8, 6]], pal.belly, o, 1.2);
  /* ojo y ceja */
  drawEye(c, 11, -5.5, 3.6, P.eye, 'wolf', pal, P.brow);
  if (P.brow > .05) { c.beginPath(); c.moveTo(3, -12.5 + (1 - P.brow) * -1); c.lineTo(18, -6.5 + (1 - P.brow) * -3); c.lineWidth = 3.2; c.lineCap = 'round'; c.strokeStyle = pal.furD; c.stroke(); }
  c.beginPath(); c.moveTo(15, -12); c.lineTo(8.5, 0.5); c.lineWidth = 1.5; c.strokeStyle = '#f0c8bc'; c.stroke();
  /* oreja cercana */
  poly(c, [[-8, -15], [-4 - P.ear, -38], [7, -15]], pal.fur, o, 2);
  poly(c, [[-4, -16], [-2 - P.ear * .6, -31], [3.5, -16]], '#3a2a30', null);
}

function headShark(c, P, pal, B) {
  const o = pal.out, m = P.mouth;
  poly(c, [[-6, -17], [-16, -31], [4, -17]], pal.furD, o, 1.8);
  /* mandíbula */
  c.save(); c.translate(6, 5); c.rotate(m * .55);
  smoothPath(c, P2([[0, -1], [16, 1], [28, -2], [27, 3], [14, 8], [1, 7]])); c.fillStyle = pal.belly; c.fill(); c.lineWidth = 1.8; c.strokeStyle = o; c.stroke();
  toothRow(c, 8, 27, -1.6, -1, 5, 4.2, '#fff', o);
  c.restore();
  if (m > .08) { c.beginPath(); c.moveTo(6, 4); c.lineTo(34, 2); c.lineTo(6 + Math.cos(m * .55) * 28, 5 + Math.sin(m * .55) * 28); c.closePath(); c.fillStyle = '#6a1020'; c.fill(); }
  /* cabeza */
  const hp = P2([[-16, 0], [-14, -14], [-2, -19], [14, -14], [30, -5], [38, -1], [30, 3], [14, 6], [0, 9], [-12, 8]]);
  smoothPath(c, hp);
  c.fillStyle = lg(c, 0, -19, 0, 9, [[0, pal.furD], [.35, pal.fur], [.62, pal.furL], [.64, pal.belly], [1, pal.belly]]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  /* sonrisa y dientes superiores */
  c.beginPath(); c.moveTo(36, 1.5); c.quadraticCurveTo(22, 6, 7, 4.5); c.lineWidth = 1.6; c.strokeStyle = o; c.stroke();
  toothRow(c, 9, 35, 3.6, 1, 6, 4.6, '#fff', o);
  /* agallas */
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-10 + i * 3.4, -3 + i * .6); c.quadraticCurveTo(-8 + i * 3.4, 2, -11 + i * 3.4, 6); c.lineWidth = 1.5; c.strokeStyle = pal.furD; c.stroke(); }
  ell(c, 32, -4, 1, .8, pal.furD);
  drawEye(c, 14, -6, 3.5, P.eye, 'shark', pal, P.brow);
  if (P.brow > .05) { c.beginPath(); c.moveTo(7, -11.5); c.lineTo(20, -6.2); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = pal.furD; c.stroke(); }
  c.beginPath(); c.moveTo(20, -12); c.lineTo(14, -3); c.lineWidth = 1.3; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
}

function headCroc(c, P, pal, B) {
  const o = pal.out, m = P.mouth;
  /* mandíbula */
  c.save(); c.translate(4, 6); c.rotate(m * .6);
  smoothPath(c, P2([[0, -2], [20, 0], [40, -2], [42, 2], [20, 6], [0, 6]])); c.fillStyle = mixHex(pal.fur, pal.belly, .35); c.fill(); c.lineWidth = 1.9; c.strokeStyle = o; c.stroke();
  toothRow(c, 12, 40, -1.6, -1, 6, 4.5, '#fff', o);
  c.restore();
  if (m > .08) { c.beginPath(); c.moveTo(4, 5); c.lineTo(46, 4); c.lineTo(4 + Math.cos(m * .6) * 42, 7 + Math.sin(m * .6) * 42); c.closePath(); c.fillStyle = '#5a1020'; c.fill(); }
  /* cráneo */
  smoothPath(c, P2([[-16, 0], [-13, -12], [-2, -16], [10, -12], [14, -4], [8, 5], [-4, 9], [-14, 7]]));
  c.fillStyle = lg(c, -10, -16, 8, 9, [[0, pal.furL], [.5, pal.fur], [1, pal.furD]]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  /* hocico */
  smoothPath(c, P2([[6, -9], [24, -8], [40, -6], [46, -5], [48, -1], [46, 3], [24, 5], [6, 6]]));
  c.fillStyle = lg(c, 0, -9, 0, 6, [[0, pal.furL], [.4, pal.fur], [1, pal.furD]]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  ell(c, 44, -8, 3.4, 2.6, pal.fur, o, 1.6); ell(c, 44.5, -8.3, 1, .8, '#0a0a0a');
  for (let i = 0; i < 5; i++) ell(c, 12 + i * 7, -7.5 + (i % 2) * .6, 1.8, 1.1, pal.furD);
  c.beginPath(); c.moveTo(47, 2); c.lineTo(8, 4.2); c.lineWidth = 1.5; c.strokeStyle = o; c.stroke();
  toothRow(c, 14, 46, 3.9, 1, 6, 4.4, '#fff', o);
  /* diadema dorada */
  c.beginPath(); c.moveTo(-15, -5); c.quadraticCurveTo(-4, -22, 12, -10); c.lineWidth = 5.5; c.strokeStyle = pal.outfit2; c.lineCap = 'round'; c.stroke();
  c.beginPath(); c.moveTo(-14, -6.5); c.quadraticCurveTo(-4, -21, 11, -11.5); c.lineWidth = 1.6; c.strokeStyle = '#2aa3c8'; c.stroke();
  /* ojo saliente */
  ell(c, 4, -12.5, 5.6, 5.2, pal.fur, o, 1.8);
  drawEye(c, 4.5, -12.5, 3.6, P.eye, 'croc', pal, P.brow);
  c.beginPath(); c.moveTo(-1.5, -16 + (1 - P.brow) * -1); c.lineTo(10.5, -9.5 + (1 - P.brow) * -2); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = pal.furD; c.stroke();
  c.beginPath(); c.moveTo(-9, -4); c.lineTo(-6, -2); c.lineWidth = 1.5; c.strokeStyle = o; c.stroke();
}

function headPanda(c, P, pal, B, t) {
  const o = pal.out, m = P.mouth, blk = pal.limb;
  /* cinta flotante (detrás) */
  const sw = Math.sin((t || 0) * 5) * 4 + (P.sash || 0) * 6;
  poly(c, [[-19, -8], [-34 - sw, -2], [-44 - sw * 1.6, -9 + sw], [-33 - sw, -12], [-19, -12]], '#d62828', o, 1.6);
  poly(c, [[-19, -7], [-32 - sw, 6], [-41 - sw * 1.6, 3 + sw], [-31 - sw, -3], [-19, -10]], '#b01a1a', o, 1.6);
  /* orejas */
  ell(c, 6, -19, 7, 7, shade(blk, -.1), o, 1.8);
  ell(c, -9, -18, 8.5, 8.5, blk, o, 2); ell(c, -10.5, -19.5, 3, 3, 'rgba(255,255,255,.18)');
  /* cráneo */
  smoothPath(c, P2([[-20, -1], [-17, -14], [-4, -21], [11, -18], [19, -7], [20, 5], [11, 15], [-4, 18], [-17, 12]]));
  c.fillStyle = lg(c, -14, -20, 12, 16, [[0, '#ffffff'], [.6, '#f1f1ec'], [1, '#c9ccd3']]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  /* hocico */
  ell(c, 16, 6.5, 10.5, 8.5, '#f6efe3', o, 1.6);
  ell(c, 24.5, 2.5, 4.2, 3.2, pal.nose); ell(c, 23.5, 1.5, 1.3, .9, 'rgba(255,255,255,.6)');
  /* boca */
  if (m > .08) { ell(c, 19, 11, 5.5, 1.4 + m * 5.5, '#5a1020', o, 1.3); ell(c, 19, 13 + m * 3, 3.2, 1.6 + m * 1.4, '#e8788a'); }
  else { c.beginPath(); c.moveTo(24, 6); c.quadraticCurveTo(21, 11, 14, 9.5); c.lineWidth = 1.6; c.strokeStyle = o; c.stroke(); }
  /* mancha del ojo */
  ell(c, 7, -3, 8, 6.3, blk, null, 0, .5);
  drawEye(c, 9, -3.5, 3, P.eye, 'panda', pal, P.brow, '#ffffff');
  if (P.brow > .05) { c.beginPath(); c.moveTo(1, -11.5); c.lineTo(14.5, -4.5); c.lineWidth = 2.4; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.stroke(); }
  ell(c, 12, 9.5, 3.5, 2.2, 'rgba(255,120,140,.3)');
  /* cinta de la frente */
  c.beginPath(); c.moveTo(-19.5, -8.5); c.quadraticCurveTo(0, -17, 19, -11); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = '#d62828'; c.stroke();
  c.beginPath(); c.moveTo(-19.5, -11.5); c.quadraticCurveTo(0, -20, 19, -14.2); c.lineWidth = 1.5; c.strokeStyle = pal.outfit2; c.stroke();
}

function headJaguar(c, P, pal, B, t) {
  const o = pal.out, m = P.mouth, tt = t || 0, sp = pal.spot;
  /* penacho de plumas */
  [[-168, 28, '#157a5a'], [-150, 34, '#1f9c73'], [-128, 38, '#27c28a'], [-108, 32, '#d62828'], [-90, 26, '#27c28a']].forEach((f, i) => {
    const a = (f[0] + Math.sin(tt * 3 + i) * 3 - P.ear) * DEG, bx = -8 + Math.cos(a) * 3, by = -14 + Math.sin(a) * 3, len = f[1];
    ell(c, bx + Math.cos(a) * len / 2, by + Math.sin(a) * len / 2, len / 2, 5.2, f[2], o, 1.5, a);
    c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + Math.cos(a) * len * .9, by + Math.sin(a) * len * .9); c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke();
  });
  ell(c, -9, -16, 6.5, 7, pal.furD, o, 1.8);
  /* mandíbula */
  c.save(); c.translate(8, 6.5); c.rotate(m * .5);
  smoothPath(c, P2([[0, -1], [12, 1], [20, 0], [21, 3], [12, 7], [1, 6]])); c.fillStyle = pal.belly; c.fill(); c.lineWidth = 1.8; c.strokeStyle = o; c.stroke();
  if (m > .1) poly(c, [[16, 0], [17.5, -5], [19, 0]], '#fff', o, .6);
  c.restore();
  if (m > .08) { c.beginPath(); c.moveTo(8, 5.5); c.lineTo(28, 4); c.lineTo(8 + Math.cos(m * .5) * 20, 6.5 + Math.sin(m * .5) * 20); c.closePath(); c.fillStyle = '#5a1020'; c.fill(); }
  /* cráneo */
  smoothPath(c, P2([[-17, -1], [-15, -13], [-3, -19], [10, -15], [14, -5], [11, 5], [0, 11], [-12, 9]]));
  c.fillStyle = lg(c, -10, -19, 10, 11, [[0, pal.furL], [.5, pal.fur], [1, pal.furD]]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  poly(c, [[-4, 5], [2, 14], [0, 9], [8, 15], [8, 6]], pal.belly, o, 1.2);
  /* hocico */
  smoothPath(c, P2([[5, -4], [17, -6], [26, -3], [30, 2], [26, 7], [14, 9], [5, 7]]));
  c.fillStyle = lg(c, 0, -6, 0, 9, [[0, pal.fur], [.45, pal.furL], [.6, pal.belly], [1, pal.belly]]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  poly(c, [[26, -4.5], [31, -2.5], [28.5, .5]], pal.nose, o, 1.2);
  c.beginPath(); c.moveTo(29, 1); c.quadraticCurveTo(20, 6.5, 8, 6.2); c.lineWidth = 1.5; c.strokeStyle = o; c.stroke();
  if (m > .08) { poly(c, [[24, 4], [25.5, 8 + m * 2], [27, 4]], '#fff', o, .7); poly(c, [[15, 5.5], [16.5, 8 + m * 2], [18, 5.5]], '#fff', o, .7); }
  for (const [x, y] of [[22, 0], [18.5, 2], [23, 2.5], [20, -2]]) ell(c, x, y, .9, .9, sp);
  /* rosetas de la frente y mejilla */
  for (const [x, y, r] of [[-5, -13, 2.4], [1, -15, 2], [-9, -7, 2.4], [-2, -8, 1.8], [4, -11, 1.6], [-12, 0, 2]]) { ell(c, x, y, r, r * .85, sp); ell(c, x, y, r * .4, r * .32, pal.fur); }
  /* diadema de oro y jade */
  c.beginPath(); c.moveTo(-16, -6); c.quadraticCurveTo(-2, -19, 12, -11); c.lineWidth = 4.6; c.strokeStyle = o; c.lineCap = 'round'; c.stroke();
  c.lineWidth = 2.8; c.strokeStyle = pal.outfit2; c.stroke(); ell(c, 4, -14.4, 3, 3, pal.wrap, o, 1.2);
  /* ojo */
  drawEye(c, 11, -5, 3.6, P.eye, 'cat', pal, P.brow);
  c.beginPath(); c.moveTo(13, -1); c.lineTo(17, 8); c.lineWidth = 2; c.strokeStyle = sp; c.stroke();
  if (P.brow > .05) { c.beginPath(); c.moveTo(3, -11.5); c.lineTo(17, -6); c.lineWidth = 3.2; c.lineCap = 'round'; c.strokeStyle = pal.furD; c.stroke(); }
  /* oreja cercana */
  ell(c, -3, -19 - P.ear, 7.5, 8.5, pal.fur, o, 2); ell(c, -3, -18.5 - P.ear, 4.2, 5.2, '#3a1f14'); ell(c, -4, -21 - P.ear, 1.6, 1.8, '#fff');
}

function headTiger(c, P, pal, B, t) {
  const o = pal.out, m = P.mouth, st = pal.spot;
  poly(c, [[-12, 2], [-23, 5], [-16, 9], [-25, 14], [-13, 13], [-15, 20], [-3, 14]], pal.belly, o, 1.5);
  ell(c, -9, -16, 7, 7.5, pal.furD, o, 1.8);
  /* mandíbula */
  c.save(); c.translate(8, 7); c.rotate(m * .55);
  smoothPath(c, P2([[0, -1], [14, 1], [25, 0], [26, 4], [14, 9], [1, 8]])); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = o; c.stroke();
  if (m > .1) poly(c, [[19, 0], [21, -6], [23, 0]], '#fff', o, .7);
  c.restore();
  if (m > .08) { c.beginPath(); c.moveTo(8, 6); c.lineTo(34, 4); c.lineTo(8 + Math.cos(m * .55) * 26, 7 + Math.sin(m * .55) * 26); c.closePath(); c.fillStyle = '#5a1020'; c.fill(); ell(c, 20 + m * 2, 6 + m * 10, 7, 2.4 + m * 2, '#e8788a'); }
  /* cráneo y rayas */
  smoothPath(c, P2([[-18, -1], [-16, -14], [-4, -20], [11, -16], [15, -5], [12, 6], [0, 12], [-13, 10]]));
  c.fillStyle = lg(c, -10, -20, 10, 12, [[0, pal.furL], [.5, pal.fur], [1, pal.furD]]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  c.strokeStyle = st; c.lineCap = 'round';
  for (const [x0, y0, x1, y1, w] of [[-17, -8, -8, -2, 3.2], [-18, -1, -8, 4, 3], [-14, 6, -6, 9, 2.6], [-8, -19, -6, -11, 3], [0, -19, -1, -11, 3.4], [7, -16, 5, -10, 2.6]]) {
    c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 1, (y0 + y1) / 2 - 2, x1, y1); c.stroke();
  }
  /* hocico ancho */
  smoothPath(c, P2([[6, -5], [19, -7], [30, -4], [34, 1], [30, 7], [16, 10], [6, 8]]));
  c.fillStyle = lg(c, 0, -7, 0, 10, [[0, pal.fur], [.4, pal.furL], [.5, pal.belly], [1, '#fffaf0']]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  poly(c, [[28, -5.5], [35, -3.5], [31, .5]], pal.nose, o, 1.4);
  c.beginPath(); c.moveTo(31, 1); c.quadraticCurveTo(22, 6, 9, 6.5); c.lineWidth = 1.5; c.strokeStyle = o; c.stroke();
  if (m > .08) { poly(c, [[26, 5], [27.5, 9 + m * 2], [29, 5]], '#fff', o, .7); poly(c, [[16, 6], [17.5, 9 + m * 2], [19, 6]], '#fff', o, .7); }
  else poly(c, [[25, 5.5], [26.5, 9], [28, 5.5]], '#fff', o, .6);
  for (const [x, y] of [[24, 0], [21, 2], [26, 2], [23, -2.4]]) ell(c, x, y, .9, .9, st);
  /* ceja blanca, ojo y delineado */
  ell(c, 12, -11, 5.5, 2.4, '#fffaf0', null);
  drawEye(c, 11, -6, 3.6, P.eye, 'cat', pal, P.brow);
  c.beginPath(); c.moveTo(14.5, -5.2); c.lineTo(21, -2.5); c.lineWidth = 1.8; c.strokeStyle = st; c.stroke();
  if (P.brow > .05) { c.beginPath(); c.moveTo(3, -12.5); c.lineTo(18, -7); c.lineWidth = 3.4; c.lineCap = 'round'; c.strokeStyle = st; c.stroke(); }
  /* oreja cercana y pendiente de oro */
  ell(c, -3, -19 - P.ear, 8.5, 9, pal.fur, o, 2); ell(c, -3, -18.5 - P.ear, 5, 5.8, '#fffaf0'); ell(c, -3, -17.5 - P.ear, 2.6, 3.4, '#3a1f14');
  c.beginPath(); c.arc(-7, -11, 3.2, 0, TAU); c.lineWidth = 1.8; c.strokeStyle = pal.outfit2; c.stroke();
}

function drawTorso(c, ch, P, S, pal) {
  const B = ch.B, tw = B.tw, o = pal.out, bul = B.bulge || 1.08;
  const wAt = t => t < .4 ? lerp(tw.hip, tw.waist, t / .4) : lerp(tw.waist, tw.chest, (t - .4) / .4);
  const pt = (t, w, side) => ({ x: S.hip.x + (S.sh.x - S.hip.x) * t + S.nf.x * w * side / 2, y: S.hip.y + (S.sh.y - S.hip.y) * t + S.nf.y * w * side / 2 });
  const back = t => pt(t, wAt(t), -1);
  /* elementos traseros */
  if (ch.id === 'payton') {
    const b1 = back(.3), b2 = back(.95), tip = { x: pt(.7, wAt(.7), -1).x - S.nf.x * 27 + S.dir.x * 10, y: pt(.7, wAt(.7), -1).y - S.nf.y * 27 + S.dir.y * 10 };
    const m1 = { x: lerp(b1.x, tip.x, .5) - S.dir.x * 6 - S.nf.x * 2, y: lerp(b1.y, tip.y, .5) - S.dir.y * 6 - S.nf.y * 2 };
    poly(c, [[b1.x, b1.y], [m1.x, m1.y], [tip.x, tip.y], [lerp(tip.x, b2.x, .5), lerp(tip.y, b2.y, .5) - 1], [b2.x, b2.y]], pal.furD, o, 2);
  }
  if (ch.id === 'ramses') {
    for (const t of [.18, .36, .54, .72, .9]) {
      const p = back(t), q1 = back(t - .08), q2 = back(t + .08);
      poly(c, [[q1.x, q1.y], [p.x - S.nf.x * 11 + S.dir.x * 3, p.y - S.nf.y * 11 + S.dir.y * 3], [q2.x, q2.y]], pal.furD, o, 1.6);
    }
  }
  /* silueta */
  const pts = [pt(0, tw.hip, -1), pt(.4, tw.waist, -1.02), pt(.78, tw.chest, -1.05), pt(1.0, tw.sh * .82, -.9), pt(1.08, tw.sh * .35, 0), pt(1.0, tw.sh * .86, .9), pt(.8, tw.chest * bul, 1.02), pt(.4, tw.waist * 1.04, 1.02), pt(0, tw.hip, 1)];
  smoothPath(c, pts);
  const base = pal.fur, a = pt(.5, tw.chest, -1), b = pt(.5, tw.chest, 1);
  c.fillStyle = lg(c, a.x, a.y, b.x, b.y, [[0, shade(base, -.3)], [.45, base], [1, shade(base, .15)]]); c.fill();
  c.lineWidth = 2.3; c.strokeStyle = o; c.lineJoin = 'round'; c.stroke();
  /* vientre */
  const bi = B.bellyIn;
  const bel = [pt(.04, tw.hip, .86), pt(.4, tw.waist, .9), pt(.78, tw.chest * bul, .92), pt(.95, tw.sh * .6, .72), pt(.9, tw.sh * .4, bi + .1), pt(.6, tw.chest, bi), pt(.3, tw.waist, bi), pt(.03, tw.hip, bi + .05)];
  smoothPath(c, bel); c.fillStyle = pal.belly; c.globalAlpha = ch.id === 'lee' ? .0 : 1; c.fill(); c.globalAlpha = 1;
  if (ch.id === 'ramses') { /* placas del vientre */
    c.strokeStyle = shade(pal.belly, -.3); c.lineWidth = 1.2;
    for (let t = .12; t < .9; t += .11) { const p1 = pt(t, tw.waist * 1.5, .75), p2 = pt(t, tw.waist * 1.5, .05); c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.stroke(); }
    const sc = rng(5); c.fillStyle = shade(pal.fur, -.22);
    for (let i = 0; i < 14; i++) { const p = pt(.1 + sc() * .8, tw.waist, -.5 + sc() * .4); c.beginPath(); c.arc(p.x, p.y, 1.8, 0, Math.PI); c.fill(); }
  }
  if (ch.id === 'payton') { /* branquias */
    c.strokeStyle = pal.furD; c.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { const p = pt(.62 + i * .06, tw.chest, -.55); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + S.nf.x * 3 + S.dir.x * 5, p.y + S.nf.y * 3 + S.dir.y * 5); c.stroke(); }
  }
  if (ch.id === 'jake') { /* mechón de pecho + bandolera */
    const t0 = pt(.7, tw.chest * 1.0, .9);
    poly(c, [[t0.x, t0.y], [t0.x + S.nf.x * 7 + S.dir.x * 2, t0.y + S.nf.y * 7 + S.dir.y * 2], [t0.x + S.dir.x * 6 - S.nf.x * 2, t0.y + S.dir.y * 6 - S.nf.y * 2], [t0.x + S.nf.x * 7 + S.dir.x * 9, t0.y + S.nf.y * 7 + S.dir.y * 9], [t0.x + S.dir.x * 12, t0.y + S.dir.y * 12], [t0.x + S.nf.x * 5 + S.dir.x * 15, t0.y + S.nf.y * 5 + S.dir.y * 15], [t0.x - S.nf.x * 4 + S.dir.x * 8, t0.y - S.nf.y * 4 + S.dir.y * 8]], pal.belly, o, 1);
    const s0 = pt(.98, 12, -.5), s1 = pt(.12, 20, .9);
    c.beginPath(); c.moveTo(s0.x, s0.y); c.lineTo(s1.x, s1.y); c.lineWidth = 8; c.strokeStyle = o; c.lineCap = 'butt'; c.stroke();
    c.lineWidth = 5; c.strokeStyle = pal.outfit2; c.stroke();
    const pm = lerpP(s0, s1, .55); ell(c, pm.x, pm.y, 5.5, 4.5, pal.outfit, o, 1.6);
  }
  if (ch.id === 'lee') { /* banda negra de hombros */
    const band = [pt(.52, tw.chest, -1.03), pt(1.0, tw.sh * .84, -.92), pt(1.08, tw.sh * .35, 0), pt(1.0, tw.sh * .88, .92), pt(.74, tw.chest * bul, 1.03), pt(.62, tw.chest, .35), pt(.55, tw.chest, -.5)];
    smoothPath(c, band); c.fillStyle = pal.limb; c.fill(); c.lineWidth = 1.6; c.strokeStyle = o; c.stroke();
  }
  if (ch.marks === 'rosette') {
    for (const [t, sd] of [[.12, -.6], [.22, -.15], [.34, -.7], [.46, -.3], [.58, -.75], [.68, -.2], [.8, -.65], [.9, -.3]]) { const p = pt(t, wAt(t), sd); ell(c, p.x, p.y, 3.8, 3.1, pal.spot); ell(c, p.x, p.y, 1.5, 1.2, pal.fur); }
    for (const [t, sd] of [[.3, .55], [.55, .6], [.75, .6], [.15, .5]]) { const p = pt(t, wAt(t), sd); ell(c, p.x, p.y, 2, 1.8, pal.spot); }
  } else if (ch.marks === 'stripes') {
    c.strokeStyle = pal.spot; c.lineCap = 'round';
    for (const t of [.1, .22, .34, .46, .58, .7, .82, .93]) {
      const a = pt(t, wAt(t), -1.02), b = pt(t + .06, wAt(t), -.12), m = pt(t - .01, wAt(t), -.6);
      c.lineWidth = 4.2; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(m.x, m.y + 2, b.x, b.y); c.stroke();
      c.lineWidth = 2.4; const a2 = pt(t + .09, wAt(t), -.95), b2 = pt(t + .11, wAt(t), -.45); c.beginPath(); c.moveTo(a2.x, a2.y); c.lineTo(b2.x, b2.y); c.stroke();
    }
  }
  /* cuello */
  limb(c, S.sh, S.head, 9, 8.5, ch.id === 'lee' ? pal.fur : pal.fur, o);
  if (ch.id === 'ramses') { /* collar dorado */
    c.save(); c.translate(S.sh.x + S.dir.x * 5, S.sh.y + S.dir.y * 5); c.rotate(P.lean * DEG);
    c.beginPath(); c.ellipse(1, 2, 17, 7, 0, 0, Math.PI); c.lineWidth = 6; c.strokeStyle = o; c.stroke();
    c.lineWidth = 3.6; c.strokeStyle = pal.outfit2; c.stroke();
    for (let i = 0; i < 5; i++) { const a = Math.PI * (.12 + i * .19); ell(c, 1 + Math.cos(a) * 17, 2 + Math.sin(a) * 7, 2.2, 2.2, i % 2 ? '#2aa3c8' : '#c1121f', o, .8); }
    c.restore();
  }
  if (ch.id === 'kukulkan' || ch.id === 'raj') { /* collar: jade y oro / cadena y rubí */
    c.save(); c.translate(S.sh.x + S.dir.x * 5, S.sh.y + S.dir.y * 5); c.rotate(P.lean * DEG);
    c.beginPath(); c.ellipse(1, 2, 16, 7, 0, 0, Math.PI); c.lineWidth = ch.id === 'raj' ? 4.6 : 6.4; c.strokeStyle = o; c.stroke();
    c.lineWidth = ch.id === 'raj' ? 2.4 : 4; c.strokeStyle = ch.id === 'raj' ? pal.outfit2 : pal.wrap; c.stroke();
    if (ch.id === 'kukulkan') for (let i = 0; i < 5; i++) { const a = Math.PI * (.12 + i * .19); ell(c, 1 + Math.cos(a) * 16, 2 + Math.sin(a) * 7, 2.2, 2.2, i % 2 ? '#ffd60a' : '#d62828', o, .8); }
    else ell(c, 1, 9.5, 3.6, 3.6, '#d62828', o, 1.2);
    c.restore();
  }
}

function drawCloth(c, ch, P, S, pal, t) {
  const o = pal.out;
  c.save(); c.translate(S.hip.x, S.hip.y); c.rotate(P.lean * DEG);
  const tw = ch.B.tw;
  if (ch.id === 'ramses') {
    poly(c, [[-tw.hip / 2 - 1, -6], [tw.hip / 2 + 1, -6], [tw.hip / 2 + 5, 24], [-tw.hip / 2 - 5, 24]], pal.outfit, o, 2);
    c.fillStyle = pal.outfit2; c.fillRect(-tw.hip / 2 - 3, 20, tw.hip + 6, 3.5);
    rrect(c, -tw.hip / 2 - 1.5, -8, tw.hip + 3, 8, 3); c.fillStyle = pal.outfit2; c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
    ell(c, 4, -4, 4.5, 4, '#2aa3c8', o, 1.4);
  } else if (ch.id === 'lee') {
    const sw = (P.sash || 0) * 8;
    poly(c, [[-tw.hip / 2 + 2, -2], [-tw.hip / 2 - 12 - sw, 8 + sw], [-tw.hip / 2 - 16 - sw, 20], [-tw.hip / 2 - 6 - sw, 18], [-tw.hip / 2 + 2, 4]], pal.outfit2, o, 1.6);
    rrect(c, -tw.hip / 2 - 1, -7, tw.hip + 2, 12, 3); c.fillStyle = pal.outfit2; c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
    ell(c, tw.hip / 2 - 6, -1, 4, 4, shade(pal.outfit2, -.2), o, 1.2);
  } else if (ch.id === 'kukulkan') {
    poly(c, [[-13, -4], [13, -4], [11, 30], [0, 37], [-11, 30]], pal.outfit, o, 2);
    c.fillStyle = pal.outfit2; c.fillRect(-11, 25, 22, 3);
    poly(c, [[0, 7], [5.5, 14], [0, 21], [-5.5, 14]], '#d62828', o, 1.1);
    rrect(c, -tw.hip / 2 - 1.5, -8, tw.hip + 3, 11, 3); c.fillStyle = pal.outfit2; c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
    ell(c, 0, -2.5, 4.2, 4.2, pal.wrap, o, 1.3);
  } else if (ch.id === 'raj') {
    const sw = (P.sash || 0) * 8;
    poly(c, [[tw.hip / 2 - 6, 0], [tw.hip / 2 + 8 + sw, 10 + sw], [tw.hip / 2 + 12 + sw, 24], [tw.hip / 2 + 2 + sw, 22], [tw.hip / 2 - 6, 6]], pal.outfit, o, 1.6);
    rrect(c, -tw.hip / 2 - 1.5, -8, tw.hip + 3, 13, 3); c.fillStyle = pal.outfit2; c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
    c.fillStyle = pal.outfit; c.fillRect(-tw.hip / 2 - 1.5, -4, tw.hip + 3, 3);
    ell(c, tw.hip / 2 - 5, -2, 4.4, 4.4, '#d62828', o, 1.3);
  } else {
    rrect(c, -tw.hip / 2 - 1.5, -7, tw.hip + 3, 14, 4); c.fillStyle = pal.outfit; c.fill(); c.lineWidth = 2.2; c.strokeStyle = o; c.stroke();
    c.fillStyle = pal.outfit2; c.fillRect(-tw.hip / 2 - 1.5, -3.5, tw.hip + 3, 3.5);
    c.beginPath(); rrect(c, -tw.hip / 2 - 1.5, -7, tw.hip + 3, 14, 4); c.lineWidth = 2.2; c.strokeStyle = o; c.stroke();
  }
  c.restore();
}

/* Dibuja un luchador completo con el origen en los pies, mirando a la derecha */
function drawFighter(c, ch, P, o) {
  o = o || {};
  const pal = o.pal || ch.pal, t = o.t || 0, S = solve(ch, P);
  c.save();
  if (P.dx || P.dy) c.translate(P.dx, P.dy);
  if (P.rot) { c.translate(0, P.pivot); c.rotate(P.rot * DEG); c.translate(0, -P.pivot); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  drawTail(c, ch, P, S, pal);
  drawLeg(c, ch, S.bl, pal, true);
  drawArm(c, ch, S.ba, pal, true, P);
  drawTorso(c, ch, P, S, pal);
  drawLeg(c, ch, S.fl, pal, false);
  drawCloth(c, ch, P, S, pal, t);
  c.save();
  c.translate(S.head.x, S.head.y); c.rotate((P.lean * .5 + P.head) * DEG); c.scale(ch.B.hs, ch.B.hs);
  ({ jake: headWolf, payton: headShark, ramses: headCroc, lee: headPanda, kukulkan: headJaguar, raj: headTiger })[ch.id](c, P, pal, ch.B, t);
  c.restore();
  drawArm(c, ch, S.fa, pal, false, P);
  c.restore();
}

/* Punto aproximado de la cabeza (en espacio de pantalla) para efectos */
function headWorld(f) {
  return { x: f.x - f.dir * (f.state === 'ko' && f.st > .9 ? 170 : 0), y: GROUND + f.y - (f.state === 'ko' && f.st > .9 ? 30 : 190) };
}
