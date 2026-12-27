// ============================================================================
// MÀI SƠN TA — Procedural WebAudio Lacquer Workshop Foley (Zero MP3 Files!)
// Wet P400/P1200 stone water-sanding, charcoal silk polish, wood-core scrape,
// and Vietnamese pentatonic bronze chime on masterpiece completion.
// ============================================================================
window.LacquerFoley = (() => {
  let ctx = null;
  let muted = false;
  let noiseBuf = null;
  let lastGrainMs = 0;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const len = ctx.sampleRate * 1.0;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.18) * 0.45;
      }
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function stroke(tool, speed, overSanded) {
    const nowMs = performance.now();
    if (nowMs - lastGrainMs < 55) return;
    lastGrainMs = nowMs;

    const ac = ensure();
    if (!ac || !noiseBuf) return;
    const t = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.value = tool === 0 ? 0.85 : tool === 1 ? 1.25 : 1.75;

    const filt = ac.createBiquadFilter();
    if (overSanded) {
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(520, t);
      filt.Q.setValueAtTime(5.5, t);
    } else if (tool === 0) {
      // Coarse P400 wet stone grit
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(950 + Math.min(500, speed * 14), t);
      filt.Q.setValueAtTime(1.6, t);
    } else if (tool === 1) {
      // Fine P1200 water sanding
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(1850 + Math.min(700, speed * 18), t);
      filt.Q.setValueAtTime(2.4, t);
    } else {
      // Charcoal silk polishing
      filt.type = 'highpass';
      filt.frequency.setValueAtTime(2900, t);
    }

    const g = ac.createGain();
    const vol = Math.min(0.16, 0.03 + speed * 0.004) * (tool === 2 ? 0.55 : 1.0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

    src.connect(filt).connect(g).connect(ac.destination);
    src.start(t, Math.random() * 0.6, 0.09);
  }

  function click() {
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, t);
    osc.frequency.exponentialRampToValueAtTime(260, t + 0.045);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  function chime(highRank) {
    const ac = ensure();
    if (!ac) return;
    const notes = highRank ? [523.25, 659.25, 783.99, 1046.5] : [392.0, 440.0, 523.25];
    const base = ac.currentTime;
    notes.forEach((hz, i) => {
      const t = base + i * 0.085;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(g).connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  function toggleMute() {
    muted = !muted;
    return !muted;
  }

  return { stroke, click, chime, toggleMute };
})();
