'use strict';
/* Emberfall Duels — WebAudio synth only, no audio files. */

const EF_AUDIO = {
  ctx: null, muted: false,
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, dur, type, vol, slide) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(t); o.stop(t + dur);
  },
  play() { this.tone(520, 0.09, 'triangle', 0.1, 160); },
  hit() { this.tone(150, 0.16, 'sawtooth', 0.16, -90); },
  heal() { this.tone(660, 0.18, 'sine', 0.1, 220); },
  block() { this.tone(240, 0.1, 'square', 0.07, -60); },
  combo() { this.tone(780, 0.12, 'triangle', 0.12, 300); this.tone(1040, 0.16, 'triangle', 0.09, 200); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.28, 'triangle', 0.12), i * 110)); },
  loss() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'sawtooth', 0.08), i * 130)); },
  click() { this.tone(700, 0.05, 'triangle', 0.07); },
};
