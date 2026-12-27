// ============================================================================
// RADIOLOGY & INTAGLIO LAB — Procedural WebAudio Forensic Equipment Foley
// X-Ray 60Hz tube pulse, P20 phosphor switch clack, brass lamp click & stamp.
// ============================================================================
window.LabFoley = (() => {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function switchClick(high) {
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(high ? 920 : 480, t);
    osc.frequency.exponentialRampToValueAtTime(high ? 320 : 180, t + 0.045);
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  function xrayPulse() {
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, t);
    const filt = ac.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(340, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    osc.connect(filt).connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  function verdict(correct) {
    const ac = ensure();
    if (!ac) return;
    const base = ac.currentTime;
    const seq = correct ? [523.25, 659.25, 783.99] : [220, 174.61];
    seq.forEach((hz, i) => {
      const t = base + i * 0.075;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = correct ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(g).connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.30);
    });
  }

  function toggleMute() {
    muted = !muted;
    return !muted;
  }

  return { switchClick, xrayPulse, verdict, toggleMute };
})();
