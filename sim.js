'use strict';
/* UNIWARS · núcleo de simulación del combate (Etapa 4).
   PURO: sin DOM, sin sonido, sin efectos visuales, sin Math.random, sin reloj, sin teclado.
   Funciona igual en el navegador, en Node (pruebas) y en el futuro servidor autoritativo.
   Las entradas llegan por "proveedores" (teclado, IA o red) y los efectos salen como EVENTOS.
   El resultado (ganador, KO, tiempo) lo calcula SOLO este módulo: el navegador nunca decide quién ganó online. */
(function (root) {
  const W = 1280, GROUND = 624, GRAV = 2200, ARENA_L = 60, ARENA_R = W - 60;
  const TICK = 1 / 60;                       // paso fijo para online, repeticiones y pruebas
  const DIFFS = {
    facil: { name: 'FÁCIL', think: .5, block: .12, aggr: .55, dmg: .8 },
    normal: { name: 'NORMAL', think: .28, block: .35, aggr: .8, dmg: 1 },
    dificil: { name: 'DIFÍCIL', think: .14, block: .6, aggr: 1, dmg: 1.12 }
  };
  const ONLINE_DIF = { name: 'ONLINE', think: 0, block: 0, aggr: 0, dmg: 1 };   // los dos jugadores pegan igual
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const sgn = v => v < 0 ? -1 : 1;

  /* generador con semilla (mulberry32) */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* datos de personajes (solo lectura): en el navegador son los de chars.js */
  let DATA = null;
  function setData(d) { DATA = d; }
  function data() {
    if (!DATA && typeof CHARS !== 'undefined') DATA = CHARS;
    if (!DATA) throw new Error('Sim: faltan los datos de personajes (Sim.setData)');
    return DATA;
  }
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

  /* ---------- entradas ---------- */
  /* Una entrada: { left, right, block, jump, punch, kick, special }. Los cuatro últimos son segundos de "buffer"
     (0 = no pulsado). Se sanea siempre: lo que llegue de fuera nunca puede dar más ventaja que un pulso normal. */
  const BUF_MAX = .25;
  const bufv = v => { v = +v; return v > 0 ? (v > BUF_MAX ? BUF_MAX : v) : 0; };
  function cleanInput(i) {
    i = i || {};
    return { left: !!i.left, right: !!i.right, block: !!i.block, jump: bufv(i.jump), punch: bufv(i.punch), kick: bufv(i.kick), special: bufv(i.special) };
  }
  /* codificación de red: 1 byte por jugador y tick */
  const BIT = { left: 1, right: 2, block: 4, jump: 8, punch: 16, kick: 32, special: 64 };
  const HUMAN_BUF = { jump: .15, punch: .18, kick: .18, special: .22 };
  function encodeInput(i) {
    i = cleanInput(i); let b = 0;
    for (const k in BIT) if (i[k]) b |= BIT[k];
    return b;
  }
  function decodeInput(b) {
    b = (b | 0) & 127;
    return { left: !!(b & 1), right: !!(b & 2), block: !!(b & 4), jump: b & 8 ? HUMAN_BUF.jump : 0, punch: b & 16 ? HUMAN_BUF.punch : 0, kick: b & 32 ? HUMAN_BUF.kick : 0, special: b & 64 ? HUMAN_BUF.special : 0 };
  }
  /* proveedor de entradas a partir de un byte de red (el servidor usará esto) */
  const byteProvider = get => () => decodeInput(typeof get === 'function' ? get() : get);

  /* ---------- creación ---------- */
  function makeFighter(id, x, dir, isP1) {
    const ch = data()[id];
    if (!ch) throw new Error('Sim: personaje desconocido ' + id);
    return Object.assign({
      id, ch, x, y: 0, vx: 0, vy: 0, dir, hp: 100,
      state: 'idle', st: 0, atk: null, stun: 0, walkPh: 0, spCd: 0, flash: 0, isP1,
      combo: 0, comboT: 0, maxCombo: 0, inp: {}, buf: { punch: 0, kick: 0, special: 0, jump: 0 }, heavy: false, fight: false
    }, derive(ch));
  }
  function newBag() { return { x: 860, hits: 0, total: 0, last: 0, combo: 0, comboT: 0, maxCombo: 0, d: { t: 9, amp: 0, y: 0, side: 1 }, flash: 0, dps: [] }; }

  function create(cfg, opts) {
    opts = opts || {};
    const ids = Object.keys(data());
    if (cfg.mode !== 'training' && cfg.p2 === cfg.p1) { cfg = Object.assign({}, cfg, { p2: (opts.order || ids).find(i => i !== cfg.p1) }); }
    const training = cfg.mode === 'training';
    const raw = opts.rng || mulberry32(((cfg.seed >>> 0) ^ 0x9E3779B9) >>> 0);
    const S = {
      cfg, mode: cfg.mode, stage: cfg.stage, seed: cfg.seed >>> 0,
      dif: cfg.mode === 'online' ? ONLINE_DIF : (DIFFS[cfg.diff] || DIFFS.normal),
      rn: 0, rng: null,
      t: 0, state: 'intro', stT: 0, timer: 90,
      f1: makeFighter(cfg.p1, training ? 380 : 400, 1, true),
      f2: training ? null : makeFighter(cfg.p2, 880, -1, false),
      hitstop: 0, slow: 1, koT: 0, winner: null, loser: null, draw: false, timeout: false, resultShown: false, fightSfx: false,
      bag: training ? newBag() : null, events: []
    };
    S.rng = () => { S.rn++; return raw(); };
    return S;
  }
  function resetBag(S) { S.bag = newBag(); S.f1.x = 380; S.f1.vx = 0; }

  const emit = (S, e) => { S.events.push(e); };

  /* ---------- ataques ---------- */
  function startAtk(S, f, kind) {
    const d = f.ch.atk[kind], sp = f.aspd;
    f.atk = { kind, t: 0, su: d.su / sp, ac: d.ac / sp, rc: d.rc / sp, hit: false, idx: 0, lunged: false };
    if (kind === 'special' && !(S.mode === 'training')) f.spCd = d.cd;
    f.state = 'atk'; f.st = 0; f.buf[kind] = 0;
    if (f.y >= 0 && kind !== 'special') f.vx *= .3;
  }
  function hitbox(f) {
    const d = f.ch.atk[f.atk.kind];
    const x0 = f.x + f.dir * 8, x1 = f.x + f.dir * (8 + d.reach);
    return { x: Math.min(x0, x1), w: Math.abs(x1 - x0), y: GROUND + f.y + d.y - d.h / 2, h: d.h };
  }
  const hurtbox = f => ({ x: f.x - 26, w: 52, y: GROUND + f.y - 168, h: 168 });
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function updateAttack(S, f, dt) {
    const a = f.atk, d = f.ch.atk[a.kind];
    a.t += dt;
    if (!a.lunged && a.t >= a.su) {
      a.lunged = true;
      emit(S, { type: 'swing', sfx: 'swing', shake: d.type === 'roar' ? 7 : 0 });
      if (d.lunge) f.vx = f.dir * d.lunge;
      if (d.lift) { f.vy = d.lift; if (f.y >= 0) f.y = -.01; }
    }
    if (f.y >= 0) f.vx *= Math.exp(-dt * (d.lunge ? 5 : 12));
    if (d.hits === 2 && a.idx === 0 && a.t >= a.su + a.ac * .5) { a.idx = 1; a.hit = false; }
    if (a.t >= a.su + a.ac + a.rc) { f.atk = null; f.state = f.y < 0 ? 'jump' : 'idle'; f.st = 0; }
  }
  function attackActive(f) { const a = f.atk; return a && a.t >= a.su && a.t < a.su + a.ac && !a.hit; }

  function resolveHits(S, att, def) {
    if (!attackActive(att)) return;
    const d = att.ch.atk[att.atk.kind], hb = hitbox(att);
    if (def === 'bag') {
      const B = S.bag, hurt = { x: B.x - 46, w: 92, y: GROUND - 205, h: 185 };
      if (!overlap(hb, hurt)) return;
      att.atk.hit = true;
      const dmg = d.dmg * att.atkMult;
      B.hits++; B.total += dmg; B.last = dmg; B.combo++; B.comboT = 1.6; B.maxCombo = Math.max(B.maxCombo, B.combo); B.flash = .15;
      const hy = clamp(hb.y + hb.h / 2, GROUND - 190, GROUND - 40);
      B.d = { t: 0, amp: 1 + (d.dmg / 15) * .8, y: hy, side: sgn(B.x - att.x) };
      const px = B.x - B.d.side * 40, sp = att.atk.kind === 'special';
      S.hitstop = sp ? .06 : .035;
      emit(S, { type: 'bagHit', sfx: 'bag', x: px, y: hy, dmg, special: sp, shake: sp ? 7 : 3 });
      return;
    }
    if (def.state === 'ko' || S.state !== 'fight') return;
    if (!overlap(hb, hurtbox(def))) return;
    att.atk.hit = true;
    const heavy = att.atk.kind === 'special', facing = Math.sign(att.x - def.x) === def.dir;
    const blocked = def.state === 'block' && def.y >= 0 && facing;
    if (def.stun > 0) att.combo++; else att.combo = 1;
    att.comboT = 1.2;
    att.maxCombo = Math.max(att.maxCombo || 0, att.combo);
    const scale = Math.max(.5, 1 - .1 * (att.combo - 1));
    let dmg = d.dmg * att.atkMult * def.defMult * scale * (att.isP1 ? 1 : S.dif.dmg);
    const px = def.x - att.dir * 12, py = clamp(hb.y + hb.h / 2, GROUND + def.y - 150, GROUND + def.y - 30);
    if (blocked) {
      dmg *= .15; def.hp -= dmg; def.vx = att.dir * d.kb * .35; att.vx = -att.dir * 90; def.flash = .05; def.stun = 0;
      S.hitstop = .03;
      emit(S, { type: 'block', sfx: 'block', x: px, y: py, dmg, shake: 0 });
    } else {
      def.hp -= dmg; def.flash = .12; def.stun = d.stun; def.heavy = heavy; def.state = 'hit'; def.st = 0; def.atk = null;
      def.vx = att.dir * d.kb * (def.y < 0 ? .7 : 1);
      if (d.pop || (heavy && def.y >= 0)) { def.vy = d.pop || -220; def.y = -.01; }
      if (att.atk.kind !== 'special') att.vx *= .3;
      S.hitstop = heavy ? .09 : .05;
      emit(S, { type: 'hit', sfx: heavy ? 'heavy' : 'hit', x: px, y: py, dmg, heavy, shake: heavy ? 12 : 5 });
    }
    if (def.hp <= 0) { def.hp = 0; startKO(S, def, att); }
  }

  function startKO(S, def, att) {
    def.state = 'ko'; def.st = 0; def.atk = null; def.stun = 0; def.vx = att ? att.dir * 230 : -def.dir * 200; def.vy = -160; def.y = Math.min(def.y, -.01);
    S.state = 'ko'; S.koT = 0; S.slow = .35; S.winner = att || S.f1; S.loser = def; S.hitstop = Math.max(S.hitstop, .14);
    emit(S, { type: 'ko', sfx: 'ko', shake: 16 });
  }
  function endByTime(S) {
    const a = S.f1, b = S.f2;
    if (Math.abs(a.hp - b.hp) < .5) { S.state = 'ko'; S.koT = 0; S.draw = true; S.winner = null; return; }
    const w = a.hp > b.hp ? a : b, l = w === a ? b : a;
    startKO(S, l, w); l.hp = Math.max(1, l.hp); S.timeout = true;
  }

  /* ---------- luchadores ---------- */
  function applyInput(f, raw) {
    const i = cleanInput(raw);
    f.inp = { left: i.left, right: i.right, block: i.block };
    if (i.jump > 0) f.buf.jump = i.jump;
    if (i.punch > 0) f.buf.punch = i.punch;
    if (i.kick > 0) f.buf.kick = i.kick;
    if (i.special > 0) f.buf.special = i.special;
  }
  /* provider(f, o, S, dt) -> entrada. Solo se consulta cuando el luchador PUEDE actuar. */
  function updateFighter(S, f, o, dt, canAct, provider) {
    f.st += dt; f.flash = Math.max(0, f.flash - dt); f.spCd = Math.max(0, f.spCd - dt);
    for (const k in f.buf) f.buf[k] = Math.max(0, f.buf[k] - dt);
    if (f.comboT > 0) { f.comboT -= dt; if (f.comboT <= 0) f.combo = 0; }
    const grounded = f.y >= 0;
    if (f.state === 'ko') {
      f.vx *= Math.exp(-dt * 3.2);
      const minX = 250, maxX = W - 250; if (f.st > .5) f.x += (clamp(f.x, minX, maxX) - f.x) * Math.min(1, dt * 4);
    } else if (f.state === 'hit') {
      f.stun -= dt; f.vx *= Math.exp(-dt * 7);
      if (f.stun <= 0) { f.state = f.y < 0 ? 'jump' : 'idle'; f.st = 0; f.heavy = false; }
    } else if (f.state === 'atk') {
      updateAttack(S, f, dt);
    } else if (f.state === 'win') {
      f.vx *= Math.exp(-dt * 8);
    } else if (canAct) {
      applyInput(f, provider ? provider(f, o, S, dt) : null);
      const I = f.inp;
      if (I.block && grounded) { f.state = 'block'; f.vx *= Math.exp(-dt * 14); }
      else {
        const mv = (I.right ? 1 : 0) - (I.left ? 1 : 0);
        if (grounded) {
          if (mv) { f.vx = lerp(f.vx, mv * f.spd, 1 - Math.exp(-dt * 16)); f.state = 'walk'; f.walkPh += dt * f.ch.walk.rate * (mv * f.dir > 0 ? 1 : -1) * (f.spd / 230); }
          else { f.vx *= Math.exp(-dt * 14); f.state = 'idle'; }
        } else { f.vx = lerp(f.vx, mv * f.spd * .9, 1 - Math.exp(-dt * 3)); f.state = 'jump'; }
      }
      if (grounded && f.buf.jump > 0 && !I.block) { f.vy = -f.jv; f.y = -.01; f.buf.jump = 0; f.state = 'jump'; emit(S, { type: 'jump', sfx: 'jump', x: f.x }); }
      if (f.buf.special > 0 && (f.spCd <= 0 || S.mode === 'training')) startAtk(S, f, 'special');
      else if (f.buf.kick > 0) startAtk(S, f, 'kick');
      else if (f.buf.punch > 0) startAtk(S, f, 'punch');
      if (f.state !== 'atk' && o) { const dx = o.x - f.x; if (Math.abs(dx) > 8) f.dir = dx > 0 ? 1 : -1; }
    } else {
      f.vx *= Math.exp(-dt * 10);
      if (f.state !== 'jump') f.state = 'idle';
      if (o && f.state !== 'win') { const dx = o.x - f.x; if (Math.abs(dx) > 8) f.dir = dx > 0 ? 1 : -1; }
    }
    /* física */
    f.x += f.vx * dt;
    if (f.y < 0 || f.vy < 0) {
      f.vy += GRAV * dt; f.y += f.vy * dt;
      if (f.y >= 0) { if (f.vy > 300) emit(S, { type: 'land', sfx: 'land', x: f.x }); f.y = 0; f.vy = 0; if (f.state === 'jump') { f.state = 'idle'; f.st = 0; } }
    }
    f.x = clamp(f.x, ARENA_L, ARENA_R);
    f.fight = S.state === 'fight' || S.state === 'intro';
  }
  function separate(a, b) {
    if (!a || !b || a.state === 'ko' || b.state === 'ko') return;
    const dx = b.x - a.x;
    if (Math.abs(dx) < 46 && a.y > -90 && b.y > -90) { const p = (46 - Math.abs(dx)) / 2, s = dx === 0 ? 1 : Math.sign(dx); a.x -= s * p; b.x += s * p; a.x = clamp(a.x, ARENA_L, ARENA_R); b.x = clamp(b.x, ARENA_L, ARENA_R); }
  }

  /* ---------- un paso de simulación ----------
     p1, p2: proveedores de entrada (función) o null. dt en segundos (local: tiempo real; online: TICK).
     Devuelve { frozen, real, fdt, ko }: frozen = hitstop (nada se movió); fdt = dt efectivo (con cámara lenta)
     que la capa visual usa para suavizar poses y efectos; ko = se ejecutó el bloque de KO. */
  function step(S, p1, p2, dt) {
    S.events = [];
    S.t += dt;
    if (S.hitstop > 0) { S.hitstop -= dt; return { frozen: true, real: dt, fdt: dt * .2, ko: false }; }
    const real = dt;
    dt *= S.slow;
    const training = S.mode === 'training', f1 = S.f1, f2 = S.f2;
    S.stT += real;
    if (S.state === 'intro') {
      const len = training ? .9 : 2.7;
      if (!S.fightSfx && S.stT > len - .8 && !training) { S.fightSfx = true; emit(S, { type: 'fightCall', sfx: 'fight' }); }
      if (S.stT >= len) { S.state = 'fight'; S.stT = 0; }
    }
    const canAct = S.state === 'fight';
    if (S.state === 'fight' && !training) {
      S.timer -= dt; if (S.timer <= 0) { S.timer = 0; endByTime(S); }
    }
    updateFighter(S, f1, training ? { x: S.bag.x } : f2, dt, canAct, p1);
    if (f2) updateFighter(S, f2, f1, dt, canAct, p2);
    if (training) {
      const B = S.bag, dx = f1.x - B.x;
      if (Math.abs(dx) < 52 && f1.y > -150) { f1.x = B.x + sgn(dx) * 52; f1.x = clamp(f1.x, ARENA_L, ARENA_R); }
      B.d.t += dt; B.flash = Math.max(0, B.flash - dt);
      if (B.comboT > 0) { B.comboT -= dt; if (B.comboT <= 0) B.combo = 0; }
      if (S.state === 'fight') resolveHits(S, f1, 'bag');
    } else {
      separate(f1, f2);
      if (S.state === 'fight') {
        /* el que golpea primero en el mismo cuadro tiene prioridad aleatoria (con semilla) para evitar sesgos */
        if (S.rng() < .5) { resolveHits(S, f1, f2); resolveHits(S, f2, f1); } else { resolveHits(S, f2, f1); resolveHits(S, f1, f2); }
      }
    }
    let ko = false;
    if (S.state === 'ko') {
      ko = true;
      S.koT += real;
      if (S.koT > 1.2 && S.slow < 1) S.slow = Math.min(1, S.slow + real * 1.2);
      if (S.winner && S.koT > 1.4 && S.winner.state !== 'win') { S.winner.atk = null; S.winner.state = 'win'; S.winner.st = 0; emit(S, { type: 'win', sfx: 'win' }); }
      if (S.koT > 3.6 && !S.resultShown) { S.resultShown = true; S.state = 'result'; emit(S, { type: 'result' }); }
    }
    return { frozen: false, real, fdt: dt, ko };
  }

  /* ---------- resultado oficial (solo lo produce la simulación) ---------- */
  function result(S) {
    if (S.state !== 'ko' && S.state !== 'result') return null;
    const slot = S.draw ? null : (S.winner === S.f1 ? 0 : 1);
    return {
      winner: slot, draw: !!S.draw, timeout: !!S.timeout, ko: !S.draw && !S.timeout,
      hp: [S.f1.hp, S.f2 ? S.f2.hp : 0], maxCombo: [S.f1.maxCombo || 0, S.f2 ? (S.f2.maxCombo || 0) : 0], chars: [S.f1.id, S.f2 ? S.f2.id : null]
    };
  }

  /* ---------- huella (hash) del estado de simulación ---------- */
  const _dv = new DataView(new ArrayBuffer(8));
  function hash(S) {
    let h = 0x811c9dc5 | 0;
    const byte = b => { h ^= b & 255; h = Math.imul(h, 16777619); };
    const num = v => { _dv.setFloat64(0, +v || 0); for (let i = 0; i < 8; i++) byte(_dv.getUint8(i)); };
    const str = s => { s = String(s); for (let i = 0; i < s.length; i++) byte(s.charCodeAt(i)); byte(0); };
    const fighter = f => {
      if (!f) { byte(0); return; }
      byte(1); str(f.id); str(f.state);
      for (const k of ['x', 'y', 'vx', 'vy', 'dir', 'hp', 'st', 'stun', 'spCd', 'flash', 'combo', 'comboT', 'maxCombo', 'walkPh']) num(f[k]);
      byte(f.heavy ? 1 : 0); byte(f.fight ? 1 : 0);
      for (const k of ['punch', 'kick', 'special', 'jump']) num(f.buf[k]);
      byte(f.inp && f.inp.left ? 1 : 0); byte(f.inp && f.inp.right ? 1 : 0); byte(f.inp && f.inp.block ? 1 : 0);
      if (f.atk) { byte(1); str(f.atk.kind); for (const k of ['t', 'su', 'ac', 'rc', 'idx']) num(f.atk[k]); byte(f.atk.hit ? 1 : 0); byte(f.atk.lunged ? 1 : 0); } else byte(0);
    };
    str(S.state);
    for (const k of ['t', 'stT', 'timer', 'hitstop', 'slow', 'koT', 'rn']) num(S[k]);
    byte(S.draw ? 1 : 0); byte(S.timeout ? 1 : 0); byte(S.resultShown ? 1 : 0); byte(S.fightSfx ? 1 : 0);
    byte(S.winner ? (S.winner === S.f1 ? 1 : 2) : 0); byte(S.loser ? (S.loser === S.f1 ? 1 : 2) : 0);
    fighter(S.f1); fighter(S.f2);
    if (S.bag) { const B = S.bag; byte(1); for (const k of ['x', 'hits', 'total', 'last', 'combo', 'comboT', 'maxCombo', 'flash']) num(B[k]); for (const k of ['t', 'amp', 'y', 'side']) num(B.d[k]); } else byte(0);
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  /* ---------- repetición con pasos fijos (servidor / pruebas) ----------
     log: lista de [byteJ1, byteJ2] por tick. Devuelve { S, result, hash, ticks }. */
  function replay(cfg, log, opts) {
    opts = opts || {};
    const S = create(cfg, opts);
    let i = 0;
    const p1 = byteProvider(() => (log[i] || [0, 0])[0]), p2 = byteProvider(() => (log[i] || [0, 0])[1]);
    const max = opts.maxTicks || log.length;
    for (; i < max && S.state !== 'result'; i++) step(S, p1, S.f2 ? p2 : null, TICK);
    return { S, result: result(S), hash: hash(S), ticks: i };
  }

  const api = { TICK, DIFFS, ONLINE_DIF, GRAV, ARENA_L, ARENA_R, GROUND, W, BIT, setData, derive, create, step, resetBag, result, hash, replay,
    cleanInput, encodeInput, decodeInput, byteProvider, hitbox, hurtbox, mulberry32 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Sim = api;
})(typeof window !== 'undefined' ? window : globalThis);
