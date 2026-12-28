'use strict';
/* UNIWARS · perfiles de jugador: pantalla de perfil, edición, foto y búsqueda.
   Los datos viven en Supabase (ver auth.js). Aquí solo hay interfaz y procesado de imagen. */
const Profile = (() => {
  const MAX_IN = 5 * 1024 * 1024, OUT = 256, MAX_OUT = 512 * 1024;
  const IMGMSG = {
    IMG_TYPE: 'FORMATO NO VÁLIDO. USA UNA IMAGEN JPG, PNG O WEBP',
    IMG_BIG_IN: 'LA IMAGEN ORIGINAL PESA MÁS DE 5 MB. ELIGE OTRA',
    IMG_DECODE: 'NO SE PUDO LEER LA IMAGEN. ELIGE OTRA',
    IMG_HUGE: 'LA IMAGEN ES DEMASIADO GRANDE EN PÍXELES',
    IMG_FAIL: 'NO SE PUDO PREPARAR LA FOTO. PRUEBA CON OTRA'
  };
  let cur = null, favO = null, favF = null, favId = null, pending = null, busy = false, viewSeq = 0, searchT = 0, searchSeq = 0;

  /* ---------- imagen: validar tipo real, recortar a 256×256 y recomprimir (quita EXIF/GPS) ---------- */
  async function sniff(file) {
    const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'jpeg';
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'png';
    if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'webp';
    return null;
  }
  const toBlob = (cv, mime, q) => new Promise(res => { try { cv.toBlob(res, mime, q); } catch (e) { res(null); } });
  async function decode(file) {
    if (window.createImageBitmap) { try { return await createImageBitmap(file); } catch (e) { /* prueba con <img> */ } }
    return await new Promise((ok, no) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { URL.revokeObjectURL(u); ok(im); };
      im.onerror = () => { URL.revokeObjectURL(u); no(new Error('decode')); };
      im.src = u;
    });
  }
  async function processImage(file) {
    const fail = c => Object.assign(new Error(c), { code: c });
    if (!file) throw fail('IMG_DECODE');
    if (file.size > MAX_IN) throw fail('IMG_BIG_IN');
    if (!(await sniff(file))) throw fail('IMG_TYPE');
    let img;
    try { img = await decode(file); } catch (e) { throw fail('IMG_DECODE'); }
    const iw = img.width || img.naturalWidth, ih = img.height || img.naturalHeight;
    if (!iw || !ih) throw fail('IMG_DECODE');
    if (iw * ih > 50e6) throw fail('IMG_HUGE');
    const cv = document.createElement('canvas'); cv.width = cv.height = OUT;
    const c = cv.getContext('2d'), s = Math.min(iw, ih), sx = (iw - s) / 2, sy = (ih - s) / 2;
    c.fillStyle = '#16161c'; c.fillRect(0, 0, OUT, OUT);
    c.imageSmoothingQuality = 'high'; c.drawImage(img, sx, sy, s, s, 0, 0, OUT, OUT);
    if (img.close) img.close();
    for (const [mime, ext] of [['image/webp', 'webp'], ['image/jpeg', 'jpg']]) {
      for (const q of [.9, .8, .7, .55, .4, .3]) {
        const blob = await toBlob(cv, mime, q);
        if (blob && blob.type === mime && blob.size <= MAX_OUT) return { blob, mime, ext, url: URL.createObjectURL(blob) };
      }
    }
    throw fail('IMG_FAIL');
  }

  /* ---------- pintar la ficha ---------- */
  const E = id => document.getElementById(id);
  async function setAvatar(imgEl, initEl, name, path, direct) {
    initEl.textContent = (name || '?').charAt(0).toUpperCase();
    imgEl.hidden = true; imgEl.removeAttribute('src'); initEl.style.visibility = 'visible';
    const url = direct || (path ? await Auth.avatarUrl(path) : null);
    if (!url) return;
    imgEl.onload = () => { imgEl.hidden = false; initEl.style.visibility = 'hidden'; };
    imgEl.onerror = () => { imgEl.hidden = true; initEl.style.visibility = 'visible'; };
    imgEl.src = url;
  }
  function render(p) {
    cur = p;
    const games = p.matches | 0, w = p.wins | 0, l = p.losses | 0;
    E('prName').textContent = p.username.toUpperCase();
    E('prSince').textContent = p.created_at ? 'JUGADOR DESDE ' + new Date(p.created_at).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }).toUpperCase() : '';
    const bio = E('prBio'); bio.textContent = p.bio ? p.bio : (p.isMe ? 'AÚN NO HAS ESCRITO UNA DESCRIPCIÓN. PULSA «EDITAR PERFIL».' : 'ESTE JUGADOR AÚN NO HA ESCRITO UNA DESCRIPCIÓN.');
    bio.classList.toggle('empty', !p.bio);
    E('prWins').textContent = w; E('prLoss').textContent = l; E('prMatches').textContent = games;
    E('prRate').textContent = games ? Math.round(w * 100 / games) + '%' : '—';
    E('prRateBar').style.width = (games ? Math.round(w * 100 / games) : 0) + '%';
    E('prKo').textContent = p.ko_wins | 0; E('prCombo').textContent = p.best_combo | 0; E('prDraws').textContent = p.draws | 0;
    E('prEdit').hidden = !p.isMe; E('prMine').hidden = !!p.isMe;
    E('prTitle').textContent = p.isMe ? 'MI PERFIL' : 'PERFIL DE JUGADOR';
    setAvatar(E('prImg'), E('prInit'), p.username, p.avatar_path);
    favId = p.top_char && CHARS[p.top_char] ? p.top_char : null;
    favF = favId ? makeDisplay(favId, .05) : null;
    const ch = favId ? CHARS[favId] : null;
    E('prFavName').textContent = ch ? ch.name : 'SIN DATOS';
    E('prFavSub').textContent = ch ? ch.animal + ' · ' + p.top_char_games + (p.top_char_games === 1 ? ' PARTIDA' : ' PARTIDAS') : 'AÚN NO HAY PARTIDAS REGISTRADAS';
  }
  function status(msg, bad) { const s = E('prStatus'); s.textContent = msg || ''; s.classList.toggle('bad', !!bad); }

  async function load(name) {
    const seq = ++viewSeq;
    status('CARGANDO PERFIL…'); E('prBody').classList.add('loading');
    const r = await Auth.getProfile(name);
    if (seq !== viewSeq) return;                    // el jugador pidió otro perfil mientras tanto
    E('prBody').classList.remove('loading');
    if (!r.ok) { status(r.msg, true); E('prRetry').hidden = r.code !== 'NETWORK' && r.code !== 'UNKNOWN'; E('prRetry').dataset.name = name; if (!cur) render(emptyProfile(name)); return; }
    E('prRetry').hidden = true; status(''); render(r.profile);
  }
  const emptyProfile = n => ({ username: n, bio: '', avatar_path: null, created_at: null, matches: 0, wins: 0, losses: 0, draws: 0, ko_wins: 0, best_combo: 0, top_char: null, top_char_games: 0, isMe: Auth.user() && n.toLowerCase() === Auth.user().username.toLowerCase() });

  function open(name) {
    const u = Auth.user(); if (!u) return;
    name = name || u.username;
    go('profile', () => {
      cur = null; closeEdit(true); E('prResults').innerHTML = ''; E('prResults').hidden = true; E('prSearch').value = '';
      if (Auth.mine() && name.toLowerCase() === u.username.toLowerCase()) render(Auth.mine());
      load(name);
    });
  }

  /* ---------- búsqueda ---------- */
  async function doSearch() {
    const q = E('prSearch').value.trim(), box = E('prResults');
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    const seq = ++searchSeq;
    const r = await Auth.searchProfiles(q);
    if (seq !== searchSeq) return;
    box.innerHTML = ''; box.hidden = false;
    if (!r.ok) { const d = document.createElement('div'); d.className = 'none'; d.textContent = r.msg; box.appendChild(d); return; }
    if (!r.list.length) { const d = document.createElement('div'); d.className = 'none'; d.textContent = 'NO HAY JUGADORES CON ESE NOMBRE'; box.appendChild(d); return; }
    for (const it of r.list) {
      const b = document.createElement('button'); b.type = 'button';
      const n = document.createElement('span'); n.textContent = it.username.toUpperCase();
      const s = document.createElement('i'); s.textContent = (it.wins | 0) + 'V · ' + (it.losses | 0) + 'D';
      b.append(n, s);
      b.addEventListener('click', () => { SFX.play('click'); box.hidden = true; E('prSearch').value = ''; load(it.username); });
      box.appendChild(b);
    }
  }

  /* ---------- edición ---------- */
  function openEdit() {
    if (!cur || !cur.isMe || busy) return;
    pending = null; E('edErr').textContent = ''; E('edFile').value = '';
    E('edName').value = cur.username; E('edBio').value = cur.bio || ''; countBio();
    setAvatar(E('edImg'), E('edInit'), cur.username, cur.avatar_path);
    E('edSave').disabled = false; ov('editModal', true);
    setTimeout(() => E('edBio').focus(), 50);
  }
  function closeEdit(force) {
    if (busy && !force) return;
    if (pending && pending.url) URL.revokeObjectURL(pending.url);
    pending = null; ov('editModal', false);
  }
  const countBio = () => { const n = E('edBio').value.length; E('edCount').textContent = n + ' / 160'; E('edCount').classList.toggle('full', n >= 160); };
  async function pickFile(e) {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    E('edErr').textContent = 'PREPARANDO FOTO…';
    try {
      const img = await processImage(f);
      if (pending && pending.url) URL.revokeObjectURL(pending.url);
      pending = img; E('edErr').textContent = '';
      setAvatar(E('edImg'), E('edInit'), cur.username, null, img.url);
    } catch (err) { E('edErr').textContent = IMGMSG[err.code] || IMGMSG.IMG_FAIL; }
  }
  async function save() {
    if (busy || !cur) return; busy = true;
    E('edSave').disabled = true; E('edErr').textContent = 'GUARDANDO…';
    const r = await Auth.saveProfile(E('edBio').value, pending);
    busy = false;
    if (!r.ok) { E('edErr').textContent = r.msg; E('edSave').disabled = false; return; }
    closeEdit(true); status('PERFIL ACTUALIZADO');
    setTimeout(() => { if (E('prStatus').textContent === 'PERFIL ACTUALIZADO') status(''); }, 2500);
    const p = await Auth.loadMine(); if (p.ok && cur && cur.isMe) render(p.profile);
  }

  /* ---------- personaje más usado (animación del menú) ---------- */
  function draw(dt) {
    if (!favO) return;
    const c = favO.c, w = 300, h = 330;
    c.clearRect(0, 0, w, h);
    const col = favId ? CARDBG[favId] : ['#2a2a32', '#0e0e12'];
    c.fillStyle = lg(c, 0, 0, 0, h, [[0, col[0]], [1, col[1]]]); c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = -2; i < 10; i++) { const o = (T * 12) % 50; c.beginPath(); c.moveTo(i * 50 + o, h); c.lineTo(i * 50 + 20 + o, h); c.lineTo(i * 50 + 120 + o, 0); c.lineTo(i * 50 + 100 + o, 0); c.fill(); }
    c.fillStyle = rg(c, 150, 140, 10, 200, [[0, 'rgba(255,255,255,.28)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(150, 298, 74, 13, 0, 0, TAU); c.fill();
    if (favF) { stepDisplay(favF, dt, T, 'idle'); drawDisplay(c, favF, 150, 296, 1.45, 1, T); }
    else { c.fillStyle = 'rgba(255,214,10,.35)'; c.font = '120px "Bungee","Impact",sans-serif'; c.textAlign = 'center'; c.fillText('?', 150, 210); c.textAlign = 'start'; }
  }

  function bind() {
    favO = mkCanvas(E('prFav'), 300, 330);
    E('btnProfile').addEventListener('click', () => { SFX.init(); SFX.play('click'); open(); });
    E('uName').addEventListener('click', () => { if (App.screen === 'menu') { SFX.init(); SFX.play('click'); open(); } });
    E('prBack').addEventListener('click', () => { SFX.play('click'); closeEdit(true); go('menu'); });
    E('prMine').addEventListener('click', () => { SFX.play('click'); load(Auth.user().username); });
    E('prRetry').addEventListener('click', e => { SFX.play('click'); load(e.currentTarget.dataset.name); });
    E('prEdit').addEventListener('click', () => { SFX.play('click'); openEdit(); });
    E('prSearchGo').addEventListener('click', () => { SFX.play('click'); doSearch(); });
    E('prSearch').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^A-Za-z0-9_]/g, '').slice(0, 16); clearTimeout(searchT); searchT = setTimeout(doSearch, 350); });
    E('prSearch').addEventListener('keydown', e => { if (e.code === 'Enter') { clearTimeout(searchT); doSearch(); } });
    E('edPick').addEventListener('click', () => E('edFile').click());
    E('edFile').addEventListener('change', pickFile);
    E('edBio').addEventListener('input', () => { E('edBio').value = E('edBio').value.replace(/[\r\n\t]+/g, ' ').slice(0, 160); countBio(); });
    E('edSave').addEventListener('click', () => { SFX.play('click'); save(); });
    E('edCancel').addEventListener('click', () => { SFX.play('click'); closeEdit(); });
    addEventListener('keydown', e => { if (e.code === 'Escape' && E('editModal').classList.contains('on')) closeEdit(); });
  }
  return { bind, draw, open, processImage, preload: () => Auth.loadMine().then(r => { if (r.ok) Auth.avatarUrl(r.profile.avatar_path); return r; }) };
})();
