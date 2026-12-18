'use strict';
/* Emberfall Duels v5 — presentation layer. Screenshot-first broadcast stage:
   spotlighted perspective arena, large character busts, oversized readable
   cards, bold census strip, TV scorebug and commentary ticker. Every key
   text is sized to survive a 320px-wide thumbnail. */

const EF_W = 1280, EF_H = 720;
function efRR(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function efText(ctx, text, x, y, size, color, align, weight, stroke) {
  ctx.font = (weight || 800) + ' ' + size + 'px Arial, sans-serif';
  ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineWidth = Math.max(3, size / 7); ctx.strokeStyle = 'rgba(8,5,3,0.9)'; ctx.strokeText(text, x, y); }
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
function efSuit(id) { return EF_SUITS.find(s => s.id === id); }

function efGlyph(ctx, glyph, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.strokeStyle = color;
  if (glyph === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.75, -s * 0.25, s * 0.6, s * 0.45, 0, s);
    ctx.bezierCurveTo(-s * 0.6, s * 0.45, -s * 0.75, -s * 0.25, 0, -s); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.9)';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.25);
    ctx.bezierCurveTo(s * 0.35, s * 0.1, s * 0.3, s * 0.5, 0, s * 0.72);
    ctx.bezierCurveTo(-s * 0.3, s * 0.5, -s * 0.35, s * 0.1, 0, -s * 0.25); ctx.fill();
  } else if (glyph === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.8, s * 0.1, s * 0.62, s * 0.75, 0, s);
    ctx.bezierCurveTo(-s * 0.62, s * 0.75, -s * 0.8, s * 0.1, 0, -s); ctx.fill();
    ctx.fillStyle = 'rgba(220,245,255,0.85)';
    ctx.beginPath(); ctx.arc(-s * 0.22, s * 0.25, s * 0.18, 0, Math.PI * 2); ctx.fill();
  } else if (glyph === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.85, -s * 0.3, s * 0.7, s * 0.6, 0, s);
    ctx.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.85, -s * 0.3, 0, -s); ctx.fill();
    ctx.lineWidth = s * 0.14; ctx.strokeStyle = 'rgba(10,40,14,0.55)';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.8); ctx.lineTo(0, s * 0.85); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, s, Math.PI * 0.32, Math.PI * 1.68);
    ctx.arc(s * 0.42, 0, s * 0.78, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/* Large readable card. opts: faceDown, dim, chain, counter, affordable, selected */
function efDrawCard(ctx, x, y, w, h, card, opts) {
  opts = opts || {};
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  if (opts.faceDown) {
    efRR(ctx, x, y, w, h, 12); ctx.fillStyle = '#1b2a52'; ctx.fill();
    ctx.shadowBlur = 0; ctx.lineWidth = 3; ctx.strokeStyle = '#c9a13c'; ctx.stroke();
    efGlyph(ctx, 'flame', x + w / 2, y + h / 2, w * 0.24, '#e8b93c');
    ctx.restore(); return;
  }
  const suit = efSuit(card.suit);
  const rarityColor = EF_RARITY_COLORS[card.rarity];
  if (card.rarity === 'LEGENDARY') { ctx.shadowColor = 'rgba(255,201,60,0.75)'; ctx.shadowBlur = 26; }
  efRR(ctx, x, y, w, h, 12);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#fdf6e3'); grad.addColorStop(1, '#e9dcc0');
  ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(3, w * 0.028); ctx.strokeStyle = rarityColor; ctx.stroke();
  /* name band */
  const bandH = h * 0.16;
  ctx.save(); efRR(ctx, x, y, w, bandH + 10, 12); ctx.clip();
  ctx.fillStyle = suit.dark; ctx.fillRect(x, y, w, bandH + 10); ctx.restore();
  const orbR = w * 0.105;
  const nameAvail = w - 4 * orbR - 12;
  const words = card.name.split(' ');
  let nameSize = Math.max(9.5, w * 0.095);
  ctx.font = '800 ' + nameSize + 'px Arial, sans-serif';
  let line1 = card.name, line2 = '';
  if (ctx.measureText(card.name).width > nameAvail && words.length > 1) {
    line1 = words.slice(0, -1).join(' '); line2 = words[words.length - 1];
  }
  while (nameSize > 8 && Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) > nameAvail) {
    nameSize -= 0.5; ctx.font = '800 ' + nameSize + 'px Arial, sans-serif';
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 2 * orbR + 5, y, w - 4 * orbR - 10, bandH + 10); ctx.clip();
  efText(ctx, line1, x + w / 2, y + bandH * (line2 ? 0.32 : 0.52), nameSize, '#ffffff');
  if (line2) efText(ctx, line2, x + w / 2, y + bandH * 0.72, nameSize, '#ffffff');
  ctx.restore();
  /* cost orb */
  ctx.beginPath(); ctx.arc(x + orbR + 4, y + orbR + 4, orbR, 0, Math.PI * 2);
  ctx.fillStyle = opts.affordable === false ? '#b03a2e' : '#f5b921'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#6e4d00'; ctx.stroke();
  efText(ctx, String(card.cost), x + orbR + 4, y + orbR + 5, orbR * 1.25, '#231600', 'center', 900);
  /* suit badge */
  ctx.beginPath(); ctx.arc(x + w - orbR - 4, y + orbR + 4, orbR * 0.92, 0, Math.PI * 2);
  ctx.fillStyle = '#fff8ea'; ctx.fill(); ctx.strokeStyle = suit.dark; ctx.stroke();
  efGlyph(ctx, suit.glyph, x + w - orbR - 4, y + orbR + 4, orbR * 0.58, suit.color);
  /* art window */
  const ay = y + bandH + 6, ah = h * 0.28;
  ctx.save(); efRR(ctx, x + 8, ay, w - 16, ah, 8); ctx.clip();
  const ag = ctx.createRadialGradient(x + w / 2, ay + ah / 2, 6, x + w / 2, ay + ah / 2, w * 0.62);
  ag.addColorStop(0, suit.color); ag.addColorStop(1, suit.dark);
  ctx.fillStyle = ag; ctx.fillRect(x + 8, ay, w - 16, ah);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(x + w / 2, ay + ah / 2, i * w * 0.13, 0, Math.PI * 2); ctx.stroke(); }
  efGlyph(ctx, suit.glyph, x + w / 2, ay + ah / 2, ah * 0.34, 'rgba(255,255,255,0.95)');
  ctx.restore();
  /* headline value */
  const kind = EF_KINDS.find(k => k.id === card.kind);
  const mini = w < 95;
  efText(ctx, String(card.value), x + w / 2, ay + ah + h * 0.09, mini ? h * 0.22 : h * 0.17, '#1d1503', 'center', 900);
  efText(ctx, kind.label, x + w / 2, ay + ah + h * 0.17, Math.max(9, w * 0.085), suit.dark, 'center', 900);
  /* kind pill + rarity */
  const pillY = ay + ah + h * 0.21;
  const pillH = Math.max(13, h * 0.07);
  ctx.font = '800 ' + Math.max(8.5, w * 0.07) + 'px Arial, sans-serif';
  const pillW = ctx.measureText(card.kind.toUpperCase()).width + 14;
  efRR(ctx, x + 8, pillY, pillW, pillH, 7); ctx.fillStyle = suit.color; ctx.fill();
  efText(ctx, card.kind.toUpperCase(), x + 8 + pillW / 2, pillY + pillH / 2 + 0.5, Math.max(8.5, w * 0.07), '#ffffff');
  if (!mini) efText(ctx, card.rarity, x + w - 9, pillY + pillH / 2 + 0.5, Math.max(9, w * 0.062), rarityColor === '#9fb3c8' ? '#5a6b7d' : rarityColor, 'right', 900);
  /* effect text (full-size cards only; minis keep value + kind readable) */
  if (!mini) {
    const tSize = Math.max(10, w * 0.07);
    ctx.font = '600 ' + tSize + 'px Arial, sans-serif';
    const tWords = card.text.split(' '); const lines = []; let cur = '';
    for (const wd of tWords) {
      if (ctx.measureText(cur + ' ' + wd).width > w - 18 && cur) { lines.push(cur); cur = wd; } else cur = cur ? cur + ' ' + wd : wd;
    }
    if (cur) lines.push(cur);
    const textTop = pillY + pillH + h * 0.05;
    const maxLines = Math.max(1, Math.min(3, Math.floor((y + h - 7 - textTop) / (tSize + 2.5))));
    lines.slice(0, maxLines).forEach((ln, i) => efText(ctx, ln, x + w / 2, textTop + i * (tSize + 2.5), tSize, '#4a3b1e', 'center', 600));
  }
  /* ribbons */
  let ry = ay + 6;
  if (opts.chain && opts.chain > 1) {
    efRR(ctx, x + w - 78, ry, 70, 22, 6); ctx.fillStyle = '#d63c1e'; ctx.fill();
    efText(ctx, 'CHAIN x' + opts.chain, x + w - 43, ry + 11, 13, '#ffffff', 'center', 900); ry += 26;
  }
  if (opts.counter) {
    efRR(ctx, x + w - 78, ry, 70, 22, 6); ctx.fillStyle = '#e8a10c'; ctx.fill();
    efText(ctx, 'COUNTER +1', x + w - 43, ry + 11, 11.5, '#231600', 'center', 900);
  }
  if (opts.dim) { efRR(ctx, x, y, w, h, 12); ctx.fillStyle = 'rgba(10,10,20,0.45)'; ctx.fill(); }
  if (opts.selected) { efRR(ctx, x - 3, y - 3, w + 6, h + 6, 14); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke(); }
  ctx.restore();
}

/* Character bust: robe, head, hair, court accessory, determined face.
   flip=true mirrors so rivals face left toward the player. */
function efDrawPortrait(ctx, cx, baseY, size, portrait, suitColor, flip) {
  ctx.save(); ctx.translate(cx, baseY); if (flip) ctx.scale(-1, 1);
  const s = size / 100;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 2, 52 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  /* robe */
  ctx.beginPath();
  ctx.moveTo(-52 * s, 0); ctx.quadraticCurveTo(-50 * s, -52 * s, -26 * s, -66 * s);
  ctx.lineTo(26 * s, -66 * s); ctx.quadraticCurveTo(50 * s, -52 * s, 52 * s, 0); ctx.closePath();
  ctx.fillStyle = portrait.robe; ctx.fill();
  ctx.lineWidth = 2.5 * s; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.stroke();
  /* robe trim + gem */
  ctx.beginPath(); ctx.moveTo(-14 * s, -64 * s); ctx.lineTo(0, -30 * s); ctx.lineTo(14 * s, -64 * s);
  ctx.lineWidth = 3.5 * s; ctx.strokeStyle = suitColor; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -44 * s, 6 * s, 0, Math.PI * 2); ctx.fillStyle = suitColor; ctx.fill();
  /* shoulders */
  ctx.beginPath(); ctx.arc(-34 * s, -58 * s, 13 * s, 0, Math.PI * 2); ctx.fillStyle = portrait.robe; ctx.fill();
  ctx.beginPath(); ctx.arc(34 * s, -58 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
  /* neck + head */
  ctx.fillStyle = portrait.skin; ctx.fillRect(-8 * s, -76 * s, 16 * s, 14 * s);
  ctx.beginPath(); ctx.arc(0, -92 * s, 24 * s, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2 * s; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
  /* hair styles */
  ctx.fillStyle = portrait.hair;
  if (portrait.hairStyle === 0) {
    ctx.beginPath();
    for (let i = -3; i <= 3; i++) {
      ctx.moveTo(i * 7 * s - 4 * s, -108 * s); ctx.lineTo(i * 7 * s, (-122 - (3 - Math.abs(i)) * 3) * s); ctx.lineTo(i * 7 * s + 4 * s, -108 * s);
    }
    ctx.fill();
    ctx.beginPath(); ctx.arc(0, -104 * s, 23 * s, Math.PI, Math.PI * 2); ctx.fill();
  } else if (portrait.hairStyle === 1) {
    ctx.beginPath(); ctx.arc(0, -98 * s, 26 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillRect(-26 * s, -98 * s, 9 * s, 34 * s); ctx.fillRect(17 * s, -98 * s, 9 * s, 34 * s);
  } else if (portrait.hairStyle === 2) {
    ctx.beginPath(); ctx.arc(0, -104 * s, 23 * s, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -120 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, -80 * s, 20 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
  }
  /* court accessory */
  if (portrait.accessory === 'crown') {
    ctx.fillStyle = '#f5b921'; ctx.strokeStyle = '#8a5f00'; ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-20 * s, -108 * s); ctx.lineTo(-20 * s, -124 * s); ctx.lineTo(-10 * s, -114 * s);
    ctx.lineTo(0, -128 * s); ctx.lineTo(10 * s, -114 * s); ctx.lineTo(20 * s, -124 * s); ctx.lineTo(20 * s, -108 * s);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(0, -113 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
  } else if (portrait.accessory === 'horns') {
    ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18 * s, -106 * s); ctx.quadraticCurveTo(-32 * s, -122 * s, -28 * s, -136 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18 * s, -106 * s); ctx.quadraticCurveTo(32 * s, -122 * s, 28 * s, -136 * s); ctx.stroke();
  } else if (portrait.accessory === 'hood') {
    ctx.strokeStyle = portrait.robe; ctx.lineWidth = 8 * s;
    ctx.beginPath(); ctx.arc(0, -94 * s, 27 * s, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
  } else if (portrait.accessory === 'mask') {
    ctx.fillStyle = '#5d2fa3';
    ctx.beginPath(); ctx.arc(8 * s, -92 * s, 20 * s, -Math.PI * 0.55, Math.PI * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(16 * s, -96 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
  } else if (portrait.accessory === 'halo') {
    ctx.strokeStyle = '#ffc93c'; ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.ellipse(0, -126 * s, 17 * s, 5.5 * s, 0, 0, Math.PI * 2); ctx.stroke();
  }
  /* face: brows, eyes, grin */
  ctx.strokeStyle = '#241407'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14 * s, -100 * s); ctx.lineTo(-5 * s, -97.5 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14 * s, -100 * s); ctx.lineTo(5 * s, -97.5 * s); ctx.stroke();
  ctx.fillStyle = '#241407';
  ctx.beginPath(); ctx.arc(-9 * s, -93 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9 * s, -93 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  if (portrait.grin === 0) ctx.arc(0, -84 * s, 8 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (portrait.grin === 1) { ctx.moveTo(-8 * s, -81 * s); ctx.quadraticCurveTo(0, -76 * s, 9 * s, -83 * s); }
  else { ctx.moveTo(-7 * s, -80 * s); ctx.lineTo(7 * s, -80 * s); }
  ctx.stroke();
  if (portrait.scar) { ctx.strokeStyle = 'rgba(120,40,30,0.8)'; ctx.lineWidth = 1.8 * s; ctx.beginPath(); ctx.moveTo(13 * s, -102 * s); ctx.lineTo(9 * s, -88 * s); ctx.stroke(); }
  /* rim light toward centre */
  ctx.strokeStyle = suitColor; ctx.globalAlpha = 0.85; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.arc(0, -92 * s, 25 * s, -0.5, 0.9); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();
}

/* Broadcast arena backdrop: stands with camera flashes, spotlight cone,
   perspective floor with glowing duel ring, vignette. */
function efBackdrop(ctx, suitId) {
  const suit = efSuit(suitId || 'ember');
  const g = ctx.createLinearGradient(0, 0, 0, EF_H);
  g.addColorStop(0, '#070a16'); g.addColorStop(0.45, '#10182b'); g.addColorStop(1, '#0a0c12');
  ctx.fillStyle = g; ctx.fillRect(0, 0, EF_W, EF_H);
  /* crowd stands */
  ctx.fillStyle = 'rgba(20,26,46,0.9)'; ctx.fillRect(0, 0, EF_W, 150);
  const rng = efRng(4242);
  for (let i = 0; i < 260; i++) {
    const x = rng() * EF_W, y = 8 + rng() * 132;
    ctx.fillStyle = rng() < 0.06 ? 'rgba(255,240,200,0.95)' : 'rgba(150,170,220,' + (0.12 + rng() * 0.25) + ')';
    ctx.beginPath(); ctx.arc(x, y, rng() < 0.06 ? 2.2 : 1.4, 0, Math.PI * 2); ctx.fill();
  }
  /* spotlight cone */
  const cone = ctx.createLinearGradient(0, 0, 0, 560);
  cone.addColorStop(0, 'rgba(255,214,140,0.20)'); cone.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.moveTo(560, 0); ctx.lineTo(720, 0); ctx.lineTo(1060, 560); ctx.lineTo(220, 560); ctx.closePath(); ctx.fill();
  const glow = ctx.createRadialGradient(640, 420, 40, 640, 420, 560);
  glow.addColorStop(0, 'rgba(255,200,110,0.16)'); glow.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, EF_W, EF_H);
  /* perspective floor */
  ctx.beginPath();
  ctx.moveTo(210, 250); ctx.lineTo(1070, 250); ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath();
  const fg = ctx.createLinearGradient(0, 250, 0, 720);
  fg.addColorStop(0, '#123b2e'); fg.addColorStop(0.5, '#0e4d33'); fg.addColorStop(1, '#09301f');
  ctx.fillStyle = fg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.28)'; ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 72, 250); ctx.lineTo(640 + i * 190, 720); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const y = 250 + Math.pow(i / 5, 1.6) * 470;
    ctx.beginPath(); ctx.moveTo(210 - (y - 250) * 0.45, y); ctx.lineTo(1070 + (y - 250) * 0.45, y); ctx.stroke();
  }
  /* glowing duel ring */
  ctx.save();
  ctx.shadowColor = suit.color; ctx.shadowBlur = 24;
  ctx.strokeStyle = suit.color; ctx.lineWidth = 4; ctx.globalAlpha = 0.8;
  ctx.beginPath(); ctx.ellipse(640, 452, 310, 92, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 0.35; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(640, 452, 250, 70, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  /* vignette */
  const vg = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, EF_W, EF_H);
}

function efScorePanel(ctx, x, y, name, f, color, right) {
  efRR(ctx, x, y, 316, 66, 10);
  ctx.fillStyle = 'rgba(8,10,20,0.88)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = color; ctx.stroke();
  efText(ctx, name, right ? x + 302 : x + 14, y + 17, 17, '#ffffff', right ? 'right' : 'left', 900);
  efText(ctx, String(Math.max(0, f.life)), right ? x + 302 : x + 14, y + 45, 34, '#ffd94d', right ? 'right' : 'left', 900);
  const bx = right ? x + 14 : x + 78, bw = 224;
  efRR(ctx, bx, y + 38, bw, 13, 6); ctx.fillStyle = '#2a2f42'; ctx.fill();
  const frac = Math.max(0, Math.min(1, f.life / f.maxLife));
  efRR(ctx, bx, y + 38, bw * frac, 13, 6); ctx.fillStyle = frac > 0.35 ? '#57d95e' : '#ff5a3c'; ctx.fill();
  if (f.block > 0) efText(ctx, 'BLOCK ' + f.block, bx + bw / 2, y + 44.5, 12, '#0b1020', 'center', 900);
  const pills = [];
  if (f.burnTurns > 0) pills.push(['BURN ' + f.burn, '#ff5a3c']);
  if (f.thorns > 0) pills.push(['THORNS ' + f.thorns, '#57d95e']);
  if (f.ward > 0) pills.push(['WARD ' + f.ward, '#3fa7ff']);
  if (f.hex > 0) pills.push(['HEX -' + f.hex, '#b07dff']);
  if (f.momentum > 0) pills.push(['MOMENTUM +' + f.momentum, '#ffb03c']);
  let px = right ? x + 316 : x;
  ctx.font = '900 13px Arial, sans-serif';
  for (const [label, col] of pills) {
    const w = ctx.measureText(label).width + 18;
    if (right) px -= w;
    efRR(ctx, px, y + 72, w, 22, 8); ctx.fillStyle = col; ctx.fill();
    efText(ctx, label, px + w / 2, y + 83, 13, '#10131f', 'center', 900);
    if (!right) px += w + 6; else px -= 6;
  }
}

function efCensusStrip(ctx, y, big) {
  const c = efCensus();
  const h = big ? 40 : 30;
  efRR(ctx, 190, y, 900, h, 10);
  ctx.fillStyle = 'rgba(10,8,4,0.92)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#c9a13c'; ctx.stroke();
  efText(ctx, c.cards + ' CARDS · ' + EF_RIVALS.length + ' RIVALS · ' + c.combos + ' COMBOS · ' + c.arenas + ' ARENAS',
    640, y + h / 2 + 1, big ? 27 : 21, '#ffd94d', 'center', 900);
}

function efTicker(ctx, text) {
  ctx.fillStyle = 'rgba(5,6,12,0.94)'; ctx.fillRect(0, 690, EF_W, 30);
  efRR(ctx, 10, 695, 52, 20, 5); ctx.fillStyle = '#d63c1e'; ctx.fill();
  efText(ctx, 'LIVE', 36, 705, 13, '#ffffff', 'center', 900);
  efText(ctx, text, 74, 705, 15, '#f3e9cf', 'left', 700);
}

function efButton(ctx, x, y, w, h, label, opts) {
  opts = opts || {};
  efRR(ctx, x, y, w, h, 12);
  ctx.fillStyle = opts.color || '#f5b921'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = opts.border || '#8a5f00'; ctx.stroke();
  efText(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 21, opts.textColor || '#231600', 'center', 900);
  return { x, y, w, h, id: opts.id || label };
}

/* ---- COVER: one dramatic face-off scene ---- */
function efDrawCover(ctx, st, ui) {
  efBackdrop(ctx, st.arena.suit);
  const rival = st.rival;
  /* title */
  ctx.save();
  ctx.shadowColor = 'rgba(255,120,40,0.8)'; ctx.shadowBlur = 30;
  efText(ctx, 'EMBERFALL DUELS', 640, 52, 64, '#ffd94d', 'center', 900, true);
  ctx.restore();
  efText(ctx, 'A DUELLING CARD GAME OF CHAINS & COMBOS', 640, 92, 17, '#f3e9cf', 'center', 800);
  efCensusStrip(ctx, 104, true);
  /* scorebug */
  efScorePanel(ctx, 14, 150, 'YOU — DUELIST', st.player, '#57d95e', false);
  efScorePanel(ctx, 950, 150, rival.name.toUpperCase(), st.foe, efSuit(rival.suit).color, true);
  efRR(ctx, 470, 150, 340, 26, 8); ctx.fillStyle = 'rgba(8,10,20,0.85)'; ctx.fill();
  efText(ctx, 'ARENA: ' + st.arena.name.toUpperCase(), 640, 163, 14, '#ffd94d', 'center', 900);
  efRR(ctx, 548, 178, 184, 48, 10); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  efText(ctx, 'ROUND ' + st.round, 640, 192, 22, '#ffffff', 'center', 900);
  efText(ctx, 'YOUR TURN', 640, 212, 14, '#ffd94d', 'center', 900);
  /* portraits face off */
  const pPortrait = { skin: '#f2c79b', hair: '#6b3d1a', robe: '#1d3a6e', accessory: 'none', hairStyle: 0, grin: 0, scar: false };
  efDrawPortrait(ctx, 262, 545, 240, pPortrait, '#3fa7ff', false);
  efDrawPortrait(ctx, 1018, 545, 240, rival.portrait, efSuit(rival.suit).color, true);
  efRR(ctx, 142, 549, 240, 30, 8); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  efText(ctx, 'YOU · DUELIST', 262, 564, 16, '#ffffff', 'center', 900);
  efRR(ctx, 898, 549, 240, 30, 8); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  efText(ctx, rival.name.toUpperCase(), 1018, 564, 16, '#ffffff', 'center', 900);
  /* intent bubble */
  const intent = efIntent(st);
  efRR(ctx, 736, 300, 214, 56, 12); ctx.fillStyle = '#fdf6e3'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#8a5f00'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(950, 324); ctx.lineTo(982, 334); ctx.lineTo(950, 340); ctx.closePath(); ctx.fillStyle = '#fdf6e3'; ctx.fill();
  efText(ctx, 'INTENT', 843, 316, 12, '#8a6d1f', 'center', 900);
  efText(ctx, intent.text, 843, 339, 24, '#8f2413', 'center', 900);
  /* hand: 3 large cards (drawn under the hero strike) */
  const hand = [efCard('ember', 'strike', 4), efCard('thorn', 'thorns', 5), efCard('ember', 'burn', 5)];
  hand.forEach((card, i) => {
    efDrawCard(ctx, 416 + i * 154, 492, 140, 196, card, { chain: i === 0 ? 2 : 0 });
  });
  /* giant strike card mid-impact */
  const hero = efCard('ember', 'strike', 5);
  ctx.save(); ctx.translate(578, 382); ctx.rotate(-0.06);
  efDrawCard(ctx, -90, -116, 180, 232, hero, { chain: 4, counter: true });
  ctx.restore();
  /* chain banner ribbon across the hero card top */
  ctx.save(); ctx.translate(640, 244); ctx.rotate(-0.03);
  efRR(ctx, -170, -22, 340, 44, 10); ctx.fillStyle = '#d63c1e'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  efText(ctx, 'CHAIN x4 · COUNTER +1', 0, 1, 26, '#ffffff', 'center', 900);
  ctx.restore();
  /* impact rays + damage numeral */
  ctx.save(); ctx.translate(798, 414);
  ctx.strokeStyle = 'rgba(255,217,77,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); ctx.lineTo(Math.cos(a) * 72, Math.sin(a) * 72); ctx.stroke();
  }
  ctx.restore();
  efText(ctx, '14!', 798, 414, 96, '#ffdf4d', 'center', 900, true);
  efText(ctx, 'CRITICAL CHAIN', 798, 472, 17, '#ffffff', 'center', 900, true);
  /* daily banner */
  efRR(ctx, 14, 604, 330, 28, 8); ctx.fillStyle = '#8f2413'; ctx.fill();
  efText(ctx, '★ DAILY — RIVAL STARTS WITH THORNS 3', 28, 618, 14, '#ffe9d2', 'left', 900);
  /* ladder mini: chunky glowing path */
  efRR(ctx, 1152, 300, 116, 252, 10); ctx.fillStyle = 'rgba(8,10,20,0.88)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#c9a13c'; ctx.stroke();
  efText(ctx, 'LADDER', 1210, 318, 14, '#ffd94d', 'center', 900);
  efText(ctx, '32/40', 1210, 338, 15, '#ffffff', 'center', 900);
  for (let i = 0; i < 40; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 1172 + col * 26, y = 362 + row * 18;
    ctx.beginPath(); ctx.arc(x, y, i === 31 ? 8 : 5.5, 0, Math.PI * 2);
    ctx.fillStyle = i < 31 ? '#57d95e' : i === 31 ? '#ffd94d' : '#3a415e'; ctx.fill();
    if (i === 31) { ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  }
  /* energy + end turn */
  efRR(ctx, 14, 640, 210, 40, 10); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  efText(ctx, 'ENERGY', 26, 660, 14, '#ffd94d', 'left', 900);
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(116 + i * 18, 660, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < 5 ? '#f5b921' : '#2a2f42'; ctx.fill();
  }
  efButton(ctx, 1046, 624, 220, 56, 'END TURN', { size: 24 });
  efTicker(ctx, 'CHAIN x4 live — Heart of the Inferno ends it! · THORNS! Every strike bites back · 320 cards · 40 rivals · Draft · Daily');
}

/* ---- DUEL: action frame ---- */
function efDrawDuel(ctx, st, ui) {
  efBackdrop(ctx, st.arena.suit);
  const rival = st.rival;
  efScorePanel(ctx, 14, 10, 'YOU — DUELIST', st.player, '#57d95e', false);
  efScorePanel(ctx, 950, 10, rival.name.toUpperCase(), st.foe, efSuit(rival.suit).color, true);
  efRR(ctx, 548, 10, 184, 52, 10); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  efText(ctx, 'ROUND ' + st.round, 640, 29, 22, '#ffffff', 'center', 900);
  efText(ctx, st.turn === 'player' ? 'YOUR TURN' : 'RIVAL TURN', 640, 51, 14, '#ffd94d', 'center', 900);
  efCensusStrip(ctx, 82, false);
  efRR(ctx, 420, 114, 440, 22, 8); ctx.fillStyle = 'rgba(8,10,20,0.85)'; ctx.fill();
  efText(ctx, 'ARENA: ' + st.arena.name.toUpperCase() + ' · ' + st.arena.text.toUpperCase(), 640, 125, 12.5, '#ffd94d', 'center', 800);
  /* rival hand backs + portrait medallion + intent */
  efText(ctx, 'RIVAL HAND ' + st.foe.hand.length, 360, 142, 14, '#f3e9cf', 'center', 900);
  st.foe.hand.slice(0, 6).forEach((c, i) => efDrawCard(ctx, 268 + i * 34, 150, 62, 88, c, { faceDown: true }));
  ctx.save();
  ctx.beginPath(); ctx.arc(640, 208, 64, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#141c33'; ctx.fillRect(576, 144, 128, 128);
  efDrawPortrait(ctx, 640, 356, 165, rival.portrait, efSuit(rival.suit).color, true);
  ctx.restore();
  ctx.beginPath(); ctx.arc(640, 208, 64, 0, Math.PI * 2);
  ctx.lineWidth = 5; ctx.strokeStyle = efSuit(rival.suit).color; ctx.stroke();
  efRR(ctx, 500, 276, 280, 24, 8); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  efText(ctx, rival.name + ' · ' + rival.title, 640, 288, 13.5, '#ffffff', 'center', 800);
  const intent = efIntent(st);
  efRR(ctx, 736, 168, 210, 58, 12); ctx.fillStyle = '#fdf6e3'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#8a5f00'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(736, 197); ctx.lineTo(712, 206); ctx.lineTo(736, 212); ctx.closePath(); ctx.fillStyle = '#fdf6e3'; ctx.fill();
  efText(ctx, 'INTENT', 841, 185, 12, '#8a6d1f', 'center', 900);
  efText(ctx, intent.text, 841, 208, 25, '#8f2413', 'center', 900);
  /* played rows: rival tableau above, player tableau below, combo ribbon overlays */
  st.foe.played.slice(-3).forEach((card, i) => efDrawCard(ctx, 528 + i * 78, 304, 62, 88, card, {}));
  st.player.played.slice(-3).forEach((card, i) => efDrawCard(ctx, 528 + i * 78, 418, 62, 88, card, {}));
  if (ui.comboText) {
    ctx.save(); ctx.translate(640, 404); ctx.rotate(-0.02);
    efRR(ctx, -250, -18, 500, 36, 10); ctx.fillStyle = '#5d2fa3'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    efText(ctx, ui.comboText, 0, 1, 19, '#ffffff', 'center', 900);
    ctx.restore();
  }
  /* ladder mini */
  efRR(ctx, 1152, 140, 116, 252, 10); ctx.fillStyle = 'rgba(8,10,20,0.88)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#c9a13c'; ctx.stroke();
  efText(ctx, 'LADDER', 1210, 158, 14, '#ffd94d', 'center', 900);
  efText(ctx, (rival.index + 1) + '/40', 1210, 178, 15, '#ffffff', 'center', 900);
  for (let i = 0; i < 40; i++) {
    const x = 1172 + (i % 4) * 26, y = 202 + Math.floor(i / 4) * 18;
    ctx.beginPath(); ctx.arc(x, y, i === rival.index ? 8 : 5.5, 0, Math.PI * 2);
    ctx.fillStyle = i < rival.index ? '#57d95e' : i === rival.index ? '#ffd94d' : '#3a415e'; ctx.fill();
    if (i === rival.index) { ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  }
  efText(ctx, rival.name, 1210, 392, 13, '#ffffff', 'center', 800);
  /* deck / discard */
  efText(ctx, 'DECK ' + st.player.deck.length, 60, 380, 14, '#f3e9cf', 'center', 900);
  efDrawCard(ctx, 18, 390, 84, 110, st.player.deck[0] || efCard('ember', 'strike', 1), { faceDown: true });
  efDrawCard(ctx, 18, 506, 84, 110, st.player.discard[st.player.discard.length - 1] || efCard('ember', 'strike', 1), { dim: true });
  efText(ctx, 'DISCARD ' + st.player.discard.length, 60, 628, 13, '#f3e9cf', 'center', 900);
  /* player hand: 5 large cards */
  const hand = st.player.hand.slice(0, 5);
  const hw = 128, hh = 176, gap = 9, totalW = hand.length * hw + (hand.length - 1) * gap;
  ui.handRects = [];
  hand.forEach((card, i) => {
    const x = 640 - totalW / 2 + i * (hw + gap);
    const lift = ui.hover === i ? -18 : 0;
    const chain = efChainMult(st.player, card);
    const counter = efCounterBonus(st.player, st.foe, card) > 0;
    efDrawCard(ctx, x, 512 + lift, hw, hh, card, {
      chain, counter, affordable: card.cost <= st.player.energy,
      dim: card.cost > st.player.energy || st.turn !== 'player',
    });
    ui.handRects.push({ x, y: 512 + lift, w: hw, h: hh, index: i });
  });
  /* energy + end turn */
  efRR(ctx, 14, 648, 232, 36, 10); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  efText(ctx, 'ENERGY', 26, 666, 14, '#ffd94d', 'left', 900);
  for (let i = 0; i < st.player.maxEnergy; i++) {
    ctx.beginPath(); ctx.arc(118 + i * 18, 666, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < st.player.energy ? '#f5b921' : '#2a2f42'; ctx.fill();
  }
  efText(ctx, st.player.energy + '/' + st.player.maxEnergy, 232, 666, 15, '#ffffff', 'right', 900);
  ui.endTurnBtn = efButton(ctx, 1046, 618, 220, 56, 'END TURN', { size: 24, id: 'endTurn' });
  efTicker(ctx, ui.ticker || 'Keys 1-5 play · Space = End Turn · M = Mute · Esc = Title');
}

/* ---- LADDER: full-screen serpentine map ---- */
function efDrawLadder(ctx, progress, ui) {
  efBackdrop(ctx, 'ember');
  efText(ctx, 'THE EMBERFALL LADDER', 520, 56, 46, '#ffd94d', 'center', 900, true);
  efText(ctx, '40 RIVALS · 5 COURTS · ONE CHAMPION', 520, 94, 17, '#f3e9cf', 'center', 800);
  const next = Math.min(39, progress);
  const nodePos = [];
  for (let row = 0; row < 5; row++) {
    const y = 168 + row * 104;
    const court = EF_COURTS[row];
    efRR(ctx, 24, y - 24, 150, 48, 10); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = efSuit(court.suit).color; ctx.stroke();
    efText(ctx, court.name.toUpperCase(), 99, y - 6, 14.5, '#ffffff', 'center', 900);
    efText(ctx, 'RIVALS ' + (row * 8 + 1) + '-' + (row * 8 + 8), 99, y + 13, 11.5, '#ffd94d', 'center', 800);
    for (let col = 0; col < 8; col++) {
      const idx = row * 8 + (row % 2 ? 7 - col : col);
      nodePos[idx] = { x: 226 + col * 92, y };
    }
  }
  /* glowing path */
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 39; i++) {
    ctx.strokeStyle = i < next ? '#57d95e' : 'rgba(120,130,170,0.4)';
    ctx.beginPath(); ctx.moveTo(nodePos[i].x, nodePos[i].y); ctx.lineTo(nodePos[i + 1].x, nodePos[i + 1].y); ctx.stroke();
  }
  EF_RIVALS.forEach((rival, i) => {
    const p = nodePos[i];
    const done = i < progress, isNext = i === next && progress < 40;
    ctx.beginPath(); ctx.arc(p.x, p.y, isNext ? 30 : 24, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#1f7a2e' : isNext ? '#f5b921' : '#232a45'; ctx.fill();
    ctx.lineWidth = isNext ? 5 : 3; ctx.strokeStyle = isNext ? '#ffffff' : efSuit(rival.suit).color; ctx.stroke();
    if (done) efText(ctx, '✓', p.x, p.y + 1, 26, '#ffffff', 'center', 900);
    else efGlyph(ctx, efSuit(rival.suit).glyph, p.x, p.y, 13, isNext ? '#231600' : '#8fa3cc');
    efText(ctx, String(i + 1), p.x, p.y + 38, 13, isNext ? '#ffd94d' : '#c8d4f2', 'center', 900);
  });
  /* next rival panel */
  const rival = EF_RIVALS[next];
  efRR(ctx, 958, 130, 300, 470, 14); ctx.fillStyle = 'rgba(8,10,20,0.92)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  efText(ctx, progress >= 40 ? 'CHAMPION!' : 'NEXT DUEL', 1108, 160, 24, '#ffd94d', 'center', 900);
  efDrawPortrait(ctx, 1108, 402, 190, rival.portrait, efSuit(rival.suit).color, true);
  efText(ctx, rival.name.toUpperCase(), 1108, 430, 26, '#ffffff', 'center', 900);
  efText(ctx, rival.title, 1108, 454, 15, '#f3e9cf', 'center', 700);
  efText(ctx, 'LIFE ' + rival.life + ' · ' + rival.profile.name.toUpperCase() + ' AI', 1108, 478, 16, '#ffd94d', 'center', 900);
  efText(ctx, rival.arena.name, 1108, 500, 15, '#c8d4f2', 'center', 800);
  ui.fightBtn = efButton(ctx, 998, 522, 220, 54, 'FIGHT!', { size: 26, id: 'fight' });
  efText(ctx, 'RIVAL ' + Math.min(40, progress + 1) + ' / 40', 520, 664, 22, '#ffffff', 'center', 900);
  efTicker(ctx, 'Beat all 40 rivals to claim the Emberfall crown · Each court fights harder than the last');
}

/* ---- WIN: celebration ---- */
function efDrawWin(ctx, st, rewards, ui) {
  efBackdrop(ctx, 'ember');
  /* rays */
  ctx.save(); ctx.translate(640, 300);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = 'rgba(255,217,77,0.07)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(560, -40); ctx.lineTo(560, 40); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  efText(ctx, 'VICTORY!', 640, 86, 84, '#ffd94d', 'center', 900, true);
  efText(ctx, st.rival.name + ' has fallen — the ' + st.rival.court + ' bows to you', 640, 136, 20, '#f3e9cf', 'center', 800);
  /* trophy */
  ctx.save(); ctx.translate(640, 272); ctx.scale(1.3, 1.3);
  ctx.shadowColor = 'rgba(255,201,60,0.8)'; ctx.shadowBlur = 34;
  ctx.fillStyle = '#f5b921'; ctx.strokeStyle = '#8a5f00'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-58, -70); ctx.lineTo(58, -70); ctx.quadraticCurveTo(54, 6, 0, 22); ctx.quadraticCurveTo(-54, 6, -58, -70); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(-64, -52, 22, Math.PI * 0.4, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(64, -52, 22, Math.PI * 1.5, Math.PI * 0.6); ctx.stroke();
  ctx.fillRect(-9, 20, 18, 26); ctx.fillRect(-34, 46, 68, 12);
  efGlyph(ctx, 'flame', 0, -36, 26, '#8f2413');
  ctx.restore();
  /* stats */
  const stats = [
    ['ROUNDS', st.round], ['MAX CHAIN', 'x' + st.stats.maxChain], ['COMBOS', st.stats.combos],
    ['BIGGEST HIT', st.stats.maxHit], ['COUNTERS', st.stats.counters], ['LIFE LEFT', Math.max(0, st.player.life)],
  ];
  efRR(ctx, 60, 196, 280, 232, 12); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#c9a13c'; ctx.stroke();
  stats.forEach(([label, val], i) => {
    const y = 226 + i * 34;
    efText(ctx, label, 82, y, 15, '#c8d4f2', 'left', 800);
    efText(ctx, String(val), 318, y, 22, '#ffd94d', 'right', 900);
  });
  efRR(ctx, 940, 196, 280, 232, 12); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  ctx.strokeStyle = '#c9a13c'; ctx.stroke();
  efText(ctx, 'RIVAL SAYS', 1080, 216, 15, '#ffd94d', 'center', 900);
  efDrawPortrait(ctx, 1080, 364, 105, st.rival.portrait, efSuit(st.rival.suit).color, true);
  efText(ctx, '"' + st.rival.winLine + '"', 1080, 392, 14.5, '#f3e9cf', 'center', 700);
  /* rewards */
  efText(ctx, 'CHOOSE A REWARD CARD', 640, 448, 26, '#ffffff', 'center', 900, true);
  ui.rewardRects = [];
  rewards.forEach((card, i) => {
    const x = 640 - 248 + i * 173;
    efDrawCard(ctx, x, 482, 152, 198, card, { selected: ui.hoverReward === i });
    ui.rewardRects.push({ x, y: 482, w: 152, h: 198, index: i });
  });
  efTicker(ctx, 'Victory! Pick a reward to strengthen your deck · Next rival awaits on the ladder');
}

/* ---- TITLE ---- */
function efDrawTitle(ctx, ui) {
  efBackdrop(ctx, 'ember');
  ctx.save(); ctx.shadowColor = 'rgba(255,120,40,0.8)'; ctx.shadowBlur = 30;
  efText(ctx, 'EMBERFALL DUELS', 640, 84, 72, '#ffd94d', 'center', 900, true);
  ctx.restore();
  efText(ctx, 'A DUELLING CARD GAME OF CHAINS & COMBOS', 640, 130, 18, '#f3e9cf', 'center', 800);
  efCensusStrip(ctx, 146, true);
  const showcase = [efCard('ember', 'strike', 5), efCard('tide', 'cleanse', 5), efCard('thorn', 'thorns', 5), efCard('gale', 'pierce', 5), efCard('ember', 'burn', 4)];
  showcase.forEach((card, i) => {
    ctx.save(); ctx.translate(640 + (i - 2) * 138, 372); ctx.rotate((i - 2) * 0.07);
    efDrawCard(ctx, -72, -100, 144, 200, card, { chain: i === 0 ? 4 : 0 });
    ctx.restore();
  });
  const modes = [
    ['campaign', 'CAMPAIGN — 40 RIVALS'], ['quick', 'QUICK DUEL'], ['draft', 'DRAFT MODE'],
    ['daily', 'DAILY CHALLENGE'], ['deck', 'MY DECK'], ['achievements', 'ACHIEVEMENTS'], ['help', 'HOW TO PLAY'],
  ];
  ui.buttons = [];
  modes.forEach(([id, label], i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 196 + col * 232, y = 512 + row * 68;
    ui.buttons.push(efButton(ctx, x, y, 216, 54, label, { size: 17, id, color: id === 'campaign' ? '#f5b921' : '#232a45', textColor: id === 'campaign' ? '#231600' : '#f3e9cf', border: '#c9a13c' }));
  });
  efTicker(ctx, 'Chain same-suit cards for up to x4 damage · Counter the rival suit for +1 · Watch the intent bubble');
}

/* ---- LOSS ---- */
function efDrawLoss(ctx, st, ui) {
  efBackdrop(ctx, st.rival.suit);
  efText(ctx, 'DEFEATED', 640, 92, 72, '#ff5a3c', 'center', 900, true);
  efDrawPortrait(ctx, 640, 420, 280, st.rival.portrait, efSuit(st.rival.suit).color, true);
  efRR(ctx, 340, 436, 600, 54, 12); ctx.fillStyle = '#fdf6e3'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#8a5f00'; ctx.stroke();
  efText(ctx, '"' + st.rival.taunt + '"', 640, 463, 19, '#3a2a10', 'center', 800);
  efText(ctx, 'Survived ' + st.round + ' rounds · Max chain x' + st.stats.maxChain + ' · Combos ' + st.stats.combos, 640, 526, 19, '#f3e9cf', 'center', 800);
  efText(ctx, 'TIP: Guard before a telegraphed strike, and counter the rival suit for +1.', 640, 558, 16, '#ffd94d', 'center', 800);
  ui.buttons = [
    efButton(ctx, 420, 596, 200, 54, 'REMATCH', { id: 'rematch', size: 22 }),
    efButton(ctx, 660, 596, 200, 54, 'LADDER', { id: 'ladder', size: 22, color: '#232a45', textColor: '#f3e9cf', border: '#c9a13c' }),
  ];
  efTicker(ctx, 'Defeat is a lesson · Rebuild your deck and climb again');
}

/* ---- DRAFT ---- */
function efDrawDraft(ctx, draft, ui) {
  efBackdrop(ctx, 'gale');
  efText(ctx, 'DRAFT MODE', 640, 64, 48, '#ffd94d', 'center', 900, true);
  efText(ctx, 'PICK ' + (draft.picks.length + 1) + ' OF 10 — CHOOSE 1 CARD', 640, 106, 20, '#f3e9cf', 'center', 900);
  ui.draftRects = [];
  draft.offer.forEach((card, i) => {
    const x = 640 - 300 + i * 216;
    efDrawCard(ctx, x, 150, 188, 262, card, { selected: ui.hoverDraft === i });
    ui.draftRects.push({ x, y: 150, w: 188, h: 262, index: i });
  });
  efRR(ctx, 240, 448, 800, 150, 12); ctx.fillStyle = 'rgba(8,10,20,0.9)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#c9a13c'; ctx.stroke();
  efText(ctx, 'YOUR DRAFTED DECK (' + draft.picks.length + ' CARDS)', 640, 472, 17, '#ffd94d', 'center', 900);
  draft.picks.forEach((card, i) => {
    efDrawCard(ctx, 268 + (i % 10) * 76, 492, 64, 90, card, {});
  });
  if (!draft.picks.length) efText(ctx, 'Your picks will appear here', 640, 536, 16, '#8fa3cc', 'center', 700);
  efTicker(ctx, 'Draft builds a 20-card deck: 10 picks x2 copies · Then climb the ladder with it');
}

/* ---- DECK ---- */
function efDrawDeck(ctx, deck, ui) {
  efBackdrop(ctx, 'tide');
  efText(ctx, 'MY DECK — ' + deck.length + ' CARDS', 640, 56, 40, '#ffd94d', 'center', 900, true);
  const sorted = deck.slice().sort((a, b) => a.suit.localeCompare(b.suit) || a.cost - b.cost || b.value - a.value);
  sorted.slice(0, 40).forEach((card, i) => {
    const x = 60 + (i % 10) * 118, y = 104 + Math.floor(i / 10) * 142;
    efDrawCard(ctx, x, y, 104, 132, card, {});
  });
  ui.buttons = [efButton(ctx, 540, 622, 200, 50, 'BACK', { id: 'back', size: 20, color: '#232a45', textColor: '#f3e9cf', border: '#c9a13c' })];
  efTicker(ctx, 'Win duels to earn reward cards · Draft mode builds a fresh deck');
}

/* ---- HELP ---- */
function efDrawHelp(ctx, ui) {
  efBackdrop(ctx, 'thorn');
  efText(ctx, 'HOW TO PLAY', 640, 56, 44, '#ffd94d', 'center', 900, true);
  const lines = [
    ['GOAL', 'Reduce the rival to 0 life before they do the same to you. Climb all 40 rivals.'],
    ['ENERGY', 'Cards cost energy. You gain 3 energy, +1 every 3 rounds (max 6).'],
    ['CHAINS', 'Play same-suit cards in one turn: strikes multiply x2, x3, up to x4.'],
    ['COUNTER', 'Element wheel Ember>Thorn>Gale>Tide>Ember. Beat the rival suit for +1.'],
    ['COMBOS', '36 named combos: play the right kind after another (e.g. Guard then Strike = Riposte).'],
    ['INTENT', 'The bubble telegraphs the rival best play. Guard or cleanse before it lands.'],
    ['BLOCK', 'Block absorbs damage, then clears at the start of your next turn. Pierce ignores it.'],
    ['STATUSES', 'Burn ticks each turn · Thorns punish strikes · Hex weakens · Ward blocks debuffs.'],
    ['ARENAS', '16 arenas favour one suit (+1 strikes) and bend one rule each.'],
    ['MODES', 'Campaign ladder · Quick Duel · Draft (pick 1 of 3, x10) · Daily challenge.'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 118 + i * 50;
    efRR(ctx, 140, y, 1000, 42, 10); ctx.fillStyle = 'rgba(8,10,20,0.88)'; ctx.fill();
    efText(ctx, head, 164, y + 21, 17, '#ffd94d', 'left', 900);
    efText(ctx, body, 330, y + 21, 16, '#f3e9cf', 'left', 700);
  });
  ui.buttons = [efButton(ctx, 540, 630, 200, 48, 'BACK', { id: 'back', size: 20, color: '#232a45', textColor: '#f3e9cf', border: '#c9a13c' })];
  efTicker(ctx, 'Keys 1-5 play a card · Space ends turn · M mutes · Esc returns to title');
}

/* ---- ACHIEVEMENTS ---- */
function efDrawAchievements(ctx, stats, ui) {
  efBackdrop(ctx, 'gale');
  const unlocked = EF_ACHIEVEMENTS.filter(a => a.test(stats)).length;
  efText(ctx, 'ACHIEVEMENTS — ' + unlocked + ' / ' + EF_ACHIEVEMENTS.length, 640, 56, 40, '#ffd94d', 'center', 900, true);
  EF_ACHIEVEMENTS.forEach((a, i) => {
    const x = 60 + (i % 4) * 300, y = 104 + Math.floor(i / 4) * 88;
    const got = a.test(stats);
    efRR(ctx, x, y, 284, 76, 10);
    ctx.fillStyle = got ? 'rgba(60,44,8,0.95)' : 'rgba(8,10,20,0.88)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = got ? '#ffd94d' : '#3a415e'; ctx.stroke();
    efText(ctx, got ? '★' : '☆', x + 26, y + 38, 30, got ? '#ffd94d' : '#5a6b8d', 'center', 900);
    efText(ctx, a.name, x + 52, y + 24, 16.5, got ? '#ffffff' : '#8fa3cc', 'left', 900);
    efText(ctx, a.desc, x + 52, y + 50, 12.5, got ? '#f3e9cf' : '#6b7a9e', 'left', 700);
  });
  ui.buttons = [efButton(ctx, 540, 636, 200, 48, 'BACK', { id: 'back', size: 20, color: '#232a45', textColor: '#f3e9cf', border: '#c9a13c' })];
  efTicker(ctx, 'Achievements track your lifetime duelling career');
}
