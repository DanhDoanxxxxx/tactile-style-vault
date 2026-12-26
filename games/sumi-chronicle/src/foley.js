// ============================================================================
// SUMI CHRONICLE — Procedural WebAudio Calligraphy Foley (Zero MP3s)
// Synthesizes wet mulberry paper brush glide, bamboo chime & stone hanko thud
// ============================================================================
window.SumiChronicle = window.SumiChronicle || {};

window.SumiChronicle.Foley = (() => {
  let ac = null;
  let noiseBuf = null;
  let muted = false;
  let lastBrushMs = 0;

  function ensure() {
    if (muted) return null;
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ac = new Ctx();
      const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noiseBuf = buf;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function brushGlide(speed) {
    const nowMs = performance.now();
    if (nowMs - lastBrushMs < 55) return;
    lastBrushMs = nowMs;
    const ctx = ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.Q.value = 2.6;
    const freq = 950 + Math.min(1800, speed * 55);
    flt.frequency.setValueAtTime(freq, t);
    flt.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.065);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    src.connect(flt); flt.connect(g); g.connect(ctx.destination);
    src.start(t, Math.random() * 0.5, 0.09);
  }

  function nodeChime(stepIdx) {
    const ctx = ensure();
    if (!ctx) return;
    // Pentatonic Japanese Yo scale (D5, E5, G5, A5, B5, D6)
    const notes = [587.3, 659.3, 784.0, 880.0, 987.8, 1174.7];
    const f = notes[stepIdx % notes.length];
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.38);
  }

  function hankoStamp() {
    const ctx = ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    // Heavy stone seal thud
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.18);

    // Paper fiber crisp impact
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(750, t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.linearRampToValueAtTime(0.22, t + 0.004);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    src.connect(flt); flt.connect(ng); ng.connect(ctx.destination);
    src.start(t, 0, 0.08);
  }

  function paperSweep() {
    const ctx = ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.Q.value = 1.8;
    flt.frequency.setValueAtTime(850, t);
    flt.frequency.exponentialRampToValueAtTime(2100, t + 0.13);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    src.connect(flt); flt.connect(g); g.connect(ctx.destination);
    src.start(t, 0.1, 0.17);
  }

  function toggleMute() {
    muted = !muted;
    return !muted;
  }

  return { brushGlide, nodeChime, hankoStamp, paperSweep, toggleMute };
})();
