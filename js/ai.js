'use strict';
/* UNIWARS · inteligencia artificial del rival (Etapa 4).
   Es solo un PROVEEDOR DE ENTRADAS: lee el estado y devuelve una entrada { left, right, block, jump, punch, kick, special }.
   NUNCA modifica luchadores ni el estado de la partida. Usa su propio generador con semilla (sin Math.random).
   Solo existe en el modo local; en online los dos jugadores son personas y el servidor no usa IA. */
const AI = (() => {
  function create(opts) {
    opts = opts || {};
    const rng = opts.rng || Sim.mulberry32(((opts.seed >>> 0) ^ 0x85EBCA6B) >>> 0);
    const rnd = (a, b) => b === undefined ? rng() * a : a + rng() * (b - a);
    const A = { t: .4, mode: 'hold', kind: 'punch', blk: 0, retreat: 0, reacted: false, jumped: false };   // memoria propia de la IA

    /* f: luchador que controla (solo lectura), o: oponente (solo lectura), S: estado (solo lectura) */
    function provider(f, o, S, dt) {
      const D = S.dif, ai = f.ch.ai, aggr = ai.aggr * D.aggr;
      const inp = { left: false, right: false, block: false, jump: 0, punch: 0, kick: 0, special: 0 };
      A.t -= dt; A.blk -= dt; A.retreat -= dt;
      if (S.state !== 'fight' || f.stun > 0 || f.state === 'atk' || f.state === 'ko' || f.state === 'hit' || o.state === 'ko') return inp;
      const dx = o.x - f.x, dist = Math.abs(dx), tw = Math.sign(dx) || 1;
      const go = d => { if (d > 0) inp.right = true; else inp.left = true; };
      if (o.state === 'atk' && o.atk.t < o.atk.su + o.atk.ac && dist < o.ch.atk[o.atk.kind].reach + 70) {
        if (!A.reacted) {
          A.reacted = true;
          if (rng() < D.block) A.blk = .35 + rnd(.2);
          else if (rng() < .3) A.retreat = .3;
        }
      } else if (o.state !== 'atk') A.reacted = false;
      if (A.blk > 0 && f.y >= 0) { inp.block = true; return inp; }
      if (A.retreat > 0) { go(-tw); return inp; }
      if (A.t <= 0) {
        A.t = D.think * rnd(.7, 1.4);
        const r = rng(), canSp = f.spCd <= 0, pref = ai.range;
        A.jumped = false;
        if (dist > pref + 45) {
          if (canSp && dist >= ai.spMin && dist <= ai.spMax && r < .5 * aggr + .1) { A.mode = 'attack'; A.kind = 'special'; }
          else if (r < .14 * aggr && dist > 190) A.mode = 'jumpin';
          else A.mode = 'approach';
        } else {
          if (r < aggr) { A.mode = 'attack'; A.kind = canSp && rng() < .28 ? 'special' : (rng() < .55 ? 'punch' : 'kick'); }
          else if (r < aggr + .18) { A.mode = 'retreat'; A.t = rnd(.25, .5); }
          else A.mode = 'hold';
        }
        if (f.hp < 30 && rng() < .3) { A.mode = 'retreat'; A.t = rnd(.3, .6); }
      }
      switch (A.mode) {
        case 'approach': if (dist > 40) go(tw); break;
        case 'retreat': go(-tw); break;
        case 'jumpin':
          if (!A.jumped && f.y >= 0) { inp.jump = .1; A.jumped = true; }
          go(tw);
          if (f.y < -30 && dist < 150) { inp.kick = .1; A.mode = 'hold'; A.t = .4; }
          break;
        case 'attack': {
          const d = f.ch.atk[A.kind], need = d.reach + 12 + (d.lunge ? d.lunge / 6 : 0);
          if (dist <= need) { inp[A.kind] = .15; A.mode = 'hold'; A.t = rnd(.15, .45) / Math.max(.5, aggr); }
          else go(tw);
          break;
        }
      }
      return inp;
    }
    return { provider, memory: A };
  }
  return { create };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = AI;
