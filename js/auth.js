'use strict';
/* UNIWARS · cuentas con Supabase Auth: nombre de usuario + PIN de 6 dígitos.
   El correo interno (nombre@dominio) es un identificador ficticio: NO hay recuperación por correo. */
const Auth = (() => {
  const CFG = window.UNIWARS_CONFIG || {};
  const NAME_RE = /^[A-Za-z0-9_]{3,16}$/, PIN_RE = /^\d{6}$/;
  const RESERVED = ['admin', 'administrador', 'root', 'system', 'sistema', 'moderator', 'moderador', 'uniwars', 'cpu', 'soporte', 'support', 'staff', 'null', 'undefined', 'claude'];
  const CHARS_OK = ['jake', 'payton', 'ramses', 'lee', 'kukulkan', 'raj'];
  const STAGES_OK = ['bosque', 'casa', 'burger', 'playa', 'piramide'];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const MSG = {
    NAME_INVALID: 'EL NOMBRE DEBE TENER DE 3 A 16 CARACTERES: LETRAS, NÚMEROS O _',
    NAME_RESERVED: 'ESE NOMBRE ESTÁ RESERVADO. ELIGE OTRO',
    PIN_INVALID: 'EL PIN DEBE TENER EXACTAMENTE 6 DÍGITOS',
    PIN_MISMATCH: 'LOS DOS PIN NO COINCIDEN',
    NAME_TAKEN: 'ESE NOMBRE YA ESTÁ EN USO. ELIGE OTRO',
    BAD_CREDENTIALS: 'NOMBRE O PIN INCORRECTO',
    LOCKED: 'DEMASIADOS INTENTOS FALLIDOS. ESPERA {s} SEGUNDOS',
    RATE: 'DEMASIADOS INTENTOS DESDE ESTA CONEXIÓN. ESPERA UNOS MINUTOS',
    NETWORK: 'SIN CONEXIÓN CON EL SERVIDOR. REVISA TU INTERNET E INTÉNTALO DE NUEVO',
    DOMAIN: 'EL SERVIDOR RECHAZÓ LA CUENTA (CONFIGURACIÓN). AVISA AL ADMINISTRADOR',
    NO_PROFILE: 'LA CUENTA NO TIENE PERFIL. INTÉNTALO DE NUEVO',
    UNKNOWN: 'NO SE PUDO COMPLETAR. INTÉNTALO DE NUEVO',
    NOT_FOUND: 'NO EXISTE ESE JUGADOR',
    NOT_AUTHENTICATED: 'INICIA SESIÓN PARA VER PERFILES',
    BAD_USERNAME: 'ESCRIBE UN NOMBRE VÁLIDO (3 A 16 CARACTERES: LETRAS, NÚMEROS O _)',
    BAD_QUERY: 'ESCRIBE DE 1 A 16 LETRAS, NÚMEROS O _',
    BAD_BIO: 'LA DESCRIPCIÓN PUEDE TENER COMO MÁXIMO 160 CARACTERES',
    TOO_FAST: 'DEMASIADO RÁPIDO. ESPERA UNOS SEGUNDOS E INTÉNTALO DE NUEVO',
    BAD_AVATAR: 'LA FOTO NO ES VÁLIDA. ELIGE OTRA',
    AVATAR_NOT_FOUND: 'LA FOTO NO SE SUBIÓ BIEN. INTÉNTALO DE NUEVO',
    UPLOAD_FAILED: 'NO SE PUDO SUBIR LA FOTO. INTÉNTALO DE NUEVO',
    IMG_TOO_BIG: 'LA FOTO ES DEMASIADO GRANDE (MÁXIMO 512 KB)'
  };
  const fail = (code, extra) => Object.assign({ ok: false, code, msg: (MSG[code] || MSG.UNKNOWN).replace('{s}', extra && extra.wait ? Math.ceil(extra.wait / 1000) : '') }, extra || {});

  let sb = null, me = null, stats = null, onStats = null, mine = null;
  const urlCache = new Map();

  /* ---------- almacenamiento seguro (puede no existir) ---------- */
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };

  function client() {
    if (sb) return sb;
    if (!window.supabase || !CFG.url || !CFG.key || !CFG.emailDomain) throw new Error('CONFIG');
    sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'uniwars-auth' } });
    return sb;
  }
  const emailFor = name => name.toLowerCase() + '@' + CFG.emailDomain;
  const validName = n => NAME_RE.test(n || '');
  const validPin = p => PIN_RE.test(p || '');
  const isNet = e => !!e && (e.name === 'AuthRetryableFetchError' || e.status === 0 || /fetch|network|failed to load|load failed/i.test(e.message || ''));

  /* ---------- límite de intentos de PIN (en este navegador) ----------
     Frena la adivinación repetida. El servidor además limita por IP (Supabase > Authentication > Rate Limits). */
  const FKEY = 'uniwars-fails';
  const loadFails = () => { try { const a = JSON.parse(lsGet(FKEY) || '[]'); return Array.isArray(a) ? a.filter(x => Date.now() - x[0] < 15 * 60e3) : []; } catch (e) { return []; } };
  function lockLeft(name) {
    const now = Date.now(), f = loadFails(), mine = f.filter(x => x[1] === name);
    let wait = 0;
    if (mine.length >= 5) { const last = mine[mine.length - 1][0]; wait = Math.max(wait, last + Math.min(30e3 * Math.pow(2, mine.length - 5), 15 * 60e3) - now); }
    const recent = f.filter(x => now - x[0] < 10 * 60e3);
    if (recent.length >= 12) { wait = Math.max(wait, recent[recent.length - 1][0] + 120e3 - now); }
    return Math.max(0, wait);
  }
  const addFail = name => { const f = loadFails(); f.push([Date.now(), name]); lsSet(FKEY, JSON.stringify(f.slice(-40))); };
  const clearFails = name => lsSet(FKEY, JSON.stringify(loadFails().filter(x => x[1] !== name)));

  /* ---------- perfil y estadísticas ---------- */
  async function loadProfile(uid) {
    const { data, error } = await client().from('profiles').select('id,username').eq('id', uid).maybeSingle();
    if (error) return { net: isNet(error) || error.status >= 500, me: null };
    return { net: false, me: data ? { id: data.id, username: data.username } : null };
  }
  async function refreshStats() {
    if (!me) return null;
    const { data } = await client().from('player_stats').select('*').eq('user_id', me.id).maybeSingle();
    if (data) { stats = data; if (onStats) onStats(stats); }
    return stats;
  }

  /* ---------- sesión ---------- */
  /* Si el servidor tarda demasiado (red caída), se muestra la pantalla de reintento sin cerrar la sesión. */
  function restore() {
    return Promise.race([restoreNow(), sleep(9000).then(() => ({ state: 'offline' }))]);
  }
  async function restoreNow() {
    try {
      const c = client();
      const { data, error } = await c.auth.getSession();
      if (error) return { state: isNet(error) ? 'offline' : 'out' };
      if (!data.session) return { state: 'out' };
      const p = await loadProfile(data.session.user.id);
      if (p.net) return { state: 'offline' };
      if (!p.me) { await c.auth.signOut({ scope: 'local' }); return { state: 'out' }; }
      me = p.me; await refreshStats();
      return { state: 'in', me };
    } catch (e) { return { state: 'offline' }; }
  }

  function mapAuthError(err, ctx) {
    if (!err) return fail('UNKNOWN');
    const c = err.code || '', m = err.message || '', s = err.status;
    if (isNet(err)) return fail('NETWORK');
    if (c === 'email_address_invalid') return fail('DOMAIN');
    if (c === 'over_request_rate_limit' || c === 'over_email_send_rate_limit' || s === 429) return fail('RATE');
    if (c === 'user_already_exists' || /already registered/i.test(m)) return fail('NAME_TAKEN');
    if (ctx === 'signup' && (s === 500 || /database error/i.test(m))) return fail('NAME_TAKEN');
    if (c === 'invalid_credentials' || /invalid login/i.test(m)) return fail('BAD_CREDENTIALS');
    return fail('UNKNOWN');
  }

  async function finishLogin(user) {
    const p = await loadProfile(user.id);
    if (p.net) return fail('NETWORK');
    if (!p.me) { await client().auth.signOut({ scope: 'local' }); return fail('NO_PROFILE'); }
    me = p.me; await refreshStats();
    return { ok: true, me };
  }

  async function signUp(name, pin, pin2) {
    name = (name || '').trim();
    if (!validName(name)) return fail('NAME_INVALID');
    if (RESERVED.includes(name.toLowerCase())) return fail('NAME_RESERVED');
    if (!validPin(pin)) return fail('PIN_INVALID');
    if (pin !== pin2) return fail('PIN_MISMATCH');
    try {
      const c = client();
      const av = await c.rpc('username_available', { p_username: name });
      if (av.error) return mapAuthError(av.error, 'rpc');
      if (av.data === false) return fail('NAME_TAKEN');
      const r = await c.auth.signUp({ email: emailFor(name), password: pin, options: { data: { username: name } } });
      if (r.error) return mapAuthError(r.error, 'signup');
      let user = r.data && r.data.user;
      if (!r.data.session) {                       // por si "Confirm email" estuviera activo
        const s = await c.auth.signInWithPassword({ email: emailFor(name), password: pin });
        if (s.error) return mapAuthError(s.error, 'login');
        user = s.data.user;
      }
      return await finishLogin(user);
    } catch (e) { return fail(isNet(e) ? 'NETWORK' : 'UNKNOWN'); }
  }

  async function signIn(name, pin) {
    name = (name || '').trim();
    if (!validName(name)) return fail('BAD_CREDENTIALS');
    if (!validPin(pin)) return fail('PIN_INVALID');
    const wait = lockLeft(name.toLowerCase());
    if (wait > 0) return fail('LOCKED', { wait });
    try {
      const r = await client().auth.signInWithPassword({ email: emailFor(name), password: pin });
      if (r.error) {
        const f = mapAuthError(r.error, 'login');
        if (f.code === 'BAD_CREDENTIALS') {
          addFail(name.toLowerCase());
          const w2 = lockLeft(name.toLowerCase()); if (w2 > 0) return fail('LOCKED', { wait: w2 });
        }
        return f;
      }
      clearFails(name.toLowerCase());
      return await finishLogin(r.data.user);
    } catch (e) { return fail(isNet(e) ? 'NETWORK' : 'UNKNOWN'); }
  }

  async function signOut() {
    try { await client().auth.signOut({ scope: 'local' }); } catch (e) { /* aun así se limpia lo local */ }
    me = null; stats = null; mine = null; urlCache.clear(); trainingReady = false;
  }

  /* ---------- estadísticas: llamadas en segundo plano, nunca bloquean el juego ---------- */
  let queue = Promise.resolve();
  async function rpc(name, args, retryFast) {
    for (let i = 0; i < 3; i++) {
      try {
        const { error } = args ? await client().rpc(name, args) : await client().rpc(name);
        if (!error) return { ok: true };
        if (retryFast && /TOO_FAST/.test(error.message || '') && i < 2) { await sleep(16000); continue; }   // 15 s mínimos entre combates
        return { ok: false, error: error.message || '' };
      } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    }
    return { ok: false, error: 'TOO_FAST' };
  }
  const clampInt = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));

  function recordMatch(info) {
    if (!me || !info) return Promise.resolve({ ok: false, error: 'NO_SESSION' });
    const result = info.result, ch = info.char, st = info.stage;
    if (!['win', 'loss', 'draw'].includes(result) || !CHARS_OK.includes(ch) || !STAGES_OK.includes(st)) return Promise.resolve({ ok: false, error: 'BAD_INPUT' });
    const args = { p_result: result, p_char: ch, p_stage: st, p_combo: clampInt(info.combo, 0, 60), p_ko: result === 'win' && !!info.ko };
    queue = queue.then(async () => { const r = await rpc('record_match', args, true); if (r.ok) await refreshStats(); return r; });
    return queue;
  }
  /* trainingReady: true si el servidor tiene una sesión de entrenamiento abierta (start_training respondió bien) */
  let trainingReady = false;
  function trainingStart() {
    if (!me) return Promise.resolve({ ok: false });
    queue = queue.then(async () => { const r = await rpc('start_training'); trainingReady = !!r.ok; return r; });
    return queue;
  }
  /* Al REANUDAR: solo abre sesión nueva si no hay una válida (p. ej. falló start_training al entrar).
     Si ya hay sesión NO se reinicia: reiniciarla rechazaría combos legítimos que cruzan una pausa. */
  function trainingResume() {
    if (!me || trainingReady) return Promise.resolve({ ok: true, skipped: true });
    return trainingStart();
  }
  function trainingEnd(combo) {
    if (!me) return Promise.resolve({ ok: false });
    const c = clampInt(combo, 0, 100);
    if (c <= 0 || (stats && c <= (stats.training_best_combo || 0))) return Promise.resolve({ ok: false, error: 'NO_IMPROVEMENT' });
    queue = queue.then(async () => { const r = await rpc('record_training', { p_combo: c }); if (/NO_TRAINING_SESSION/.test(r.error || '')) trainingReady = false; if (r.ok) await refreshStats(); return r; });
    return queue;
  }

  /* ---------- perfiles de jugador ----------
     Todo pasa por funciones del servidor (get_profile, search_profiles, update_profile) que exigen sesión.
     Las fotos viven en un bucket PRIVADO: se muestran con URLs firmadas que caducan. */
  const BUCKET = 'avatars';
  const profErr = e => {
    const m = String((e && e.message) || e || '');
    if (isNet(e) || /failed to fetch|network|load failed/i.test(m)) return fail('NETWORK');
    for (const k of ['TOO_FAST', 'BAD_BIO', 'BAD_AVATAR', 'AVATAR_NOT_FOUND', 'NOT_AUTHENTICATED', 'BAD_USERNAME', 'BAD_QUERY']) if (m.includes(k)) return fail(k);
    return fail('UNKNOWN');
  };
  async function avatarUrl(path) {
    if (!me || !path) return null;
    const c = urlCache.get(path);
    if (c && c.exp > Date.now()) return c.url;
    try {
      const { data, error } = await client().storage.from(BUCKET).createSignedUrl(path, 3600);
      if (error || !data || !data.signedUrl) return null;
      urlCache.set(path, { url: data.signedUrl, exp: Date.now() + 50 * 60e3 });
      return data.signedUrl;
    } catch (e) { return null; }
  }
  async function getProfile(name) {
    if (!me) return fail('NOT_AUTHENTICATED');
    if (!validName(name)) return fail('BAD_USERNAME');
    try {
      const { data, error } = await client().rpc('get_profile', { p_username: name });
      if (error) return profErr(error);
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) return fail('NOT_FOUND');
      const profile = Object.assign({}, row, { isMe: row.username.toLowerCase() === me.username.toLowerCase() });
      if (profile.isMe) mine = profile;
      return { ok: true, profile };
    } catch (e) { return profErr(e); }
  }
  const loadMine = () => me ? getProfile(me.username) : Promise.resolve(fail('NOT_AUTHENTICATED'));
  async function searchProfiles(q) {
    q = (q || '').trim();
    if (!me) return fail('NOT_AUTHENTICATED');
    if (!/^[A-Za-z0-9_]{1,16}$/.test(q)) return fail('BAD_QUERY');
    try {
      const { data, error } = await client().rpc('search_profiles', { p_query: q });
      if (error) return profErr(error);
      return { ok: true, list: Array.isArray(data) ? data : [] };
    } catch (e) { return profErr(e); }
  }
  /* Guarda descripción y (opcional) foto nueva ya procesada: img = { blob, mime, ext }. */
  async function saveProfile(bio, img) {
    if (!me) return fail('NOT_AUTHENTICATED');
    bio = String(bio == null ? '' : bio).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
    if (bio.length > 160) return fail('BAD_BIO');
    let path = null;
    try {
      const st = client().storage.from(BUCKET);
      if (img) {
        if (!img.blob || img.blob.size > 512 * 1024 || !/^(webp|jpg)$/.test(img.ext)) return fail('IMG_TOO_BIG');
        path = me.id + '/avatar-' + Date.now() + '.' + img.ext;
        const up = await st.upload(path, img.blob, { contentType: img.mime, upsert: false, cacheControl: '3600' });
        if (up.error) { path = null; return /exceed|too large|size|payload/i.test(up.error.message || '') ? fail('IMG_TOO_BIG') : (isNet(up.error) || /fetch|network/i.test(up.error.message || '') ? fail('NETWORK') : fail('UPLOAD_FAILED')); }
      }
      const { error } = await client().rpc('update_profile', { p_bio: bio, p_avatar_path: path });
      if (error) { if (path) { try { await st.remove([path]); } catch (e) { /* se limpiará después */ } } return profErr(error); }
      if (path) cleanupAvatars(path);
      return { ok: true };
    } catch (e) { return profErr(e); }
  }
  /* Borra las fotos anteriores del jugador (mantiene solo la actual). Si falla, no pasa nada. */
  async function cleanupAvatars(keep) {
    try {
      const st = client().storage.from(BUCKET);
      const { data } = await st.list(me.id, { limit: 20 });
      const old = (data || []).map(o => me.id + '/' + o.name).filter(x => x !== keep);
      if (old.length) await st.remove(old);
    } catch (e) { /* ignorar */ }
  }

  /* ---------- multijugador · invitaciones (Etapa 3) ----------
     Solo llama a las funciones online_* de Supabase. Los límites y las reglas se aplican en el servidor. */
  const OL_ERR = /(ONLINE_DISABLED|DAILY_LIMIT|PLAYER_LIMIT|TARGET_LIMIT|PAIR_LIMIT|DUPLICATE_INVITE|TOO_MANY_PENDING|TOO_FAST|SELF_INVITE|USER_NOT_FOUND|BAD_USERNAME|BAD_STAGE|NOT_FOUND|NOT_PENDING|BAD_PARAM|NOT_AUTHENTICATED)/;
  async function olCall(name, args) {
    if (!me) return { ok: false, error: 'NOT_AUTHENTICATED' };
    try {
      const { data, error } = args ? await client().rpc(name, args) : await client().rpc(name);
      if (error) {
        const m = OL_ERR.exec(error.message || '');
        return { ok: false, error: m ? m[1] : (isNet(error) || error.status >= 500 ? 'NETWORK' : 'FAILED') };
      }
      return { ok: true, data };
    } catch (e) { return { ok: false, error: 'NETWORK' }; }
  }
  const firstRow = d => Array.isArray(d) ? d[0] : d;
  async function onlineStatus() {
    const r = await olCall('online_status'); if (!r.ok) return r;
    const row = firstRow(r.data); if (!row) return { ok: false, error: 'FAILED' };
    return { ok: true, available: !!row.available, reason: row.reason || null };
  }
  async function onlineInvites() {
    const r = await olCall('online_my_invites'); if (!r.ok) return r;
    return { ok: true, list: Array.isArray(r.data) ? r.data : [] };
  }
  async function onlineSend(name, stage) {
    if (!validName(name)) return { ok: false, error: 'BAD_USERNAME' };
    if (!STAGES_OK.includes(stage)) return { ok: false, error: 'BAD_STAGE' };
    const r = await olCall('online_send_invite', { p_username: name, p_stage: stage });
    return r.ok ? { ok: true, id: r.data } : r;
  }
  async function onlineRespond(id, accept) {
    const r = await olCall('online_respond_invite', { p_invite_id: id, p_accept: !!accept });
    if (!r.ok) return r;
    const row = firstRow(r.data); if (!row) return { ok: false, error: 'FAILED' };
    return { ok: true, result: row.result, matchId: row.match_id || null };
  }
  const onlineCancel = id => olCall('online_cancel_invite', { p_invite_id: id });

  return {
    CFG, MSG, validName, validPin, emailFor, lockLeft,
    restore, signUp, signIn, signOut, refreshStats, recordMatch, trainingStart, trainingResume, trainingEnd,
    getProfile, loadMine, searchProfiles, saveProfile, avatarUrl, mine: () => mine,
    onlineStatus, onlineInvites, onlineSend, onlineRespond, onlineCancel,
    user: () => me, stats: () => stats, onStats: fn => { onStats = fn; }
  };
})();
