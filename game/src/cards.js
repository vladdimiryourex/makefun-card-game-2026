'use strict';
/* Emberfall Duels — card catalogue, combos, arenas, achievements.
   320 cards = 4 suits x 16 kinds x 5 tiers, generated programmatically
   so every census number shown on screen is a real count of this data. */

const EF_SUITS = [
  { id: 'ember', name: 'Ember', color: '#ff5a3c', dark: '#8f2413', glyph: 'flame' },
  { id: 'tide', name: 'Tide', color: '#3fa7ff', dark: '#175a96', glyph: 'drop' },
  { id: 'thorn', name: 'Thorn', color: '#57d95e', dark: '#1f7a2e', glyph: 'leaf' },
  { id: 'gale', name: 'Gale', color: '#b07dff', dark: '#5d2fa3', glyph: 'crescent' },
];
/* Element wheel: Ember > Thorn > Gale > Tide > Ember (counter bonus +1). */
const EF_BEATS = { ember: 'thorn', thorn: 'gale', gale: 'tide', tide: 'ember' };

const EF_KINDS = [
  { id: 'strike', label: 'DMG', verb: 'Deal {v} damage.' },
  { id: 'guard', label: 'BLOCK', verb: 'Gain {v} Block.' },
  { id: 'mend', label: 'HEAL', verb: 'Restore {v} life.' },
  { id: 'surge', label: 'ENERGY', verb: 'Gain {v} energy.' },
  { id: 'draw', label: 'DRAW', verb: 'Draw {v} cards.' },
  { id: 'hex', label: 'HEX', verb: 'Foe next strike -{v}.' },
  { id: 'pierce', label: 'PIERCE', verb: 'Deal {v} damage through Block.' },
  { id: 'burn', label: 'BURN', verb: 'Burn foe: {v} dmg, 2 turns.' },
  { id: 'thorns', label: 'THORNS', verb: 'Gain Thorns {v}: attackers take {v}.' },
  { id: 'cleanse', label: 'CLEANSE', verb: 'Cleanse debuffs, heal {v}.' },
  { id: 'drain', label: 'DRAIN', verb: 'Deal {v}, heal half.' },
  { id: 'echo', label: 'ECHO', verb: 'Repeat last card at {v}.' },
  { id: 'ward', label: 'WARD', verb: 'Gain {v} Ward: block debuffs.' },
  { id: 'momentum', label: 'MOMENTUM', verb: 'Next strike +{v}.' },
  { id: 'shatter', label: 'SHATTER', verb: 'Shatter Block, deal {v}.' },
  { id: 'rally', label: 'RALLY', verb: 'Gain {v} energy, draw 1.' },
];

/* Tier word per suit (index = tier-1) and a unique core noun per suit+kind. */
const EF_TIER_WORDS = {
  ember: ['Ember', 'Cinder', 'Pyre', 'Inferno', 'Eternal'],
  tide: ['Mist', 'Tide', 'Surge', 'Abyss', 'Eternal'],
  thorn: ['Briar', 'Thorn', 'Wildwood', 'Heartwood', 'Eternal'],
  gale: ['Zephyr', 'Gale', 'Storm', 'Skyfall', 'Eternal'],
};
const EF_CORES = {
  ember: ['Blazestrike', 'Pyre Aegis', 'Warm Embrace', 'Flame Rush', 'Kindling', 'Ash Curse', 'Ember Lance', 'Pyre', 'Emberbriars', 'Phoenix Rebirth', 'Bonfire Feast', 'Afterglow', 'Ember Sigil', 'Flame Charge', 'Shieldbreaker', 'War Anthem'],
  tide: ['Tidestrike', 'Wave Aegis', 'Cool Embrace', 'Surge Rush', 'Current', 'Drown Curse', 'Tide Lance', 'Steam', 'Reedwall', 'Spring Rebirth', 'Reef Feast', 'Second Echo', 'Tide Sigil', 'Wave Charge', 'Hullbreaker', 'Siren Anthem'],
  thorn: ['Thornstrike', 'Bark Aegis', 'Green Embrace', 'Root Rush', 'Sprout', 'Blight Curse', 'Thorn Lance', 'Blight', 'Briars', 'Bloom Rebirth', 'Wildwood Feast', 'Forest Echo', 'Thorn Sigil', 'Root Charge', 'Barkbreaker', 'Grove Anthem'],
  gale: ['Galestrike', 'Sky Aegis', 'Zephyr Embrace', 'Wind Rush', 'Updraft', 'Storm Curse', 'Gale Lance', 'Sirocco', 'Windbarbs', 'Sky Rebirth', 'Wind Feast', 'Crescent Echo', 'Gale Sigil', 'Storm Charge', 'Skybreaker', 'Tempest Anthem'],
};
const EF_RARITIES = ['COMMON', 'COMMON', 'RARE', 'EPIC', 'LEGENDARY'];
const EF_RARITY_COLORS = { COMMON: '#9fb3c8', RARE: '#4db2ff', EPIC: '#c07dff', LEGENDARY: '#ffc93c' };

/* Base value / cost curves per kind across tiers 1..5. */
const EF_CURVES = {
  strike: { v: [3, 5, 7, 10, 14], c: [1, 1, 2, 3, 4] },
  guard: { v: [3, 5, 7, 9, 12], c: [1, 1, 2, 2, 3] },
  mend: { v: [3, 4, 6, 8, 11], c: [1, 1, 2, 2, 3] },
  surge: { v: [1, 1, 2, 2, 3], c: [0, 0, 1, 1, 2] },
  draw: { v: [1, 2, 2, 3, 3], c: [1, 1, 2, 2, 3] },
  hex: { v: [2, 3, 4, 5, 7], c: [1, 1, 2, 2, 3] },
  pierce: { v: [2, 4, 5, 7, 10], c: [1, 2, 2, 3, 4] },
  burn: { v: [1, 2, 2, 3, 5], c: [1, 1, 2, 2, 3] },
  thorns: { v: [2, 3, 4, 5, 7], c: [1, 1, 2, 2, 3] },
  cleanse: { v: [2, 3, 5, 6, 9], c: [1, 1, 2, 2, 3] },
  drain: { v: [2, 3, 5, 7, 9], c: [1, 2, 2, 3, 4] },
  echo: { v: [2, 3, 4, 6, 8], c: [1, 1, 2, 2, 3] },
  ward: { v: [1, 1, 2, 2, 3], c: [1, 1, 1, 2, 2] },
  momentum: { v: [2, 3, 4, 5, 7], c: [0, 1, 1, 2, 2] },
  shatter: { v: [1, 2, 3, 5, 7], c: [1, 1, 2, 2, 3] },
  rally: { v: [1, 1, 2, 2, 3], c: [1, 1, 1, 2, 2] },
};

function efBuildCards() {
  const cards = [];
  for (const suit of EF_SUITS) {
    EF_KINDS.forEach((kind, ki) => {
      for (let tier = 1; tier <= 5; tier++) {
        const curve = EF_CURVES[kind.id];
        const value = curve.v[tier - 1];
        cards.push({
          id: suit.id + '-' + kind.id + '-' + tier,
          name: EF_TIER_WORDS[suit.id][tier - 1] + ' ' + EF_CORES[suit.id][ki],
          suit: suit.id, kind: kind.id, tier,
          cost: curve.c[tier - 1], value,
          rarity: EF_RARITIES[tier - 1],
          text: kind.id === 'strike'
            ? 'Deal ' + value + ' damage. Chain +' + Math.max(1, Math.round(value * 0.3)) + ' per step.'
            : kind.verb.replace('{v}', value),
        });
      }
    });
  }
  return cards;
}
const EF_CARDS = efBuildCards();
const EF_CARD_BY_ID = {};
for (const c of EF_CARDS) EF_CARD_BY_ID[c.id] = c;
function efCard(suit, kind, tier) { return EF_CARD_BY_ID[suit + '-' + kind + '-' + tier]; }

/* 36 named combos: play kind B right after kind A (same turn) to trigger. */
const EF_COMBOS = [
  ['strike', 'strike', 'Double Ember', { dmg: 2 }], ['guard', 'strike', 'Riposte', { dmg: 2 }],
  ['strike', 'guard', 'Bulwark Blow', { block: 3 }], ['mend', 'strike', 'Renewed Wrath', { dmg: 2 }],
  ['strike', 'mend', 'Second Wind', { heal: 3 }], ['surge', 'strike', 'Overdrive', { dmg: 3 }],
  ['draw', 'strike', 'Found Opening', { dmg: 2 }], ['hex', 'strike', 'Cursed Edge', { dmg: 3 }],
  ['strike', 'hex', 'Lingering Curse', { dmg: 1 }], ['burn', 'strike', 'Kindled Fury', { dmg: 2 }],
  ['strike', 'burn', 'Ashes Spread', { dmg: 2 }], ['thorns', 'guard', 'Briar Wall', { block: 3 }],
  ['guard', 'thorns', 'Briar Revenge', { dmg: 3 }], ['cleanse', 'mend', 'Purifying Bloom', { heal: 4 }],
  ['mend', 'cleanse', 'Clear Waters', { heal: 3 }], ['drain', 'strike', 'Bloodrush', { dmg: 2 }],
  ['strike', 'drain', 'Feast of Ash', { heal: 2 }], ['pierce', 'strike', 'Through the Guard', { dmg: 3 }],
  ['shatter', 'strike', 'Broken Shield', { dmg: 3 }], ['strike', 'shatter', 'Sundered', { dmg: 2 }],
  ['momentum', 'strike', 'Full Charge', { dmg: 3 }], ['strike', 'momentum', 'Gathering Storm', { dmg: 1 }],
  ['echo', 'strike', 'Twin Echo', { dmg: 3 }], ['strike', 'echo', 'Reverberation', { dmg: 2 }],
  ['ward', 'guard', 'Sanctuary', { block: 4 }], ['guard', 'ward', 'Aegis Ward', { block: 2 }],
  ['rally', 'draw', 'War Council', { draw: 1 }], ['draw', 'rally', 'Supply Line', { energy: 1 }],
  ['surge', 'draw', 'Floodgate', { draw: 1 }], ['draw', 'surge', 'Deep Current', { energy: 1 }],
  ['hex', 'burn', 'Withering Pyre', { dmg: 2 }], ['burn', 'hex', 'Smouldering Hex', { dmg: 1 }],
  ['thorns', 'strike', 'Thorn Lash', { dmg: 2 }], ['cleanse', 'strike', 'Cleansing Blade', { dmg: 2 }],
  ['drain', 'mend', 'Life Bloom', { heal: 3 }], ['pierce', 'pierce', 'Twin Fangs', { dmg: 2 }],
].map(([a, b, name, fx]) => ({ a, b, name, fx }));
function efComboFor(prevKind, kind) {
  for (const c of EF_COMBOS) if (c.a === prevKind && c.b === kind) return c;
  return null;
}

/* 16 arenas: favoured suit strikes +1, plus one signature modifier each. */
const EF_ARENAS = [
  ['Cinderthorn Bastion', 'ember', { thornsBonus: 2 }, 'Ember strikes +1, Thorns +2'],
  ['Purifying Springs', 'tide', { cleanseBonus: 3 }, 'Tide strikes +1, Cleanse heals +3'],
  ['Whispering Canopy', 'thorn', { drawBonus: 1 }, 'Thorn strikes +1, Draw +1 card'],
  ['Skyfall Spire', 'gale', { pierceBonus: 2 }, 'Gale strikes +1, Pierce +2'],
  ['Emberfall Arena', 'ember', { burnBonus: 1 }, 'Ember strikes +1, Burn +1'],
  ['Drowned Court', 'tide', { startBlock: 4 }, 'Tide strikes +1, start with Block 4'],
  ['Briar Maze', 'thorn', { thornsBonus: 1 }, 'Thorn strikes +1, Thorns +1'],
  ['Storm Observatory', 'gale', { energyBonus: 1 }, 'Gale strikes +1, +1 energy round 1'],
  ['Ashen Colosseum', 'ember', { strikeBonus: 1 }, 'All strikes +1'],
  ['Moonlit Lagoon', 'tide', { healBonus: 2 }, 'Tide strikes +1, Mend +2'],
  ['Heartwood Hollow', 'thorn', { healBonus: 1 }, 'Thorn strikes +1, Mend +1'],
  ['Crescent Observatory', 'gale', { momentumBonus: 2 }, 'Gale strikes +1, Momentum +2'],
  ['Inferno Pit', 'ember', { burnBonus: 2 }, 'Ember strikes +1, Burn +2'],
  ['Abyssal Trench', 'tide', { hexBonus: 2 }, 'Tide strikes +1, Hex +2'],
  ['Eldergrove', 'thorn', { startBlock: 3 }, 'Thorn strikes +1, start with Block 3'],
  ['Eternal Summit', 'gale', { strikeBonus: 1 }, 'Gale strikes +1, all strikes +1'],
].map(([name, suit, mods, text], i) => ({ id: 'arena-' + i, name, suit, mods, text }));

/* 24 achievements, checked against lifetime duel statistics. */
const EF_ACHIEVEMENTS = [
  ['first-blood', 'First Blood', 'Win your first duel', s => s.wins >= 1],
  ['chain-master', 'Chain Master', 'Play a CHAIN x4 strike', s => s.maxChain >= 4],
  ['combo-smith', 'Combo Smith', 'Trigger 10 named combos', s => s.combos >= 10],
  ['combo-legend', 'Combo Legend', 'Trigger 50 named combos', s => s.combos >= 50],
  ['untouchable', 'Untouchable', 'Win a duel at full life', s => s.flawless >= 1],
  ['exact-lethal', 'Exact Lethal', 'Win with exactly lethal damage', s => s.exactLethal >= 1],
  ['thorn-wall', 'Thorn Wall', 'Win by Thorns damage', s => s.thornWins >= 1],
  ['pyromancer', 'Pyromancer', 'Deal 100 burn damage', s => s.burnDamage >= 100],
  ['counter-punch', 'Counter Punch', 'Land 25 counter bonuses', s => s.counters >= 25],
  ['draft-winner', 'Draft Winner', 'Win a duel with a drafted deck', s => s.draftWins >= 1],
  ['daily-hero', 'Daily Hero', 'Win a daily challenge', s => s.dailyWins >= 1],
  ['court-ember', 'Ember Court Cleared', 'Beat all 8 Ember Court rivals', s => s.courtsCleared >= 1],
  ['court-tide', 'Tide Court Cleared', 'Beat all 8 Tide Court rivals', s => s.courtsCleared >= 2],
  ['court-thorn', 'Thorn Court Cleared', 'Beat all 8 Thorn Court rivals', s => s.courtsCleared >= 3],
  ['court-gale', 'Gale Court Cleared', 'Beat all 8 Gale Court rivals', s => s.courtsCleared >= 4],
  ['champion', 'Emberfall Champion', 'Beat all 40 rivals', s => s.courtsCleared >= 5],
  ['big-hit', 'Cataclysm', 'Deal 20+ damage in one card', s => s.maxHit >= 20],
  ['marathon', 'Marathon', 'Win a duel lasting 15+ rounds', s => s.longWins >= 1],
  ['swift', 'Swift Justice', 'Win a duel in 4 rounds or fewer', s => s.swiftWins >= 1],
  ['collector', 'Collector', 'Own 40 distinct cards', s => s.distinctCards >= 40],
  ['legendary', 'Legendary Hand', 'Play a legendary card', s => s.legendaryPlayed >= 1],
  ['echo-chamber', 'Echo Chamber', 'Trigger Echo 10 times', s => s.echoes >= 10],
  ['survivor', 'Survivor', 'Win after dropping to 3 life or less', s => s.comebacks >= 1],
  ['veteran', 'Veteran', 'Play 50 duels', s => s.duels >= 50],
].map(([id, name, desc, test]) => ({ id, name, desc, test }));

/* Deck builders (deterministic; rng supplied by caller). */
function efStarterDeck() {
  const deck = [];
  for (const suit of EF_SUITS) {
    deck.push(efCard(suit.id, 'strike', 2), efCard(suit.id, 'strike', 1),
      efCard(suit.id, 'guard', 1), efCard(suit.id, 'mend', 1), efCard(suit.id, 'surge', 1));
  }
  return deck; /* 20 cards */
}
function efRivalDeck(rival, rng) {
  const deck = [];
  const kinds = ['strike', 'strike', 'strike', 'guard', 'guard', 'mend', 'surge', 'draw', 'hex', 'pierce', 'burn', 'thorns', 'cleanse', 'drain', 'echo', 'ward', 'momentum', 'shatter', 'rally', 'pierce'];
  const tierBase = 1 + Math.floor(rival.index / 8);
  for (let i = 0; i < 22; i++) {
    const suit = i < 11 ? rival.suit : i < 17 ? rival.suit2 : EF_SUITS[Math.floor(rng() * 4)].id;
    const kind = kinds[Math.floor(rng() * kinds.length)];
    const tier = Math.min(5, Math.max(1, tierBase + Math.floor(rng() * 3) - 1));
    deck.push(efCard(suit, kind, tier));
  }
  return deck;
}
function efCensus() {
  return {
    cards: EF_CARDS.length, suits: EF_SUITS.length, kinds: EF_KINDS.length,
    combos: EF_COMBOS.length, arenas: EF_ARENAS.length, achievements: EF_ACHIEVEMENTS.length,
  };
}
