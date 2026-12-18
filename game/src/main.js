'use strict';
/* Emberfall Duels v5 — boot, screen state machine, input, screenshot
   scenes and test hooks. Rendering lives in render.js; rules in duel.js. */

const EF_APP = {
  screen: 'title', duel: null, ui: { hover: -1, hoverReward: -1, hoverDraft: -1, comboText: '', ticker: '' },
  progress: 0, deck: efStarterDeck(), draft: null, rewards: [], mode: 'campaign',
  stats: {
    wins: 0, duels: 0, maxChain: 0, combos: 0, counters: 0, burnDamage: 0, maxHit: 0,
    echoes: 0, legendaryPlayed: 0, flawless: 0, exactLethal: 0, thornWins: 0,
    draftWins: 0, dailyWins: 0, courtsCleared: 0, longWins: 0, swiftWins: 0,
    distinctCards: 0, comebacks: 0,
  },
  comboTimer: 0, aiTimer: 0, frozen: false, seedCounter: 1000,
};

function efSave() {
  try {
    localStorage.setItem('emberfall-v5', JSON.stringify({
      progress: EF_APP.progress, deckIds: EF_APP.deck.map(c => c.id), stats: EF_APP.stats,
    }));
  } catch (e) { /* storage unavailable: play session-only */ }
}
function efLoad() {
  try {
    const raw = localStorage.getItem('emberfall-v5');
    if (!raw) return;
    const data = JSON.parse(raw);
    EF_APP.progress = data.progress || 0;
    if (data.deckIds && data.deckIds.length >= 10) EF_APP.deck = data.deckIds.map(id => EF_CARD_BY_ID[id]).filter(Boolean);
    if (data.stats) Object.assign(EF_APP.stats, data.stats);
  } catch (e) { /* fresh start */ }
}

function efSeededEmbers(seed, n) {
  const rng = efRng(seed);
  for (let i = 0; i < n; i++) {
    EF_FX.particles.push({
      x: rng() * EF_W, y: 200 + rng() * 480, vx: (rng() - 0.5) * 30, vy: -20 - rng() * 50,
      life: 3, age: rng() * 1.5, size: 1.5 + rng() * 2.5, color: rng() < 0.7 ? '#ffb03c' : '#ff5a3c',
    });
  }
}
function efSeededBurst(seed, x, y, color, n) {
  const rng = efRng(seed);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rng() * 0.3;
    const sp = 90 + rng() * 220;
    EF_FX.particles.push({
      x: x + Math.cos(a) * sp * 0.22, y: y + Math.sin(a) * sp * 0.22,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      life: 1, age: 0.22, size: 2 + rng() * 3.5, color,
    });
  }
}

function efStartDuel(rivalIndex, opts) {
  opts = opts || {};
  const rival = EF_RIVALS[Math.max(0, Math.min(39, rivalIndex))];
  const seed = opts.seed || (EF_APP.seedCounter += 7919);
  EF_APP.duel = efNewDuel({
    seed, rival, arena: opts.arena || rival.arena,
    playerDeck: opts.deck || EF_APP.deck, dailyMod: opts.dailyMod || null,
  });
  EF_APP.mode = opts.mode || 'campaign';
  EF_APP.screen = 'duel';
  EF_APP.ui.comboText = '';
  EF_APP.ui.ticker = rival.name + ': "' + rival.taunt + '" · Keys 1-5 play · Space = End Turn';
  EF_FX.reset();
  efConsumeEvents();
}
function efConsumeEvents() {
  const st = EF_APP.duel;
  if (!st) return;
  for (const ev of st.events) {
    if (ev.type === 'damage' && ev.amount > 0) {
      const x = ev.target === 'foe' ? 640 : 640, y = ev.target === 'foe' ? 196 : 560;
      EF_FX.floatText(x + (Math.random() - 0.5) * 60, y, '-' + ev.amount, ev.pierce ? '#c07dff' : '#ffdf4d', ev.amount >= 10 ? 62 : 44);
      EF_FX.burst(x, y, ev.target === 'foe' ? '#ffb03c' : '#ff5a3c', 16);
      EF_AUDIO.hit();
    } else if (ev.type === 'heal' && ev.amount > 0) {
      EF_FX.floatText(640, ev.target === 'player' ? 560 : 196, '+' + ev.amount, '#57d95e', 40);
      EF_AUDIO.heal();
    } else if (ev.type === 'combo') {
      EF_APP.ui.comboText = 'COMBO: ' + ev.name.toUpperCase();
      EF_APP.comboTimer = 2.2; EF_AUDIO.combo();
    } else if (ev.type === 'play') EF_AUDIO.play();
    else if (ev.type === 'block') EF_AUDIO.block();
    else if (ev.type === 'win') { EF_AUDIO.win(); efOnWin(); }
    else if (ev.type === 'loss') { EF_AUDIO.loss(); efOnLoss(); }
  }
  st.events = [];
}
function efOnWin() {
  const st = EF_APP.duel;
  EF_APP.stats.duels++;
  EF_APP.stats.wins++;
  EF_APP.stats.maxChain = Math.max(EF_APP.stats.maxChain, st.stats.maxChain);
  EF_APP.stats.combos += st.stats.combos;
  EF_APP.stats.counters += st.stats.counters;
  EF_APP.stats.burnDamage += st.stats.burnDamage;
  EF_APP.stats.maxHit = Math.max(EF_APP.stats.maxHit, st.stats.maxHit);
  EF_APP.stats.echoes += st.stats.echoes;
  EF_APP.stats.legendaryPlayed += st.stats.legendaryPlayed;
  if (st.player.life >= st.player.maxLife) EF_APP.stats.flawless++;
  if (st.stats.exactLethal) EF_APP.stats.exactLethal++;
  if (st.stats.thornKill) EF_APP.stats.thornWins++;
  if (st.stats.playerMinLife <= 3) EF_APP.stats.comebacks++;
  if (st.round >= 15) EF_APP.stats.longWins++;
  if (st.round <= 4) EF_APP.stats.swiftWins++;
  if (EF_APP.mode === 'draft') EF_APP.stats.draftWins++;
  if (EF_APP.mode === 'daily') EF_APP.stats.dailyWins++;
  if (EF_APP.mode === 'campaign') {
    EF_APP.progress = Math.max(EF_APP.progress, st.rival.index + 1);
    EF_APP.stats.courtsCleared = Math.floor(EF_APP.progress / 8);
  }
  const rng = efRng(st.rival.index * 131 + st.round * 17 + 7);
  const pool = EF_CARDS.filter(c => c.tier >= 2);
  EF_APP.rewards = [0, 1, 2].map(i => pool[Math.floor(rng() * pool.length)]);
  EF_APP.rewards[0] = efCard(st.rival.suit, 'strike', 5);
  EF_APP.stats.distinctCards = new Set(EF_APP.deck.map(c => c.id)).size;
  efSave();
  setTimeout(() => { if (EF_APP.duel && EF_APP.duel.over) EF_APP.screen = 'win'; }, 900);
}
function efOnLoss() {
  EF_APP.stats.duels++;
  efSave();
  setTimeout(() => { if (EF_APP.duel && EF_APP.duel.over) EF_APP.screen = 'loss'; }, 900);
}

function efPlayerPlay(index) {
  const st = EF_APP.duel;
  if (!st || st.over || st.turn !== 'player') return;
  const card = st.player.hand[index];
  if (!card || card.cost > st.player.energy) return;
  const rect = (EF_APP.ui.handRects || [])[index];
  if (rect) EF_FX.flyCard(card, rect.x, rect.y, 640 - 40, 320, null);
  efPlayCard(st, 'player', index);
  efConsumeEvents();
}
function efPlayerEndTurn() {
  const st = EF_APP.duel;
  if (!st || st.over || st.turn !== 'player') return;
  efEndTurn(st, 'player');
  efConsumeEvents();
  EF_APP.aiTimer = 0.5;
}
function efAiStep() {
  const st = EF_APP.duel;
  if (!st || st.over || st.turn !== 'foe') return true;
  const f = st.foe, profile = st.rival.profile;
  let best = -1, bestScore = 0.4;
  f.hand.forEach((card, i) => {
    if (card.cost > f.energy) return;
    const s = efScoreCard(st, f, st.player, card, profile);
    if (s > bestScore) { bestScore = s; best = i; }
  });
  if (best < 0) { efEndTurn(st, 'foe'); efConsumeEvents(); return true; }
  efPlayCard(st, 'foe', best);
  efConsumeEvents();
  return st.over;
}

/* ---------- Screenshot scene setups (deterministic, FX frozen) ---------- */
function efSceneCover() {
  const rival = EF_RIVALS[31];
  const st = efNewDuel({ seed: 20261218, rival, arena: EF_ARENAS[0], playerDeck: efStarterDeck(), dailyMod: 'thorns3' });
  st.round = 6; st.player.life = 22; st.player.block = 6; st.foe.life = 18;
  st.player.thorns = 5; st.player.ward = 1;
  st.foe.hand = [efCard('thorn', 'thorns', 5), efCard('ember', 'strike', 2), efCard('tide', 'draw', 2), efCard('gale', 'hex', 2)];
  st.foe.played = [efCard('thorn', 'strike', 3), efCard('thorn', 'guard', 2)];
  EF_APP.duel = st; EF_APP.screen = 'cover'; EF_APP.frozen = true;
  EF_FX.reset(); efSeededEmbers(777, 60); efSeededBurst(778, 798, 414, '#ffd94d', 30);
}
function efSceneDuel() {
  const rival = EF_RIVALS[34];
  const st = efNewDuel({ seed: 20261219, rival, arena: EF_ARENAS[1], playerDeck: efStarterDeck() });
  st.round = 8; st.player.life = 19; st.player.block = 4; st.foe.life = 24; st.foe.block = 5;
  st.player.energy = 4; st.player.maxEnergy = 6;
  st.foe.hand = [efCard('gale', 'echo', 5), efCard('gale', 'strike', 3), efCard('tide', 'guard', 3), efCard('ember', 'hex', 2), efCard('gale', 'draw', 2)];
  st.foe.played = [efCard('gale', 'echo', 5), efCard('gale', 'strike', 3)];
  st.player.played = [efCard('tide', 'cleanse', 4), efCard('tide', 'mend', 3)];
  st.player.hand = [efCard('ember', 'strike', 5), efCard('gale', 'thorns', 5), efCard('ember', 'strike', 4), efCard('thorn', 'drain', 5), efCard('ember', 'burn', 5)];
  st.player.chainSuit = 'ember'; st.player.chainCount = 2; st.foe.lastSuit = 'thorn';
  EF_APP.duel = st; EF_APP.screen = 'duel'; EF_APP.frozen = true;
  EF_APP.ui.comboText = 'COMBO: PURIFYING BLOOM — HEAL +4';
  EF_APP.ui.ticker = 'PURIFYING BLOOM! The springs heal as the echo oracle watches · CLEANSED! Poison and burn washed away';
  EF_FX.reset(); efSeededEmbers(888, 50);
  st.player.discard = [efCard('ember', 'strike', 1), efCard('tide', 'guard', 1), efCard('gale', 'draw', 1)];
  EF_FX.flights.push({ card: efCard('ember', 'strike', 4), x0: 520, y0: 520, x1: 470, y1: 150, age: 0.23, dur: 0.42, onDone: null });
  EF_FX.floaters.push({ x: 684, y: 160, text: '-13', color: '#ffdf4d', size: 66, age: 0.25, life: 1.15 });
  efSeededBurst(889, 596, 176, '#ffb03c', 34);
}
function efSceneLadder() {
  EF_APP.progress = 31; EF_APP.screen = 'ladder'; EF_APP.frozen = true;
  EF_FX.reset(); efSeededEmbers(999, 40);
}
function efSceneWin() {
  const rival = EF_RIVALS[31];
  const st = efNewDuel({ seed: 20261220, rival, arena: EF_ARENAS[0], playerDeck: efStarterDeck() });
  st.round = 9; st.player.life = 17; st.foe.life = 0;
  st.stats.maxChain = 4; st.stats.combos = 3; st.stats.maxHit = 14; st.stats.counters = 2;
  EF_APP.duel = st; EF_APP.screen = 'win'; EF_APP.frozen = true;
  EF_APP.rewards = [efCard('ember', 'strike', 5), efCard('tide', 'cleanse', 4), efCard('gale', 'pierce', 4)];
  EF_FX.reset(); efSeededEmbers(111, 90); efSeededBurst(112, 640, 240, '#ffd94d', 40);
}

/* ---------- Input ---------- */
function efHit(rects, x, y) {
  if (!rects) return -1;
  for (let i = rects.length - 1; i >= 0; i--) {
    const r = rects[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}
function efOnClick(x, y) {
  EF_AUDIO.ensure(); EF_AUDIO.click();
  const ui = EF_APP.ui;
  if (EF_APP.screen === 'title') {
    const i = efHit(ui.buttons, x, y);
    if (i < 0) return;
    const id = ui.buttons[i].id;
    if (id === 'campaign') EF_APP.screen = 'ladder';
    else if (id === 'quick') efStartDuel(Math.min(39, EF_APP.progress + Math.floor(Math.random() * 4)), { mode: 'quick' });
    else if (id === 'daily') {
      const d = new Date(); const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
      const rng = efRng(seed);
      efStartDuel(Math.floor(rng() * 40), { mode: 'daily', seed, dailyMod: ['thorns3', 'block6', 'energy'][Math.floor(rng() * 3)] });
    } else if (id === 'draft') {
      EF_APP.draft = { picks: [], offer: [], rng: efRng(Date.now() % 100000) };
      efDraftOffer(); EF_APP.screen = 'draft';
    } else if (id === 'deck') EF_APP.screen = 'deck';
    else if (id === 'achievements') EF_APP.screen = 'achievements';
    else if (id === 'help') EF_APP.screen = 'help';
  } else if (EF_APP.screen === 'ladder') {
    if (efHit([ui.fightBtn], x, y) >= 0) efStartDuel(Math.min(39, EF_APP.progress), { mode: EF_APP.mode === 'draft' ? 'draft' : 'campaign' });
  } else if (EF_APP.screen === 'duel') {
    const hi = efHit(ui.handRects, x, y);
    if (hi >= 0) { efPlayerPlay(ui.handRects[hi].index); return; }
    if (efHit([ui.endTurnBtn], x, y) >= 0) efPlayerEndTurn();
  } else if (EF_APP.screen === 'win') {
    const ri = efHit(ui.rewardRects, x, y);
    if (ri >= 0) {
      EF_APP.deck.push(EF_APP.rewards[ri]);
      EF_APP.stats.distinctCards = new Set(EF_APP.deck.map(c => c.id)).size;
      efSave(); EF_APP.screen = 'ladder';
    }
  } else if (EF_APP.screen === 'loss') {
    const i = efHit(ui.buttons, x, y);
    if (i >= 0 && ui.buttons[i].id === 'rematch') efStartDuel(EF_APP.duel.rival.index, { mode: EF_APP.mode });
    else if (i >= 0) EF_APP.screen = 'ladder';
  } else if (EF_APP.screen === 'draft') {
    const di = efHit(ui.draftRects, x, y);
    if (di >= 0) {
      EF_APP.draft.picks.push(EF_APP.draft.offer[di]);
      if (EF_APP.draft.picks.length >= 10) {
        EF_APP.deck = EF_APP.draft.picks.flatMap(c => [c, c]);
        EF_APP.mode = 'draft'; efSave(); EF_APP.screen = 'ladder';
      } else efDraftOffer();
    }
  } else if (EF_APP.screen === 'deck' || EF_APP.screen === 'help' || EF_APP.screen === 'achievements') {
    if (efHit(ui.buttons, x, y) >= 0) EF_APP.screen = 'title';
  }
}
function efDraftOffer() {
  const rng = EF_APP.draft.rng;
  EF_APP.draft.offer = [0, 1, 2].map(() => EF_CARDS[Math.floor(rng() * EF_CARDS.length)]);
}
function efOnKey(key) {
  if (key === 'm' || key === 'M') { EF_AUDIO.muted = !EF_AUDIO.muted; return; }
  if (key === 'Escape') { EF_APP.screen = 'title'; return; }
  if (EF_APP.screen !== 'duel') return;
  if (key >= '1' && key <= '5') efPlayerPlay(Number(key) - 1);
  else if (key === ' ') efPlayerEndTurn();
}

/* ---------- Boot + loop ---------- */
function efDrawFlights(ctx) {
  for (const fl of EF_FX.flights) {
    const t = Math.min(1, fl.age / fl.dur);
    const e = 1 - Math.pow(1 - t, 2);
    const x = fl.x0 + (fl.x1 - fl.x0) * e, y = fl.y0 + (fl.y1 - fl.y0) * e - Math.sin(t * Math.PI) * 60;
    ctx.save(); ctx.translate(x + 40, y + 56); ctx.rotate((t - 0.5) * 0.5);
    efDrawCard(ctx, -40, -56, 80, 112, fl.card, {});
    ctx.restore();
  }
}
function efFrame(ctx) {
  const ui = EF_APP.ui;
  switch (EF_APP.screen) {
    case 'cover': efDrawCover(ctx, EF_APP.duel, ui); break;
    case 'duel': efDrawDuel(ctx, EF_APP.duel, ui); break;
    case 'ladder': efDrawLadder(ctx, EF_APP.progress, ui); break;
    case 'win': efDrawWin(ctx, EF_APP.duel, EF_APP.rewards, ui); break;
    case 'loss': efDrawLoss(ctx, EF_APP.duel, ui); break;
    case 'draft': efDrawDraft(ctx, EF_APP.draft, ui); break;
    case 'deck': efDrawDeck(ctx, EF_APP.deck, ui); break;
    case 'help': efDrawHelp(ctx, ui); break;
    case 'achievements': efDrawAchievements(ctx, EF_APP.stats, ui); break;
    default: efDrawTitle(ctx, ui);
  }
  efDrawFlights(ctx);
  EF_FX.draw(ctx);
}
function efBoot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  efLoad();
  const params = new URLSearchParams(location.search);
  const scene = params.get('scene');
  if (scene === 'cover') efSceneCover();
  else if (scene === 'duel') efSceneDuel();
  else if (scene === 'ladder') efSceneLadder();
  else if (scene === 'win') efSceneWin();
  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * EF_W / r.width, y: (ev.clientY - r.top) * EF_H / r.height };
  }
  canvas.addEventListener('click', ev => { const p = toGame(ev); efOnClick(p.x, p.y); });
  canvas.addEventListener('mousemove', ev => {
    const p = toGame(ev);
    EF_APP.ui.hover = efHit(EF_APP.ui.handRects, p.x, p.y);
    EF_APP.ui.hoverReward = efHit(EF_APP.ui.rewardRects, p.x, p.y);
    EF_APP.ui.hoverDraft = efHit(EF_APP.ui.draftRects, p.x, p.y);
  });
  window.addEventListener('keydown', ev => { efOnKey(ev.key); if (ev.key === ' ') ev.preventDefault(); });
  function fit() {
    const scale = Math.min(window.innerWidth / EF_W, window.innerHeight / EF_H);
    canvas.style.width = Math.floor(EF_W * scale) + 'px';
    canvas.style.height = Math.floor(EF_H * scale) + 'px';
  }
  window.addEventListener('resize', fit); fit();
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!EF_APP.frozen) {
      EF_FX.update(dt);
      if (Math.random() < 0.3) EF_FX.embers(1, 640, 700, 900);
      if (EF_APP.comboTimer > 0) { EF_APP.comboTimer -= dt; if (EF_APP.comboTimer <= 0) EF_APP.ui.comboText = ''; }
      if (EF_APP.duel && EF_APP.duel.turn === 'foe' && !EF_APP.duel.over) {
        EF_APP.aiTimer -= dt;
        if (EF_APP.aiTimer <= 0) { efAiStep(); EF_APP.aiTimer = 0.45; }
      }
    }
    ctx.save();
    if (EF_FX.shake > 0) ctx.translate((Math.random() - 0.5) * EF_FX.shake, (Math.random() - 0.5) * EF_FX.shake);
    efFrame(ctx);
    ctx.restore();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.__EF_STATE__ = () => ({
    screen: EF_APP.screen,
    duel: EF_APP.duel ? {
      round: EF_APP.duel.round, turn: EF_APP.duel.turn, over: EF_APP.duel.over, winner: EF_APP.duel.winner,
      playerLife: EF_APP.duel.player.life, foeLife: EF_APP.duel.foe.life,
      hand: EF_APP.duel.player.hand.map(c => c.id),
    } : null,
    progress: EF_APP.progress,
  });
  window.__EF__ = {
    census: () => Object.assign(efCensus(), { rivals: EF_RIVALS.length }),
    handCardRect: i => (EF_APP.ui.handRects || [])[i] || null,
    buttonsFor: () => EF_APP.ui.buttons || [],
    app: EF_APP,
  };
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', efBoot);
  else efBoot();
}
