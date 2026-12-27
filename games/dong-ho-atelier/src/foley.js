// ============================================================================
// XƯỞNG TRANH ĐÔNG HỒ — Procedural WebAudio Woodblock & Pine Brush Foley
// Pine-needle brush stroke on rough Do paper, wooden block thump + loofah rub,
// and festive Vietnamese pentatonic chime on completion.
// ============================================================================
window.DongHoFoley = (() => {
  let ctx = null;
  let muted = false;
  let noiseBuf = null;
  let lastBrushMs = 0;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const len = ctx.sampleRate * 0.8;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function brush(speed) {
    const now = performance.now();
    if (now - lastBrushMs < 55) return;
    lastBrushMs = now;
    const ac = ensure();
    if (!ac || !noiseBuf) return;
    const t = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    const filt = ac.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(1600 + Math.min(800, speed * 16), t);
    filt.Q.setValueAtTime(1.4, t);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.min(0.11, 0.025 + speed * 0.003), t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    src.connect(filt).connect(g).connect(ac.destination);
    src.start(t, Math.random() * 0.4, 0.09);
  }

  function stampWood() {
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;
    // Heavy carved persimmon wood block thump
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, t);
    osc.frequency.exponentialRampToValueAtTime(58, t + 0.11);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.14);

    // Loofah rubbing press swish right after thump
    if (noiseBuf) {
      const src = ac.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1100, t + 0.05);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.0001, t + 0.04);
      ng.gain.linearRampToValueAtTime(0.08, t + 0.09);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      src.connect(bp).connect(ng).connect(ac.destination);
      src.start(t + 0.04, 0.1, 0.22);
    }
  }

  function chime() {
    const ac = ensure();
    if (!ac) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const base = ac.currentTime;
    notes.forEach((hz, i) => {
      const t = base + i * 0.085;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);
      osc.connect(g).connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.56);
    });
  }

  function toggleMute() {
    muted = !muted;
    return !muted;
  }

  return { brush, stampWood, chime, toggleMute };
})();
