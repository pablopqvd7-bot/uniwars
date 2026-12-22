'use strict';
/* UNIWARS · núcleo: constantes, utilidades, audio y teclado */
const W = 1280, H = 720, GROUND = 624;
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const eIn = t => { t = clamp(t, 0, 1); return t * t * t; };
const eIO = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const sgn = v => v < 0 ? -1 : 1;

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Colores: siempre hexadecimales para poder encadenar sombras */
const _sc = {};
function parseHex(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function toHex(r, g, b) {
  const f = v => ('0' + clamp(Math.round(v), 0, 255).toString(16)).slice(-2);
  return '#' + f(r) + f(g) + f(b);
}
function shade(hex, amt) {
  const k = hex + '|' + amt;
  if (_sc[k]) return _sc[k];
  const c = parseHex(hex);
  const r = amt < 0 ? c.map(v => v * (1 + amt)) : c.map(v => v + (255 - v) * amt);
  return _sc[k] = toHex(r[0], r[1], r[2]);
}
function mixHex(a, b, t) {
  const x = parseHex(a), y = parseHex(b);
  return toHex(lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t));
}
function rgba(hex, a) { const c = parseHex(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

/* Ayudas de dibujo */
function lg(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const s of stops) g.addColorStop(s[0], s[1]);
  return g;
}
function rg(c, x, y, r0, r1, stops) {
  const g = c.createRadialGradient(x, y, r0, x, y, r1);
  for (const s of stops) g.addColorStop(s[0], s[1]);
  return g;
}
function poly(c, pts, fill, stroke, lw) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = lw || 1; c.strokeStyle = stroke; c.lineJoin = 'round'; c.stroke(); }
}
function ell(c, x, y, rx, ry, fill, stroke, lw, rot) {
  c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = lw || 1; c.strokeStyle = stroke; c.stroke(); }
}
function rrect(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}
function smoothPath(c, p) {
  const n = p.length, mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  c.beginPath();
  const m0 = mid(p[n - 1], p[0]); c.moveTo(m0.x, m0.y);
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], m = mid(a, b);
    c.quadraticCurveTo(a.x, a.y, m.x, m.y);
  }
  c.closePath();
}
const P2 = a => a.map(v => ({ x: v[0], y: v[1] }));

/* Lienzos nítidos según escala de pantalla */
const View = { s: 1, q: 1 };
function setupCanvas(cv, w, h) {
  const q = View.q;
  cv.width = Math.round(w * q); cv.height = Math.round(h * q);
  cv._w = w; cv._h = h;
  const c = cv.getContext('2d');
  c.setTransform(q, 0, 0, q, 0, 0);
  return c;
}

/* Audio sintetizado (sin archivos externos) */
const SFX = (() => {
  let ac = null, master = null, muted = false;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = .32; master.connect(ac.destination);
    } catch (e) { ac = null; }
  }
  function tone(f0, f1, dur, type, vol, delay) {
    if (!ac || muted) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (delay || 0);
    o.type = type || 'square';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .03);
  }
  function noise(dur, vol, freq, delay) {
    if (!ac || muted) return;
    const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + (delay || 0);
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq || 1200;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const lib = {
    click() { tone(520, 780, .07, 'square', .12); },
    hover() { tone(900, 1100, .04, 'triangle', .05); },
    select() { tone(400, 800, .12, 'square', .14); tone(800, 1200, .14, 'square', .12, .08); },
    swing() { noise(.12, .18, 1800); },
    hit() { noise(.16, .5, 700); tone(180, 60, .14, 'sawtooth', .3); },
    heavy() { noise(.28, .7, 400); tone(120, 40, .28, 'sawtooth', .4); },
    block() { tone(900, 500, .08, 'square', .16); noise(.06, .2, 3000); },
    jump() { tone(260, 520, .12, 'triangle', .12); },
    land() { noise(.07, .15, 300); },
    ko() { tone(300, 40, .8, 'sawtooth', .3); noise(.5, .5, 200, .15); },
    bell() { tone(880, 880, .5, 'triangle', .2); tone(1320, 1320, .4, 'triangle', .1); },
    fight() { tone(220, 440, .2, 'square', .2); tone(440, 880, .25, 'square', .2, .15); },
    win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .22, 'square', .14, i * .13)); },
    bag() { noise(.1, .35, 500); tone(150, 70, .1, 'sine', .35); }
  };
  return {
    init, muted: () => muted,
    toggle() { muted = !muted; return muted; },
    play(n) { if (lib[n]) lib[n](); }
  };
})();

/* Teclado */
const Keys = {}, Pressed = {};
const KEYMAP = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'],
  jump: ['ArrowUp', 'KeyW', 'Space'], block: ['ArrowDown', 'KeyS'],
  punch: ['KeyJ', 'KeyZ'], kick: ['KeyK', 'KeyX'], special: ['KeyL', 'KeyC']
};
const GAMEKEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'KeyZ', 'KeyX', 'KeyC']);
let gameActive = false;
addEventListener('keydown', e => {
  if (!Keys[e.code]) Pressed[e.code] = true;
  Keys[e.code] = true;
  if (gameActive && GAMEKEYS.has(e.code)) e.preventDefault();
});
addEventListener('keyup', e => { Keys[e.code] = false; });
addEventListener('blur', () => { for (const k in Keys) Keys[k] = false; });
const keyDown = a => KEYMAP[a].some(c => Keys[c]);
const keyHit = a => KEYMAP[a].some(c => Pressed[c]);
