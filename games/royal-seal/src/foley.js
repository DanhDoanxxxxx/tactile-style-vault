// ============================================================================
// ROYAL SEAL — 100% Procedural Tactile Desk WebAudio Foley (0 MP3s)
// Cotton 600gsm paper slide, Brass Loupe clink, Thermal POS friction scratch,
// E-Ink page click, Molten Wax Seal stamp thud & royal bell chime!
// ============================================================================
window.RoyalSeal = window.RoyalSeal || {};

window.RoyalSeal.Foley = (() => {
  let ac = null;
  let noiseBuf = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ac = new Ctx();
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function toggleMute() {
    muted = !muted;
    return !muted;
  }

  function paperSlide() {
    const ctx = ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.6;
    f.frequency.setValueAtTime(920, now);
    f.frequency.exponentialRampToValueAtTime(1950, now + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    s.connect(f); f.connect(g); g.connect(ctx.destination);
    s.start(now, Math.random() * 0.4, 0.18);
  }

  function brassClick() {
    const ctx = ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    [1380, 2640].forEach((freq, i) => {
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(freq, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(i === 0 ? 0.16 : 0.09, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (i === 0 ? 0.22 : 0.12));
      o.connect(g); g.connect(ctx.destination);
      o.start(now); o.stop(now + 0.24);
    });
  }

  let lastScratch = 0;
  function thermalScratch() {
    const ctx = ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    if (now - lastScratch < 0.045) return;
    lastScratch = now;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    s.connect(f); f.connect(g); g.connect(ctx.destination);
    s.start(now, Math.random() * 0.5, 0.05);
  }

  function waxStamp() {
    const ctx = ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    // Heavy brass seal thud into molten shellac wax
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(145, now);
    o.frequency.exponentialRampToValueAtTime(44, now + 0.15);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.42, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    o.connect(g); g.connect(ctx.destination);
    o.start(now); o.stop(now + 0.18);

    // Suction release puff 70ms later
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 740; f.Q.value = 2.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, now + 0.06);
    ng.gain.linearRampToValueAtTime(0.22, now + 0.08);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    s.connect(f); f.connect(ng); ng.connect(ctx.destination);
    s.start(now + 0.06, 0.1, 0.12);
  }

  function verdictChime(ok) {
    const ctx = ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    const notes = ok ? [523.25, 659.25, 783.99] : [220, 174.6];
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator(); o.type = ok ? 'triangle' : 'sawtooth';
      o.frequency.setValueAtTime(freq, now + i * 0.07);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.14, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.36);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + i * 0.07); o.stop(now + i * 0.07 + 0.38);
    });
  }

  return { toggleMute, paperSlide, brassClick, thermalScratch, waxStamp, verdictChime };
})();
