// ============================================================================
// CORE AUDIO — Tactile Web Audio Synthesizer (Zero External Files)
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.Audio = (() => {
  let enabled = true;
  let audioCtx = null;
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  let chimeIdx = 0;

  function getCtx() {
    if (!enabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function play(type) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'paper') {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.065, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 850);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1400;
      const g = ctx.createGain();
      g.gain.value = 0.2;
      src.connect(f).connect(g).connect(ctx.destination);
      src.start(now);
    } else if (type === 'stamp') {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.08);
      g.gain.setValueAtTime(0.2, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(g).connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.09);
    } else if (type === 'mech' || type === 'crank') {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(type === 'crank' ? 920 : 760, now);
      osc.frequency.setValueAtTime(type === 'crank' ? 660 : 520, now + 0.018);
      g.gain.setValueAtTime(type === 'crank' ? 0.045 : 0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      osc.connect(g).connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.045);
    } else if (type === 'ceramic') {
      [1480, 2340].forEach((fr, idx) => {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(fr, now);
        g.gain.setValueAtTime(idx ? 0.1 : 0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.connect(g).connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.055);
      });
    } else if (type === 'clay') {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.06);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(g).connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.1);
    } else if (type === 'water') {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
      g.gain.setValueAtTime(0.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(g).connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.13);
    } else {
      const freq = type === 'sonar' ? 920 : PENTA[chimeIdx++ % PENTA.length];
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g).connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.3);
    }
  }

  return {
    play,
    isEnabled: () => enabled,
    toggle: () => { enabled = !enabled; return enabled; }
  };
})();
