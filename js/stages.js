'use strict';
/* UNIWARS · escenarios. Cada uno tiene: back (estático), dynBack, front (estático), dyn y over (animados) */

function cloud(c, x, y, s, a) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const puffs = [[0, 0, 34], [38, -12, 42], [82, -2, 36], [118, 8, 28], [-34, 10, 26], [40, 14, 36], [80, 16, 30]];
  c.fillStyle = `rgba(255,255,255,${a})`;
  for (const p of puffs) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, TAU); c.fill(); }
  c.fillStyle = `rgba(190,205,230,${a * .45})`;
  for (const p of puffs) { c.beginPath(); c.arc(p[0] + 4, p[1] + p[2] * .55, p[2] * .62, 0, TAU); c.fill(); }
  c.restore();
}
function bushShape(c, x, y, s, base, seed) {
  const r = rng(seed || 3);
  for (let i = 0; i < 9; i++) {
    const bx = x + (r() - .5) * 90 * s, by = y - r() * 36 * s, br = (22 + r() * 20) * s;
    c.fillStyle = rg(c, bx - br * .3, by - br * .35, br * .1, br, [[0, shade(base, .28)], [.6, base], [1, shade(base, -.3)]]);
    c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill();
  }
}
function flower(c, x, y, col, s) {
  s = s || 1;
  c.fillStyle = '#2f7a35'; c.fillRect(x - .8 * s, y, 1.6 * s, 11 * s);
  c.fillStyle = col;
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * 3.4 * s, y + Math.sin(a) * 3.4 * s, 2.7 * s, 0, TAU); c.fill(); }
  c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(x, y, 2 * s, 0, TAU); c.fill();
}
function rock(c, x, y, w, h, base, seed) {
  const r = rng(seed || 1), pts = [];
  const n = 8;
  for (let i = 0; i < n; i++) { const a = Math.PI + i / (n - 1) * Math.PI; pts.push([x + Math.cos(a) * w / 2 * (.85 + r() * .25), y + Math.sin(a) * h * (.8 + r() * .3)]); }
  pts.unshift([x - w / 2 - 4, y + 2]); pts.push([x + w / 2 + 4, y + 2]);
  poly(c, pts, lg(c, x - w / 2, y - h, x + w / 2, y, [[0, shade(base, .3)], [.5, base], [1, shade(base, -.35)]]), shade(base, -.55), 2);
  c.strokeStyle = shade(base, -.45); c.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - w * .2 + i * w * .2, y - h * .8); c.lineTo(x - w * .1 + i * w * .22, y - h * .25); c.stroke(); }
}
function conifer(c, x, base, h, w, col) {
  c.fillStyle = shade(col, -.4); c.fillRect(x - w * .06, base - h * .2, w * .12, h * .2);
  for (let k = 0; k < 4; k++) {
    const y1 = base - h * .14 - k * h * .2, y0 = y1 - h * .36, ww = w * (1 - k * .2);
    poly(c, [[x, y0], [x + ww / 2, y1], [x - ww / 2, y1]], k % 2 ? col : shade(col, .07));
  }
}
function roundTree(c, x, base, h, w, col) {
  c.fillStyle = shade(col, -.45); c.fillRect(x - w * .06, base - h * .5, w * .12, h * .5);
  for (const p of [[0, -.62, .5], [-.28, -.48, .4], [.28, -.48, .4], [0, -.8, .36]]) {
    c.fillStyle = col; c.beginPath(); c.arc(x + p[0] * w * 1.6, base + p[1] * h, p[2] * w * 1.1, 0, TAU); c.fill();
  }
  c.fillStyle = shade(col, .12); c.beginPath(); c.arc(x - w * .25, base - h * .75, w * .32, 0, TAU); c.fill();
}

/* ======================= EL BOSQUE ======================= */
const BOSQUE = {
  back(c) {
    const r = rng(7);
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#d9efc4'], [.4, '#9ccf9a'], [1, '#3f7d52']]); c.fillRect(0, 0, W, H);
    c.fillStyle = rg(c, 220, 30, 10, 560, [[0, 'rgba(255,252,210,.95)'], [1, 'rgba(255,252,210,0)']]); c.fillRect(0, 0, W, H);
    const layers = [{ col: '#a3cda6', base: 430, n: 18, h: [130, 230] }, { col: '#7fb68a', base: 482, n: 14, h: [160, 280] }, { col: '#5b996d', base: 536, n: 11, h: [190, 330] }];
    for (const L of layers) {
      for (let i = 0; i < L.n; i++) {
        const x = (i + .2 + r() * .6) * W / L.n, h = L.h[0] + r() * (L.h[1] - L.h[0]), w = h * (.22 + r() * .12);
        if (r() < .55) conifer(c, x, L.base, h, w, L.col); else roundTree(c, x, L.base, h, w, L.col);
      }
      c.fillStyle = lg(c, 0, L.base - 220, 0, L.base + 10, [[0, 'rgba(225,244,214,0)'], [1, 'rgba(225,244,214,.4)']]); c.fillRect(0, L.base - 220, W, 232);
    }
  },
  front(c) {
    const r = rng(19);
    /* troncos grandes */
    const trunks = [[70, 120], [330, 96], [610, 84], [900, 104], [1170, 126]];
    for (const [x, w] of trunks) {
      c.beginPath(); c.moveTo(x - w / 2, 640);
      c.bezierCurveTo(x - w * .45, 400, x - w * .36, 150, x - w * .32, -10); c.lineTo(x + w * .32, -10);
      c.bezierCurveTo(x + w * .38, 150, x + w * .44, 400, x + w / 2, 640);
      c.lineTo(x + w * .95, 668); c.quadraticCurveTo(x, 600, x - w * .95, 668); c.closePath();
      c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, '#a68459'], [.4, '#7a5b3b'], [1, '#33241a']]); c.fill();
      c.strokeStyle = 'rgba(30,18,10,.35)'; c.lineWidth = 2;
      for (let i = 0; i < 9; i++) { const bx = x - w * .4 + r() * w * .8; c.beginPath(); c.moveTo(bx, 20); c.bezierCurveTo(bx + 8, 200, bx - 10, 400, bx + 4, 620); c.stroke(); }
      for (let i = 0; i < 6; i++) bushShape(c, x - w * .28 + r() * 10, 560 + r() * 60, .32, '#4d9a49', 40 + i + x);
      ell(c, x + w * .12, 280 + r() * 120, 9, 14, '#2a1c12', null);
    }
    /* dosel superior */
    for (let i = 0; i < 46; i++) {
      const x = r() * W, y = r() * 90 - 20, br = 40 + r() * 60;
      c.fillStyle = rg(c, x - br * .3, y - br * .3, 5, br, [[0, '#7fcf6b'], [.55, '#2f7d3c'], [1, '#14452a']]);
      c.beginPath(); c.arc(x, y, br, 0, TAU); c.fill();
    }
    c.fillStyle = lg(c, 0, 60, 0, 200, [[0, 'rgba(15,60,30,.5)'], [1, 'rgba(15,60,30,0)']]); c.fillRect(0, 60, W, 140);
    /* suelo */
    c.fillStyle = lg(c, 0, 545, 0, H, [[0, '#59a24f'], [.4, '#3d8a42'], [1, '#235d34']]);
    c.beginPath(); c.moveTo(0, 560);
    for (let x = 0; x <= W; x += 40) c.lineTo(x, 552 + Math.sin(x * .02) * 8 + r() * 6);
    c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    /* sendero de tierra */
    c.fillStyle = lg(c, 0, 570, 0, 720, [[0, '#a3825a'], [1, '#6d5238']]);
    c.beginPath(); c.moveTo(0, 650); c.bezierCurveTo(250, 585, 500, 590, 640, 592); c.bezierCurveTo(800, 590, 1030, 585, W, 650); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(40,25,10,.25)';
    for (let i = 0; i < 260; i++) { c.beginPath(); c.ellipse(r() * W, 600 + r() * 120, 1 + r() * 4, .8 + r() * 1.5, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 26; i++) { const px = 120 + r() * 1040, py = 612 + r() * 90; ell(c, px, py, 3 + r() * 4, 2 + r() * 2, '#b8a58c', '#6b5a45', 1); }
    /* hierba */
    for (let i = 0; i < 420; i++) {
      const x = r() * W, y = 556 + r() * 164, onPath = y > 604 + Math.abs(x - 640) * .02 && Math.abs(x - 640) < 560;
      if (onPath && r() < .85) continue;
      const h = 8 + r() * 14, k = r() * 3 - 1.5;
      c.strokeStyle = r() < .5 ? '#2f7a35' : '#4fa34a'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + k, y - h * .6, x + k * 2.2, y - h); c.stroke();
    }
    /* decoración de bordes */
    bushShape(c, 90, 690, 1.5, '#3f9a45', 91); bushShape(c, 1190, 695, 1.55, '#3a9040', 93); bushShape(c, 260, 600, .75, '#4aa64b', 95); bushShape(c, 1030, 598, .8, '#46a048', 97);
    rock(c, 190, 650, 110, 56, '#8a8f95', 5); rock(c, 1085, 648, 130, 62, '#7f858c', 6); rock(c, 1010, 660, 60, 30, '#9da2a8', 8);
    const cols = ['#ff7aa8', '#ffffff', '#ffd60a', '#b388ff', '#ff9b54'];
    for (let i = 0; i < 40; i++) { const side = r() < .5; const x = side ? 20 + r() * 300 : 960 + r() * 300; flower(c, x, 640 + r() * 70, cols[(r() * 5) | 0], .9 + r() * .5); }
    for (const [x, y, s] of [[330, 676, 1], [940, 682, 1.1], [360, 694, .7]]) { /* setas */
      c.fillStyle = '#f2e8d0'; c.fillRect(x - 3 * s, y - 8 * s, 6 * s, 10 * s);
      c.fillStyle = '#d62828'; c.beginPath(); c.ellipse(x, y - 9 * s, 12 * s, 8 * s, 0, Math.PI, TAU); c.fill();
      c.fillStyle = '#fff'; for (const q of [[-5, -12], [3, -14], [7, -10]]) { c.beginPath(); c.arc(x + q[0] * s, y + q[1] * s, 1.6 * s, 0, TAU); c.fill(); }
    }
    for (let i = 0; i < 14; i++) { /* helechos */
      const fx = (i < 7 ? 30 + i * 46 : 900 + (i - 7) * 52) + r() * 20, fy = 690 + r() * 24;
      c.strokeStyle = '#2d8a3e'; c.lineWidth = 2.4;
      for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + k * 16, fy - 36, fx + k * 28, fy - 14 + Math.abs(k) * 6); c.stroke(); }
    }
  },
  dynBack() { },
  dyn() { },
  over(c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const x0 = 80 + i * 175 + Math.sin(t * .35 + i * 1.7) * 28, a = .07 + .05 * Math.sin(t * .7 + i * 1.3), wd = 50 + (i % 3) * 26;
      c.fillStyle = lg(c, x0, 0, x0 - 260, 640, [[0, `rgba(255,246,190,${a * 1.7})`], [1, 'rgba(255,246,190,0)']]);
      c.beginPath(); c.moveTo(x0, -10); c.lineTo(x0 + wd, -10); c.lineTo(x0 + wd - 300, 650); c.lineTo(x0 - 300 - wd * .4, 650); c.closePath(); c.fill();
    }
    for (let i = 0; i < 34; i++) { /* motas de polvo */
      const s = i * 12.9898, x = ((Math.sin(s) * 43758.5 % 1 + 1) % 1) * W + Math.sin(t * .4 + i) * 30, y = ((Math.sin(s * 1.7) * 21345.3 % 1 + 1) % 1) * 560 + Math.cos(t * .3 + i * 2) * 24;
      c.fillStyle = `rgba(255,248,200,${.25 + .25 * Math.sin(t * 1.5 + i)})`; c.beginPath(); c.arc(x, y, 1.6 + (i % 3) * .7, 0, TAU); c.fill();
    }
    c.restore();
    for (let i = 0; i < 9; i++) { /* hojas cayendo */
      const p = (t * .06 + i / 9) % 1, x = (i * 173 + Math.sin(t * .8 + i) * 50 + p * 120) % (W + 40) - 20, y = p * 700 - 30;
      c.save(); c.translate(x, y); c.rotate(t * 1.2 + i);
      c.fillStyle = i % 3 ? '#8fcf4c' : '#e0a83a'; c.beginPath(); c.ellipse(0, 0, 7, 3.4, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.stroke(); c.restore();
    }
    for (let i = 0; i < 3; i++) { /* mariposas */
      const bx = 300 + i * 340 + Math.sin(t * .5 + i * 2) * 120, by = 420 + Math.sin(t * .9 + i) * 50 + Math.cos(t * 1.7 + i) * 14, fl = Math.abs(Math.sin(t * 14 + i * 3));
      c.save(); c.translate(bx, by); c.fillStyle = ['#ffb347', '#6ec6ff', '#ff8fb8'][i];
      c.beginPath(); c.ellipse(-4 * fl - 1, -2, 5 * fl + .5, 6, -.4, 0, TAU); c.ellipse(4 * fl + 1, -2, 5 * fl + .5, 6, .4, 0, TAU); c.fill();
      c.fillStyle = '#222'; c.fillRect(-1, -4, 2, 9); c.restore();
    }
  },
  light: { col: '#fff2b0', shadow: '#0e2a18', lx: .45, vig: 'rgba(5,30,15,.5)', tint: 'rgba(255,240,170,.07)' }
};

/* ======================= LA CASA ======================= */
const CASA_WINS = { upL: [395, 232, 76, 96], upR: [809, 232, 76, 96], gL: [352, 396, 118, 100], gR: [810, 396, 118, 100] };
function casaWin(c, x, y, w, h, shutters, boxes) {
  if (shutters) for (const sx of [x - 26, x + w + 2]) {
    c.fillStyle = '#3f7d4a'; c.fillRect(sx, y - 2, 24, h + 4); c.strokeStyle = '#27502f'; c.lineWidth = 1.4; c.strokeRect(sx, y - 2, 24, h + 4);
    c.strokeStyle = 'rgba(0,0,0,.25)'; for (let l = y + 6; l < y + h; l += 8) { c.beginPath(); c.moveTo(sx + 3, l); c.lineTo(sx + 21, l); c.stroke(); }
  }
  c.fillStyle = '#fffdf6'; c.fillRect(x - 6, y - 6, w + 12, h + 12);
  c.fillStyle = lg(c, x, y, x + w, y + h, [[0, '#9ad0ee'], [.5, '#e9f6ff'], [1, '#6fa8cf']]); c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,.35)'; poly(c, [[x + 6, y + h - 4], [x + w * .45, y + 4], [x + w * .6, y + 4], [x + 22, y + h - 4]], 'rgba(255,255,255,.35)');
  c.strokeStyle = '#fffdf6'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * .5); c.lineTo(x + w, y + h * .5); c.stroke();
  c.fillStyle = '#e8dcc2'; c.fillRect(x - 10, y + h + 6, w + 20, 8); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 10, y + h + 14, w + 20, 3);
  if (boxes) {
    c.fillStyle = '#7a4a2a'; c.fillRect(x - 6, y + h + 14, w + 12, 18); c.fillStyle = '#5f391f'; c.fillRect(x - 6, y + h + 26, w + 12, 6);
    const r = rng(x); for (let i = 0; i < 9; i++) flower(c, x - 2 + i * (w + 4) / 8, y + h + 4 + r() * 6, ['#ff5d8f', '#ffd60a', '#ffffff', '#ff9b54'][i % 4], .9);
  }
}
const CASA = {
  back(c) {
    c.fillStyle = lg(c, 0, 0, 0, 540, [[0, '#5fa8e6'], [.55, '#b7dcf3'], [1, '#ffe0a8']]); c.fillRect(0, 0, W, H);
    c.fillStyle = rg(c, 1090, 150, 6, 420, [[0, 'rgba(255,248,210,1)'], [.25, 'rgba(255,226,150,.55)'], [1, 'rgba(255,226,150,0)']]); c.fillRect(0, 0, W, 600);
    ell(c, 1090, 150, 34, 34, '#fffbe0', null);
    for (const [col, y0, amp, ph] of [['#9cc57e', 430, 26, 0], ['#7fb264', 470, 22, 2]]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 600);
      for (let x = 0; x <= W; x += 20) c.lineTo(x, y0 + Math.sin(x * .006 + ph) * amp + Math.sin(x * .017 + ph) * 9);
      c.lineTo(W, 600); c.closePath(); c.fill();
    }
    const r = rng(33);
    for (let i = 0; i < 26; i++) { const x = r() * W, y = 462 + r() * 40; c.fillStyle = r() < .5 ? '#5d9a55' : '#4f8c4a'; c.beginPath(); c.arc(x, y, 14 + r() * 16, 0, TAU); c.fill(); }
  },
  front(c) {
    const r = rng(21);
    /* césped con franjas */
    c.fillStyle = lg(c, 0, 520, 0, H, [[0, '#79c25c'], [1, '#3e8f3a']]); c.fillRect(0, 520, W, H - 520);
    const ys = [520, 540, 563, 591, 625, 668, 720];
    for (let i = 0; i < ys.length - 1; i++) if (i % 2) { c.fillStyle = 'rgba(20,80,20,.12)'; c.fillRect(0, ys[i], W, ys[i + 1] - ys[i]); }
    /* camino de losas */
    c.beginPath(); c.moveTo(580, 530); c.lineTo(700, 530); c.lineTo(960, 720); c.lineTo(320, 720); c.closePath();
    c.fillStyle = lg(c, 0, 530, 0, 720, [[0, '#d8caa8'], [1, '#c4b28d']]); c.fill();
    c.strokeStyle = 'rgba(110,90,60,.55)'; c.lineWidth = 2;
    for (let j = 1; j < 8; j++) {
      const k = Math.pow(j / 8, 1.45), y = 530 + 190 * k, wd = lerp(120, 640, k);
      c.beginPath(); c.moveTo(640 - wd / 2, y); c.lineTo(640 + wd / 2, y); c.stroke();
      const n = 3 + j; for (let q = 1; q < n; q++) { const px = 640 - wd / 2 + wd * q / n + (j % 2 ? wd / n / 2 : 0); if (px < 640 + wd / 2 - 2) { const k0 = Math.pow((j - 1) / 8, 1.45), y0 = 530 + 190 * k0; c.beginPath(); c.moveTo(lerp(640, px, y0 / y > 0 ? (y0 - 530 + 1) / (y - 530) : 1), y0); c.lineTo(px, y); c.stroke(); } }
    }
    /* casa */
    const x0 = 300, x1 = 980, yT = 208, yB = 530;
    c.fillStyle = lg(c, 0, yT, 0, yB, [[0, '#f8ead0'], [1, '#e5d0a6']]); c.fillRect(x0, yT, x1 - x0, yB - yT);
    c.strokeStyle = 'rgba(120,90,50,.2)'; c.lineWidth = 1.3;
    for (let y = yT + 12; y < yB - 28; y += 13) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
    c.fillStyle = '#9a8f86'; c.fillRect(x0 - 4, yB - 28, x1 - x0 + 8, 30);
    c.strokeStyle = 'rgba(60,50,45,.5)';
    for (let i = 0; i < 2; i++) for (let x = x0 - 4 + (i ? 15 : 0); x < x1 + 4; x += 30) { c.strokeRect(x, yB - 28 + i * 14, 30, 14); }
    c.fillStyle = '#fffaf0'; c.fillRect(x0 - 6, yT, 10, yB - yT - 28); c.fillRect(x1 - 4, yT, 10, yB - yT - 28); c.fillRect(x0, 338, x1 - x0, 8);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x0, 346, x1 - x0, 5);
    /* tejado */
    poly(c, [[250, 214], [350, 98], [930, 98], [1030, 214]], lg(c, 0, 98, 0, 214, [[0, '#a8483a'], [1, '#7a2c25']]), '#4a1612', 3);
    c.save(); c.beginPath(); c.moveTo(250, 214); c.lineTo(350, 98); c.lineTo(930, 98); c.lineTo(1030, 214); c.closePath(); c.clip();
    for (let row = 0; row < 8; row++) {
      const y = 104 + row * 15, off = row % 2 ? 11 : 0;
      for (let x = 200 + off; x < 1100; x += 22) { c.fillStyle = (x / 22 + row) % 3 ? '#9b3d32' : '#b04b3e'; c.beginPath(); c.arc(x, y, 12, 0, Math.PI); c.fill(); c.strokeStyle = 'rgba(40,10,8,.45)'; c.lineWidth = 1.3; c.stroke(); }
    }
    c.restore();
    poly(c, [[244, 220], [256, 206], [1024, 206], [1036, 220]], '#fffaf0', '#c9b88f', 1.5);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(256, 220, 768, 10);
    /* buhardilla */
    poly(c, [[560, 108], [640, 30], [720, 108]], '#f6e7c8', '#4a1612', 3);
    poly(c, [[548, 112], [640, 24], [732, 112], [726, 112], [640, 34], [554, 112]], '#7a2c25', '#4a1612', 2);
    c.fillStyle = '#fffdf6'; c.fillRect(607, 58, 66, 50); c.fillStyle = lg(c, 0, 62, 0, 104, [[0, '#9ad0ee'], [1, '#e9f6ff']]); c.fillRect(612, 63, 56, 40);
    c.fillStyle = '#fffdf6'; c.fillRect(638, 63, 4, 40); c.fillRect(612, 81, 56, 4);
    /* chimenea */
    c.fillStyle = '#b4573f'; c.fillRect(852, 42, 52, 82); c.strokeStyle = '#6e2d20'; c.lineWidth = 1.4;
    for (let y = 50; y < 124; y += 9) { c.beginPath(); c.moveTo(852, y); c.lineTo(904, y); c.stroke(); }
    c.fillStyle = '#d9d2c7'; c.fillRect(846, 36, 64, 9); c.fillStyle = '#3a3a3a'; c.fillRect(858, 33, 40, 4);
    /* ventanas */
    casaWin(c, ...CASA_WINS.upL, true, false); casaWin(c, ...CASA_WINS.upR, true, false);
    casaWin(c, ...CASA_WINS.gL, true, true); casaWin(c, ...CASA_WINS.gR, true, true);
    /* porche y puerta */
    c.fillStyle = '#fffdf6'; c.fillRect(594, 382, 92, 148);
    c.fillStyle = lg(c, 600, 0, 680, 0, [[0, '#8a5530'], [.5, '#a2683a'], [1, '#6e4125']]); c.fillRect(600, 388, 80, 142);
    c.strokeStyle = 'rgba(40,20,8,.6)'; c.lineWidth = 2;
    for (const [px, py, pw, ph] of [[608, 418, 28, 40], [644, 418, 28, 40], [608, 468, 28, 50], [644, 468, 28, 50]]) { c.strokeRect(px, py, pw, ph); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(px + 2, py + 2, pw - 4, 5); }
    c.fillStyle = '#9ad0ee'; c.beginPath(); c.ellipse(640, 404, 26, 11, 0, Math.PI, TAU); c.fill(); c.fillRect(614, 404, 52, 6);
    c.strokeStyle = '#fffdf6'; c.lineWidth = 3; c.beginPath(); c.moveTo(640, 393); c.lineTo(640, 410); c.stroke();
    ell(c, 668, 470, 4, 4, '#f2c230', '#8a6a10', 1);
    poly(c, [[540, 380], [740, 380], [764, 346], [516, 346]], lg(c, 0, 346, 0, 380, [[0, '#8b2f26'], [1, '#5c1c16']]), '#3a100c', 2.5);
    c.fillStyle = '#fffdf6'; c.fillRect(552, 380, 11, 150); c.fillRect(717, 380, 11, 150);
    c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(563, 380, 4, 150);
    c.fillStyle = '#fffaf0'; rrect(c, 622, 356, 36, 20, 4); c.fill(); c.fillStyle = '#7a2c25'; c.font = 'bold 15px Arial'; c.textAlign = 'center'; c.fillText('27', 640, 372);
    for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#cfc6b6' : '#ddd5c6'; c.fillRect(530 - i * 12, 530 + i * 9, 220 + i * 24, 10); }
    /* arbustos y flores */
    bushShape(c, 322, 520, 1.0, '#3f9a45', 71); bushShape(c, 960, 520, 1.0, '#3f9a45', 72); bushShape(c, 500, 536, .55, '#4aa64b', 73); bushShape(c, 782, 536, .55, '#4aa64b', 74);
    const cols = ['#ff5d8f', '#ffd60a', '#ffffff', '#ff9b54', '#b388ff'];
    for (let i = 0; i < 22; i++) flower(c, 380 + i * 5.2 + r() * 3, 526 + r() * 10, cols[i % 5], .9);
    for (let i = 0; i < 22; i++) flower(c, 686 + i * 5.2 + r() * 3, 526 + r() * 10, cols[(i + 2) % 5], .9);
    /* valla blanca */
    for (let x = -4; x < W; x += 22) {
      if (x > 520 && x < 760) continue;
      c.fillStyle = '#fffdf6'; c.strokeStyle = '#b8ae98'; c.lineWidth = 1.2;
      poly(c, [[x, 586], [x, 530], [x + 7, 521], [x + 14, 530], [x + 14, 586]], '#fffdf6', '#b8ae98', 1.2);
      c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(x + 9, 530, 5, 56);
    }
    for (const [a, b] of [[-4, 520], [760, W]]) { c.fillStyle = '#f1e9d6'; c.fillRect(a, 540, b - a, 7); c.fillRect(a, 566, b - a, 7); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(a, 547, b - a, 3); c.fillRect(a, 573, b - a, 3); }
    for (const px of [520, 740]) { c.fillStyle = '#fffdf6'; c.fillRect(px, 506, 20, 82); c.strokeStyle = '#b8ae98'; c.strokeRect(px, 506, 20, 82); c.fillStyle = '#f1e9d6'; c.fillRect(px - 3, 500, 26, 9); }
    /* árbol izquierdo con columpio */
    c.beginPath(); c.moveTo(88, 590); c.bezierCurveTo(100, 480, 108, 330, 98, 230); c.lineTo(148, 230); c.bezierCurveTo(140, 330, 156, 480, 170, 590); c.closePath();
    c.fillStyle = lg(c, 90, 0, 170, 0, [[0, '#8a6a46'], [.5, '#6a4e32'], [1, '#3b2a1c']]); c.fill();
    c.beginPath(); c.moveTo(140, 300); c.bezierCurveTo(190, 280, 240, 270, 290, 285); c.lineWidth = 16; c.strokeStyle = '#6a4e32'; c.stroke();
    for (let i = 0; i < 16; i++) { const a = r() * TAU, d = r() * 120; const bx = 125 + Math.cos(a) * d * 1.2, by = 175 + Math.sin(a) * d * .7, br = 50 + r() * 34; c.fillStyle = rg(c, bx - br * .3, by - br * .3, 4, br, [[0, '#8bd36a'], [.6, '#3f9a45'], [1, '#235f2c']]); c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); }
    c.strokeStyle = '#d8c9a0'; c.lineWidth = 2; c.beginPath(); c.moveTo(262, 285); c.lineTo(262, 410); c.moveTo(278, 285); c.lineTo(278, 410); c.stroke();
    ell(c, 270, 420, 24, 11, '#1f1f24', '#3a3a42', 3); ell(c, 270, 420, 12, 5, '#6fa8cf', null);
    /* árbol derecho */
    c.fillStyle = '#6a4e32'; c.fillRect(1155, 330, 32, 260);
    for (let i = 0; i < 10; i++) { const bx = 1170 + (r() - .5) * 150, by = 270 + (r() - .5) * 120, br = 44 + r() * 30; c.fillStyle = rg(c, bx - br * .3, by - br * .3, 4, br, [[0, '#9bd96a'], [.6, '#4aa04a'], [1, '#27642e']]); c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); }
    /* buzón y gnomo */
    c.fillStyle = '#6a4e32'; c.fillRect(228, 566, 8, 40); rrect(c, 212, 540, 42, 28, 10); c.fillStyle = '#d62828'; c.fill(); c.strokeStyle = '#7a1414'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#fff'; c.fillRect(244, 534, 4, 14);
    c.fillStyle = '#f2d2b0'; ell(c, 1040, 592, 7, 8, '#f2d2b0', null); poly(c, [[1033, 590], [1040, 560], [1047, 590]], '#d62828', '#7a1414', 1.4); c.fillStyle = '#2f5ea8'; c.fillRect(1034, 598, 12, 14); ell(c, 1040, 596, 7, 5, '#f4f4f4', null);
    /* farola del porche */
    c.fillStyle = '#2b2b30'; c.fillRect(572, 400, 6, 16); c.fillStyle = '#ffe9a8'; rrect(c, 566, 410, 18, 20, 4); c.fill(); c.strokeStyle = '#2b2b30'; c.lineWidth = 2; c.stroke();
  },
  dynBack(c, t) {
    for (let i = 0; i < 4; i++) { const sp = 6 + i * 3.5, x = ((t * sp + i * 360) % (W + 400)) - 200; cloud(c, x, 90 + i * 52 + (i % 2) * 30, .95 - i * .08, .93); }
    for (let i = 0; i < 4; i++) { const x = ((t * 55 + i * 190) % (W + 100)) - 50, y = 180 + Math.sin(t * 1.2 + i * 2) * 20 + i * 24, f = Math.sin(t * 11 + i * 2) * 5; c.strokeStyle = '#2b2b33'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - 10, y - f); c.quadraticCurveTo(x - 4, y - 3, x, y); c.quadraticCurveTo(x + 4, y - 3, x + 10, y - f); c.stroke(); }
  },
  dyn(c, t) {
    for (let i = 0; i < 7; i++) { /* humo */
      const p = (t * .22 + i / 7) % 1, x = 878 + Math.sin(p * 5 + i) * 14 + p * 70, y = 34 - p * 130, r = 8 + p * 30;
      c.fillStyle = `rgba(235,235,240,${.55 * (1 - p)})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const k of ['gL', 'gR']) { const [x, y, w, h] = CASA_WINS[k]; c.fillStyle = `rgba(255,196,96,${.3 + .06 * Math.sin(t * 2.3 + x)})`; c.fillRect(x, y, w, h); }
    const lamp = .65 + .12 * Math.sin(t * 3); c.fillStyle = rg(c, 575, 420, 2, 70, [[0, `rgba(255,220,130,${lamp})`], [1, 'rgba(255,220,130,0)']]); c.fillRect(500, 350, 150, 150);
    c.restore();
    /* gato en la ventana */
    c.save(); c.translate(433, 324);
    const sway = Math.sin(t * 2) * 10, blink = (t % 4) < .15;
    c.strokeStyle = '#1b1b1f'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, -4); c.quadraticCurveTo(34 + sway, -6, 30 + sway * 1.4, -30); c.stroke();
    ell(c, 0, -14, 17, 16, '#1b1b1f', null); ell(c, 0, -40, 12, 11, '#1b1b1f', null);
    poly(c, [[-11, -46], [-9, -60], [-2, -49]], '#1b1b1f'); poly(c, [[11, -46], [9, -60], [2, -49]], '#1b1b1f');
    if (blink) { c.strokeStyle = '#e8c53a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-7, -40); c.lineTo(-3, -40); c.moveTo(3, -40); c.lineTo(7, -40); c.stroke(); }
    else { ell(c, -5, -40, 2.6, 3, '#e8c53a', null); ell(c, 5, -40, 2.6, 3, '#e8c53a', null); }
    c.restore();
    for (let i = 0; i < 10; i++) { /* pétalos */
      const p = (t * .05 + i / 10) % 1, x = (i * 131 + p * 400) % W, y = 120 + p * 520 + Math.sin(t + i) * 20;
      c.fillStyle = i % 2 ? 'rgba(255,170,200,.85)' : 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x, y, 4, 2.4, t + i, 0, TAU); c.fill();
    }
  },
  over(c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = lg(c, 1090, 150, 500, 650, [[0, 'rgba(255,214,140,.16)'], [1, 'rgba(255,214,140,0)']]); c.fillRect(0, 0, W, H);
    c.restore();
  },
  light: { col: '#ffd9a0', shadow: '#1b3a1d', lx: -.5, vig: 'rgba(40,20,5,.45)', tint: 'rgba(255,200,120,.06)' }
};

/* ======================= HAMBURGUESERÍA ======================= */
const BURGER = {
  back(c) {
    c.fillStyle = lg(c, 0, 0, 0, 480, [[0, '#1d1240'], [.4, '#6b2a78'], [.75, '#ff7a5c'], [1, '#ffc98a']]); c.fillRect(0, 0, W, H);
    const r = rng(77);
    for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${.25 + r() * .5})`; c.fillRect(r() * W, r() * 230, 1.6, 1.6); }
    ell(c, 1050, 120, 30, 30, '#fff4d6', null); c.fillStyle = 'rgba(255,244,214,.12)'; c.beginPath(); c.arc(1050, 120, 80, 0, TAU); c.fill();
    for (const [col, base, hmin, hmax, win] of [['#3b2056', 470, 80, 190, 0], ['#2a1740', 480, 60, 150, 1]]) {
      let x = -10; while (x < W) {
        const w = 40 + r() * 60, h = hmin + r() * (hmax - hmin);
        c.fillStyle = col; c.fillRect(x, base - h, w, h);
        if (win) for (let yy = base - h + 8; yy < base - 8; yy += 12) for (let xx = x + 6; xx < x + w - 6; xx += 10) if (r() < .28) { c.fillStyle = r() < .5 ? '#ffd27a' : '#9fe0ff'; c.fillRect(xx, yy, 4, 6); }
        x += w + 2;
      }
    }
    c.fillStyle = '#17102a'; c.fillRect(0, 468, W, 40);
    c.fillStyle = '#f1c40f'; for (let x = 0; x < W; x += 60) c.fillRect(x, 487, 30, 3);
  },
  front(c) {
    const r = rng(88);
    /* edificio */
    const x0 = 100, x1 = 1180, yT = 232, yB = 548;
    c.fillStyle = lg(c, 0, yT, 0, yB, [[0, '#f7ebd3'], [1, '#e2cfa8']]); c.fillRect(x0, yT, x1 - x0, yB - yT);
    c.fillStyle = '#c1202a'; c.fillRect(x0 - 8, 200, x1 - x0 + 16, 36); c.fillStyle = '#fff3dc'; c.fillRect(x0 - 8, 200, x1 - x0 + 16, 7); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x0 - 8, 236, x1 - x0 + 16, 6);
    c.fillStyle = '#c1202a'; c.fillRect(x0, 250, x1 - x0, 40);
    c.fillStyle = '#ffd60a'; c.font = '900 24px Impact, "Arial Black", sans-serif'; c.textAlign = 'center';
    c.fillText('COME RÁPIDO · SABE GRANDE', 330, 279); c.fillText('AUTOSERVICIO  →', 1020, 279);
    c.fillStyle = 'rgba(0,0,0,.1)'; for (let x = x0; x < x1; x += 44) c.fillRect(x, 292, 2, 256);
    /* cartel del tejado */
    c.fillStyle = '#2a2a30'; c.fillRect(480, 160, 14, 44); c.fillRect(800, 160, 14, 44);
    rrect(c, 410, 60, 470, 112, 18); c.fillStyle = '#17171c'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#ffd60a'; c.stroke();
    rrect(c, 424, 74, 442, 84, 10); c.fillStyle = '#c1202a'; c.fill();
    c.fillStyle = '#fff3dc'; c.font = '900 62px Impact, "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText('BURGER STOP', 645, 138);
    /* hamburguesa gigante */
    const bx = 250, by = 200;
    c.fillStyle = '#2a2a30'; c.fillRect(bx - 5, by - 6, 10, 10);
    ell(c, bx, by - 16, 68, 14, '#d89c3c', '#7a4c14', 2.5);
    c.fillStyle = '#d89c3c'; c.beginPath(); c.ellipse(bx, by - 28, 64, 38, 0, Math.PI, TAU); c.fill(); c.strokeStyle = '#7a4c14'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = rg(c, bx - 20, by - 50, 4, 70, [[0, 'rgba(255,230,160,.8)'], [1, 'rgba(255,230,160,0)']]); c.beginPath(); c.ellipse(bx, by - 28, 64, 38, 0, Math.PI, TAU); c.fill();
    c.fillStyle = '#f6e7b0'; for (const q of [[-30, -48], [-8, -58], [18, -52], [38, -40], [-44, -36]]) { c.beginPath(); c.ellipse(bx + q[0], by + q[1], 4.5, 2.4, .5, 0, TAU); c.fill(); }
    c.fillStyle = '#4fae3a'; c.beginPath(); c.moveTo(bx - 70, by - 18); for (let i = 0; i <= 14; i++) c.lineTo(bx - 70 + i * 10, by - 18 + (i % 2 ? 8 : 0)); c.lineTo(bx + 70, by - 10); c.lineTo(bx - 70, by - 10); c.fill();
    c.fillStyle = '#ffc61a'; poly(c, [[bx - 62, by - 10], [bx + 62, by - 10], [bx + 38, by + 2], [bx - 20, by + 2]], '#ffc61a', '#a67c00', 1.5);
    c.fillStyle = '#6b3a22'; rrect(c, bx - 64, by - 2, 128, 15, 7); c.fill(); c.strokeStyle = '#2f1a0e'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#e4402e'; rrect(c, bx - 60, by + 12, 120, 8, 4); c.fill();
    c.fillStyle = '#d89c3c'; rrect(c, bx - 66, by + 20, 132, 16, 8); c.fill(); c.strokeStyle = '#7a4c14'; c.lineWidth = 2.5; c.stroke();
    /* ventanas con interior */
    const win = (x, w) => {
      c.fillStyle = '#1b1b20'; c.fillRect(x - 6, 322, w + 12, 190);
      c.fillStyle = lg(c, 0, 328, 0, 506, [[0, '#ffe3a1'], [1, '#ff9a4a']]); c.fillRect(x, 328, w, 178);
      for (let lx = x + 24; lx < x + w; lx += 60) { c.fillStyle = '#fffbe8'; c.fillRect(lx, 330, 26, 5); }
      for (let m = 0; m < 3; m++) { const mx = x + 20 + m * (w - 80) / 2.4; c.fillStyle = '#2a2a30'; c.fillRect(mx, 342, 56, 38); c.fillStyle = ['#ffd60a', '#ff4d4d', '#fff'][m]; for (let l = 0; l < 4; l++) c.fillRect(mx + 5, 348 + l * 8, 20 + r() * 24, 3); }
      c.fillStyle = '#8b2f26'; c.fillRect(x, 452, w, 54); c.fillStyle = '#d9d0c0'; c.fillRect(x, 446, w, 8);
      for (let tx = x + 30; tx < x + w - 40; tx += 110) { c.fillStyle = '#5a3a24'; c.fillRect(tx, 420, 60, 6); c.fillRect(tx + 27, 426, 6, 30); c.fillStyle = '#c1202a'; c.fillRect(tx - 12, 408, 12, 32); c.fillRect(tx + 60, 408, 12, 32); }
      for (const px of [x + w * .3, x + w * .7]) { c.fillStyle = 'rgba(40,20,20,.8)'; c.beginPath(); c.arc(px, 400, 10, 0, TAU); c.fill(); c.fillRect(px - 12, 408, 24, 36); }
      c.fillStyle = 'rgba(255,255,255,.18)'; poly(c, [[x + 20, 506], [x + 120, 328], [x + 170, 328], [x + 70, 506]], 'rgba(255,255,255,.18)');
      c.fillStyle = '#2a2a30'; for (let mx = x + 95; mx < x + w - 10; mx += 95) c.fillRect(mx, 328, 6, 178);
    };
    win(140, 380); win(760, 380);
    /* toldos */
    for (const [x, w] of [[130, 400], [750, 400]]) {
      for (let i = 0; i < w / 25; i++) { c.fillStyle = i % 2 ? '#fff3dc' : '#c1202a'; poly(c, [[x + i * 25, 300], [x + i * 25 + 25, 300], [x + i * 25 + 25, 322], [x + i * 25 + 12.5, 333], [x + i * 25, 322]], c.fillStyle, 'rgba(0,0,0,.3)', 1); }
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x, 300, w, 6);
    }
    /* puerta doble */
    c.fillStyle = '#c1202a'; c.fillRect(556, 322, 168, 226); c.fillStyle = '#17171c'; c.fillRect(566, 332, 148, 216);
    for (const dx of [570, 642]) { c.fillStyle = lg(c, 0, 336, 0, 548, [[0, 'rgba(255,230,160,.95)'], [1, 'rgba(255,160,80,.95)']]); c.fillRect(dx, 336, 68, 212); c.fillStyle = 'rgba(255,255,255,.2)'; poly(c, [[dx + 8, 548], [dx + 40, 336], [dx + 56, 336], [dx + 24, 548]], 'rgba(255,255,255,.2)'); }
    c.fillStyle = '#d9d0c0'; c.fillRect(633, 420, 4, 54); c.fillRect(643, 420, 4, 54);
    c.fillStyle = '#17171c'; rrect(c, 586, 296, 108, 24, 6); c.fill();
    /* suelo */
    c.fillStyle = lg(c, 0, 548, 0, H, [[0, '#c9c3ba'], [.55, '#b3ada3'], [1, '#8f8a82']]); c.fillRect(0, 548, W, H - 548);
    c.strokeStyle = 'rgba(70,65,58,.45)'; c.lineWidth = 1.6;
    for (let j = 0; j < 7; j++) { const y = 548 + Math.pow(j / 7, 1.4) * 150; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    for (let i = -10; i <= 22; i++) { c.beginPath(); c.moveTo(640 + (i - 6) * 18, 548); c.lineTo(640 + (i - 6) * 118, 700); c.stroke(); }
    c.fillStyle = '#2a2a31'; c.fillRect(0, 700, W, 20); c.fillStyle = '#f1c40f'; for (let x = 0; x < W; x += 80) c.fillRect(x, 700, 40, 20);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 548, W, 8);
    /* mobiliario urbano */
    for (const px of [120, 1160]) { c.fillStyle = '#6f6a62'; c.fillRect(px - 38, 520, 76, 40); c.fillStyle = '#8a857c'; c.fillRect(px - 42, 514, 84, 10); bushShape(c, px, 520, .6, '#2f8a46', px); }
    for (const px of [330, 950]) { for (let k = 0; k < 3; k++) { c.fillStyle = k % 2 ? '#111' : '#ffd60a'; c.fillRect(px - 8, 556 + k * 10, 16, 10); } ell(c, px, 556, 8, 3, '#ffd60a', '#111', 1); }
    c.fillStyle = '#2f7a4a'; rrect(c, 504, 502, 36, 48, 5); c.fill(); c.fillStyle = '#1d5233'; c.fillRect(502, 498, 40, 8);
    c.fillStyle = '#17171c'; rrect(c, 738, 480, 48, 70, 4); c.fill(); c.fillStyle = '#ffd60a'; c.fillRect(744, 488, 36, 6); c.fillStyle = '#fff'; for (let l = 0; l < 4; l++) c.fillRect(746, 502 + l * 10, 22, 3);
    for (const px of [48, 1232]) { /* farolas */
      c.fillStyle = '#2a2a31'; c.fillRect(px - 5, 150, 10, 410); c.fillRect(px - (px < 600 ? 0 : 54), 146, 54, 8); rrect(c, px + (px < 600 ? 40 : -58) - 10, 150, 24, 10, 3); c.fill();
    }
  },
  dynBack(c, t) {
    for (let i = 0; i < 70; i++) { const s = i * 7.7, x = ((Math.sin(s) * 9301.3 % 1 + 1) % 1) * W, y = ((Math.sin(s * 2.1) * 4731.9 % 1 + 1) % 1) * 230; c.fillStyle = `rgba(255,255,255,${.35 + .35 * Math.sin(t * 2 + i)})`; c.fillRect(x, y, 2, 2); }
    for (let i = 0; i < 3; i++) { const x = ((t * (10 + i * 4) + i * 480) % (W + 400)) - 200; cloud(c, x, 120 + i * 40, .8, .12); }
    const px = ((t * 55) % (W + 300)) - 150; c.fillStyle = '#15102a'; c.fillRect(px - 14, 60, 28, 4);
    c.fillStyle = Math.sin(t * 6) > 0 ? '#ff4d4d' : '#4dff88'; c.beginPath(); c.arc(px - 14, 62, 2.4, 0, TAU); c.fill(); c.beginPath(); c.arc(px + 14, 62, 2.4, 0, TAU); c.fill();
  },
  dyn(c, t) {
    const fl = .8 + .2 * Math.sin(t * 9) * (Math.sin(t * 2.3) > .85 ? 2.2 : 1) + (Math.sin(t * 31) > .93 && Math.sin(t * 1.7) > .6 ? -.45 : 0);
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = rg(c, 645, 116, 30, 360, [[0, `rgba(255,70,70,${.38 * fl})`], [1, 'rgba(255,70,70,0)']]); c.fillRect(150, -100, 1000, 500);
    c.fillStyle = `rgba(255,230,160,${.16 * fl})`; rrect(c, 424, 74, 442, 84, 10); c.fill();
    c.restore();
    c.strokeStyle = `rgba(255,214,10,${.9 * fl})`; c.lineWidth = 3; rrect(c, 424, 74, 442, 84, 10); c.stroke();
    const open = Math.sin(t * 3) > -.7;
    c.fillStyle = open ? '#4dff9a' : '#1f5a3a'; c.font = '900 17px Impact, "Arial Black", sans-serif'; c.textAlign = 'center'; c.fillText('ABIERTO 24 H', 640, 314);
    if (open) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg(c, 640, 308, 4, 70, [[0, 'rgba(77,255,154,.35)'], [1, 'rgba(77,255,154,0)']]); c.fillRect(560, 240, 160, 150); c.restore(); }
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [x, y] of [[53, 150], [1227, 150]]) { const a = .55 + .1 * Math.sin(t * 2.7 + x), lx = x + (x < 600 ? 40 : -40); c.fillStyle = rg(c, lx, y + 8, 2, 140, [[0, `rgba(255,214,120,${a})`], [1, 'rgba(255,214,120,0)']]); c.beginPath(); c.arc(lx, y + 8, 140, 0, TAU); c.fill(); }
    for (const [cx, w] of [[330, 190], [950, 190]]) { c.fillStyle = rg(c, cx, 548, 4, w, [[0, 'rgba(255,190,100,.2)'], [1, 'rgba(255,190,100,0)']]); c.beginPath(); c.ellipse(cx, 560, w, 70, 0, 0, TAU); c.fill(); }
    c.fillStyle = rg(c, 645, 560, 4, 260, [[0, `rgba(255,90,90,${.2 * fl})`], [1, 'rgba(255,90,90,0)']]); c.beginPath(); c.ellipse(645, 590, 260, 80, 0, 0, TAU); c.fill();
    c.restore();
    for (let i = 0; i < 6; i++) { /* vapor de la cocina */
      const p = (t * .25 + i / 6) % 1; c.fillStyle = `rgba(240,240,245,${.4 * (1 - p)})`; c.beginPath(); c.arc(1080 + Math.sin(p * 6 + i) * 10, 200 - p * 80, 6 + p * 18, 0, TAU); c.fill();
    }
    const sw = (t * 160) % 1500 - 300; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.rect(140, 328, 380, 178); c.rect(760, 328, 380, 178); c.clip();
    c.beginPath(); c.moveTo(sw, 506); c.lineTo(sw + 40, 328); c.lineTo(sw + 80, 328); c.lineTo(sw + 40, 506); c.fill(); c.restore();
    for (let i = 0; i < 12; i++) { const a = t * 1.3 + i * 2.1, x = 53 + Math.cos(a) * 26 + (i % 2 ? 1174 : 0), y = 170 + Math.sin(a * 1.3) * 18; c.fillStyle = 'rgba(255,240,180,.8)'; c.fillRect(x, y, 1.6, 1.6); }
  },
  over() { },
  light: { col: '#ffb27a', shadow: '#1a1030', lx: .1, vig: 'rgba(15,5,30,.55)', tint: 'rgba(255,120,90,.06)' }
};

/* ======================= LA PLAYA ======================= */
function palm(c, x, base, h, lean, t, sd) {
  const o = '#3b2a18', tx = x + lean, ty = base - h, N = 16;
  const P = (u) => { const k = 1 - u; return { x: k * k * x + 2 * k * u * (x + lean * .1) + u * u * tx, y: k * k * base + 2 * k * u * (base - h * .55) + u * u * ty }; };
  const L = [], Rr = [];
  for (let i = 0; i <= N; i++) { const u = i / N, p = P(u), q = P(Math.min(1, u + .02)), d = P(Math.max(0, u - .02)); let nx = -(q.y - d.y), ny = q.x - d.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const w = lerp(13, 7.5, u); L.push({ x: p.x + nx * w, y: p.y + ny * w }); Rr.push({ x: p.x - nx * w, y: p.y - ny * w }); }
  c.beginPath(); c.moveTo(L[0].x, L[0].y); for (const p of L) c.lineTo(p.x, p.y); for (let i = Rr.length - 1; i >= 0; i--) c.lineTo(Rr[i].x, Rr[i].y); c.closePath();
  c.fillStyle = lg(c, x - 14, 0, x + 14, 0, [[0, '#b08a5a'], [.5, '#8a6a42'], [1, '#4d3622']]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  c.strokeStyle = 'rgba(40,25,10,.5)'; c.lineWidth = 1.6;
  for (let i = 1; i < N; i++) { c.beginPath(); c.moveTo(L[i].x, L[i].y); c.lineTo(Rr[i].x, Rr[i].y + 3); c.stroke(); }
  const sway = Math.sin(t * 1.1 + sd) * 6;
  for (let k = 0; k < 9; k++) {
    const a = (-175 + k * 21) * DEG + Math.sin(t * 1.3 + k + sd) * .05 + sway * DEG * .6, len = 120 + (k % 3) * 16, drp = .55 + Math.abs(Math.cos(a)) * .5;
    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * .55 + len * drp * .55, cx = tx + Math.cos(a) * len * .55, cy = ty + Math.sin(a) * len * .7 - 16;
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, k1 = 1 - u; pts.push({ x: k1 * k1 * tx + 2 * k1 * u * cx + u * u * ex, y: k1 * k1 * ty + 2 * k1 * u * cy + u * u * ey }); }
    c.lineCap = 'round';
    for (let i = 1; i < 10; i++) {
      const p = pts[i], q = pts[i + 1], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, s = (1 - i / 11) * 22 + 5;
      c.strokeStyle = i % 2 ? '#2f9a47' : '#3fb356'; c.lineWidth = 3.4;
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo(p.x + nx * sg * s * .6 + dx * .6, p.y + ny * sg * s * .6 + dy * .6 + 4, p.x + nx * sg * s + dx * .5, p.y + ny * sg * s + dy * .5 + 10); c.stroke(); }
    }
    c.strokeStyle = '#1d6a30'; c.lineWidth = 3; c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (const p of pts) c.lineTo(p.x, p.y); c.stroke();
  }
  for (const [dx, dy] of [[-7, 8], [6, 9], [0, 14]]) { ell(c, tx + dx, ty + dy, 7, 7.5, '#6b4a22', o, 1.6); ell(c, tx + dx - 2, ty + dy - 2, 2, 2, 'rgba(255,255,255,.35)'); }
}
function umbrella(c, x, y, h, tilt, c1, c2) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  c.fillStyle = '#d9d2c2'; c.fillRect(-3, -h, 6, h); c.strokeStyle = '#8a8272'; c.lineWidth = 1; c.strokeRect(-3, -h, 6, h);
  const R = 105, top = -h - 6;
  for (let i = 0; i < 8; i++) {
    const a0 = Math.PI + i / 8 * Math.PI, a1 = Math.PI + (i + 1) / 8 * Math.PI;
    c.beginPath(); c.moveTo(0, top - 34); c.lineTo(Math.cos(a0) * R, top + Math.sin(a0) * 34 * 0 + 2); c.quadraticCurveTo(Math.cos((a0 + a1) / 2) * R * .96, top + 12, Math.cos(a1) * R, top + 2); c.closePath();
    c.fillStyle = i % 2 ? c1 : c2; c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1.4; c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-30, top - 16, 32, 6, -.4, 0, TAU); c.fill();
  c.restore();
}
function lounger(c, x, y, col) {
  c.fillStyle = '#7a5a36'; c.fillRect(x - 40, y - 18, 6, 22); c.fillRect(x + 36, y - 10, 6, 14);
  poly(c, [[x - 52, y - 20], [x - 30, y - 50], [x - 18, y - 44], [x - 36, y - 18]], '#8b6a3e', '#4a3418', 1.6);
  poly(c, [[x - 44, y - 20], [x - 26, y - 46], [x - 20, y - 43], [x - 38, y - 20]], col[0], null);
  poly(c, [[x - 36, y - 18], [x + 44, y - 14], [x + 48, y - 6], [x - 36, y - 8]], '#8b6a3e', '#4a3418', 1.6);
  for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? col[0] : col[1]; c.fillRect(x - 34 + i * 10, y - 17 + i * .5, 10, 8); }
}
const PLAYA = {
  back(c) {
    c.fillStyle = lg(c, 0, 0, 0, 340, [[0, '#2e9be0'], [.55, '#8cd5f4'], [1, '#fff0c6']]); c.fillRect(0, 0, W, 340);
    c.fillStyle = rg(c, 980, 150, 6, 460, [[0, 'rgba(255,250,215,1)'], [.2, 'rgba(255,236,160,.6)'], [1, 'rgba(255,236,160,0)']]); c.fillRect(0, 0, W, 420);
    ell(c, 980, 150, 36, 36, '#fffbe6', null);
    c.fillStyle = '#6fb9a2'; c.beginPath(); c.moveTo(120, 336); c.quadraticCurveTo(220, 270, 300, 292); c.quadraticCurveTo(360, 276, 430, 336); c.closePath(); c.fill();
    c.fillStyle = '#4c9a82'; c.beginPath(); c.moveTo(150, 336); c.quadraticCurveTo(230, 296, 300, 310); c.quadraticCurveTo(350, 300, 400, 336); c.closePath(); c.fill();
    c.fillStyle = lg(c, 0, 332, 0, 560, [[0, '#0a63a0'], [.45, '#0f9bc4'], [1, '#52dccf']]); c.fillRect(0, 332, W, 230);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 331, W, 2);
  },
  dynBack(c, t) {
    for (let i = 0; i < 3; i++) { const x = ((t * (5 + i * 2.5) + i * 500) % (W + 400)) - 200; cloud(c, x, 70 + i * 45, .8, .92); }
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 34; i++) { /* destellos del sol en el agua */
      const p = (i * .137) % 1, y = 340 + p * 190, spread = 30 + p * 120, x = 980 + Math.sin(t * 1.8 + i * 3.1) * spread, a = .45 * (.5 + .5 * Math.sin(t * 4 + i * 2));
      c.fillStyle = `rgba(255,252,220,${a})`; c.fillRect(x - 6 - p * 10, y, 12 + p * 20, 1.8 + p * 1.5);
    }
    c.restore();
    for (let k = 0; k < 9; k++) { /* olas */
      const p = k / 8, y = 346 + Math.pow(p, 1.4) * 190, a = .12 + p * .22;
      c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 1.4 + p * 2.2; c.beginPath();
      for (let x = 0; x <= W; x += 16) { const yy = y + Math.sin(x * .012 + t * (1 + p * .8) + k * 1.9) * (2 + p * 6); x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
    }
    const bx = 470, by = 354 + Math.sin(t * 1.2) * 2; c.save(); c.translate(bx, by); c.rotate(Math.sin(t * 1.2) * .03);
    poly(c, [[-20, 0], [22, 0], [14, 8], [-14, 8]], '#fff', '#3b4a5a', 1.4); c.fillStyle = '#3b4a5a'; c.fillRect(-1, -34, 2, 34);
    poly(c, [[2, -34], [2, -4], [22, -4]], '#fff', '#3b4a5a', 1); poly(c, [[-2, -30], [-2, -4], [-16, -4]], '#ffd60a', '#3b4a5a', 1); c.restore();
    for (let i = 0; i < 4; i++) { /* gaviotas */
      const x = ((t * (28 + i * 6) + i * 330) % (W + 100)) - 50, y = 100 + i * 34 + Math.sin(t * 1.5 + i * 2) * 14, f = Math.sin(t * 7 + i * 2) * 6;
      c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 12, y - f); c.quadraticCurveTo(x - 5, y - 6, x, y); c.quadraticCurveTo(x + 5, y - 6, x + 12, y - f); c.stroke();
    }
  },
  front(c) {
    const r = rng(55);
    c.fillStyle = lg(c, 0, 520, 0, H, [[0, '#d7b57c'], [.1, '#ebd297'], [.5, '#f6e2a8'], [1, '#e3bf77']]);
    c.beginPath(); c.moveTo(0, 528); for (let x = 0; x <= W; x += 30) c.lineTo(x, 528 + Math.sin(x * .011) * 8 + Math.sin(x * .031) * 3); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(120,90,40,.22)'; c.beginPath(); c.moveTo(0, 548); for (let x = 0; x <= W; x += 30) c.lineTo(x, 548 + Math.sin(x * .011 + 1) * 8); c.lineTo(W, 528); c.lineTo(0, 528); c.fill();
    c.strokeStyle = 'rgba(150,112,50,.28)'; c.lineWidth = 1.6;
    for (let k = 0; k < 9; k++) { const y = 575 + k * 17; c.beginPath(); for (let x = 0; x <= W; x += 20) { const yy = y + Math.sin(x * .02 + k * 2) * 3; x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
    c.fillStyle = 'rgba(130,95,40,.3)'; for (let i = 0; i < 500; i++) c.fillRect(r() * W, 560 + r() * 160, 1.6, 1.6);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 160; i++) c.fillRect(r() * W, 560 + r() * 160, 1.4, 1.4);
    for (const [x, y, s] of [[420, 700, 1], [760, 690, .8], [1000, 706, 1.1]]) { ell(c, x, y, 9 * s, 5 * s, '#fff1e0', '#d19aa3', 1.5); c.strokeStyle = '#d19aa3'; c.beginPath(); c.moveTo(x - 6 * s, y); c.lineTo(x + 6 * s, y); c.stroke(); }
    c.fillStyle = '#e8503a'; for (const [x, y] of [[560, 712], [680, 700]]) { poly(c, [[x, y - 9], [x + 3, y - 3], [x + 9, y - 2], [x + 4, y + 2], [x + 6, y + 8], [x, y + 4], [x - 6, y + 8], [x - 4, y + 2], [x - 9, y - 2], [x - 3, y - 3]], '#e8503a', '#8a2a1c', 1); }
    for (let i = 0; i < 6; i++) { const fx = 300 + i * 120, fy = 660 + (i % 2) * 20; ell(c, fx, fy, 5, 2.6, 'rgba(110,80,35,.3)', null); ell(c, fx + 11, fy - 6, 5, 2.6, 'rgba(110,80,35,.3)', null); }
    /* rocas */
    rock(c, 120, 566, 190, 92, '#7a6f66', 12); rock(c, 210, 576, 110, 56, '#8e8379', 13); rock(c, 1150, 566, 200, 96, '#766b62', 14); rock(c, 1060, 578, 100, 50, '#8c8177', 15);
    c.fillStyle = '#3f9a5a'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(90 + r() * 260 * (i < 7 ? 1 : 0) + (i >= 7 ? 1000 + r() * 200 : 0), 545 + r() * 20, 3 + r() * 3, 0, TAU); c.fill(); }
    /* sombrillas y tumbonas */
    umbrella(c, 300, 640, 170, -.08, '#e63946', '#fff3e0'); lounger(c, 330, 668, ['#e63946', '#fff3e0']);
    umbrella(c, 985, 650, 165, .07, '#1d7fd1', '#ffd60a'); lounger(c, 960, 684, ['#1d7fd1', '#ffd60a']);
    ell(c, 330, 690, 56, 8, 'rgba(60,40,10,.2)', null); ell(c, 965, 700, 56, 8, 'rgba(60,40,10,.2)', null);
    c.save(); c.translate(1195, 690); c.rotate(.12); ell(c, 0, -60, 18, 66, '#2fbf9a', '#17715c', 2.5); c.fillStyle = '#ffd60a'; c.fillRect(-18, -80, 36, 12); c.fillStyle = '#fff'; c.fillRect(-16, -40, 32, 6); c.restore();
    ell(c, 640, 672, 18, 18, '#fff', '#444', 1.5); c.save(); c.beginPath(); c.arc(640, 672, 17, 0, TAU); c.clip(); for (let i = 0; i < 6; i++) { c.fillStyle = ['#e63946', '#ffd60a', '#1d7fd1'][i % 3]; c.beginPath(); c.moveTo(640, 672); c.arc(640, 672, 20, i * Math.PI / 3, (i + 1) * Math.PI / 3); c.fill(); } c.restore();
    c.fillStyle = '#d63a3a'; rrect(c, 218, 700, 38, 22, 3); c.fill(); c.fillStyle = '#fff'; c.fillRect(218, 706, 38, 5); c.strokeStyle = '#444'; c.lineWidth = 1.4; c.strokeRect(218, 700, 38, 22);
  },
  dyn(c, t) {
    palm(c, 150, 588, 400, 120, t, 0); palm(c, 1120, 584, 370, -110, t, 2); palm(c, 480, 528, 170, 26, t, 4);
    for (let k = 0; k < 3; k++) { /* espuma de la orilla */
      const ph = t * .7 + k * 2.1, push = (Math.sin(ph) * .5 + .5), y = 532 + k * 6 + push * 14;
      c.strokeStyle = `rgba(255,255,255,${.35 + .25 * push})`; c.lineWidth = 4 - k; c.beginPath();
      for (let x = 0; x <= W; x += 14) { const yy = y + Math.sin(x * .02 + t * 1.2 + k * 3) * 4; x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
      c.fillStyle = `rgba(255,255,255,${.1 + .12 * push})`; c.beginPath(); c.moveTo(0, y - 12); for (let x = 0; x <= W; x += 14) c.lineTo(x, y + Math.sin(x * .02 + t * 1.2 + k * 3) * 4); c.lineTo(W, y - 14); c.closePath(); c.fill();
    }
    const cx = ((t * 24) % 1500) - 110, cy = 676 + Math.sin(cx * .05) * 3; /* cangrejo */
    c.save(); c.translate(cx, cy); c.fillStyle = '#e8503a'; c.strokeStyle = '#8a2a1c'; c.lineWidth = 1.4;
    ell(c, 0, 0, 9, 6, '#e8503a', '#8a2a1c', 1.4); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 8, -2); c.lineTo(s * 14, -9 + Math.sin(t * 6) * 2); c.stroke(); ell(c, s * 15, -10 + Math.sin(t * 6) * 2, 3.4, 2.6, '#e8503a', '#8a2a1c', 1); for (let l = 0; l < 3; l++) { c.beginPath(); c.moveTo(s * 5, 3); c.lineTo(s * (11 + l * 2), 8 + Math.sin(t * 12 + l) * 1.5); c.stroke(); } }
    c.fillStyle = '#fff'; c.fillRect(-4, -8, 2, 3); c.fillRect(2, -8, 2, 3); c.restore();
  },
  over(c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = lg(c, 980, 150, 400, 700, [[0, 'rgba(255,225,150,.18)'], [1, 'rgba(255,225,150,0)']]); c.fillRect(0, 0, W, H);
    c.restore();
  },
  light: { col: '#fff0c0', shadow: '#3a2a10', lx: -.6, vig: 'rgba(30,20,5,.4)', tint: 'rgba(255,230,160,.05)' }
};

/* ======================= LA PIRÁMIDE EGIPCIA ======================= */
const lerpPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function glyph(c, x, y, s, k, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1.7; c.lineCap = 'round'; c.lineJoin = 'round';
  switch (k % 9) {
    case 0: c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(0, -7, 8, 0); c.quadraticCurveTo(0, 4, -8, 0); c.stroke(); c.beginPath(); c.arc(0, -.5, 2.2, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-1, 4); c.quadraticCurveTo(-2, 9, -6, 10); c.moveTo(4, 3); c.lineTo(4, 8); c.stroke(); break;
    case 1: c.beginPath(); c.ellipse(0, -5, 3.4, 4.4, 0, 0, TAU); c.moveTo(0, -.6); c.lineTo(0, 10); c.moveTo(-5.5, 2.5); c.lineTo(5.5, 2.5); c.stroke(); break;
    case 2: for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-8, -3 + i * 5); c.lineTo(-4, -6 + i * 5); c.lineTo(0, -3 + i * 5); c.lineTo(4, -6 + i * 5); c.lineTo(8, -3 + i * 5); c.stroke(); } break;
    case 3: c.beginPath(); c.ellipse(-1, 0, 6, 3.4, -.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(4, -2); c.lineTo(8, -7); c.lineTo(9, -6); c.stroke(); c.beginPath(); c.moveTo(-6, 1); c.lineTo(-10, 6); c.moveTo(-1, 3); c.lineTo(-1, 9); c.moveTo(1, 3); c.lineTo(2, 9); c.stroke(); break;
    case 4: c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 1.8, 0, TAU); c.fill(); break;
    case 5: c.beginPath(); c.moveTo(0, 10); c.lineTo(0, -8); c.moveTo(0, 2); c.quadraticCurveTo(-6, 0, -7, -6); c.moveTo(0, 5); c.quadraticCurveTo(6, 3, 7, -3); c.stroke(); break;
    case 6: c.beginPath(); c.ellipse(0, 1, 5, 6, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -1); c.lineTo(s * 9, -4); c.moveTo(s * 5, 3); c.lineTo(s * 9, 6); c.stroke(); } break;
    case 7: c.beginPath(); c.moveTo(-9, 5); c.quadraticCurveTo(-5, -7, -1, 3); c.quadraticCurveTo(3, 10, 6, -2); c.quadraticCurveTo(8, -6, 9, -4); c.stroke(); break;
    default: c.beginPath(); c.moveTo(-7, 6); c.lineTo(0, -8); c.lineTo(7, 6); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(-3, 6); c.lineTo(3, 6); c.stroke();
  }
  c.restore();
}
function hieroRow(c, x, y, w, col, seed, s) {
  const r = rng(seed), n = Math.max(1, Math.floor(w / (s * 18)));
  for (let i = 0; i < n; i++) glyph(c, x + (i + .5) * w / n, y, s, (r() * 9) | 0, col);
}
function hieroCol(c, x, y, h, col, seed, s) {
  const r = rng(seed), n = Math.max(1, Math.floor(h / (s * 22)));
  for (let i = 0; i < n; i++) glyph(c, x, y + (i + .5) * h / n, s, (r() * 9) | 0, col);
}
function flame(c, x, y, s, t, sd) {
  const f = (k) => Math.sin(t * (9 + k * 3.1) + sd * 4 + k * 2);
  const sway = f(0) * 3 * s + f(1) * 1.6 * s, hgt = (50 + f(2) * 7 + f(3) * 4) * s;
  const tongue = (w, h, col, a, sw) => {
    c.fillStyle = col; c.globalAlpha = a; c.beginPath(); c.moveTo(x - w, y);
    c.bezierCurveTo(x - w * 1.1, y - h * .45, x + sw * .4 - w * .35, y - h * .7, x + sw, y - h);
    c.bezierCurveTo(x + sw * .4 + w * .4, y - h * .65, x + w * 1.15, y - h * .4, x + w, y); c.quadraticCurveTo(x, y + w * .5, x - w, y); c.fill(); c.globalAlpha = 1;
  };
  c.save(); c.globalCompositeOperation = 'lighter';
  tongue(15 * s, hgt, '#ff5a10', .9, sway * 1.2); tongue(11 * s, hgt * .8, '#ff9a1c', .95, sway); tongue(6.5 * s, hgt * .55, '#ffe06a', 1, sway * .7); tongue(3 * s, hgt * .3, '#ffffff', .9, sway * .4);
  for (let i = 0; i < 5; i++) { const p = ((t * .9 + i * .21 + sd * .13) % 1), ex = x + Math.sin(p * 9 + i * 2 + sd) * 14 * s + p * 8 * s, ey = y - 18 * s - p * 70 * s; c.fillStyle = `rgba(255,190,80,${(1 - p) * .9})`; c.beginPath(); c.arc(ex, ey, (1.8 - p) * s * 1.3, 0, TAU); c.fill(); }
  c.restore();
}
function pharaoh(c, x, base, h) {
  const s = h / 250, st = '#d8b074', stD = '#9c6f3e', stL = '#f1d49a', o = '#4a2a10';
  c.save(); c.translate(x, base); c.scale(s, s);
  /* sombra larga hacia la derecha */
  c.fillStyle = 'rgba(40,12,50,.3)'; c.beginPath(); c.moveTo(-46, 0); c.lineTo(46, 0); c.lineTo(240, 18); c.lineTo(80, 24); c.lineTo(-30, 12); c.closePath(); c.fill();
  /* pedestal */
  poly(c, [[-56, 0], [56, 0], [52, -26], [-52, -26]], lg(c, -56, 0, 56, 0, [[0, stL], [.45, st], [1, stD]]), o, 2.4);
  c.strokeStyle = 'rgba(70,35,10,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-54, -13); c.lineTo(54, -13); c.stroke();
  hieroRow(c, -44, -6.5, 88, 'rgba(80,40,10,.7)', 7, .5); hieroRow(c, -44, -19.5, 88, 'rgba(80,40,10,.7)', 11, .5);
  /* cuerpo momiforme */
  const body = [[-36, -26], [-40, -128], [-46, -162], [-42, -178], [42, -178], [46, -162], [40, -128], [36, -26]];
  poly(c, body, lg(c, -46, 0, 46, 0, [[0, stL], [.4, st], [1, stD]]), o, 2.6);
  poly(c, [[10, -26], [36, -26], [40, -128], [46, -162], [42, -178], [12, -178]], 'rgba(60,15,60,.26)', null);
  c.strokeStyle = 'rgba(80,40,10,.35)'; c.lineWidth = 1; for (let y = -40; y > -125; y -= 12) { c.beginPath(); c.moveTo(-37, y); c.lineTo(37, y); c.stroke(); }
  /* cinturón y faldellín */
  poly(c, [[-38, -92], [38, -92], [38, -102], [-38, -102]], '#e0a21c', o, 1.8); poly(c, [[-9, -92], [9, -92], [12, -62], [-12, -62]], '#3a7bd5', o, 1.6);
  for (let i = -1; i <= 1; i++) { c.strokeStyle = '#ffd24a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(i * 5, -92); c.lineTo(i * 6, -62); c.stroke(); }
  /* collar usekh */
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, -172, 20 + i * 6, .08 * Math.PI, .92 * Math.PI); c.lineWidth = 6; c.strokeStyle = ['#e0a21c', '#2bb5a0', '#d63a3a'][i]; c.stroke(); c.lineWidth = 1; c.strokeStyle = o; c.beginPath(); c.arc(0, -172, 23 + i * 6, .08 * Math.PI, .92 * Math.PI); c.stroke(); }
  /* brazos cruzados */
  c.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[-34, -160, 8, -132], [34, -160, -8, -132]]) { c.strokeStyle = o; c.lineWidth = 17; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = st; c.lineWidth = 13; c.stroke(); }
  /* cayado y mayal */
  c.strokeStyle = '#e0a21c'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-12, -132); c.lineTo(-13, -204); c.quadraticCurveTo(-13, -214, -22, -210); c.stroke();
  c.beginPath(); c.moveTo(12, -132); c.lineTo(14, -202); c.stroke(); for (let i = 0; i < 3; i++) { c.lineWidth = 1.8; c.beginPath(); c.moveTo(14, -202); c.lineTo(20 + i * 5, -184 + i * 4); c.stroke(); ell(c, 20 + i * 5, -183 + i * 4, 2, 2, '#d63a3a', o, .8); }
  /* nemes */
  const nem = [[-30, -180], [-24, -214], [0, -224], [24, -214], [30, -180], [40, -150], [27, -148], [23, -172], [-23, -172], [-27, -148], [-40, -150]];
  c.save(); poly(c, nem, '#1f4fa8', o, 2.4); c.clip(); c.fillStyle = '#e0a21c';
  for (let i = -8; i < 12; i++) { c.beginPath(); c.moveTo(-44, -226 + i * 7); c.lineTo(44, -226 + i * 7 - 0); c.lineTo(44, -222 + i * 7); c.lineTo(-44, -222 + i * 7); c.fill(); }
  c.fillStyle = 'rgba(60,15,60,.28)'; c.fillRect(8, -230, 40, 90); c.restore();
  /* cara */
  c.beginPath(); c.ellipse(0, -192, 14, 18, 0, 0, TAU); c.fillStyle = lg(c, -14, 0, 14, 0, [[0, stL], [.5, st], [1, stD]]); c.fill(); c.lineWidth = 2; c.strokeStyle = o; c.stroke();
  for (const sx of [-5.5, 5.5]) { c.beginPath(); c.moveTo(sx - 4, -195); c.lineTo(sx + 4.5, -195.5); c.lineWidth = 2.2; c.strokeStyle = '#1b1b1b'; c.stroke(); c.beginPath(); c.moveTo(sx + (sx > 0 ? 4 : -4), -195); c.lineTo(sx + (sx > 0 ? 9 : -9), -193); c.lineWidth = 1.4; c.stroke(); ell(c, sx, -194, 1.4, 1.2, '#1b1b1b'); }
  c.beginPath(); c.moveTo(0, -194); c.lineTo(-2.4, -186); c.lineTo(2.4, -186); c.lineWidth = 1.4; c.strokeStyle = o; c.stroke();
  c.beginPath(); c.moveTo(-5, -180); c.quadraticCurveTo(0, -177, 5, -180); c.lineWidth = 1.8; c.stroke();
  poly(c, [[-4, -176], [4, -176], [3.4, -156], [-3.4, -156]], '#1f4fa8', o, 1.4);
  /* cobra real */
  poly(c, [[-3.2, -208], [3.2, -208], [2.6, -218], [0, -222], [-2.6, -218]], '#e0a21c', o, 1.2); ell(c, 0, -219, 1.2, 1.2, '#d63a3a');
  c.restore();
}
function bigColumn(c, x, topY, botY, w, beamDir, seed) {
  const o = '#3d210d', h = botY - topY, L = x - w / 2, R = x + w / 2;
  /* viga rota */
  if (beamDir) {
    const bx0 = beamDir > 0 ? x : x - w * 2.2, bx1 = beamDir > 0 ? x + w * 2.2 : x;
    const pts = beamDir > 0 ? [[bx0, topY - 52], [bx1 - 10, topY - 52], [bx1 + 6, topY - 40], [bx1 - 14, topY - 24], [bx1 + 2, topY - 6], [bx0, topY - 6]] : [[bx1, topY - 52], [bx0 + 10, topY - 52], [bx0 - 6, topY - 40], [bx0 + 14, topY - 24], [bx0 - 2, topY - 6], [bx1, topY - 6]];
    poly(c, pts, lg(c, 0, topY - 52, 0, topY - 6, [[0, '#e6c184'], [1, '#a9783f']]), o, 3);
    hieroRow(c, Math.min(bx0, bx1) + 8, topY - 29, w * 2.2 - 24, 'rgba(70,30,8,.75)', seed + 1, .8);
    c.fillStyle = '#2bb5a0'; c.fillRect(Math.min(bx0, bx1), topY - 52, w * 2.2, 5);
  }
  /* fuste */
  c.fillStyle = lg(c, L, 0, R, 0, [[0, '#f3d9a2'], [.28, '#dfb677'], [.7, '#b78647'], [1, '#6e4524']]); c.fillRect(L, topY, w, h);
  c.strokeStyle = o; c.lineWidth = 3; c.strokeRect(L, topY, w, h);
  c.strokeStyle = 'rgba(70,35,10,.28)'; c.lineWidth = 1.5; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(L + w * i / 5, topY); c.lineTo(L + w * i / 5, botY); c.stroke(); }
  /* bandas pintadas y jeroglíficos */
  for (const [y, hh] of [[topY + 16, 14], [topY + 36, 8]]) { c.fillStyle = '#c63a2c'; c.fillRect(L, y, w, hh * .5); c.fillStyle = '#2bb5a0'; c.fillRect(L, y + hh * .5, w, hh * .5); c.fillStyle = '#e0a21c'; c.fillRect(L, y + hh, w, 3); }
  for (let k = -1; k <= 1; k += 2) hieroCol(c, x + k * w * .27, topY + 62, h - 140, 'rgba(70,30,8,.8)', seed + k + 4, w / 72 * 1.3);
  c.fillStyle = 'rgba(40,10,50,.24)'; c.fillRect(x + w * .1, topY, w * .4, h);
  /* grietas */
  c.strokeStyle = 'rgba(50,25,8,.65)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(L + w * .2, topY + h * .5); c.lineTo(L + w * .42, topY + h * .56); c.lineTo(L + w * .36, topY + h * .62); c.lineTo(L + w * .6, topY + h * .7); c.stroke();
  /* capitel de loto */
  const cw = w * 1.34;
  poly(c, [[L + 2, topY], [R - 2, topY], [x + cw / 2, topY - 34], [x - cw / 2, topY - 34]], lg(c, x - cw / 2, 0, x + cw / 2, 0, [[0, '#f0d298'], [.45, '#cf9f5c'], [1, '#7a4c28']]), o, 3);
  c.strokeStyle = 'rgba(60,30,8,.55)'; c.lineWidth = 1.6; for (let i = 1; i < 6; i++) { const u = i / 6; c.beginPath(); c.moveTo(lerpPt([L, 0], [R, 0], u)[0], topY); c.lineTo(lerpPt([x - cw / 2, 0], [x + cw / 2, 0], u)[0], topY - 33); c.stroke(); }
  c.fillStyle = '#2bb5a0'; c.fillRect(L - 2, topY - 5, w + 4, 6); c.fillStyle = '#e0a21c'; c.fillRect(L - 2, topY + 1, w + 4, 2.5);
  /* base */
  poly(c, [[L - 10, botY], [R + 10, botY], [R + 6, botY - 18], [L - 6, botY - 18]], lg(c, L, 0, R, 0, [[0, '#e8c68a'], [1, '#7a4c28']]), o, 3);
}
function brazier(c, x, base) {
  const o = '#2a1408';
  poly(c, [[x - 22, base], [x + 22, base], [x + 14, base - 8], [x - 14, base - 8]], lg(c, x - 22, 0, x + 22, 0, [[0, '#d3a050'], [1, '#6a4020']]), o, 2);
  poly(c, [[x - 4, base - 8], [x + 4, base - 8], [x + 3, base - 118], [x - 3, base - 118]], lg(c, x - 4, 0, x + 4, 0, [[0, '#e8b860'], [1, '#6a4020']]), o, 2);
  for (const yy of [-30, -60, -92]) { c.fillStyle = '#e0a21c'; c.fillRect(x - 6, base + yy, 12, 4); c.strokeStyle = o; c.lineWidth = 1.2; c.strokeRect(x - 6, base + yy, 12, 4); }
  poly(c, [[x - 24, base - 124], [x + 24, base - 124], [x + 14, base - 100], [x - 14, base - 100]], lg(c, x - 24, 0, x + 24, 0, [[0, '#f0c25a'], [.5, '#c8902a'], [1, '#7a4c18']]), o, 2.4);
  c.fillStyle = '#e0a21c'; c.fillRect(x - 26, base - 128, 52, 6); c.strokeStyle = o; c.strokeRect(x - 26, base - 128, 52, 6);
  ell(c, x, base - 128, 20, 4, '#ff7a1c', null);
}
function wallTorch(c, x, y) {
  const o = '#2a1408';
  poly(c, [[x - 5, y + 30], [x + 5, y + 30], [x + 3, y], [x - 3, y]], '#6a4020', o, 1.6);
  poly(c, [[x - 12, y - 8], [x + 12, y - 8], [x + 7, y + 4], [x - 7, y + 4]], '#d09a3a', o, 1.8); ell(c, x, y - 8, 12, 3, '#ff7a1c', null);
  c.fillStyle = '#c63a2c'; c.fillRect(x - 6, y + 14, 12, 4);
}
function sandDune(c, y0, amp, ph, col0, col1, y1) {
  c.fillStyle = lg(c, 0, y0 - amp, 0, y1, [[0, col0], [1, col1]]);
  c.beginPath(); c.moveTo(0, y1); c.lineTo(0, y0);
  for (let x = 0; x <= W; x += 20) c.lineTo(x, y0 - amp * (Math.sin(x * .0042 + ph) * .6 + Math.sin(x * .011 + ph * 2) * .25 + .5));
  c.lineTo(W, y1); c.closePath(); c.fill();
}
const PIRAMIDE = {
  back(c) {
    const r = rng(77);
    c.fillStyle = lg(c, 0, 0, 0, 440, [[0, '#170d34'], [.22, '#4a2466'], [.46, '#b04a64'], [.7, '#ff8f4a'], [.9, '#ffcf80'], [1, '#ffe7b0']]); c.fillRect(0, 0, W, 450);
    for (let i = 0; i < 90; i++) { const y = r() * 190; c.fillStyle = `rgba(255,245,220,${(.2 + r() * .5) * (1 - y / 220)})`; c.fillRect(r() * W, y, 1.5, 1.5); }
    /* sol bajo */
    c.fillStyle = rg(c, 290, 380, 4, 620, [[0, 'rgba(255,248,200,1)'], [.12, 'rgba(255,214,120,.75)'], [.4, 'rgba(255,140,70,.28)'], [1, 'rgba(255,120,60,0)']]); c.fillRect(0, 0, W, 520);
    ell(c, 290, 386, 52, 52, '#fffbe0', null);
    /* montañas lejanas */
    c.fillStyle = '#a2506e'; c.beginPath(); c.moveTo(0, 440); for (let x = 0; x <= W; x += 40) c.lineTo(x, 392 - Math.abs(Math.sin(x * .0071 + 1)) * 42 - Math.sin(x * .02) * 10); c.lineTo(W, 440); c.fill();
    c.fillStyle = 'rgba(255,170,110,.25)'; c.fillRect(0, 410, W, 40);
    /* pirámides lejanas */
    const tri = (ax, ay, lx, fx, rx, by, c1, c2, c3) => {
      poly(c, [[ax, ay], [lx, by], [fx, by + 8]], c1, null); poly(c, [[ax, ay], [fx, by + 8], [rx, by]], c2, null);
    };
    tri(1150, 305, 1040, 1150, 1250, 446, '#d0805e', '#9a4a5c');
    tri(150, 345, 60, 150, 250, 446, '#e19a62', '#aa5660');
    /* pirámide principal */
    const A = [720, 84], Lc = [380, 438], Fc = [690, 476], Rc = [1030, 432];
    const faceL = [A, Lc, Fc], faceR = [A, Fc, Rc];
    poly(c, faceL, lg(c, 380, 438, 700, 140, [[0, '#f6c77c'], [.5, '#e9a860'], [1, '#c8793f']]), '#6a3a1c', 2.5);
    poly(c, faceR, lg(c, 700, 120, 1030, 440, [[0, '#9a5a54'], [.5, '#6c3a52'], [1, '#41284a']]), '#3a1f2e', 2.5);
    const course = (F, a, b, col, N) => {
      c.strokeStyle = col; c.lineWidth = 1.2;
      for (let i = 1; i < N; i++) {
        const t0 = i / N, t1 = (i + 1) / N, p0 = lerpPt(A, a, t0), q0 = lerpPt(A, b, t0), p1 = lerpPt(A, a, t1), q1 = lerpPt(A, b, t1);
        c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(q0[0], q0[1]); c.stroke();
        if (i > 2) { const n = Math.ceil(i * 1.5) + 1; for (let j = 1; j < n; j++) { const u = (j + (i % 2) * .5) / n; if (u >= 1) continue; const a0 = lerpPt(p0, q0, u), a1 = lerpPt(p1, q1, u); c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.stroke(); } }
      }
    };
    course(faceL, Lc, Fc, 'rgba(110,55,20,.38)', 34); course(faceR, Fc, Rc, 'rgba(20,6,30,.4)', 34);
    /* bloques claros y oscuros al azar */
    for (let i = 0; i < 70; i++) {
      const F = i % 2 ? [A, Lc, Fc] : [A, Fc, Rc], t = .1 + r() * .88, u = r(), p = lerpPt(lerpPt(F[0], F[1], t), lerpPt(F[0], F[2], t), u);
      c.fillStyle = i % 2 ? (r() < .5 ? 'rgba(255,230,170,.2)' : 'rgba(120,60,20,.2)') : 'rgba(10,0,20,.2)'; c.fillRect(p[0] - 6, p[1] - 3, 12 + r() * 8, 5);
    }
    /* grietas y bloques caídos */
    c.strokeStyle = 'rgba(70,30,10,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(560, 270); c.lineTo(572, 300); c.lineTo(556, 324); c.lineTo(574, 360); c.stroke();
    /* arista iluminada y piramidión de oro */
    c.strokeStyle = 'rgba(255,236,170,.85)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(Fc[0], Fc[1]); c.stroke();
    poly(c, [A, lerpPt(A, Lc, .1), lerpPt(A, Fc, .1)], lg(c, 700, 84, 730, 130, [[0, '#fff2b0'], [1, '#e0a21c']]), '#7a4c18', 1.6);
    poly(c, [A, lerpPt(A, Fc, .1), lerpPt(A, Rc, .1)], lg(c, 720, 84, 760, 130, [[0, '#d09a2a'], [1, '#7a4c18']]), '#5a3410', 1.6);
    /* entrada con jeroglíficos */
    poly(c, [[672, 456], [708, 458], [704, 424], [676, 422]], '#1a0c14', '#3a1f10', 2);
    hieroRow(c, 640, 404, 100, 'rgba(255,214,120,.6)', 33, .5);
    /* arena trasera */
    c.fillStyle = lg(c, 0, 430, 0, H, [[0, '#f0b868'], [.3, '#d98a50'], [1, '#a85a40']]); c.beginPath(); c.moveTo(0, 460); for (let x = 0; x <= W; x += 20) c.lineTo(x, 456 + Math.sin(x * .006 + 2) * 12); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    sandDune(c, 500, 34, 1.2, '#f5c27a', '#e29a58', 620); sandDune(c, 534, 30, 3.2, '#f2b66a', '#d88548', 650);
    /* obeliscos */
    for (const [ox, oh] of [[476, 176], [962, 190]]) {
      const by = 486, hw = 14; poly(c, [[ox - hw, by], [ox + hw, by], [ox + hw * .62, by - oh], [ox - hw * .62, by - oh]], lg(c, ox - hw, 0, ox + hw, 0, [[0, '#f0c488'], [.55, '#c78a4a'], [1, '#6a3c3c']]), '#4a2410', 2.2);
      poly(c, [[ox - hw * .62, by - oh], [ox + hw * .62, by - oh], [ox, by - oh - 24]], '#ffd24a', '#7a4c18', 1.8);
      hieroCol(c, ox, by - oh + 10, oh - 20, 'rgba(60,25,8,.75)', ox, .6);
      poly(c, [[ox - hw - 5, by + 7], [ox + hw + 5, by + 7], [ox + hw + 3, by], [ox - hw - 3, by]], '#c78a4a', '#4a2410', 2);
    }
  },
  dynBack(c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const pu = .8 + .2 * Math.sin(t * .8); c.fillStyle = rg(c, 290, 386, 20, 300, [[0, `rgba(255,220,140,${.35 * pu})`], [1, 'rgba(255,160,80,0)']]); c.fillRect(0, 150, 700, 400);
    const gl = .5 + .5 * Math.sin(t * 2.2), gx = 722, gy = 98; c.fillStyle = `rgba(255,250,210,${.55 * gl})`;
    c.beginPath(); c.moveTo(gx - 30 * gl, gy); c.lineTo(gx, gy - 3); c.lineTo(gx + 30 * gl, gy); c.lineTo(gx, gy + 3); c.fill(); c.beginPath(); c.moveTo(gx, gy - 24 * gl); c.lineTo(gx + 2.4, gy); c.lineTo(gx, gy + 24 * gl); c.lineTo(gx - 2.4, gy); c.fill();
    c.restore();
    /* nubes alargadas */
    for (let i = 0; i < 5; i++) {
      const x = ((t * (4 + i * 1.7) + i * 290) % (W + 500)) - 250, y = 90 + i * 52 + Math.sin(i * 3) * 14;
      c.fillStyle = lg(c, x - 150, y, x + 150, y, [[0, 'rgba(255,170,120,0)'], [.5, `rgba(255,${200 - i * 10},140,${.28 - i * .02})`], [1, 'rgba(255,170,120,0)']]); c.beginPath(); c.ellipse(x, y, 190, 9 + i, -.03, 0, TAU); c.fill();
    }
    /* ibis volando */
    for (let i = 0; i < 4; i++) {
      const x = ((t * (26 + i * 5) + i * 360) % (W + 100)) - 50, y = 170 + i * 38 + Math.sin(t * 1.1 + i * 2) * 12, f = Math.sin(t * 6 + i * 2) * 5;
      c.strokeStyle = 'rgba(40,14,40,.8)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 11, y - f); c.quadraticCurveTo(x - 4, y - 5, x, y); c.quadraticCurveTo(x + 4, y - 5, x + 11, y - f); c.stroke();
    }
    /* espejismo en el horizonte */
    c.strokeStyle = 'rgba(255,230,170,.16)'; c.lineWidth = 1.4;
    for (let k = 0; k < 5; k++) { const y = 452 + k * 5; c.beginPath(); for (let x = 0; x <= W; x += 14) { const yy = y + Math.sin(x * .03 + t * 2.4 + k * 2) * 1.6; x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  },
  front(c) {
    const r = rng(91);
    /* suelo cercano */
    sandDune(c, 560, 26, 5.4, '#f0c07a', '#e0a15f', 700);
    c.fillStyle = lg(c, 0, 548, 0, H, [[0, '#dca25e'], [.25, '#ecc080'], [1, '#c98c4c']]);
    c.beginPath(); c.moveTo(0, 556); for (let x = 0; x <= W; x += 30) c.lineTo(x, 552 + Math.sin(x * .008 + .5) * 7 + Math.sin(x * .03) * 2); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(120,60,30,.25)'; c.beginPath(); c.moveTo(0, 574); for (let x = 0; x <= W; x += 30) c.lineTo(x, 570 + Math.sin(x * .008 + 1.6) * 7); c.lineTo(W, 552); c.lineTo(0, 552); c.fill();
    c.strokeStyle = 'rgba(140,80,36,.3)'; c.lineWidth = 1.6;
    for (let k = 0; k < 10; k++) { const y = 584 + k * 15; c.beginPath(); for (let x = 0; x <= W; x += 18) { const yy = y + Math.sin(x * .02 + k * 2.2) * 3; x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
    c.fillStyle = 'rgba(140,80,36,.35)'; for (let i = 0; i < 500; i++) c.fillRect(r() * W, 570 + r() * 150, 1.6, 1.6);
    c.fillStyle = 'rgba(255,240,200,.45)'; for (let i = 0; i < 180; i++) c.fillRect(r() * W, 570 + r() * 150, 1.5, 1.5);
    /* ruinas: muro quebrado detrás */
    for (const [mx, dir] of [[300, 1], [980, -1]]) {
      const wx = mx - 180, ww = 360, by = 556;
      const top = [[wx, by], [wx, by - 120], [wx + 60, by - 128], [wx + 90, by - 154], [wx + 150, by - 136], [wx + 210, by - 160], [wx + 270, by - 118], [wx + 330, by - 126], [wx + ww, by - 96], [wx + ww, by]];
      poly(c, top, lg(c, wx, 0, wx + ww, 0, [[0, '#e8c58a'], [.5, '#c99a5c'], [1, '#8a5c34']]), '#4a2a10', 2.6);
      c.strokeStyle = 'rgba(80,40,10,.35)'; c.lineWidth = 1.2; for (let y = by - 20; y > by - 150; y -= 20) { c.beginPath(); c.moveTo(wx, y); c.lineTo(wx + ww, y); c.stroke(); }
      for (let i = 0; i < 40; i++) { const bx = wx + r() * ww, by2 = by - 10 - ((r() * 6) | 0) * 20; c.beginPath(); c.moveTo(bx, by2); c.lineTo(bx, by2 - 20); c.stroke(); }
      for (let rr = 0; rr < 2; rr++) hieroRow(c, wx + 16, by - 40 - rr * 40, ww - 32, 'rgba(70,30,8,.62)', mx + rr * 5, .9);
      c.fillStyle = '#2bb5a0'; c.fillRect(wx + 8, by - 96, ww - 16, 4); c.fillStyle = '#c63a2c'; c.fillRect(wx + 8, by - 90, ww - 16, 3);
    }
    /* estatuas de faraones */
    pharaoh(c, 292, 556, 270); pharaoh(c, 988, 556, 270);
    /* columnas medias en ruinas */
    bigColumn(c, 548, 300, 560, 56, 0, 5); bigColumn(c, 732, 330, 560, 56, 0, 9);
    /* antorcheros */
    brazier(c, 430, 584); brazier(c, 850, 584);
    wallTorch(c, 548, 420); wallTorch(c, 732, 440);
    /* bloques caídos y escombros */
    rock(c, 150, 622, 110, 50, '#b98a52', 3); rock(c, 1130, 620, 100, 48, '#b0804a', 4); rock(c, 640, 662, 70, 30, '#c19358', 6);
    for (const [bx, by, bw] of [[210, 676, 58], [1070, 684, 64], [380, 700, 40]]) { poly(c, [[bx, by], [bx + bw, by], [bx + bw - 6, by - 20], [bx + 8, by - 22]], '#d5a96a', '#4a2a10', 2); hieroRow(c, bx + 6, by - 10, bw - 14, 'rgba(70,30,8,.6)', bx, .45); }
    /* columnas grandes del primer plano */
    bigColumn(c, 76, 118, 688, 124, 1, 3); bigColumn(c, 1204, 118, 688, 124, -1, 8);
    /* sombras largas de las columnas */
    c.fillStyle = 'rgba(50,16,50,.22)'; c.beginPath(); c.moveTo(138, 700); c.lineTo(330, 690); c.lineTo(300, 708); c.lineTo(138, 716); c.fill();
    c.fillStyle = 'rgba(255,240,190,.0)';
  },
  dyn(c, t) {
    for (const [x, y, s, sd] of [[430, 456, 1, 1], [850, 456, 1, 2], [548, 410, .7, 3], [732, 430, .7, 4]]) { flame(c, x, y, s, t, sd); }
    /* arena movida por el viento sobre el suelo */
    c.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const sp = 110 + (i % 5) * 34, x = ((t * sp + i * 211) % (W + 260)) - 130, y = 548 + ((i * 37) % 172), len = 26 + (i % 4) * 16, a = .1 + (i % 3) * .06;
      c.strokeStyle = `rgba(255,232,180,${a})`; c.lineWidth = 1.2 + (i % 2); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y - 3 - (i % 3), x + len, y + Math.sin(t * 2 + i) * 2); c.stroke();
    }
    c.fillStyle = 'rgba(240,200,140,.16)';
    for (let i = 0; i < 12; i++) { const x = ((t * (60 + i * 7) + i * 140) % (W + 300)) - 150, y = 600 + (i * 29) % 100; c.beginPath(); c.ellipse(x, y, 40 + (i % 3) * 14, 7 + (i % 2) * 3, 0, 0, TAU); c.fill(); }
  },
  over(c, t) {
    c.save(); c.globalCompositeOperation = 'lighter';
    /* rayos del sol */
    for (let i = 0; i < 6; i++) {
      const a = -.62 + i * .17 + Math.sin(t * .22 + i) * .035, a2 = a + .05 + (i % 2) * .03;
      c.fillStyle = rg(c, 290, 386, 60, 1100, [[0, 'rgba(255,214,130,.1)'], [1, 'rgba(255,214,130,0)']]);
      c.beginPath(); c.moveTo(290, 386); c.lineTo(290 + Math.cos(a) * 1500, 386 + Math.sin(a) * 1500); c.lineTo(290 + Math.cos(a2) * 1500, 386 + Math.sin(a2) * 1500); c.closePath(); c.fill();
    }
    /* luz de las antorchas con parpadeo */
    for (const [x, y, s, sd] of [[430, 440, 1, 1], [850, 440, 1, 2], [548, 400, .7, 3], [732, 420, .7, 4]]) {
      const fl = .78 + .22 * Math.sin(t * 13 + sd * 5) * Math.sin(t * 7.3 + sd) + .06 * Math.sin(t * 31 + sd);
      c.fillStyle = rg(c, x, y, 4, 260 * s * fl, [[0, `rgba(255,170,70,${.5 * fl})`], [.4, `rgba(255,120,40,${.18 * fl})`], [1, 'rgba(255,100,30,0)']]); c.fillRect(x - 280, y - 280, 560, 560);
      c.fillStyle = `rgba(255,150,60,${.2 * fl})`; c.beginPath(); c.ellipse(x, 640, 190 * s * fl, 30, 0, 0, TAU); c.fill();
    }
    /* partículas flotando */
    for (let i = 0; i < 70; i++) {
      const sp = 6 + (i % 7) * 3, x = ((i * 97.3 + t * sp * 1.6 + Math.sin(t * .5 + i) * 18) % (W + 40)) - 20, y = 700 - (((t * (6 + i % 6 * 3.4)) + i * 83) % 640) + Math.sin(t * .8 + i * 1.7) * 9, tw = .35 + .65 * (.5 + .5 * Math.sin(t * 2 + i * 2.3));
      c.fillStyle = `rgba(255,${200 + (i % 3) * 18},${120 + (i % 4) * 20},${.55 * tw})`; c.beginPath(); c.arc(x, y, .9 + (i % 4) * .55, 0, TAU); c.fill();
    }
    c.restore();
    /* bruma cálida de la arena y viñeta */
    c.fillStyle = lg(c, 0, 520, 0, H, [[0, 'rgba(255,190,110,0)'], [1, 'rgba(255,170,90,.12)']]); c.fillRect(0, 520, W, 200);
    c.fillStyle = rg(c, 640, 380, 380, 900, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(30,6,40,.28)']]); c.fillRect(0, 0, W, H);
  },
  light: { col: '#ffbe6a', shadow: '#2a1038', lx: .5, vig: 'rgba(30,6,40,.4)', tint: 'rgba(255,170,80,.08)' }
};

/* ======================= Registro y caché ======================= */
const STAGES = {
  bosque: Object.assign(BOSQUE, { id: 'bosque', name: 'EL BOSQUE', desc: 'Rayos de luz entre árboles gigantes' }),
  casa: Object.assign(CASA, { id: 'casa', name: 'LA CASA', desc: 'Atardecer en el jardín familiar' }),
  burger: Object.assign(BURGER, { id: 'burger', name: 'HAMBURGUESERÍA', desc: 'Neón y noche frente a Burger Stop' }),
  playa: Object.assign(PLAYA, { id: 'playa', name: 'LA PLAYA', desc: 'Palmeras, olas y sol tropical' }),
  piramide: Object.assign(PIRAMIDE, { id: 'piramide', name: 'LA PIRÁMIDE EGIPCIA', desc: 'Ruinas, faraones y antorchas bajo un cielo dorado' })
};
const STAGE_ORDER = ['bosque', 'casa', 'burger', 'playa', 'piramide'];
const StageCache = {};
function stageLayer(id, which) {
  const k = id + which;
  if (!StageCache[k]) {
    const q = 1.5, cv = document.createElement('canvas'); cv.width = W * q; cv.height = H * q;
    const c = cv.getContext('2d'); c.scale(q, q);
    STAGES[id][which](c);
    StageCache[k] = cv;
  }
  return StageCache[k];
}
/* Capa inferior: fondo + parte trasera animada + escena estática + animaciones del suelo */
function drawStageBase(c, id, t) {
  const S = STAGES[id];
  c.drawImage(stageLayer(id, 'back'), 0, 0, W, H);
  S.dynBack(c, t);
  c.drawImage(stageLayer(id, 'front'), 0, 0, W, H);
  S.dyn(c, t);
}
function drawStageOver(c, id, t) { STAGES[id].over(c, t); }
