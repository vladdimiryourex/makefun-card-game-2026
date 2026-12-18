'use strict';
/* Emberfall Duels — turn engine. Pure logic, no DOM: the same code drives
   the browser game and the headless bot playtests. Deterministic per seed. */

function efRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function efShuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function efFighter(name, life) {
  return {
    name, life, maxLife: life, block: 0, energy: 3, maxEnergy: 3,
    deck: [], hand: [], discard: [], played: [],
    burn: 0, burnTurns: 0, poison: 0, thorns: 0, ward: 0, hex: 0, momentum: 0,
    chainSuit: null, chainCount: 0, lastSuit: null, lastKind: null, lastCard: null,
  };
}

function efNewDuel(opts) {
  const rng = efRng(opts.seed || 1);
  const arena = opts.arena || EF_ARENAS[0];
  const p = efFighter(opts.playerName || 'You', 30);
  const r = efFighter(opts.rival.name, opts.rival.life);
  p.deck = efShuffle(opts.playerDeck, rng);
  r.deck = efShuffle(efRivalDeck(opts.rival, rng), rng);
  if (arena.mods.startBlock) { p.block += arena.mods.startBlock; r.block += arena.mods.startBlock; }
  const st = {
    rng, arena, rival: opts.rival, round: 1, turn: 'player', over: false, winner: null,
    player: p, foe: r, events: [], stats: {
      maxChain: 0, combos: 0, counters: 0, burnDamage: 0, maxHit: 0, echoes: 0,
      legendaryPlayed: 0, playerMinLife: 30, thornKill: false, exactLethal: false,
    },
    dailyMod: opts.dailyMod || null,
  };
  if (st.dailyMod === 'thorns3') r.thorns = 3;
  if (st.dailyMod === 'block6') r.block += 6;
  if (st.dailyMod === 'energy') p.maxEnergy = 4;
  efDraw(st, p, 5); efDraw(st, r, 5);
  efEvent(st, 'duel-start', {});
  return st;
}
function efEvent(st, type, data) { st.events.push(Object.assign({ type }, data)); }
function efDraw(st, f, n) {
  for (let i = 0; i < n; i++) {
    if (f.hand.length >= 8) return;
    if (!f.deck.length) { f.deck = efShuffle(f.discard, st.rng); f.discard = []; }
    if (!f.deck.length) return;
    f.hand.push(f.deck.pop());
  }
}
function efMaxEnergyFor(round) { return Math.min(6, 3 + Math.floor((round - 1) / 3)); }

function efChainMult(f, card) {
  if (f.chainSuit === card.suit) return Math.min(4, f.chainCount + 1);
  return 1;
}
function efCounterBonus(f, foe, card) {
  return foe.lastSuit && EF_BEATS[card.suit] === foe.lastSuit ? 1 : 0;
}
/* Strike value: base + chain steps (each same-suit step adds ~30% of base,
   so CHAIN x4 roughly doubles a strike instead of quadrupling it). */
function efStrikeValue(card, chain, counter, momentum, hex) {
  const step = Math.max(1, Math.round(card.value * 0.3));
  return Math.max(0, card.value + (chain - 1) * step + counter + momentum - hex);
}

/* Damage through block unless pierce. Returns hp damage dealt. */
function efDamage(st, src, dst, amount, opts) {
  opts = opts || {};
  let dmg = Math.max(0, amount);
  let blocked = 0;
  if (!opts.pierce && dst.block > 0) {
    blocked = Math.min(dst.block, dmg);
    dst.block -= blocked; dmg -= blocked;
  }
  dst.life -= dmg;
  if (src === st.player) {
    st.stats.maxHit = Math.max(st.stats.maxHit, dmg);
    st.stats.playerMinLife = Math.min(st.stats.playerMinLife, st.player.life);
  }
  efEvent(st, 'damage', { target: dst === st.player ? 'player' : 'foe', amount: dmg, blocked, pierce: !!opts.pierce, kind: opts.kind || 'strike' });
  if (opts.fromThorns && dst.life <= 0 && src === st.player) st.stats.thornKill = true;
  if (dst.life === 0 && src === st.player) st.stats.exactLethal = true;
  if (dst.thorns > 0 && opts.kind === 'strike' && src.life > 0 && dst.life > 0) {
    efEvent(st, 'thorns', { target: src === st.player ? 'player' : 'foe', amount: dst.thorns });
    src.life -= dst.thorns;
    if (src === st.player) st.stats.playerMinLife = Math.min(st.stats.playerMinLife, st.player.life);
  }
  efCheckEnd(st);
  return dmg;
}
function efHeal(st, f, amount) {
  const before = f.life;
  f.life = Math.min(f.maxLife, f.life + amount);
  efEvent(st, 'heal', { target: f === st.player ? 'player' : 'foe', amount: f.life - before });
}
function efApplyDebuff(st, f, apply) {
  if (f.ward > 0) { f.ward--; efEvent(st, 'ward-block', { target: f === st.player ? 'player' : 'foe' }); return false; }
  apply(); return true;
}

function efPlayCard(st, side, handIdx) {
  if (st.over) return false;
  const f = side === 'player' ? st.player : st.foe;
  const foe = side === 'player' ? st.foe : st.player;
  const card = f.hand[handIdx];
  if (!card || card.cost > f.energy) return false;
  f.hand.splice(handIdx, 1);
  f.energy -= card.cost;
  const chain = efChainMult(f, card);
  const counter = efCounterBonus(f, foe, card);
  if (side === 'player' && counter) st.stats.counters++;
  if (side === 'player') {
    st.stats.maxChain = Math.max(st.stats.maxChain, chain);
    if (card.rarity === 'LEGENDARY') st.stats.legendaryPlayed++;
  }
  const mods = st.arena.mods;
  let v = card.value;
  const isStrikeLike = card.kind === 'strike' || card.kind === 'pierce' || card.kind === 'drain' || card.kind === 'shatter';
  if (card.kind === 'strike') {
    v = efStrikeValue(card, chain, counter, f.momentum, f.hex)
      + (mods.strikeBonus || 0) + (st.arena.suit === card.suit ? 1 : 0);
    f.momentum = 0; f.hex = 0;
  } else {
    v = v + (chain - 1) + counter;
  }
  efEvent(st, 'play', { side, card: card.id, chain, counter, value: v });
  switch (card.kind) {
    case 'strike': efDamage(st, f, foe, v, { kind: 'strike' }); break;
    case 'pierce': efDamage(st, f, foe, v + (mods.pierceBonus || 0), { kind: 'pierce', pierce: true }); break;
    case 'guard': f.block += v; efEvent(st, 'block', { side, amount: v }); break;
    case 'mend': efHeal(st, f, v + (mods.healBonus || 0)); break;
    case 'surge': f.energy += v; break;
    case 'draw': efDraw(st, f, v + (mods.drawBonus || 0)); break;
    case 'hex': efApplyDebuff(st, foe, () => { foe.hex += v + (mods.hexBonus || 0); }); break;
    case 'burn': efApplyDebuff(st, foe, () => { foe.burn = Math.max(foe.burn, v + (mods.burnBonus || 0)); foe.burnTurns = 2; }); break;
    case 'thorns': f.thorns += v + (mods.thornsBonus || 0); break;
    case 'cleanse': f.burn = 0; f.burnTurns = 0; f.poison = 0; f.hex = 0; efHeal(st, f, v + (mods.cleanseBonus || 0)); break;
    case 'drain': { const d = efDamage(st, f, foe, v, { kind: 'drain' }); efHeal(st, f, Math.floor(d / 2)); break; }
    case 'echo': {
      if (side === 'player') st.stats.echoes++;
      if (f.lastCard) {
        const ev = Math.min(v, f.lastCard.value);
        if (f.lastCard.kind === 'strike' || f.lastCard.kind === 'pierce') efDamage(st, f, foe, ev, { kind: 'echo', pierce: f.lastCard.kind === 'pierce' });
        else if (f.lastCard.kind === 'guard') f.block += ev;
        else if (f.lastCard.kind === 'mend') efHeal(st, f, ev);
        else efDamage(st, f, foe, ev, { kind: 'echo' });
      } else efDamage(st, f, foe, v, { kind: 'echo' });
      break;
    }
    case 'ward': f.ward += v; break;
    case 'momentum': f.momentum += v + (mods.momentumBonus || 0); break;
    case 'shatter': foe.block = 0; efDamage(st, f, foe, v, { kind: 'shatter' }); break;
    case 'rally': f.energy += v; efDraw(st, f, 1); break;
  }
  /* Named combo: previous kind this turn + this kind. */
  const combo = efComboFor(f.lastKind, card.kind);
  if (combo && !st.over) {
    if (side === 'player') st.stats.combos++;
    efEvent(st, 'combo', { side, name: combo.name, fx: combo.fx });
    if (combo.fx.dmg) efDamage(st, f, foe, combo.fx.dmg, { kind: 'combo' });
    if (combo.fx.heal) efHeal(st, f, combo.fx.heal);
    if (combo.fx.block) f.block += combo.fx.block;
    if (combo.fx.draw) efDraw(st, f, combo.fx.draw);
    if (combo.fx.energy) f.energy += combo.fx.energy;
  }
  f.chainSuit = card.suit; f.chainCount = chain;
  f.lastSuit = card.suit; f.lastKind = card.kind; f.lastCard = card;
  f.played.push(card);
  efCheckEnd(st);
  return true;
}

function efStartTurn(st, side) {
  const f = side === 'player' ? st.player : st.foe;
  f.block = 0;
  f.maxEnergy = Math.max(f.maxEnergy, efMaxEnergyFor(st.round));
  f.energy = f.maxEnergy;
  f.chainSuit = null; f.chainCount = 0; f.lastKind = null;
  if (f.burnTurns > 0 && f.burn > 0) {
    if (side === 'foe') st.stats.burnDamage += f.burn;
    efEvent(st, 'burn-tick', { target: side, amount: f.burn });
    f.life -= f.burn; f.burnTurns--;
    if (f.burnTurns === 0) f.burn = 0;
  }
  if (f.poison > 0) { f.life -= f.poison; f.poison = Math.max(0, f.poison - 1); }
  if (side === 'player') st.stats.playerMinLife = Math.min(st.stats.playerMinLife, f.life);
  efDraw(st, f, Math.max(0, 5 - f.hand.length));
  efCheckEnd(st);
}
function efEndTurn(st, side) {
  const f = side === 'player' ? st.player : st.foe;
  f.discard.push(...f.played); f.played = [];
  if (side === 'player') { st.turn = 'foe'; efStartTurn(st, 'foe'); }
  else { st.round++; st.turn = 'player'; efStartTurn(st, 'player'); }
}
function efCheckEnd(st) {
  if (st.over) return;
  if (st.foe.life <= 0) { st.over = true; st.winner = 'player'; efEvent(st, 'win', {}); }
  else if (st.player.life <= 0) { st.over = true; st.winner = 'foe'; efEvent(st, 'loss', {}); }
}
