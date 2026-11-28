// Gobble & Go — all sound is synthesized with WebAudio. No audio files.
// A plucky banjo-ish bassline loops under the run; every action has a voice.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.muted = false;
    this.musicTimer = null;
    this.step = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.16;
    this.musicGain.connect(this.master);
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol, filterFreq, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
  }

  jump() {
    this.tone(280, 0.16, 'square', 0.16, 0, 620);
  }

  doubleJump() {
    this.tone(420, 0.14, 'square', 0.14, 0, 880);
    this.tone(660, 0.1, 'triangle', 0.12, 0.05, 990);
  }

  slide() {
    this.noise(0.18, 0.12, 900);
  }

  dash() {
    this.noise(0.28, 0.2, 2400);
    this.tone(180, 0.22, 'sawtooth', 0.1, 0, 720);
  }

  corn() {
    this.tone(880, 0.09, 'sine', 0.2);
    this.tone(1318, 0.12, 'sine', 0.18, 0.07);
  }

  feather() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.16, i * 0.06));
  }

  pie() {
    [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.18, i * 0.07));
  }

  hit() {
    this.noise(0.25, 0.3, 500);
    this.tone(140, 0.3, 'sawtooth', 0.22, 0, 60);
  }

  gobble() {
    // The turkey's signature: three descending clucks.
    [420, 360, 300].forEach((f, i) => {
      this.tone(f, 0.09, 'square', 0.2, i * 0.11, f * 0.7);
      this.tone(f * 1.5, 0.06, 'triangle', 0.1, i * 0.11 + 0.03);
    });
  }

  farmerYell() {
    this.tone(220, 0.35, 'sawtooth', 0.2, 0, 110);
    this.tone(330, 0.2, 'square', 0.12, 0.08, 220);
  }

  hide() {
    this.tone(520, 0.12, 'sine', 0.14, 0, 780);
    this.tone(780, 0.16, 'sine', 0.12, 0.1);
  }

  stageClear() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.16, i * 0.08));
  }

  escape() {
    [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) =>
      this.tone(f, 0.2, 'triangle', 0.16, i * 0.1),
    );
  }

  caught() {
    [392, 370, 349, 311].forEach((f, i) => this.tone(f, 0.4, 'sawtooth', 0.14, i * 0.22));
  }

  click() {
    this.tone(700, 0.05, 'square', 0.12);
  }

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    // A cheerful I–V–vi–IV pluck in C, 8th notes at 132bpm.
    const bass = [131, 98, 110, 98, 131, 98, 110, 123];
    const pluck = [523, 659, 784, 659, 587, 659, 784, 880];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const i = this.step % 8;
      const t = this.ctx.currentTime;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = bass[i];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g);
      g.connect(this.musicGain);
      o.start(t);
      o.stop(t + 0.25);
      if (this.step % 2 === 0) {
        const o2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        o2.type = 'square';
        o2.frequency.value = pluck[i];
        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o2.connect(g2);
        g2.connect(this.musicGain);
        o2.start(t);
        o2.stop(t + 0.18);
      }
      this.step++;
    }, 227);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
