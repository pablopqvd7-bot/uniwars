'use strict';
/* UNIWARS · interfaz: menús, selección, flujo y bucle principal */
const $ = id => document.getElementById(id);
const App = { mode: 'combat', p1: null, p2: null, stage: null, diff: 'normal', step: 1, screen: 'menu', lock: false };
const Cvs = [];
function mkCanvas(cv, w, h) { const o = { cv, w, h, c: setupCanvas(cv, w, h) }; Cvs.push(o); return o; }
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  View.s = s; View.q = clamp(s * (window.devicePixelRatio || 1), 1, 2);
  $('app').style.transform = `translate(-50%,-50%) scale(${s})`;
  for (const o of Cvs) o.c = setupCanvas(o.cv, o.w, o.h);
}

/* ---------- Transiciones ---------- */
function go(screen, cb) {
  if (App.lock) return; App.lock = true;
  const w = $('wipe'); w.classList.remove('run'); void w.offsetWidth; w.classList.add('run');
  setTimeout(() => {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === screen));
    App.screen = screen; $('app').classList.toggle('ingame', screen === 'game'); if (cb) cb();
  }, 330);
  setTimeout(() => { w.classList.remove('run'); App.lock = false; }, 800);
}
function ov(id, on) { $(id).classList.toggle('on', on); }

/* ---------- Animación de figuras para menús ---------- */
function makeDisplay(id, delay) {
  const ch = CHARS[id];
  return { id, ch, state: 'idle', st: 0, vy: 0, y: 0, walkPh: 0, seed: Math.random() * 6, fight: false, atk: null, pose: null, delay: delay || 0, born: performance.now() / 1000, move: 0, nextMove: 0 };
}
function stepDisplay(f, dt, t, mode) {
  /* mode: idle | hover | sel */
  f.st += dt;
  const age = performance.now() / 1000 - f.born - f.delay;
  if (age < 0) { f.hidden = true; return; } f.hidden = false;
  if (age < .6) { f.y = -320 * (1 - eOut(age / .6)); f.state = 'jump'; f.vy = 400; }
  else if (age < 1.3) { f.y = 0; f.state = 'win'; if (f.state !== f.prev) f.st = 0; }
  else if (mode === 'sel') { f.y = 0; f.state = 'win'; }
  else if (mode === 'hover') {
    f.y = 0; f.fight = true;
    if (!f.atk) {
      const kinds = ['punch', 'kick', 'special']; f.mv = ((f.mv || 0) + 1) % 3; const k = kinds[f.mv], d = f.ch.atk[k];
      f.atk = { kind: k, t: 0, su: d.su * 1.3, ac: d.ac * 1.3, rc: d.rc * 1.6 + .3 };
    }
    f.state = 'atk'; f.atk.t += dt;
    if (f.atk.t > f.atk.su + f.atk.ac + f.atk.rc) f.atk = null;
  } else { f.y = 0; f.state = 'idle'; f.atk = null; f.fight = false; }
  if (mode !== 'hover') f.atk = null;
  f.prev = f.state;
  const target = poseFor(f, t);
  const k = 1 - Math.exp(-dt * (f.state === 'atk' ? 50 : 20));
  f.pose = smoothPose(f.pose, target, k);
  for (const key of ['rot', 'pivot', 'dx', 'dy', 'grounded', 'eye', 'fx', 'claws', 'ear', 'sash']) f.pose[key] = target[key];
}
function drawDisplay(c, f, x, y, scale, flip, t) {
  if (f.hidden || !f.pose) return;
  c.save(); c.translate(x, y + f.y * scale); c.scale(flip * scale, scale);
  drawFighter(c, f.ch, f.pose, { t });
  c.restore();
}

/* ---------- Menú principal ---------- */
let menuCtx, menuFighters = [], T = 0;
const sparks = []; for (let i = 0; i < 50; i++) sparks.push({ x: rnd(W), y: rnd(H), v: rnd(20, 90), r: rnd(1, 3), p: rnd(TAU) });
function drawMenu(dt) {
  const c = menuCtx.c; c.clearRect(0, 0, W, H);
  c.fillStyle = '#0a0a0c'; c.fillRect(0, 0, W, H);
  c.fillStyle = rg(c, 640, 330, 40, 820, [[0, '#3a3000'], [.5, '#14110a'], [1, '#050506']]); c.fillRect(0, 0, W, H);
  c.save(); c.translate(0, 0); c.fillStyle = 'rgba(255,214,10,.09)';
  for (let i = -6; i < 24; i++) { const x = i * 120 + (T * 40) % 120; c.beginPath(); c.moveTo(x, H); c.lineTo(x + 50, H); c.lineTo(x + 50 + 420, 0); c.lineTo(x + 420, 0); c.closePath(); c.fill(); }
  c.restore();
  const sw = (T * 220) % 2200 - 500; c.save(); c.globalCompositeOperation = 'lighter';
  c.fillStyle = lg(c, sw, 0, sw + 260, 0, [[0, 'rgba(255,214,10,0)'], [.5, 'rgba(255,214,10,.13)'], [1, 'rgba(255,214,10,0)']]); c.beginPath(); c.moveTo(sw + 80, 0); c.lineTo(sw + 340, 0); c.lineTo(sw + 180, H); c.lineTo(sw - 80, H); c.fill();
  for (const s of sparks) { s.y -= s.v * dt; if (s.y < -10) { s.y = H + 10; s.x = rnd(W); } c.fillStyle = `rgba(255,214,10,${.3 + .3 * Math.sin(T * 2 + s.p)})`; c.beginPath(); c.arc(s.x + Math.sin(T + s.p) * 10, s.y, s.r, 0, TAU); c.fill(); }
  c.restore();
  c.fillStyle = '#ffd60a'; c.fillRect(0, 640, W, 6); c.fillStyle = lg(c, 0, 646, 0, H, [[0, '#15130a'], [1, '#050506']]); c.fillRect(0, 646, W, 80);
  const pos = [[90, 1], [225, 1], [1190, -1], [1055, -1], [360, 1], [920, -1]];
  menuFighters.forEach((f, i) => { stepDisplay(f, dt, T, 'idle'); c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(pos[i][0], 692, 58, 11, 0, 0, TAU); c.fill(); drawDisplay(c, f, pos[i][0], 690, 1.5, pos[i][1], T); });
  c.fillStyle = rg(c, 640, 360, 300, 900, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.7)']]); c.fillRect(0, 0, W, H);
}

/* ---------- Selección de personajes ---------- */
let cardData = {};
const STATS = [['fuerza', 'FUERZA'], ['velocidad', 'VELOCIDAD'], ['defensa', 'DEFENSA'], ['agilidad', 'AGILIDAD']];
const CARDBG = { jake: ['#5b6478', '#1a1d28'], payton: ['#2c6a99', '#0d1d2c'], ramses: ['#3f7a2c', '#101c0c'], lee: ['#8b2a2a', '#1c0c0c'], kukulkan: ['#2f8a5c', '#0b1c14'], raj: ['#b8641a', '#1c0e06'] };
function buildCards() {
  const box = $('cards'); box.innerHTML = ''; cardData = {};
  CHAR_ORDER.forEach((id, i) => {
    const ch = CHARS[id], el = document.createElement('div'); el.className = 'card'; el.dataset.id = id;
    el.innerHTML = `<div class="badge p1">P1</div><div class="badge cpu">CPU</div><canvas></canvas><div class="cname">${ch.name}</div><div class="canimal">${ch.animal}</div>` +
      STATS.map(s => `<div class="stat"><span>${s[1]}</span><div class="bar"><i data-v="${ch.stats[s[0]]}"></i></div><b>${ch.stats[s[0]]}</b></div>`).join('') +
      `<div class="sp">ESPECIAL: ${ch.special}</div>`;
    box.appendChild(el);
    const cv = el.querySelector('canvas'), o = mkCanvas(cv, 190, 240);
    cardData[id] = { el, o, f: makeDisplay(id, .15 + i * .18), hover: false };
    el.addEventListener('mouseenter', () => { if (isLocked(id)) return; cardData[id].hover = true; SFX.play('hover'); });
    el.addEventListener('mouseleave', () => { cardData[id].hover = false; });
    el.addEventListener('click', () => pickChar(id));
  });
  setTimeout(() => document.querySelectorAll('.stat .bar i').forEach(b => b.style.width = (b.dataset.v * 10) + '%'), 400);
}
function drawCards(dt) {
  for (const id of CHAR_ORDER) {
    const d = cardData[id]; if (!d) continue;
    const lk = isLocked(id), mode = lk ? 'idle' : (App.step === 1 && App.p1 === id) || (App.step === 2 && App.p2 === id) ? 'sel' : d.hover ? 'hover' : 'idle';
    stepDisplay(d.f, dt, T, mode);
    const c = d.o.c, w = 190, h = 240, col = CARDBG[id];
    c.clearRect(0, 0, w, h);
    c.fillStyle = lg(c, 0, 0, 0, h, [[0, col[0]], [1, col[1]]]); c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = -2; i < 10; i++) { c.beginPath(); c.moveTo(i * 50 + (T * 12) % 50, h); c.lineTo(i * 50 + 20 + (T * 12) % 50, h); c.lineTo(i * 50 + 120 + (T * 12) % 50, 0); c.lineTo(i * 50 + 100 + (T * 12) % 50, 0); c.fill(); }
    c.fillStyle = rg(c, 95, 110, 10, 150, [[0, 'rgba(255,255,255,.28)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(95, 220, 52, 10, 0, 0, TAU); c.fill();
    drawDisplay(c, d.f, 95, 218, 1.0, 1, T);
    if (mode === 'sel') { const a = .5 + .5 * Math.sin(T * 8); c.fillStyle = `rgba(255,214,10,${.1 * a})`; c.fillRect(0, 0, w, h); }
    if (lk) {
      c.fillStyle = 'rgba(10,10,14,.68)'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = -2; i < 12; i++) { c.beginPath(); c.moveTo(i * 30, h); c.lineTo(i * 30 + 14, h); c.lineTo(i * 30 + 14 + 110, 0); c.lineTo(i * 30 + 110, 0); c.fill(); }
      c.save(); c.translate(w / 2, 104); c.lineWidth = 9; c.strokeStyle = '#ffd60a'; c.beginPath(); c.arc(0, -8, 17, Math.PI, 0); c.lineTo(17, 6); c.moveTo(-17, -8); c.lineTo(-17, 6); c.stroke();
      rrect(c, -27, 4, 54, 40, 6); c.fillStyle = '#ffd60a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#000'; c.stroke(); ell(c, 0, 20, 5.5, 5.5, '#000'); c.fillStyle = '#000'; c.fillRect(-2.5, 20, 5, 14); c.restore();
    }
    c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, h - 4, w, 4); c.fillStyle = '#ffd60a'; c.fillRect(0, h - 4, w, 4);
  }
}
function markCards() {
  for (const id of CHAR_ORDER) {
    const el = cardData[id].el;
    el.classList.toggle('locked', isLocked(id));
    el.classList.toggle('sel', App.p1 === id && App.step === 1 || App.p1 === id && App.step === 2 && App.p2 !== id);
    el.classList.toggle('sel2', App.step === 2 && App.p2 === id && App.p1 !== id);
    el.classList.toggle('both', App.step === 2 && App.p2 === id && App.p1 === id);
    el.classList.toggle('sel', App.p1 === id && (App.p2 !== id));
    if (App.step === 2 && App.p2 === id) el.classList.add('sel2');
  }
}
function renderSelect() {
  const step2 = App.step === 2;
  $('selTitle').textContent = step2 ? 'ELIGE A TU OPONENTE' : (App.mode === 'training' ? 'ELIGE TU LUCHADOR' : 'ELIGE TU LUCHADOR');
  $('selSub').textContent = step2 ? 'LA CPU LUCHARÁ CONTRA TI' : (App.mode === 'training' ? 'MODO ENTRENAMIENTO' : 'JUGADOR 1');
  $('selSteps').style.display = App.mode === 'training' ? 'none' : 'flex';
  $('st1').classList.toggle('on', !step2); $('st2').classList.toggle('on', step2);
  $('selMid').style.visibility = step2 ? 'visible' : 'hidden';
  $('selNext').style.visibility = step2 ? 'visible' : 'hidden';
  if (step2 && App.p2 === App.p1) App.p2 = null;
  $('selNext').disabled = false;
  markCards();
}
const isLocked = id => App.mode !== 'training' && App.step === 2 && App.p1 === id;
function pickChar(id) {
  if (App.lock || App.picking) return;
  if (isLocked(id)) { SFX.play('click'); const el = cardData[id].el; el.classList.remove('deny'); void el.offsetWidth; el.classList.add('deny'); return; }
  SFX.play('select');
  if (App.step === 1) {
    App.p1 = id; markCards(); App.picking = true;
    setTimeout(() => {
      App.picking = false; if (App.screen !== 'select') return;
      if (App.mode === 'training') openStages(); else { App.step = 2; renderSelect(); }
    }, 1000);
  } else { App.p2 = id === App.p1 ? null : id; renderSelect(); }
}
/* Elige al azar un personaje distinto del jugador */
function pickOther() { const o = CHAR_ORDER.filter(i => i !== App.p1); return o[(Math.random() * o.length) | 0]; }
function openSelect(mode) {
  App.mode = mode; App.step = 1; App.p1 = null; App.p2 = null; App.picking = false;
  go('select', () => { buildCards(); renderSelect(); });
}

/* ---------- Escenarios ---------- */
let stageData = {};
function buildStages() {
  const box = $('stageCards'); box.innerHTML = ''; stageData = {};
  STAGE_ORDER.forEach(id => {
    const S = STAGES[id], el = document.createElement('div'); el.className = 'scard'; el.dataset.id = id;
    el.innerHTML = `<canvas></canvas><div class="sn">${S.name}</div><div class="sd">${S.desc}</div><div class="ok">▶ SELECCIONADO</div>`;
    box.appendChild(el);
    const o = mkCanvas(el.querySelector('canvas'), 232, 130);
    stageData[id] = { el, o, hover: false };
    el.addEventListener('mouseenter', () => { stageData[id].hover = true; SFX.play('hover'); });
    el.addEventListener('mouseleave', () => { stageData[id].hover = false; });
    el.addEventListener('click', () => { App.stage = id; SFX.play('select'); markStages(); });
    el.addEventListener('dblclick', () => { if (App.stage) $('stGo').click(); });
  });
  const mu = App.mode === 'training' ? `<b>${CHARS[App.p1].name}</b> · ENTRENAMIENTO` : `<b>${CHARS[App.p1].name}</b> VS <b>${CHARS[App.p2].name}</b> · ${DIFFS[App.diff].name}`;
  $('matchup').innerHTML = mu;
  $('stGoTxt').textContent = App.mode === 'training' ? 'ENTRENAR' : '¡COMBATIR!';
  markStages();
}
function markStages() {
  for (const id of STAGE_ORDER) stageData[id].el.classList.toggle('sel', App.stage === id);
  $('stGo').disabled = !App.stage;
}
function drawStagePrev(dt) {
  for (const id of STAGE_ORDER) {
    const d = stageData[id]; if (!d || !d.o) continue;
    const c = d.o.c, k = 232 / W;
    c.save(); c.clearRect(0, 0, 232, 130); c.scale(k, k);
    drawStageBase(c, id, T + (d.hover ? 0 : 0));
    for (const [ff, x, dir] of [[App.p1, 440, 1], [App.mode !== 'training' ? App.p2 : null, 840, -1]]) {
      if (!ff) continue; const ch = CHARS[ff], P = poseFor({ ch, state: 'idle', st: 0, vy: 0, y: 0, seed: 1 }, T);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, GROUND + 4, 60, 10, 0, 0, TAU); c.fill();
      c.save(); c.translate(x, GROUND); c.scale(dir * ch.B.scale * 1.15, ch.B.scale * 1.15); drawFighter(c, ch, P, { t: T }); c.restore();
    }
    if (App.mode === 'training') { c.fillStyle = '#b3362a'; c.fillRect(838, GROUND - 205, 40, 185); c.fillStyle = '#ffd60a'; c.fillRect(830, GROUND - 180, 56, 14); }
    drawStageOver(c, id, T);
    c.fillStyle = rg(c, 640, 360, 300, 800, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]); c.fillRect(0, 0, W, H);
    c.restore();
  }
}
function openStages() {
  go('stages', () => { App.stage = App.stage || null; buildStages(); });
}

/* ---------- Inicio de partida ---------- */
function launch() {
  if (App.mode !== 'training' && (!App.p2 || App.p2 === App.p1)) App.p2 = pickOther();
  go('game', () => {
    const cfg = { mode: App.mode, p1: App.p1, p2: App.p2, stage: App.stage, diff: App.diff };
    ov('pause', false); ov('result', false); ov('ctrlModal', false);
    startGame(cfg);
    if (cfg.mode === 'training') Auth.trainingStart();
  });
}
/* ---------- Cuentas: estadísticas (nunca deben romper una partida) ---------- */
function reportMatch(g) {
  try {
    if (!g || g.mode !== 'combat' || !Auth.user()) return;
    const win = !g.draw && g.winner && g.winner.isP1;
    const result = g.draw ? 'draw' : (win ? 'win' : 'loss');
    Auth.recordMatch({ result, char: g.f1.ch.id, stage: g.stage, combo: g.f1.maxCombo || 0, ko: !!win && !g.timeout });
  } catch (e) { /* las estadísticas nunca bloquean el juego */ }
}
function flushTraining() {
  try { if (G && G.mode === 'training' && G.bag && Auth.user()) Auth.trainingEnd(G.bag.maxCombo || 0); } catch (e) { /* ignorar */ }
}
function updateChip() {
  const u = Auth.user(), s = Auth.stats();
  $('uName').textContent = u ? u.username.toUpperCase() : '';
  $('uRec').textContent = s ? s.wins + 'V · ' + s.losses + 'D' : '';
}
function showAuth(mode) {
  $('authLoading').hidden = mode !== 'loading';
  $('authOffline').hidden = mode !== 'offline';
  $('authForm').hidden = mode !== 'form';
}
function setAuthTab(signup) {
  App.authSignup = signup;
  $('tabSignup').classList.toggle('on', signup); $('tabLogin').classList.toggle('on', !signup);
  $('auPin2Row').style.display = signup ? '' : 'none';
  $('auGo').firstChild.textContent = signup ? 'CREAR CUENTA' : 'INICIAR SESIÓN';
  $('auPin').autocomplete = signup ? 'new-password' : 'current-password';
  $('auHint').textContent = signup
    ? 'NOMBRE: 3 A 16 CARACTERES (LETRAS, NÚMEROS O _). SIN RECUPERACIÓN POR CORREO: SI OLVIDAS EL PIN, PERDERÁS LA CUENTA. ANÓTALO.'
    : 'ENTRA CON TU NOMBRE DE USUARIO Y TU PIN. NO HAY RECUPERACIÓN POR CORREO.';
  $('auErr').textContent = '';
}
async function bootAuth() {
  showAuth('loading');
  const r = await Auth.restore();
  if (r.state === 'in') { updateChip(); go('menu'); Profile.preload(); Online.preload(); }
  else if (r.state === 'offline') showAuth('offline');
  else { showAuth('form'); setAuthTab(true); }
}
async function submitAuth() {
  const btn = $('auGo'), err = $('auErr'); if (btn.disabled) return;
  btn.disabled = true; err.textContent = '';
  const name = $('auName').value.trim(), pin = $('auPin').value;
  const r = App.authSignup ? await Auth.signUp(name, pin, $('auPin2').value) : await Auth.signIn(name, pin);
  btn.disabled = false;
  if (!r.ok) { err.textContent = r.msg; SFX.play('click'); if (r.code === 'BAD_CREDENTIALS' || r.code === 'LOCKED') $('auPin').value = ''; return; }
  $('auPin').value = ''; $('auPin2').value = '';
  updateChip(); SFX.play('select'); go('menu'); Profile.preload(); Online.preload();
}
async function doLogout() {
  if (App.lock) return;
  if (G) { flushTraining(); stopGame(); }
  Online.reset();
  await Auth.signOut();
  App.p1 = App.p2 = App.stage = null; App.step = 1; App.mode = 'combat';
  $('auName').value = ''; $('auPin').value = ''; $('auPin2').value = '';
  go('auth', () => { showAuth('form'); setAuthTab(false); });
}

function uiPause(on) {
  if (!G) return; G.paused = on; ov('pause', on); if (on) flushTraining(); else if (G.mode === 'training' && Auth.user()) Auth.trainingResume();
  $('pRestart').firstChild.textContent = G.mode === 'training' ? 'REINICIAR ENTRENAMIENTO' : 'REINICIAR COMBATE';
}
function uiToggleMute() { const m = SFX.toggle(); $('muteBtn').textContent = 'SONIDO: ' + (m ? 'NO' : 'SÍ'); }
function uiShowResult(g) {
  const big = $('resBig'), who = $('resWho');
  if (g.draw) { big.textContent = 'EMPATE'; big.className = 'big'; who.textContent = 'AMBOS LUCHADORES TERMINARON IGUALADOS'; }
  else {
    const win = g.winner, you = win.isP1;
    big.textContent = you ? '¡VICTORIA!' : 'DERROTA'; big.className = 'big' + (you ? '' : ' lose');
    who.textContent = `${win.ch.name} (${win.ch.animal}) GANA ${g.timeout ? 'POR TIEMPO' : 'POR K.O.'}`;
  }
  ov('result', true);
  reportMatch(g);
}
function restartGame() { const cfg = G.cfg; flushTraining(); ov('pause', false); ov('result', false); startGame(cfg); if (cfg.mode === 'training') Auth.trainingStart(); }
function toMenu() { flushTraining(); if (G) stopGame(); ov('pause', false); ov('result', false); go('menu'); }

/* ---------- Eventos ---------- */
function bind() {
  document.addEventListener('pointerdown', () => SFX.init(), { once: false });
  document.querySelectorAll('.btn').forEach(b => b.addEventListener('mouseenter', () => { if (!b.disabled) SFX.play('hover'); }));
  const click = (id, fn) => $(id).addEventListener('click', () => { SFX.init(); SFX.play('click'); fn(); });
  click('btnPlay', () => openSelect('combat'));
  click('btnTrain', () => openSelect('training'));
  click('btnCtrl', () => ov('ctrlModal', true));
  click('pCtrl', () => ov('ctrlModal', true));
  click('ctrlClose', () => ov('ctrlModal', false));
  click('selBack', () => {
    if (App.step === 2) { App.step = 1; App.p2 = null; App.p1 = null; renderSelect(); } else go('menu');
  });
  click('selNext', () => { if (!App.p2 || App.p2 === App.p1) App.p2 = pickOther(); if (App.p2) openStages(); });
  click('selRandom', () => { App.p2 = pickOther(); renderSelect(); });
  document.querySelectorAll('#diffBox button').forEach(b => b.addEventListener('click', () => {
    App.diff = b.dataset.d; document.querySelectorAll('#diffBox button').forEach(x => x.classList.toggle('on', x === b)); SFX.play('click');
  }));
  click('stBack', () => { go('select', () => { buildCards(); App.step = App.mode === 'training' ? 1 : 2; if (App.mode === 'training') App.p1 = null; renderSelect(); }); });
  click('stGo', () => { if (App.stage) launch(); });
  click('pResume', () => uiPause(false));
  click('pRestart', restartGame);
  click('pMenu', toMenu);
  click('rRematch', restartGame);
  click('rChars', () => { flushTraining(); stopGame(); ov('result', false); ov('pause', false); go('select', () => { App.step = 1; App.p1 = null; App.p2 = null; buildCards(); renderSelect(); }); });
  click('rStage', () => { flushTraining(); stopGame(); ov('result', false); ov('pause', false); go('stages', () => { App.stage = null; buildStages(); }); });
  click('rMenu', toMenu);
  $('muteBtn').addEventListener('click', () => { SFX.init(); uiToggleMute(); });
  /* cuentas */
  $('tabSignup').addEventListener('click', () => { SFX.init(); SFX.play('click'); setAuthTab(true); });
  $('tabLogin').addEventListener('click', () => { SFX.init(); SFX.play('click'); setAuthTab(false); });
  $('authForm').addEventListener('submit', e => { e.preventDefault(); SFX.init(); submitAuth(); });
  $('auName').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^A-Za-z0-9_]/g, '').slice(0, 16); });
  for (const id of ['auPin', 'auPin2']) $(id).addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); });
  $('auRetry').addEventListener('click', () => { SFX.init(); bootAuth(); });
  $('btnLogout').addEventListener('click', () => { SFX.init(); SFX.play('click'); doLogout(); });
  Auth.onStats(updateChip);
  Profile.bind();
  Online.bind();
  addEventListener('keydown', e => {
    if (e.code === 'Escape' && !$('ctrlModal').classList.contains('on') === false) { ov('ctrlModal', false); }
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;   // al escribir no se activan atajos
    if (App.screen !== 'game' && e.code === 'KeyM') uiToggleMute();
  });
  addEventListener('resize', fit);
}

/* ---------- Bucle principal ---------- */
let last = 0, gctx = null;
function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; T += dt;
  switch (App.screen) {
    case 'menu': drawMenu(dt); break;
    case 'select': drawCards(dt); break;
    case 'stages': drawStagePrev(dt); break;
    case 'profile': Profile.draw(dt); break;
    case 'game': if (G) gameFrame(gctx.c, dt); break;
  }
  if (App.screen !== 'game') for (const k in Pressed) delete Pressed[k];
}
function init() {
  menuCtx = mkCanvas($('menuBg'), W, H); gctx = mkCanvas($('gameCv'), W, H);
  menuFighters = CHAR_ORDER.map((id, i) => makeDisplay(id, i * .25));
  fit(); bind();
  requestAnimationFrame(loop);
  bootAuth();
}
init();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { /* tipografías listas */ });
