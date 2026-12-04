// A tiny generative lo-fi R&B player: Rhodes-ish neo-soul chords, sub bass,
// lazy swung drums and vinyl crackle, synthesised live (no audio files).
// Four original "tracks" (different progressions and tempos) with a playlist,
// play/pause, ±seconds seeking and next/previous.

const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

// each chord: [bass note, voicing]
export const TRACKS = [
  { title: "Midnight Merge", bpm: 72, length: 128, prog: [
    [41, [57, 60, 64, 67]], [40, [55, 59, 62, 66]], [38, [53, 57, 60, 64]], [43, [53, 57, 60, 62]] ] },
  { title: "Soft Deploy", bpm: 80, length: 112, prog: [
    [39, [55, 58, 62, 65]], [36, [51, 55, 58, 62]], [41, [56, 60, 63, 67]], [46, [56, 60, 62, 67]] ] },
  { title: "Rooftop Rain", bpm: 66, length: 140, prog: [
    [45, [55, 59, 60, 64]], [38, [53, 57, 60, 64]], [43, [53, 59, 62, 64]], [36, [52, 55, 59, 62]] ] },
  { title: "Late Checkout", bpm: 76, length: 120, prog: [
    [44, [60, 63, 67, 70]], [43, [58, 62, 65, 69]], [41, [56, 60, 63, 67]], [46, [56, 60, 63, 65]] ] },
];
export const ARTIST = "Utkarsh Sahgal";

export class LoFi {
  constructor() { this.ctx = null; this.on = false; this.index = 0; this.step = 0; this.listeners = new Set(); }

  get track() { return TRACKS[this.index]; }
  get eighth() { return 60 / this.track.bpm / 2; }
  get totalSteps() { return Math.floor(this.track.length / this.eighth); }
  // seconds into the current track (what's been heard, not what's scheduled ahead)
  elapsed() {
    if (!this.ctx || !this.on) return Math.min(this.track.length, this.step * this.eighth);
    const ahead = Math.max(0, this.next - this.ctx.currentTime);
    return Math.max(0, Math.min(this.track.length, this.step * this.eighth - ahead));
  }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { this.listeners.forEach((fn) => fn(this)); }

  init() {
    const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 2400; lp.Q.value = 0.4;
    this.master.connect(lp).connect(ctx.destination);

    // keys bus with tremolo
    this.keys = ctx.createGain(); this.keys.gain.value = 0.55;
    const trem = ctx.createOscillator(); trem.frequency.value = 4.2;
    const tremAmt = ctx.createGain(); tremAmt.gain.value = 0.12;
    trem.connect(tremAmt).connect(this.keys.gain); trem.start();
    this.keys.connect(this.master);

    // noise buffer (drums + crackle)
    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // vinyl crackle: sparse clicks over a faint hiss
    const crackle = ctx.createBuffer(1, len, ctx.sampleRate);
    const c = crackle.getChannelData(0);
    for (let i = 0; i < len; i++) c[i] = (Math.random() * 2 - 1) * 0.015 + (Math.random() < 0.0004 ? (Math.random() * 2 - 1) * 0.6 : 0);
    const cs = ctx.createBufferSource(); cs.buffer = crackle; cs.loop = true;
    const cg = ctx.createGain(); cg.gain.value = 0.35;
    const chp = ctx.createBiquadFilter(); chp.type = "highpass"; chp.frequency.value = 1200;
    cs.connect(chp).connect(cg).connect(this.master); cs.start();

    this.next = ctx.currentTime + 0.1;
  }

  note(f, t, dur, vel) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.015);
    g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(this.keys);
    for (const [mult, amp, type] of [[1, 1, "sine"], [2, 0.18, "sine"], [1.003, 0.25, "triangle"]]) {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f * mult;
      const a = ctx.createGain(); a.gain.value = amp;
      o.connect(a).connect(g); o.start(t); o.stop(t + dur + 0.05);
    }
  }

  bass(f, t, dur) {
    const ctx = this.ctx;
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.42, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }

  kick(t) {
    const ctx = this.ctx;
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(0.75, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.4);
  }

  hit(t, freq, q, gain, dur, type = "bandpass") {
    const ctx = this.ctx;
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }

  schedule() {
    const ctx = this.ctx;
    while (this.next < ctx.currentTime + 0.35) {
      if (this.step >= this.totalSteps) { this.skip(1, true); continue; } // end of song: next one
      const { prog } = this.track, eighth = this.eighth;
      const s = this.step;
      const swing = s % 2 ? eighth * 0.18 : 0; // lazy swing on off-beats
      const t = this.next + swing;
      const bar = Math.floor(s / 8) % prog.length;
      const pos = s % 8;
      const [b, chord] = prog[bar];
      const fadeIn = Math.min(1, s / 16); // a soft start to every song
      if (pos === 0) {
        chord.forEach((m, i) => this.note(midi(m), t + i * 0.025, eighth * 8.2, 0.09));
        this.bass(midi(b), t, eighth * 3);
      }
      if (pos === 3) chord.slice(1).forEach((m, i) => this.note(midi(m + 12), t + i * 0.02, eighth * 2, 0.035));
      if (pos === 5) this.bass(midi(b + 7), t, eighth * 1.5);
      if (pos === 6) this.bass(midi(b), t, eighth * 2);
      if (fadeIn >= 1 && (pos === 0 || pos === 5)) this.kick(t);
      if (fadeIn >= 1 && (pos === 2 || pos === 6)) this.hit(t + 0.02, 1800, 0.7, 0.22, 0.22);
      this.hit(t, 8000, 1, (pos % 2 ? 0.025 : 0.045) * fadeIn, 0.05, "highpass");
      this.next += eighth;
      this.step++;
    }
  }

  start() {
    if (!this.ctx) this.init();
    this.ctx.resume();
    this.on = true;
    this.next = Math.max(this.next, this.ctx.currentTime + 0.05);
    const g = this.master.gain;
    g.cancelScheduledValues(this.ctx.currentTime);
    g.setValueAtTime(g.value, this.ctx.currentTime);
    g.linearRampToValueAtTime(0.5, this.ctx.currentTime + 1.2);
    clearInterval(this.timer);
    this.timer = setInterval(() => this.schedule(), 90);
    this.schedule();
    this.emit();
  }

  stop() {
    if (!this.ctx) return;
    this.step = Math.floor(this.elapsed() / this.eighth); // resume where the listener left off
    this.on = false;
    const g = this.master.gain, now = this.ctx.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + 0.4);
    setTimeout(() => { if (!this.on) { clearInterval(this.timer); this.ctx.suspend(); } }, 500);
    this.emit();
  }

  toggle() { this.on ? this.stop() : this.start(); }

  // jump to a position (seconds). Already-scheduled notes are left to ring out.
  seekTo(sec) {
    const to = Math.max(0, Math.min(this.track.length - 0.5, sec));
    this.step = Math.floor(to / this.eighth);
    if (this.ctx) this.next = this.ctx.currentTime + 0.05;
    this.emit();
  }
  seek(delta) { this.seekTo(this.elapsed() + delta); }

  // next / previous song. "Previous" restarts the song if it's past 3 seconds.
  skip(dir, auto = false) {
    if (dir < 0 && !auto && this.elapsed() > 3) return this.seekTo(0);
    this.index = (this.index + dir + TRACKS.length) % TRACKS.length;
    this.step = 0;
    if (this.ctx) this.next = Math.max(this.ctx.currentTime + 0.05, auto ? this.next : 0);
    this.emit();
  }

  // tape-deck "clunk" when a cassette is opened (only if sound is on)
  blip() {
    if (!this.on) return;
    const t = this.ctx.currentTime;
    this.hit(t, 900, 2, 0.4, 0.08);
    this.hit(t + 0.09, 400, 3, 0.3, 0.12);
  }
}
