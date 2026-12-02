// Starfall Salvage — sounds, all synthesised in WebAudio. No audio files.

export function makeAudio() {
  return {
    ctx: null,
    muted: false,
    ensure() {
      if (!this.ctx) {
        try {
          const Ctor = window.AudioContext || window.webkitAudioContext;
          if (Ctor) this.ctx = new Ctor();
        } catch {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    },
    tone(freq, duration, type, volume, slideTo) {
      if (this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    noise(duration, volume) {
      if (this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const len = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.value = volume;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start();
    },
    catch(combo) {
      const step = Math.min(combo, 12);
      this.tone(520 + step * 32, 0.12, 'sine', 0.16, 780 + step * 32);
    },
    gold() {
      this.tone(660, 0.1, 'triangle', 0.18, 990);
      setTimeout(() => this.tone(990, 0.14, 'triangle', 0.16, 1320), 70);
    },
    hit() {
      this.noise(0.28, 0.3);
      this.tone(160, 0.3, 'sawtooth', 0.2, 50);
    },
    shieldBreak() {
      this.tone(880, 0.18, 'square', 0.12, 220);
      this.noise(0.12, 0.15);
    },
    power() {
      this.tone(440, 0.1, 'triangle', 0.16, 660);
      setTimeout(() => this.tone(660, 0.12, 'triangle', 0.16, 880), 80);
    },
    waveClear() {
      [523, 659, 784, 1047].forEach((f, i) => {
        setTimeout(() => this.tone(f, 0.16, 'triangle', 0.16), i * 90);
      });
    },
    gameOver() {
      [392, 330, 262, 196].forEach((f, i) => {
        setTimeout(() => this.tone(f, 0.28, 'sine', 0.18), i * 160);
      });
    },
    click() {
      this.tone(700, 0.05, 'square', 0.08);
    },
  };
}
