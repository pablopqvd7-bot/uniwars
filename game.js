'use strict';
/* UNIWARS · controlador del combate, efectos visuales, HUD y dibujo.
   La LÓGICA del combate vive en sim.js (núcleo puro) y la IA en ai.js (proveedor de entradas).
   Aquí solo se conectan: teclado/IA -> simulación -> eventos -> sonido, partículas y poses. */
const DIFFS = Sim.DIFFS;
const hitbox = Sim.hitbox;
const FONT = '"Bungee","Impact","Arial Black",sans-serif';
let G = null;      // estado de la partida = estado del núcleo (Sim) + campos solo visuales
const Off = document.createElement('canvas'), OffC = Off.getContext('2d');
let offQ = 0;
function ensureOff() { if (offQ !== View.q) { offQ = View.q; Off.width = 620 * offQ; Off.height = 440 * offQ; } }

function startGame(cfg) {
  const seed = (Math.random() * 4294967296) >>> 0;          // semilla de esta partida (la IA y el desempate la usan)
  G = Sim.create(Object.assign({}, cfg, { seed }));
  const training = G.mode === 'training';
  for (const f of [G.f1, G.f2]) {
    if (!f) continue;
    f.pal = !f.isP1 && G.cfg.p2 === G.cfg.p1 ? Object.assign({}, f.ch.pal, f.ch.palAlt) : f.ch.pal;
    f.seed = Math.random() * 6; f.hpShow = 100; f.pose = null;
  }
  G.parts = []; G.pops = []; G.shake = 0; G.zoom = 1; G.paused = false; G.hint = 7;
  G.ai = training ? null : AI.create({ seed });
  gameActive = true;
  SFX.play('bell');
}
function stopGame() { gameActive = false; G = null; }

/* ---------- Entrada del jugador (teclado) ---------- */
function keyboardInput() {
  return {
    left: keyDown('left'), right: keyDown('right'), block: keyDown('block'),
    jump: keyHit('jump') ? .15 : 0, punch: keyHit('punch') ? .18 : 0, kick: keyHit('kick') ? .18 : 0, special: keyHit('special') ? .22 : 0
  };
}

/* ---------- Efectos visuales (no afectan al resultado) ---------- */
function spark(x, y, heavy, blocked) {
  const col = blocked ? '#9fe6ff' : heavy ? '#ff9a2a' : '#ffe14a', n = heavy ? 14 : blocked ? 6 : 9;
  G.parts.push({ type: 'ring', x, y, r: 6, max: heavy ? 70 : 44, life: .28, t: 0, col });
  for (let i = 0; i < n; i++) G.parts.push({ type: 'line', x, y, a: i / n * TAU + rnd(.3), len: rnd(16, heavy ? 54 : 36), life: .22, t: 0, col: i % 2 ? '#ffffff' : col });
  for (let i = 0; i < (heavy ? 12 : 6); i++) G.parts.push({ type: 'dot', x, y, vx: rnd(-260, 260), vy: rnd(-320, 40), r: rnd(2, 4.5), life: rnd(.3, .6), t: 0, col });
}
function dust(x, y, n) { for (let i = 0; i < n; i++) G.parts.push({ type: 'dust', x: x + rnd(-14, 14), y, vx: rnd(-70, 70), vy: rnd(-50, -10), r: rnd(5, 11), life: rnd(.35, .6), t: 0 }); }
function pop(x, y, text, col, size) { G.pops.push({ x, y, text, col, size, t: 0, life: .9 }); }
function updateFx(dt) {
  for (const p of G.parts) { p.t += dt; if (p.type === 'dot') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; } else if (p.type === 'dust') { p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 14; } }
  G.parts = G.parts.filter(p => p.t < p.life);
  for (const p of G.pops) { p.t += dt; p.y -= 46 * dt; }
  G.pops = G.pops.filter(p => p.t < p.life);
  G.shake = Math.max(0, G.shake - dt * 40);
}
/* eventos de la simulación -> sonido, partículas, textos y temblor */
function handleEvents(evs) {
  for (const e of evs) {
    if (e.sfx) SFX.play(e.sfx);
    if (e.shake) G.shake = Math.max(G.shake, e.shake);
    switch (e.type) {
      case 'hit': spark(e.x, e.y, e.heavy, false); pop(e.x, e.y - 26, '-' + Math.round(e.dmg), e.heavy ? '#ff8a1f' : '#ffd60a', e.heavy ? 38 : 30); break;
      case 'block': spark(e.x, e.y, false, true); pop(e.x, e.y - 24, 'BLOQUEO', '#7fdcff', 20); break;
      case 'bagHit': spark(e.x, e.y, e.special, false); pop(e.x, e.y - 26, '-' + Math.round(e.dmg), '#ffd60a', 30); break;
      case 'jump': dust(e.x, GROUND, 5); break;
      case 'land': dust(e.x, GROUND, 6); break;
      case 'result': uiShowResult(G); break;
    }
  }
}
/* pose suave y barra de vida animada (solo dibujo) */
function visualStep(f, dt) {
  const target = poseFor(f, G.t);
  let rate = 22;
  if (f.state === 'atk') rate = 70; else if (f.state === 'hit') rate = 55; else if (f.state === 'ko') rate = 30;
  const k = 1 - Math.exp(-dt * rate);
  f.pose = smoothPose(f.pose, target, k);
  for (const key of ['rot', 'pivot', 'dx', 'dy', 'grounded', 'eye', 'fx', 'claws', 'ear', 'sash']) f.pose[key] = target[key];
  if (f.hp !== f.hpShow && f.hpShow > f.hp) f.hpShow = Math.max(f.hp, f.hpShow - dt * 38);
}

/* ---------- Bucle de actualización (modo local: tiempo real, como siempre) ---------- */
function updateGame(dt) {
  if (!G) return;
  if (Pressed.Escape || Pressed.KeyP) { if (G.state !== 'result') uiPause(!G.paused); }
  if (Pressed.KeyM) uiToggleMute();
  if (G.paused) return;
  if (Pressed.KeyR && G.mode === 'training') Sim.resetBag(G);
  const info = Sim.step(G, keyboardInput, G.ai ? G.ai.provider : null, dt);
  handleEvents(G.events);
  if (info.frozen) { updateFx(info.fdt); return; }
  visualStep(G.f1, info.fdt); if (G.f2) visualStep(G.f2, info.fdt);
  if (info.ko) G.zoom = lerp(G.zoom, 1.07, Math.min(1, info.real * 2));
  updateFx(info.fdt);
}

/* ---------- Dibujo ---------- */
function txt(c, s, x, y, size, col, align, stroke, sw) {
  c.font = `${size}px ${FONT}`; c.textAlign = align || 'center'; c.textBaseline = 'alphabetic';
  if (stroke) { c.lineWidth = sw || size * .16; c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(s, x, y); }
  c.fillStyle = col; c.fillText(s, x, y);
}

function drawShadow(c, f, L) {
  const h = -f.y, ko = f.state === 'ko' && f.st > .8;
  const a = clamp(.34 - h * .0012, .08, .34);
  c.save(); c.fillStyle = rgba(L.shadow, a * 1.6);
  if (ko) { c.beginPath(); c.ellipse(f.x - f.dir * 100, GROUND + 4, 120, 13, 0, 0, TAU); c.fill(); }
  else { const w = 46 - h * .06; c.beginPath(); c.ellipse(f.x, GROUND + 4, Math.max(20, w) * (f.ch.B.tw.hip / 32 + .3), 9, 0, 0, TAU); c.fill(); }
  c.restore();
}

function drawFighterLit(c, f, L) {
  if (!f.pose) return;
  ensureOff();
  OffC.setTransform(offQ, 0, 0, offQ, 0, 0); OffC.clearRect(0, 0, 620, 440);
  OffC.save(); OffC.translate(310, 340); const s = f.ch.B.scale; OffC.scale(f.dir * s, s);
  drawFighter(OffC, f.ch, f.pose, { pal: f.pal, t: G.t }); OffC.restore();
  OffC.globalCompositeOperation = 'source-atop';
  OffC.fillStyle = lg(OffC, 0, 110, 0, 350, [[0, rgba(L.col, .26)], [.55, rgba(L.col, 0)], [1, rgba(L.shadow, .3)]]); OffC.fillRect(0, 0, 620, 440);
  OffC.fillStyle = lg(OffC, f.dir * -80 + 310, 0, f.dir * 80 + 310, 0, [[0, 'rgba(0,0,0,0)'], [1, rgba(L.col, .14)]]); OffC.fillRect(0, 0, 620, 440);
  if (f.flash > 0) { OffC.fillStyle = `rgba(255,255,255,${Math.min(.85, f.flash / .08)})`; OffC.fillRect(0, 0, 620, 440); }
  OffC.globalCompositeOperation = 'source-over';
  c.drawImage(Off, f.x - 310, GROUND + f.y - 340, 620, 440);
}

function drawAtkFx(c, f) {
  const a = f.atk; if (!a || a.t < a.su) return;
  const d = f.ch.atk[a.kind], tt = a.t - a.su, span = a.ac + a.rc * .45;
  if (tt > span) return;
  const k = tt / span, al = (1 - k) * .9, hb = hitbox(f), cx = f.x + f.dir * 8, cy = hb.y + hb.h / 2;
  c.save(); c.lineCap = 'round';
  const type = a.kind === 'special' ? d.type : a.kind;
  if (type === 'punch') {
    c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = 3;
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(cx + f.dir * 20, cy + i * 9); c.lineTo(cx + f.dir * (40 + d.reach * k), cy + i * 9); c.stroke(); }
  } else if (type === 'kick') {
    c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = 5; c.beginPath();
    c.arc(f.x, GROUND + f.y - 70, 80 + k * 20, f.dir > 0 ? -.9 : Math.PI - .1, f.dir > 0 ? .3 : Math.PI + .9 - .1 + .1, f.dir < 0); c.stroke();
  } else if (type === 'claw') {
    c.strokeStyle = `rgba(255,240,150,${al})`; c.lineWidth = 5;
    for (let i = 0; i < 3; i++) { const ox = f.dir * (30 + i * 16 + k * 40); c.beginPath(); c.moveTo(f.x + ox - f.dir * 8, cy - 46 + i * 4); c.quadraticCurveTo(f.x + ox + f.dir * 30, cy, f.x + ox + f.dir * 6, cy + 48 - i * 4); c.stroke(); }
  } else if (type === 'bite') {
    c.strokeStyle = `rgba(190,235,255,${al})`; c.lineWidth = 3;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(f.x - f.dir * (20 + k * 60), cy + i * 12); c.lineTo(f.x - f.dir * (110 + k * 80), cy + i * 16); c.stroke(); }
    c.fillStyle = `rgba(200,240,255,${al * .8})`; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(f.x - f.dir * (40 + i * 26 + k * 40), cy + Math.sin(i * 2 + a.t * 20) * 22, 3 + (i % 2) * 2, 0, TAU); c.fill(); }
  } else if (type === 'tail') {
    c.strokeStyle = `rgba(210,255,170,${al})`; c.lineWidth = 8;
    c.beginPath(); c.ellipse(f.x, GROUND - 16, 40 + d.reach * Math.min(1, k * 2.2), 26, 0, f.dir > 0 ? Math.PI * 1.1 : -.1, f.dir > 0 ? Math.PI * 2 : Math.PI * .9, f.dir < 0); c.stroke();
    if (k < .6) dust(f.x + f.dir * (60 + k * 100), GROUND, 1);
  } else if (type === 'pounce') {
    c.strokeStyle = `rgba(255,214,90,${al})`; c.lineWidth = 4;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(f.x - f.dir * (30 + i * 12), cy - 30 + i * 18); c.lineTo(f.x - f.dir * (110 + i * 18 + k * 50), cy - 40 + i * 24); c.stroke(); }
    c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = 5;
    for (let i = 0; i < 3; i++) { const ox = f.dir * (44 + i * 14); c.beginPath(); c.moveTo(f.x + ox - f.dir * 6, cy - 44 + i * 3); c.quadraticCurveTo(f.x + ox + f.dir * 26, cy, f.x + ox + f.dir * 6, cy + 44 - i * 3); c.stroke(); }
  } else if (type === 'roar') {
    for (let i = 0; i < 4; i++) {
      const kk = clamp(k * 1.6 - i * .15, 0, 1); if (kk <= 0 || kk >= 1) continue;
      const r = 40 + d.reach * eOut(kk);
      c.strokeStyle = `rgba(255,${i % 2 ? 214 : 255},${i % 2 ? 10 : 255},${(1 - kk) * .9})`; c.lineWidth = 9 * (1 - kk) + 2;
      c.beginPath(); c.arc(f.x + f.dir * 30, cy, r, f.dir > 0 ? -.75 : Math.PI - .75, f.dir > 0 ? .75 : Math.PI + .75); c.stroke();
    }
  } else if (type === 'spin') {
    c.strokeStyle = `rgba(255,255,255,${al})`; c.lineWidth = 6;
    c.beginPath(); c.arc(f.x, GROUND + f.y - 100, 70, a.t * 18, a.t * 18 + 4); c.stroke();
    c.strokeStyle = `rgba(255,214,10,${al})`; c.lineWidth = 3; c.beginPath(); c.arc(f.x, GROUND + f.y - 100, 88, a.t * 18 + 2, a.t * 18 + 5); c.stroke();
  }
  c.restore();
}

function drawStars(c, f) {
  if (f.state !== 'ko') return;
  const lying = f.st > 1.0;
  if (f.st < .2) return;
  const hx = lying ? f.x - f.dir * 175 : f.x - f.dir * 6, hy = lying ? GROUND - 52 : GROUND + f.y - 205;
  for (let i = 0; i < 4; i++) {
    const a = G.t * 4 + i * TAU / 4, x = hx + Math.cos(a) * 34, y = hy + Math.sin(a) * 10 - 6;
    c.save(); c.translate(x, y); c.rotate(G.t * 3 + i); c.fillStyle = i % 2 ? '#ffd60a' : '#fff6a0';
    c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 9, an = k / 10 * TAU; k ? c.lineTo(Math.cos(an) * r, Math.sin(an) * r) : c.moveTo(r, 0); } c.closePath(); c.fill(); c.restore();
  }
}

function drawBag(c, B, L) {
  const x = B.x, top = GROUND - 205, bot = GROUND - 20, w = 46, N = 28;
  const age = B.d.t, amp = B.d.amp * Math.exp(-age * 5.5) * Math.cos(age * 30);
  const edge = (i, side) => {
    const u = i / N, y = lerp(top, bot, u);
    let wd = w * (1 - Math.pow(Math.abs(u - .5) * 2, 6) * .1) * (u < .04 ? .8 + u * 5 : 1) * (u > .96 ? .8 + (1 - u) * 5 : 1);
    const g = Math.exp(-Math.pow((y - B.d.y) / 42, 2));
    const same = side === -B.d.side; /* lado golpeado: se hunde */
    wd += (same ? -1 : .45) * amp * 15 * g;
    return { x: x + side * wd, y };
  };
  /* sombra y cadena */
  c.save(); c.fillStyle = rgba(L.shadow, .4); c.beginPath(); c.ellipse(x, GROUND + 4, 56, 10, 0, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = '#2a2a30'; c.lineWidth = 5; for (let y = -10; y < top; y += 12) { c.beginPath(); c.ellipse(x, y + 6, 5, 7, 0, 0, TAU); c.stroke(); }
  c.fillStyle = '#34343c'; c.fillRect(x - 24, -8, 48, 14);
  c.save(); const sy = 1 - amp * .015; c.translate(0, top); c.scale(1, sy); c.translate(0, -top);
  c.beginPath(); for (let i = 0; i <= N; i++) { const p = edge(i, -1); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); } for (let i = N; i >= 0; i--) { const p = edge(i, 1); c.lineTo(p.x, p.y); } c.closePath();
  c.fillStyle = lg(c, x - w, 0, x + w, 0, [[0, '#5a1912'], [.35, '#b3362a'], [.55, '#c8402f'], [1, '#4a1410']]); c.fill();
  c.lineWidth = 3; c.strokeStyle = '#2a0b08'; c.stroke();
  c.save(); c.clip();
  for (const u of [.12, .82]) { const y = lerp(top, bot, u); c.fillStyle = '#ffd60a'; c.fillRect(x - w - 10, y - 7, w * 2 + 20, 14); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - w - 10, y + 4, w * 2 + 20, 3); }
  c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - w * .6, top + 10, 8, bot - top - 20);
  c.translate(x + 2, (top + bot) / 2); c.rotate(-Math.PI / 2); txt(c, 'UNIWARS', 0, 9, 28, '#ffd60a', 'center', '#2a0b08', 4); c.restore();
  if (B.flash > 0) { c.fillStyle = `rgba(255,255,255,${B.flash / .15 * .5})`; c.fill(); }
  c.restore();
  c.fillStyle = '#34343c'; c.beginPath(); c.arc(x, top - 2, 14, 0, TAU); c.fill(); c.strokeStyle = '#17171c'; c.lineWidth = 2; c.stroke();
}

function drawBar(c, x, y, w, h, f, right) {
  const sk = 22, p = (xx, yy) => [xx + (right ? -(yy - y) / h * sk * -1 : (yy - y) / h * sk * -1 * -1), yy];
  const shape = (ww) => { c.beginPath(); if (!right) { c.moveTo(x, y); c.lineTo(x + ww, y); c.lineTo(x + ww - sk, y + h); c.lineTo(x - 0, y + h); } else { c.moveTo(x + w, y); c.lineTo(x + w - ww, y); c.lineTo(x + w - ww + sk, y + h); c.lineTo(x + w, y + h); } c.closePath(); };
  shape(w); c.fillStyle = '#0a0a0c'; c.fill();
  c.save(); shape(w); c.clip();
  const full = w * f.hpShow / 100, cur = w * f.hp / 100;
  c.fillStyle = '#e8e8e8'; if (!right) c.fillRect(x, y, full, h); else c.fillRect(x + w - full, y, full, h);
  const g = lg(c, 0, y, 0, y + h, [[0, '#fff27a'], [.5, '#ffd60a'], [1, '#e0a500']]);
  c.fillStyle = f.hp < 25 ? (Math.sin(G.t * 12) > 0 ? '#ff5a3c' : '#ffd60a') : g;
  if (!right) c.fillRect(x, y, cur, h); else c.fillRect(x + w - cur, y, cur, h);
  c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, y + 3, w, 4);
  c.restore();
  shape(w); c.lineWidth = 4; c.strokeStyle = '#ffd60a'; c.stroke();
}

function drawHUD(c) {
  const f1 = G.f1, f2 = G.f2;
  if (G.mode === 'training') return drawTrainingHUD(c);
  drawBar(c, 60, 52, 490, 30, f1, false); drawBar(c, 730, 52, 490, 30, f2, true);
  txt(c, f1.ch.name, 64, 44, 26, '#ffd60a', 'left', '#000', 5); txt(c, f1.ch.animal, 64 + c.measureText(f1.ch.name).width + 12, 44, 16, '#fff', 'left', '#000', 4);
  txt(c, f2.ch.name, 1216, 44, 26, '#ffd60a', 'right', '#000', 5); txt(c, f2.ch.animal, 1216 - c.measureText(f2.ch.name).width - 12, 44, 16, '#fff', 'right', '#000', 4);
  txt(c, 'P1', 62, 108, 14, '#000', 'left'); rrect(c, 60, 94, 34, 20, 4); c.fillStyle = '#ffd60a'; c.fill(); txt(c, 'P1', 77, 109, 14, '#000');
  rrect(c, 1186, 94, 34, 20, 4); c.fillStyle = '#fff'; c.fill(); txt(c, 'CPU', 1203, 109, 12, '#000');
  /* especial */
  for (const [f, x, right] of [[f1, 60, false], [f2, 730, true]]) {
    const cd = f.ch.atk.special.cd, r = 1 - f.spCd / cd, w = 220, xx = right ? x + 490 - w : x + 40;
    c.fillStyle = '#0a0a0c'; c.fillRect(xx, 90, w, 10);
    c.fillStyle = r >= 1 ? (Math.sin(G.t * 8) > 0 ? '#fff' : '#ffd60a') : '#a8860a'; c.fillRect(xx, 90, w * r, 10);
    c.strokeStyle = '#ffd60a'; c.lineWidth = 2; c.strokeRect(xx, 90, w, 10);
    txt(c, r >= 1 ? 'ESPECIAL LISTO (L)' : 'ESPECIAL', right ? xx - 8 : xx + w + 8, 100, 11, r >= 1 ? '#ffd60a' : '#ddd', right ? 'right' : 'left', '#000', 3);
  }
  /* reloj */
  c.save(); c.translate(640, 66);
  poly(c, [[-48, -30], [48, -30], [62, 0], [48, 30], [-48, 30], [-62, 0]], '#0a0a0c', '#ffd60a', 4);
  txt(c, String(Math.ceil(G.timer)), 0, 16, 42, G.timer < 10 ? '#ff5a3c' : '#ffd60a', 'center', '#000', 5);
  c.restore();
  if (G.hint > 0 && G.state === 'fight') {
    G.hint -= 1 / 60; const a = Math.min(1, G.hint);
    c.globalAlpha = a; controlsBar(c, 690); c.globalAlpha = 1;
  }
}
function controlsBar(c, y) {
  rrect(c, 190, y - 24, 900, 36, 8); c.fillStyle = 'rgba(0,0,0,.65)'; c.fill();
  txt(c, 'A/D ←→ MOVER   W/↑/ESPACIO SALTAR   S/↓ BLOQUEAR   J GOLPE   K PATADA   L ESPECIAL   P PAUSA', 640, y, 15, '#ffd60a', 'center');
}
function drawTrainingHUD(c) {
  const B = G.bag, f = G.f1;
  rrect(c, 28, 28, 300, 218, 10); c.fillStyle = 'rgba(8,8,10,.82)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffd60a'; c.stroke();
  txt(c, 'MODO ENTRENAMIENTO', 46, 58, 17, '#ffd60a', 'left');
  const rows = [['GOLPES', B.hits], ['DAÑO ACUMULADO', Math.round(B.total)], ['ÚLTIMO GOLPE', Math.round(B.last)], ['COMBO', B.combo], ['MEJOR COMBO', B.maxCombo]];
  rows.forEach((r, i) => { const y = 92 + i * 30; txt(c, r[0], 46, y, 13, '#bbb', 'left'); txt(c, String(r[1]), 310, y + 2, 22, i === 3 && B.combo > 1 ? '#ff9a2a' : '#fff', 'right', '#000', 3); });
  txt(c, 'R: REINICIAR CONTADORES · P: PAUSA', 46, 234, 11, '#999', 'left');
  txt(c, f.ch.name + ' — ' + f.ch.special, 1234, 52, 18, '#ffd60a', 'right', '#000', 4);
  if (B.combo > 1) txt(c, B.combo + ' GOLPES', B.x, 240, 34, '#ffd60a', 'center', '#000', 6);
  controlsBar(c, 690);
}

function drawIntroText(c) {
  if (G.state !== 'intro') return;
  const t = G.stT;
  if (G.mode === 'training') { txt(c, 'ENTRENAMIENTO', 640, 300, 64 * (1 + (1 - Math.min(1, t * 4)) * .5), '#ffd60a', 'center', '#000', 10); return; }
  c.save();
  if (t < 1.1) {
    const k = eOut(t / .35); c.globalAlpha = Math.min(1, (1.1 - t) * 4);
    txt(c, 'RONDA ÚNICA', 640 + (1 - k) * 600, 270, 54, '#fff', 'center', '#000', 9);
    txt(c, G.f1.ch.name, 640 - 150 - (1 - k) * 700, 350, 54, '#ffd60a', 'right', '#000', 9);
    txt(c, 'VS', 640, 350, 40, '#fff', 'center', '#000', 7);
    txt(c, G.f2.ch.name, 640 + 150 + (1 - k) * 700, 350, 54, '#ffd60a', 'left', '#000', 9);
  } else if (t < 1.9) { txt(c, '¿LISTOS?', 640, 320, 70, '#fff', 'center', '#000', 10); }
  else { const s = 1 + (t - 1.9) * .35; c.translate(640, 320); c.scale(s, s); c.globalAlpha = clamp(1 - (t - 2.3) * 2.5, 0, 1); txt(c, '¡PELEA!', 0, 0, 100, '#ffd60a', 'center', '#000', 14); }
  c.restore();
}

function renderGame(c) {
  const S = G.stage, L = STAGES[S].light, t = G.t;
  c.save(); c.clearRect(0, 0, W, H);
  /* cámara */
  let sx = 0, sy = 0; if (G.shake > 0) { sx = rnd(-1, 1) * G.shake; sy = rnd(-1, 1) * G.shake; }
  const lz = G.loser && G.zoom > 1.001 ? G.loser : null;
  c.translate(sx, sy);
  if (lz) { const cx = clamp(lz.x, 300, 980); c.translate(cx, GROUND - 80); c.scale(G.zoom, G.zoom); c.translate(-cx, -(GROUND - 80)); }
  drawStageBase(c, S, t);
  const fs = [G.f1, G.f2].filter(Boolean);
  for (const f of fs) drawShadow(c, f, L);
  if (G.bag) drawBag(c, G.bag, L);
  const order = fs.slice().sort((a, b) => (a.state === 'atk' ? 1 : 0) - (b.state === 'atk' ? 1 : 0) || (a.isP1 ? -1 : 1));
  for (const f of order) { drawFighterLit(c, f, L); }
  for (const f of fs) { drawAtkFx(c, f); drawStars(c, f); }
  /* partículas */
  for (const p of G.parts) {
    const k = p.t / p.life;
    if (p.type === 'ring') { c.strokeStyle = rgba(p.col, 1 - k); c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.arc(p.x, p.y, lerp(p.r, p.max, eOut(k)), 0, TAU); c.stroke(); }
    else if (p.type === 'line') { const a = p.a, r0 = 10 + 40 * eOut(k) * .6, r1 = r0 + p.len * (1 - k); c.strokeStyle = p.col; c.globalAlpha = 1 - k; c.lineWidth = 4 * (1 - k) + 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0); c.lineTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1); c.stroke(); c.globalAlpha = 1; }
    else if (p.type === 'dot') { c.fillStyle = p.col; c.globalAlpha = 1 - k; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); c.globalAlpha = 1; }
    else if (p.type === 'dust') { c.fillStyle = `rgba(230,220,200,${.45 * (1 - k)})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); }
  }
  drawStageOver(c, S, t);
  for (const p of G.pops) { const k = p.t / p.life; c.globalAlpha = 1 - k * k; txt(c, p.text, p.x, p.y, p.size * (1 + (1 - Math.min(1, k * 6)) * .5), p.col, 'center', '#000', 5); c.globalAlpha = 1; }
  c.restore();
  /* iluminación global y viñeta */
  c.fillStyle = L.tint; c.fillRect(0, 0, W, H);
  c.fillStyle = rg(c, 640, 380, 330, 860, [[0, 'rgba(0,0,0,0)'], [1, L.vig]]); c.fillRect(0, 0, W, H);
  if (G.state === 'ko') { const k = clamp(G.koT / .4, 0, 1); c.fillStyle = `rgba(0,0,0,${.28 * k})`; c.fillRect(0, 0, W, H); }
  drawHUD(c); drawIntroText(c);
  if (G.state === 'ko' || G.state === 'result') {
    const k = G.koT;
    if (k < 1.6) { const s = 1 + Math.max(0, .5 - k) * 1.2; c.save(); c.translate(640, 300); c.scale(s, s); txt(c, G.draw ? 'TIEMPO' : G.timeout ? '¡TIEMPO!' : '¡K.O.!', 0, 0, 130, '#ff3b2f', 'center', '#000', 18); c.restore(); }
  }
}

/* Pausa y fin de combate los gestiona ui.js */
function gameFrame(c, rawDt) {
  if (!G) return;
  const dt = Math.min(rawDt, 1 / 30);
  updateGame(dt);
  renderGame(c);
  for (const k in Pressed) delete Pressed[k];
}
