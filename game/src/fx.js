'use strict';
/* Emberfall Duels — effects: ember particles, impact bursts, floating
   damage numbers, screen shake, card flight and flip animations. */

const EF_FX = {
  particles: [], floaters: [], flights: [], shake: 0, flash: 0, time: 0,
  reset() { this.particles = []; this.floaters = []; this.flights = []; this.shake = 0; this.flash = 0; },
  embers(n, cx, cy, spread, color) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * spread, y: cy + (Math.random() - 0.5) * spread * 0.4,
        vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 70,
        life: 1.6 + Math.random() * 1.6, age: 0, size: 1.5 + Math.random() * 2.5,
        color: color || (Math.random() < 0.7 ? '#ffb03c' : '#ff5a3c'),
      });
    }
  },
  burst(x, y, color, n) {
    for (let i = 0; i < (n || 26); i++) {
      const a = (i / (n || 26)) * Math.PI * 2 + Math.random() * 0.3;
      const sp = 120 + Math.random() * 260;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        life: 0.5 + Math.random() * 0.5, age: 0, size: 2 + Math.random() * 3.5, color,
      });
    }
    this.flash = 0.55; this.shake = Math.max(this.shake, 7);
  },
  floatText(x, y, text, color, size) {
    this.floaters.push({ x, y, text, color, size: size || 44, age: 0, life: 1.15 });
  },
  flyCard(card, x0, y0, x1, y1, onDone) {
    this.flights.push({ card, x0, y0, x1, y1, age: 0, dur: 0.42, onDone });
  },
  update(dt) {
    this.time += dt;
    for (const p of this.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 12 * dt; }
    this.particles = this.particles.filter(p => p.age < p.life);
    for (const f of this.floaters) { f.age += dt; f.y -= 46 * dt; }
    this.floaters = this.floaters.filter(f => f.age < f.life);
    for (const fl of this.flights) {
      fl.age += dt;
      if (fl.age >= fl.dur && fl.onDone) { const cb = fl.onDone; fl.onDone = null; cb(); }
    }
    this.flights = this.flights.filter(fl => fl.age < fl.dur + 0.05);
    this.shake = Math.max(0, this.shake - dt * 26);
    this.flash = Math.max(0, this.flash - dt * 1.8);
  },
  draw(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const f of this.floaters) {
      const t = f.age / f.life;
      const scale = f.age < 0.12 ? 0.6 + (f.age / 0.12) * 0.55 : 1.15 - t * 0.15;
      ctx.globalAlpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
      ctx.font = '900 ' + Math.round(f.size * scale) + 'px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(10,6,4,0.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    if (this.flash > 0) {
      ctx.fillStyle = 'rgba(255,214,140,' + (this.flash * 0.35) + ')';
      ctx.fillRect(0, 0, 1280, 720);
    }
  },
};
