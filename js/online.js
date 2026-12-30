'use strict';
/* UNIWARS · multijugador · invitaciones (Etapa 3).
   Solo gestiona retos: enviar, aceptar, rechazar, cancelar. Todas las reglas y los límites
   diarios los aplica Supabase (ver auth.js). La sala de combate online llega en etapas posteriores.
   El botón del menú solo aparece si el multijugador está activado en el servidor. */
const Online = (() => {
  const E = id => document.getElementById(id);
  const POLL_MS = 4000;
  const MSG = {
    ONLINE_DISABLED: 'EL MULTIJUGADOR NO ESTÁ DISPONIBLE POR AHORA',
    DAILY_LIMIT: 'Se alcanzó el límite diario de partidas multijugador. Vuelve mañana'.toUpperCase(),
    PLAYER_LIMIT: 'ALCANZASTE TU LÍMITE DIARIO DE PARTIDAS ONLINE. VUELVE MAÑANA',
    TARGET_LIMIT: 'ESE JUGADOR YA ALCANZÓ SU LÍMITE DIARIO DE PARTIDAS ONLINE',
    PAIR_LIMIT: 'YA JUGARON EL MÁXIMO DE PARTIDAS HOY ENTRE USTEDES. VUELVAN MAÑANA',
    DUPLICATE_INVITE: 'YA HAY UN RETO PENDIENTE ENTRE USTEDES DOS',
    TOO_MANY_PENDING: 'TIENES DEMASIADOS RETOS PENDIENTES. ESPERA O CANCELA ALGUNO',
    TOO_FAST: 'DEMASIADO RÁPIDO. ESPERA UNOS SEGUNDOS E INTÉNTALO DE NUEVO',
    SELF_INVITE: 'NO PUEDES RETARTE A TI MISMO',
    USER_NOT_FOUND: 'NO EXISTE ESE JUGADOR',
    BAD_USERNAME: 'ESCRIBE UN NOMBRE VÁLIDO (3 A 16 CARACTERES: LETRAS, NÚMEROS O _)',
    BAD_STAGE: 'ELIGE UNA ARENA VÁLIDA',
    NOT_FOUND: 'ESE RETO YA NO EXISTE',
    NOT_PENDING: 'ESE RETO YA NO ESTÁ PENDIENTE',
    NOT_AUTHENTICATED: 'INICIA SESIÓN PARA JUGAR ONLINE',
    NETWORK: 'SIN CONEXIÓN CON EL SERVIDOR. INTÉNTALO DE NUEVO',
    FAILED: 'NO SE PUDO COMPLETAR. INTÉNTALO DE NUEVO',
    NEED_NAME: 'ESCRIBE EL NOMBRE DEL JUGADOR A RETAR',
    NEED_STAGE: 'ELIGE UNA ARENA PARA EL COMBATE'
  };
  const msg = code => MSG[code] || MSG.FAILED;
  let st = { available: false, reason: 'ONLINE_DISABLED' }, stage = null, list = [], seq = 0, timer = 0, tick = 0;
  let busy = false, pick = null, pickChar = null, serverSkew = 0, sticky = false;   // sticky: el aviso actual lo puso el sondeo (límite / sin conexión)

  const isOpen = () => typeof App !== 'undefined' && App.screen === 'online';
  const setStatus = (t, bad) => { const el = E('olStatus'); el.textContent = t || ''; el.classList.toggle('bad', !!bad); };

  /* ---------- botón del menú: solo si el servidor tiene el multijugador activado ---------- */
  function showButton() {
    const on = !!st && st.reason !== 'ONLINE_DISABLED' && !st.unknown;
    E('btnOnline').hidden = !on;
    document.querySelector('#menu .menuBtns').classList.toggle('five', on);
  }
  async function refreshStatus() {
    const r = await Auth.onlineStatus();
    if (r.ok) { st = { available: r.available, reason: r.reason }; }
    else st = { available: false, reason: 'ONLINE_DISABLED', unknown: true };   // ante la duda, oculto
    showButton();
    return r;
  }
  function preload() { refreshStatus(); }
  function reset() {
    clearTimeout(timer); clearInterval(tick); seq++; busy = false; list = []; pick = null; stage = null;
    st = { available: false, reason: 'ONLINE_DISABLED' };
    const b = E('btnOnline'); if (b) b.hidden = true;
    const mb = document.querySelector('#menu .menuBtns'); if (mb) mb.classList.remove('five');
    ov('olCharModal', false);
    const n = E('olName'); if (n) n.value = '';
    setStatus('');
  }

  /* ---------- lista de retos ---------- */
  const stageName = id => (typeof STAGES !== 'undefined' && STAGES[id] && STAGES[id].name) || String(id || '').toUpperCase();
  function left(it) {
    return Math.max(0, Math.ceil((new Date(it.expires_at).getTime() - (Date.now() + serverSkew)) / 1000));
  }
  function mkBtn(label, dark, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn sm' + (dark ? ' dark' : '');
    const sp = document.createElement('span'); sp.textContent = label; b.appendChild(sp);
    b.addEventListener('click', () => { SFX.init(); SFX.play('click'); fn(b); });
    return b;
  }
  function renderList() {
    const box = E('olList'); box.textContent = '';
    if (!list.length) { const e = document.createElement('div'); e.className = 'olEmpty'; e.textContent = 'NO TIENES RETOS PENDIENTES'; box.appendChild(e); return; }
    for (const it of list) {
      const row = document.createElement('div'); row.className = 'olItem ' + (it.direction === 'in' ? 'in' : 'out');
      row.dataset.id = it.invite_id;
      const info = document.createElement('div'); info.className = 'olInfo';
      const who = document.createElement('b');
      who.textContent = (it.direction === 'in' ? 'RETO DE ' : 'RETO A ') + String(it.other_username || '').toUpperCase();
      const sub = document.createElement('span');
      const arena = 'ARENA: ' + stageName(it.stage);
      if (it.status === 'accepted') sub.textContent = arena + ' · ACEPTADO · ' + (it.match_status === 'playing' ? 'EN JUEGO' : 'SALA EN ESPERA');
      else { sub.textContent = arena + ' · EXPIRA EN '; const t = document.createElement('i'); t.className = 'olT'; t.textContent = left(it) + ' S'; sub.appendChild(t); }
      info.appendChild(who); info.appendChild(sub); row.appendChild(info);
      const acts = document.createElement('div'); acts.className = 'olActs';
      if (it.status === 'pending') {
        if (it.direction === 'in') {
          acts.appendChild(mkBtn('ACEPTAR', false, () => openPick(it)));
          acts.appendChild(mkBtn('RECHAZAR', true, () => respond(it, false)));
        } else acts.appendChild(mkBtn('CANCELAR', true, () => cancel(it)));
      }
      row.appendChild(acts); box.appendChild(row);
    }
  }
  function tickTimes() {
    if (!isOpen()) return;
    let expired = false;
    for (const row of E('olList').querySelectorAll('.olItem')) {
      const it = list.find(x => x.invite_id === row.dataset.id); const t = row.querySelector('.olT');
      if (!it || !t) continue;
      const l = left(it); t.textContent = l + ' S'; if (l <= 0) expired = true;
    }
    if (expired) { list = list.filter(it => it.status !== 'pending' || left(it) > 0); renderList(); }
  }

  /* ---------- sondeo (cada 4 s mientras la pantalla está abierta y visible) ---------- */
  async function refresh(quiet) {
    const my = ++seq;
    const [s, r] = await Promise.all([Auth.onlineStatus(), Auth.onlineInvites()]);
    if (my !== seq || !isOpen()) return;
    if (s.ok) { st = { available: s.available, reason: s.reason }; showButton(); }
    if (r.ok) { list = r.list; renderList(); }
    if (!r.ok || !s.ok) { sticky = true; setStatus(msg((r.ok ? s : r).error), true); }
    else applyStatusLine();
  }
  function applyStatusLine() {
    E('olGo').disabled = !st.available || busy;
    if (st.reason === 'ONLINE_DISABLED' || st.reason === 'DAILY_LIMIT' || st.reason === 'PLAYER_LIMIT') { sticky = true; setStatus(msg(st.reason), true); }
    else if (sticky) { sticky = false; setStatus(''); }
  }
  function loop() {
    clearTimeout(timer);
    if (!isOpen()) return;
    timer = setTimeout(async () => { if (!document.hidden) await refresh(true); loop(); }, POLL_MS);
  }
  function open() {
    if (E('btnOnline').hidden) return;
    go('online', () => {
      sticky = false; setStatus(''); E('olName').value = ''; list = []; renderList(); buildStages(); applyStatusLine();
      refresh(false); loop();
      clearInterval(tick); tick = setInterval(tickTimes, 1000);
    });
  }
  function close() {
    clearTimeout(timer); clearInterval(tick); seq++; ov('olCharModal', false); go('menu');
  }

  /* ---------- arenas ---------- */
  function buildStages() {
    const box = E('olStages'); box.textContent = '';
    for (const id of Object.keys(STAGES)) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id;
      b.textContent = stageName(id); b.className = id === stage ? 'on' : '';
      b.addEventListener('click', () => { SFX.init(); SFX.play('click'); stage = id; for (const x of box.children) x.classList.toggle('on', x.dataset.id === id); });
      box.appendChild(b);
    }
  }

  /* ---------- acciones ---------- */
  async function send() {
    if (busy) return;
    const name = E('olName').value.trim();
    if (!name) return setStatus(msg('NEED_NAME'), true);
    if (!stage) return setStatus(msg('NEED_STAGE'), true);
    const me = Auth.user();
    if (me && name.toLowerCase() === me.username.toLowerCase()) return setStatus(msg('SELF_INVITE'), true);
    busy = true; E('olGo').disabled = true; setStatus('ENVIANDO RETO…');
    const r = await Auth.onlineSend(name, stage);
    busy = false;
    if (!isOpen()) return;
    if (!r.ok) { E('olGo').disabled = !st.available; return setStatus(msg(r.error), true); }
    E('olName').value = ''; E('olGo').disabled = !st.available;
    setStatus('RETO ENVIADO A ' + name.toUpperCase() + '. EXPIRA EN 2 MINUTOS');
    refresh(true);
  }
  async function respond(it, accept, char) {
    if (busy) return { ok: false };
    busy = true; setStatus(accept ? 'ACEPTANDO…' : 'RECHAZANDO…');
    const r = await Auth.onlineRespond(it.invite_id, accept);
    busy = false;
    if (!isOpen()) return r;
    if (!r.ok) { setStatus(msg(r.error), true); refresh(true); return r; }
    if (r.result === 'expired') setStatus('ESE RETO YA EXPIRÓ');
    else if (r.result === 'declined') setStatus('RETO RECHAZADO');
    else if (r.result === 'accepted') {
      try { sessionStorage.setItem('uw_online_char', JSON.stringify({ matchId: r.matchId, char })); } catch (e) { /* opcional */ }
      setStatus('RETO ACEPTADO · ' + (CHARS[char] ? CHARS[char].name : '') + ' ELEGIDO. LA SALA DE COMBATE ONLINE LLEGARÁ EN UNA ETAPA POSTERIOR');
    }
    refresh(true);
    return r;
  }
  async function cancel(it) {
    if (busy) return; busy = true; setStatus('CANCELANDO…');
    const r = await Auth.onlineCancel(it.invite_id); busy = false;
    if (!isOpen()) return;
    setStatus(r.ok ? 'RETO CANCELADO' : msg(r.error), !r.ok); refresh(true);
  }

  /* ---------- el invitado elige su personaje al aceptar ---------- */
  function openPick(it) {
    pick = it; pickChar = null;
    E('olCharSub').textContent = 'RETO DE ' + String(it.other_username).toUpperCase() + ' · ARENA: ' + stageName(it.stage);
    E('olCharErr').textContent = ''; E('olCharOk').disabled = true;
    const box = E('olChars'); box.textContent = '';
    for (const id of CHAR_ORDER) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id;
      const n = document.createElement('b'); n.textContent = CHARS[id].name;
      const a = document.createElement('span'); a.textContent = CHARS[id].animal;
      b.appendChild(n); b.appendChild(a);
      b.addEventListener('click', () => { SFX.play('click'); pickChar = id; for (const x of box.children) x.classList.toggle('on', x.dataset.id === id); E('olCharOk').disabled = false; });
      box.appendChild(b);
    }
    ov('olCharModal', true);
  }
  async function confirmPick() {
    if (!pick || !pickChar || busy) return;
    const it = pick, ch = pickChar;
    ov('olCharModal', false);
    await respond(it, true, ch);
    pick = null;
  }

  function bind() {
    E('btnOnline').addEventListener('click', () => { SFX.init(); SFX.play('click'); open(); });
    E('olBack').addEventListener('click', () => { SFX.play('click'); close(); });
    E('olGo').addEventListener('click', () => { SFX.init(); SFX.play('click'); send(); });
    E('olName').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^A-Za-z0-9_]/g, '').slice(0, 16); });
    E('olName').addEventListener('keydown', e => { if (e.code === 'Enter') { SFX.init(); send(); } });
    E('olCharOk').addEventListener('click', () => { SFX.play('click'); confirmPick(); });
    E('olCharNo').addEventListener('click', () => { SFX.play('click'); pick = null; ov('olCharModal', false); });
  }

  /* Para la sala online (etapas posteriores): personaje que el invitado eligió al aceptar. */
  function charFor(matchId) {
    try { const o = JSON.parse(sessionStorage.getItem('uw_online_char') || 'null'); return o && o.matchId === matchId && CHARS[o.char] ? o.char : null; } catch (e) { return null; }
  }

  return { bind, preload, reset, open, charFor };
})();
