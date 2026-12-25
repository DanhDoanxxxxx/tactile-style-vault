// ============================================================================
// ABYSSAL P7 — 100% Procedural Deep-Sea Submarine WebAudio Foley Engine (0 MP3s)
// Synthesizes: P7 Active Sonar + 2 Multipath Echoes, NUC Mechanical Shutter,
// Thermal Decoy Flare Hiss, Biolum Relic Harvest Chime, Hull Breach Crunch,
// Switch Clicks & Continuous Low-Frequency Deep Trench Hull Ambience!
// ============================================================================
window.Abyssal = window.Abyssal || {};

window.Abyssal.Audio = (() => {
  let ac = null;
  let master = null;
  let noiseBuf = null;
  let ambientNode = null;
  let muted = false;

  function ensure() {
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ac = new Ctx();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 0.65;
      master.connect(ac.destination);

      // Shared 2-second white noise buffer
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function startAmbience() {
    const ctx = ensure();
    if (!ctx || ambientNode) return;
    // Deep ocean hull pressure rumble (lowpass filtered noise at 68 Hz)
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 72;
    flt.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.value = 0.18;
    src.connect(flt);
    flt.connect(g);
    g.connect(master);
    src.start();
    ambientNode = { src, g };
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.65;
    return !muted;
  }

  // Authentic P7 Active Sonar Ping + 2 Underwater Multipath Echoes
  function playSonarPing() {
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const delays = [0, 0.42, 0.92];
    const gains = [0.28, 0.11, 0.045];
    const freqs = [1320, 1298, 1270];

    delays.forEach((dt, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[i], now + dt);
      osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.985, now + dt + 0.55);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + dt);
      g.gain.linearRampToValueAtTime(gains[i], now + dt + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.62);

      osc.connect(g);
      g.connect(master);
      osc.start(now + dt);
      osc.stop(now + dt + 0.65);
    });
  }

  // 2-Stage Mechanical Console Switch (Teenage Engineering style)
  function playSwitch(pitch = 1.0) {
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 3200 * pitch;
    flt.Q.value = 3.0;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(now, Math.random() * 0.5, 0.02);

    const thock = ctx.createOscillator();
    thock.type = 'triangle';
    thock.frequency.setValueAtTime(250 * pitch, now + 0.01);
    thock.frequency.exponentialRampToValueAtTime(110 * pitch, now + 0.045);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.24, now + 0.01);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    thock.connect(tg); tg.connect(master);
    thock.start(now + 0.01); thock.stop(now + 0.055);
  }

  // FLIR Microbolometer NUC Mechanical Flag Shutter (150ms crisp double clack!)
  function playNucShutter() {
    playSwitch(0.85);
    setTimeout(() => playSwitch(1.12), 145);
  }

  // Thermal Decoy Flare Launch (pressurized tube pop + sizzling bubble hiss)
  function playFlareLaunch() {
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pop = ctx.createOscillator();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(180, now);
    pop.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.38, now);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    pop.connect(pg); pg.connect(master);
    pop.start(now); pop.stop(now + 0.17);

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(1800, now + 0.04);
    flt.frequency.exponentialRampToValueAtTime(920, now + 0.65);
    flt.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + 0.03);
    g.gain.linearRampToValueAtTime(0.28, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(now + 0.03, Math.random() * 0.5, 0.72);
  }

  // Bioluminescent Relic Harvested (Crystalline modal harmonic triad!)
  function playRelicHarvest() {
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 987.77, 1318.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + i * 0.06);
      g.gain.linearRampToValueAtTime(0.16, now + i * 0.06 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.58);
      osc.connect(g); g.connect(master);
      osc.start(now + i * 0.06); osc.stop(now + i * 0.06 + 0.62);
    });
  }

  // Hull Damage Crunch + Low-Frequency Pressure Groan
  function playHullHit() {
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(115, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.36);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.42, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.40);
    sub.connect(sg); sg.connect(master);
    sub.start(now); sub.stop(now + 0.42);

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 640;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.45, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    src.connect(flt); flt.connect(ng); ng.connect(master);
    src.start(now, 0, 0.32);
  }

  // Leviathan Distant Sonar Growl when alerted!
  function playLeviathanAlert() {
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(76, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.65);
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 210;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    osc.connect(flt); flt.connect(g); g.connect(master);
    osc.start(now); osc.stop(now + 0.75);
  }

  // Boss EMP Charge + Discharge Static Crackle
  function playEmpBlast() {
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.55);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
    osc.connect(g); g.connect(master);
    osc.start(now); osc.stop(now + 0.6);

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 2400;
    flt.Q.value = 1.2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.35, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    src.connect(flt); flt.connect(ng); ng.connect(master);
    src.start(now, 0, 0.4);
  }

  // Boss Stunned by Hydrothermal Vent (deep seismic resonant groan!)
  function playQueenStun() {
    const ctx = ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [140, 96, 62].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.08);
      osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + i * 0.08 + 0.85);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, now + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.9);
      osc.connect(g); g.connect(master);
      osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.95);
    });
  }

  // Hydraulic Upgrade Module Lock-In
  function playUpgradeInstall() {
    playSwitch(0.8);
    setTimeout(() => playSwitch(1.25), 95);
    setTimeout(() => playRelicHarvest(), 190);
  }

  return {
    startAmbience,
    toggleMute,
    playSonarPing,
    playSwitch,
    playNucShutter,
    playFlareLaunch,
    playRelicHarvest,
    playHullHit,
    playLeviathanAlert,
    playEmpBlast,
    playQueenStun,
    playUpgradeInstall
  };
})();
