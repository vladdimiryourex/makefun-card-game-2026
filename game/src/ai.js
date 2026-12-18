'use strict';
/* Emberfall Duels — rival brain. Scores every playable card with the
   rival's profile weights, plays dynamically one card at a time so
   mid-turn draws get used, and telegraphs its best first play as intent. */

function efScoreCard(st, f, foe, card, profile) {
  const chain = efChainMult(f, card);
  const counter = efCounterBonus(f, foe, card);
  let v = card.value;
  if (card.kind === 'strike') v = efStrikeValue(card, chain, counter, f.momentum, f.hex);
  else v = v + (chain - 1) + counter;
  const hurt = f.life <= f.maxLife * 0.5;
  const foeThreat = foe.hand.some(c => c.kind === 'strike' && c.value >= 7);
  let s = 0;
  switch (card.kind) {
    case 'strike': case 'pierce': case 'drain': case 'shatter': case 'echo':
      s = v * profile.dmg; if (v >= foe.life + (card.kind === 'pierce' ? 0 : foe.block)) s += 60; break;
    case 'mend': case 'cleanse': s = v * profile.heal * (hurt ? 1.6 : 0.35); break;
    case 'guard': case 'ward': case 'thorns': s = v * profile.block * (foeThreat ? 1.5 : 0.8); break;
    case 'hex': case 'burn': case 'momentum': s = v * profile.status; break;
    case 'surge': case 'rally': s = v * 1.4 + (f.energy <= 1 ? 2 : 0); break;
    case 'draw': s = v * profile.draw * (f.hand.length <= 3 ? 1.6 : 0.8); break;
  }
  const combo = efComboFor(f.lastKind, card.kind);
  if (combo) s += 4;
  return s / (0.55 + 0.45 * card.cost);
}

function efAiTakeTurn(st) {
  const f = st.foe, foe = st.player, profile = st.rival.profile;
  let guard = 0;
  while (!st.over && guard++ < 12) {
    let best = -1, bestScore = 0.4;
    f.hand.forEach((card, i) => {
      if (card.cost > f.energy) return;
      const s = efScoreCard(st, f, foe, card, profile);
      if (s > bestScore) { bestScore = s; best = i; }
    });
    if (best < 0) break;
    if (!efPlayCard(st, 'foe', best)) break;
  }
}

/* Intent: headline of the best first play at next turn's energy. */
function efIntent(st) {
  const f = st.foe, foe = st.player, profile = st.rival.profile;
  const energy = Math.max(f.maxEnergy, efMaxEnergyFor(st.round + 1));
  let best = null, bestScore = -1;
  for (const card of f.hand) {
    if (card.cost > energy) continue;
    const s = efScoreCard(st, f, foe, card, profile);
    if (s > bestScore) { bestScore = s; best = card; }
  }
  if (!best) return { text: 'WAITING', card: null };
  const label = EF_KINDS.find(k => k.id === best.kind).label;
  const combo = efComboFor(f.lastKind, best.kind);
  return { text: combo ? 'COMBO' : label + ' ' + best.value, card: best, kind: best.kind };
}

/* Greedy bot used by headless playtests (plays as the human side). */
function efBotTakeTurn(st) {
  const f = st.player, foe = st.foe;
  const profile = { dmg: 1.2, heal: 1.0, block: 1.0, status: 1.0, draw: 1.0 };
  let guard = 0;
  while (!st.over && guard++ < 12) {
    let best = -1, bestScore = 0.4;
    f.hand.forEach((card, i) => {
      if (card.cost > f.energy) return;
      const s = efScoreCard(st, f, foe, card, profile);
      if (s > bestScore) { bestScore = s; best = i; }
    });
    if (best < 0) break;
    if (!efPlayCard(st, 'player', best)) break;
  }
}
