// ============================================================================
// UI VIEW — Tab 5: PROCEDURAL MATERIAL FOLEY & SECOND-ORDER SPRING LAB
//   Part A: 8 Zero-MP3 WebAudio Physical Material Synthesizers + Live Oscilloscope
//           + 1-Click Standalone WebAudio JS Code Exporter
//   Part B: Second-Order Dynamics (f, zeta, r — t3ssel8r) Interactive Physics Lab
//           + Step-Response Curve + Tactile UI Button Test + JS & CSS linear() Export
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.FoleyMotionView = (() => {
  const { escapeHtml, copyText, showToast } = window.Vault.Utils;

  // --------------------------------------------------------------------------
  // PART A: 8 PROCEDURAL MATERIAL FOLEY SYNTHESIZERS (Pure WebAudio API)
  // --------------------------------------------------------------------------
  const MATERIALS = [
    {
      id: 'paper',
      icon: '📄',
      name: 'Giấy Kraft / Gấp Pop-up',
      tag: 'BANDPASS NOISE · 1.6k / 4.2kHz',
      color: '#D95D39',
      desc: 'Hai xung nhiễu lọc dải hẹp mô phỏng thớ giấy 300gsm gập nếp sắc gọn.'
    },
    {
      id: 'ceramic',
      icon: '🏺',
      name: 'Pháp Lam / Gốm Sứ Chạm',
      tag: '4 MODAL PARTIALS · 1 : 1.89 : 2.95',
      color: '#1ED1BD',
      desc: 'Tổ hợp 4 tần số cộng hưởng bất điều hòa (Modal Synthesis) của men thủy tinh gốm.'
    },
    {
      id: 'ice',
      icon: '❄️',
      name: 'Băng Sông Băng Nứt',
      tag: 'MICRO-FRACTURE + SUB 95Hz',
      color: '#29A8DF',
      desc: 'Chuỗi 3 xung gãy vi mô tách nhịp 14ms + tiếng vang pha lê lạnh & trầm khối băng.'
    },
    {
      id: 'brass',
      icon: '⚙️',
      name: 'Đồng Thau / Thiên Cầu',
      tag: 'METALLIC BELL + FM SHIMMER',
      color: '#E8B85A',
      desc: 'Bội âm đồng thau ngân dài có điều biến nhẹ tạo sức nặng cơ khí thiên văn.'
    },
    {
      id: 'wax',
      icon: '🕯️',
      name: 'Đóng Dấu Sáp Niêm Phong',
      tag: 'THUD 135→48Hz + SUCTION PUFF',
      color: '#A62828',
      desc: 'Tiếng ấn khuôn đồng trầm đục kèm luồng khí nén nhẹ khi nhấc khuôn khỏi sáp dẻo.'
    },
    {
      id: 'sand',
      icon: '🏜️',
      name: 'Cát Động Học Trượt Hạt',
      tag: '12 GRANULAR QUARTZ CLICKS',
      color: '#D6A266',
      desc: '12 vi xung thạch anh cao tần (3.2–7.8 kHz) rải ngẫu nhiên theo thời gian.'
    },
    {
      id: 'mech',
      icon: '🎛️',
      name: 'Phím Cơ Playdate / TE',
      tag: '2-STAGE CLICK 3.4k + THOCK 240Hz',
      color: '#FF5A00',
      desc: 'Hai pha cơ khí chuẩn switch: lá đồng tách giòn 2.5ms + đáy nhựa ABS sau 12ms.'
    },
    {
      id: 'eink',
      icon: '📖',
      name: 'Lật Trang E-Ink / Cotton 600gsm',
      tag: 'SWEPT BANDPASS 950→2100Hz',
      color: '#6E6B64',
      desc: 'Tiếng vuốt giấy cotton khô mịn kết hợp tín hiệu điện di siêu nhẹ.'
    }
  ];

  const foleyState = {
    selectedId: 'ceramic',
    pitch: 1.0,
    decay: 1.0,
    volume: 0.72,
    ac: null,
    analyser: null,
    masterGain: null,
    noiseBuf: null
  };

  function ensureAudio() {
    if (!foleyState.ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      const ac = new Ctx();
      const master = ac.createGain();
      master.gain.value = foleyState.volume;
      const analyser = ac.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.72;
      master.connect(analyser);
      analyser.connect(ac.destination);

      // Shared 1.5s white noise buffer
      const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * 1.5), ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      foleyState.ac = ac;
      foleyState.masterGain = master;
      foleyState.analyser = analyser;
      foleyState.noiseBuf = buf;
    }
    if (foleyState.ac.state === 'suspended') foleyState.ac.resume();
    if (foleyState.masterGain) foleyState.masterGain.gain.value = foleyState.volume;
    return foleyState.ac;
  }

  function triggerFoley(id) {
    const ac = ensureAudio();
    if (!ac) return;
    const out = foleyState.masterGain;
    const now = ac.currentTime;
    const P = foleyState.pitch;
    const D = foleyState.decay;

    const addNoise = (t0, dur, filterType, freqStart, freqEnd, Q, gainPeak) => {
      const src = ac.createBufferSource();
      src.buffer = foleyState.noiseBuf;
      const flt = ac.createBiquadFilter();
      flt.type = filterType;
      flt.Q.value = Q;
      flt.frequency.setValueAtTime(Math.max(40, freqStart * P), t0);
      if (freqEnd !== freqStart) {
        flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd * P), t0 + dur * D);
      }
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.012, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * D);
      src.connect(flt); flt.connect(g); g.connect(out);
      src.start(t0, Math.random() * 0.5, dur * D + 0.05);
    };

    const addModal = (t0, freq, dur, gainPeak, type = 'sine', endFreq = null) => {
      const osc = ac.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(30, freq * P), t0);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq * P), t0 + dur * D);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * D);
      osc.connect(g); g.connect(out);
      osc.start(t0); osc.stop(t0 + dur * D + 0.03);
    };

    if (id === 'paper') {
      addNoise(now, 0.075, 'bandpass', 1650, 1200, 2.4, 0.42);
      addNoise(now + 0.016, 0.055, 'bandpass', 4200, 3100, 3.2, 0.26);
    } else if (id === 'ceramic') {
      addNoise(now, 0.008, 'highpass', 3600, 3600, 1.0, 0.35);
      addModal(now, 1420, 0.38, 0.24);
      addModal(now, 2680, 0.28, 0.16);
      addModal(now, 4190, 0.19, 0.10);
      addModal(now, 6120, 0.11, 0.06);
    } else if (id === 'ice') {
      addModal(now, 110, 0.18, 0.26, 'triangle', 48);
      addNoise(now, 0.014, 'highpass', 4500, 6200, 2.0, 0.45);
      addNoise(now + 0.015, 0.018, 'bandpass', 5800, 3900, 4.0, 0.38);
      addNoise(now + 0.033, 0.022, 'highpass', 3200, 5200, 1.8, 0.28);
      addModal(now + 0.01, 2850, 0.42, 0.12);
      addModal(now + 0.015, 5120, 0.26, 0.08);
    } else if (id === 'brass') {
      addNoise(now, 0.01, 'bandpass', 2400, 2400, 2.0, 0.22);
      addModal(now, 520, 0.72, 0.24, 'triangle');
      addModal(now, 1044, 0.56, 0.16, 'sine');
      addModal(now, 1695, 0.38, 0.10, 'sine');
      addModal(now, 2480, 0.24, 0.06, 'sine');
    } else if (id === 'wax') {
      addModal(now, 138, 0.14, 0.42, 'sine', 46);
      addNoise(now, 0.06, 'lowpass', 520, 220, 1.2, 0.36);
      addNoise(now + 0.055, 0.07, 'bandpass', 680, 1250, 2.6, 0.18);
    } else if (id === 'sand') {
      for (let i = 0; i < 12; i++) {
        const dt = i * 0.009 + Math.random() * 0.008;
        const f = 3200 + Math.random() * 4600;
        addNoise(now + dt, 0.016, 'bandpass', f, f * 0.85, 5.5, 0.18 + Math.random() * 0.14);
      }
    } else if (id === 'mech') {
      // Stage 1: sharp metallic switch leaf click
      addNoise(now, 0.006, 'bandpass', 3400, 2800, 3.0, 0.46);
      addModal(now, 2900, 0.014, 0.20, 'square', 1400);
      // Stage 2: bottom-out ABS housing thock after 12ms
      addModal(now + 0.012, 240, 0.045, 0.34, 'triangle', 110);
      addNoise(now + 0.012, 0.018, 'lowpass', 900, 420, 1.4, 0.22);
    } else if (id === 'eink') {
      addNoise(now, 0.11, 'bandpass', 950, 2150, 1.9, 0.26);
      addModal(now + 0.008, 1850, 0.012, 0.06, 'sine');
    }
  }

  function buildFoleyCode(id) {
    const P = foleyState.pitch.toFixed(2);
    const D = foleyState.decay.toFixed(2);
    const mat = MATERIALS.find((m) => m.id === id) || MATERIALS[0];
    const snippets = {
      paper: `  noise(0.00, 0.075, 'bandpass', 1650, 1200, 2.4, 0.42);
  noise(0.016, 0.055, 'bandpass', 4200, 3100, 3.2, 0.26);`,
      ceramic: `  noise(0.00, 0.008, 'highpass', 3600, 3600, 1.0, 0.35);
  modal(0.00, 1420, 0.38, 0.24); modal(0.00, 2680, 0.28, 0.16);
  modal(0.00, 4190, 0.19, 0.10); modal(0.00, 6120, 0.11, 0.06);`,
      ice: `  modal(0.00, 110, 0.18, 0.26, 'triangle', 48);
  noise(0.00, 0.014, 'highpass', 4500, 6200, 2.0, 0.45);
  noise(0.015, 0.018, 'bandpass', 5800, 3900, 4.0, 0.38);
  modal(0.01, 2850, 0.42, 0.12); modal(0.015, 5120, 0.26, 0.08);`,
      brass: `  noise(0.00, 0.01, 'bandpass', 2400, 2400, 2.0, 0.22);
  modal(0.00, 520, 0.72, 0.24, 'triangle'); modal(0.00, 1044, 0.56, 0.16);
  modal(0.00, 1695, 0.38, 0.10); modal(0.00, 2480, 0.24, 0.06);`,
      wax: `  modal(0.00, 138, 0.14, 0.42, 'sine', 46);
  noise(0.00, 0.06, 'lowpass', 520, 220, 1.2, 0.36);
  noise(0.055, 0.07, 'bandpass', 680, 1250, 2.6, 0.18);`,
      sand: `  for (let i = 0; i < 12; i++) {
    const f = 3200 + Math.random() * 4600;
    noise(i * 0.009, 0.016, 'bandpass', f, f * 0.85, 5.5, 0.24);
  }`,
      mech: `  noise(0.00, 0.006, 'bandpass', 3400, 2800, 3.0, 0.46);
  modal(0.00, 2900, 0.014, 0.20, 'square', 1400);
  modal(0.012, 240, 0.045, 0.34, 'triangle', 110);`,
      eink: `  noise(0.00, 0.11, 'bandpass', 950, 2150, 1.9, 0.26);
  modal(0.008, 1850, 0.012, 0.06);`
    };
    return `// Tactile Style Vault — Procedural WebAudio Foley: ${mat.name} (0 MP3s!)
export function play_${id}(ac, pitch = ${P}, decay = ${D}) {
  const now = ac.currentTime;
  const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const noise = (dt, dur, type, f0, f1, Q, peak) => {
    const s = ac.createBufferSource(); s.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = type; f.Q.value = Q;
    f.frequency.setValueAtTime(f0 * pitch, now + dt);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1 * pitch, now + dt + dur * decay);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, now + dt);
    g.gain.linearRampToValueAtTime(peak, now + dt + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dt + dur * decay);
    s.connect(f); f.connect(g); g.connect(ac.destination); s.start(now + dt, 0, dur * decay + 0.04);
  };
  const modal = (dt, freq, dur, peak, type = 'sine', endF = null) => {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq * pitch, now + dt);
    if (endF) o.frequency.exponentialRampToValueAtTime(endF * pitch, now + dt + dur * decay);
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, now + dt);
    g.gain.linearRampToValueAtTime(peak, now + dt + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dt + dur * decay);
    o.connect(g); g.connect(ac.destination); o.start(now + dt); o.stop(now + dt + dur * decay + 0.03);
  };
${snippets[id] || snippets.ceramic}
}`;
  }

  // --------------------------------------------------------------------------
  // PART B: SECOND-ORDER DYNAMICS SPRING LAB (f, zeta, r — t3ssel8r)
  // --------------------------------------------------------------------------
  const SPRING_PRESETS = [
    { id: 'paper', name: '📄 Giấy Kraft (Nhẹ & Nảy)', f: 3.2, z: 0.45, r: 0.5, foley: 'paper' },
    { id: 'brass', name: '⚙️ Đồng Thau Nặng (Đầm)', f: 1.6, z: 1.05, r: 0.0, foley: 'brass' },
    { id: 'clay',  name: '🧸 Đất Sét Pixar (Lấy đà)', f: 2.4, z: 0.35, r: -1.4, foley: 'wax' },
    { id: 'mech',  name: '🎛️ Phím Cơ TE (Tức thì)', f: 5.2, z: 0.72, r: 1.8, foley: 'mech' },
    { id: 'jelly', name: '🪼 Thạch Biển Sâu (Bồng bềnh)', f: 1.25, z: 0.22, r: 0.8, foley: 'ice' }
  ];

  class SecondOrder1D {
    constructor(f, z, r, x0 = 0) {
      this.setParams(f, z, r);
      this.xp = x0; this.y = x0; this.yd = 0;
    }
    setParams(f, z, r) {
      const piF = Math.PI * Math.max(0.1, f);
      this.k1 = z / piF;
      this.k2 = 1 / (4 * piF * piF);
      this.k3 = (r * z) / (2 * piF);
    }
    step(dt, x) {
      const t = Math.min(0.033, Math.max(0.001, dt));
      const xd = (x - this.xp) / t;
      this.xp = x;
      const k2Stable = Math.max(this.k2, (t * t) / 2 + (t * this.k1) / 2, t * this.k1);
      this.y += t * this.yd;
      this.yd += (t * (x + this.k3 * xd - this.y - this.k1 * this.yd)) / k2Stable;
      return this.y;
    }
  }

  const sp = {
    f: 2.4,
    z: 0.35,
    r: -1.4,
    tx: 210,
    ty: 130,
    sx: new SecondOrder1D(2.4, 0.35, -1.4, 210),
    sy: new SecondOrder1D(2.4, 0.35, -1.4, 130),
    btnSpring: new SecondOrder1D(2.4, 0.35, -1.4, 1.0),
    btnTarget: 1.0,
    trail: [],
    rafId: null,
    lastMs: performance.now()
  };

  function syncSpringParams() {
    sp.sx.setParams(sp.f, sp.z, sp.r);
    sp.sy.setParams(sp.f, sp.z, sp.r);
    sp.btnSpring.setParams(sp.f, sp.z, sp.r);
    const vf = document.getElementById('sp-val-f');
    const vz = document.getElementById('sp-val-z');
    const vr = document.getElementById('sp-val-r');
    if (vf) vf.textContent = `${sp.f.toFixed(2)} Hz`;
    if (vz) vz.textContent = sp.z.toFixed(2);
    if (vr) vr.textContent = `${sp.r >= 0 ? '+' : ''}${sp.r.toFixed(2)}`;
  }

  function computeStepCurve(samples = 64, duration = 1.6) {
    const sim = new SecondOrder1D(sp.f, sp.z, sp.r, 0);
    const dt = duration / samples;
    const pts = [0];
    for (let i = 1; i <= samples; i++) {
      pts.push(sim.step(dt, 1.0));
    }
    return pts;
  }

  function buildSpringJsCode() {
    return `// Tactile Style Vault — Second-Order Dynamics (t3ssel8r)
// Tuned: f = ${sp.f.toFixed(2)} Hz, zeta = ${sp.z.toFixed(2)}, r = ${sp.r.toFixed(2)}
export class SecondOrderDynamics {
  constructor(f = ${sp.f.toFixed(2)}, z = ${sp.z.toFixed(2)}, r = ${sp.r.toFixed(2)}, x0 = 0) {
    const piF = Math.PI * f;
    this.k1 = z / piF;
    this.k2 = 1 / (4 * piF * piF);
    this.k3 = (r * z) / (2 * piF);
    this.xp = x0; this.y = x0; this.yd = 0;
  }
  update(dt, x) {
    const xd = (x - this.xp) / dt;
    this.xp = x;
    const k2s = Math.max(this.k2, dt * dt / 2 + dt * this.k1 / 2, dt * this.k1);
    this.y += dt * this.yd;
    this.yd += dt * (x + this.k3 * xd - this.y - this.k1 * this.yd) / k2s;
    return this.y;
  }
}`;
  }

  function buildCssLinearSpring() {
    const pts = computeStepCurve(28, 1.1);
    const list = pts.map((v) => v.toFixed(3)).join(', ');
    return `/* Tactile Style Vault — CSS linear() Spring (f=${sp.f.toFixed(2)}Hz, ζ=${sp.z.toFixed(2)}, r=${sp.r.toFixed(2)}) */
.tactile-spring-ui {
  transition: transform 650ms linear(${list});
}`;
  }

  // --------------------------------------------------------------------------
  // RENDER LOOP: Oscilloscope + Second-Order Physics Arena + Step-Response Graph
  // --------------------------------------------------------------------------
  function startLoop() {
    if (sp.rafId) return;
    const oscCv = document.getElementById('foley-osc-canvas');
    const oscCtx = oscCv?.getContext('2d');
    const physCv = document.getElementById('spring-arena-canvas');
    const physCtx = physCv?.getContext('2d');
    const testBtn = document.getElementById('spring-test-btn');
    const waveBuf = new Uint8Array(256);

    function frame(now) {
      const dt = Math.min(0.033, Math.max(0.001, (now - sp.lastMs) * 0.001));
      sp.lastMs = now;

      const sec = document.getElementById('view-foley');
      const visible = sec && !sec.classList.contains('hidden') && !document.hidden;

      if (visible) {
        // 1. Live WebAudio Oscilloscope
        if (oscCtx && oscCv) {
          const W = oscCv.width, H = oscCv.height;
          oscCtx.fillStyle = '#0D1117';
          oscCtx.fillRect(0, 0, W, H);
          oscCtx.strokeStyle = 'rgba(255,255,255,0.07)';
          oscCtx.lineWidth = 1;
          oscCtx.beginPath();
          oscCtx.moveTo(0, H * 0.5); oscCtx.lineTo(W, H * 0.5);
          for (let x = 0; x < W; x += 48) { oscCtx.moveTo(x, 0); oscCtx.lineTo(x, H); }
          oscCtx.stroke();

          const selMat = MATERIALS.find((m) => m.id === foleyState.selectedId) || MATERIALS[0];
          oscCtx.strokeStyle = selMat.color;
          oscCtx.lineWidth = 2.2;
          oscCtx.beginPath();
          if (foleyState.analyser) {
            foleyState.analyser.getByteTimeDomainData(waveBuf);
            for (let i = 0; i < waveBuf.length; i++) {
              const x = (i / (waveBuf.length - 1)) * W;
              const y = ((waveBuf[i] - 128) / 128) * (H * 0.44) + H * 0.5;
              if (i === 0) oscCtx.moveTo(x, y); else oscCtx.lineTo(x, y);
            }
          } else {
            oscCtx.moveTo(0, H * 0.5); oscCtx.lineTo(W, H * 0.5);
          }
          oscCtx.stroke();
        }

        // 2. Second-Order Physics Arena (Left) + Analytical Step-Response Curve (Right)
        if (physCtx && physCv) {
          const W = physCv.width, H = physCv.height;
          const mid = Math.floor(W * 0.54);

          const x = sp.sx.step(dt, sp.tx);
          const y = sp.sy.step(dt, sp.ty);
          sp.trail.push({ x, y });
          if (sp.trail.length > 26) sp.trail.shift();

          // Live tactile UI button spring bounce
          const bScale = sp.btnSpring.step(dt, sp.btnTarget);
          if (testBtn) {
            testBtn.style.transform = `scale(${bScale.toFixed(4)})`;
          }

          physCtx.fillStyle = '#0F131A';
          physCtx.fillRect(0, 0, W, H);

          // Left arena grid
          physCtx.strokeStyle = 'rgba(255,255,255,0.06)';
          physCtx.lineWidth = 1;
          physCtx.beginPath();
          for (let gx = 0; gx < mid; gx += 28) { physCtx.moveTo(gx, 0); physCtx.lineTo(gx, H); }
          for (let gy = 0; gy < H; gy += 28) { physCtx.moveTo(0, gy); physCtx.lineTo(mid, gy); }
          physCtx.stroke();

          // Divider
          physCtx.strokeStyle = 'rgba(255,255,255,0.16)';
          physCtx.beginPath(); physCtx.moveTo(mid, 0); physCtx.lineTo(mid, H); physCtx.stroke();

          // Elastic tether line
          physCtx.strokeStyle = 'rgba(232, 184, 90, 0.35)';
          physCtx.setLineDash([4, 4]);
          physCtx.beginPath(); physCtx.moveTo(sp.tx, sp.ty); physCtx.lineTo(x, y); physCtx.stroke();
          physCtx.setLineDash([]);

          // Motion ribbon trail
          for (let i = 1; i < sp.trail.length; i++) {
            const a = i / sp.trail.length;
            physCtx.strokeStyle = `rgba(41, 168, 223, ${(a * 0.55).toFixed(2)})`;
            physCtx.lineWidth = 2 + a * 6;
            physCtx.beginPath();
            physCtx.moveTo(sp.trail[i - 1].x, sp.trail[i - 1].y);
            physCtx.lineTo(sp.trail[i].x, sp.trail[i].y);
            physCtx.stroke();
          }

          // Target crosshair
          physCtx.strokeStyle = '#E8B85A';
          physCtx.lineWidth = 1.6;
          physCtx.beginPath();
          physCtx.arc(sp.tx, sp.ty, 9, 0, Math.PI * 2);
          physCtx.moveTo(sp.tx - 14, sp.ty); physCtx.lineTo(sp.tx + 14, sp.ty);
          physCtx.moveTo(sp.tx, sp.ty - 14); physCtx.lineTo(sp.tx, sp.ty + 14);
          physCtx.stroke();

          // Follower puck with velocity-aligned squash & stretch!
          const vx = sp.sx.yd, vy = sp.sy.yd;
          const speed = Math.hypot(vx, vy);
          const stretch = Math.min(0.42, speed * 0.00038);
          const ang = Math.atan2(vy, vx);
          physCtx.save();
          physCtx.translate(x, y);
          physCtx.rotate(ang);
          physCtx.scale(1 + stretch, 1 / (1 + stretch * 0.65));
          physCtx.fillStyle = '#29A8DF';
          physCtx.strokeStyle = '#E6F7FF';
          physCtx.lineWidth = 2.4;
          physCtx.beginPath(); physCtx.arc(0, 0, 17, 0, Math.PI * 2); physCtx.fill(); physCtx.stroke();
          physCtx.restore();

          // Left label
          physCtx.fillStyle = 'rgba(255,255,255,0.65)';
          physCtx.font = '11px "JetBrains Mono", monospace';
          physCtx.fillText('BẤM HOẶC RÊ CHUỘT TRONG KHUNG NÀY', 14, 22);

          // Right half: Exact Analytical Step-Response Plot y(t) for 0 -> 1 step input!
          const gx0 = mid + 24, gx1 = W - 18;
          const gyBase = H - 46, gyTarget = 64;
          physCtx.fillStyle = 'rgba(255,255,255,0.72)';
          physCtx.fillText('ĐỒ THỊ ĐÁP ỨNG BƯỚC y(t) (0 → 1)', gx0, 22);

          // Baseline (y=0) & Target line (y=1)
          physCtx.strokeStyle = 'rgba(255,255,255,0.18)';
          physCtx.beginPath(); physCtx.moveTo(gx0, gyBase); physCtx.lineTo(gx1, gyBase); physCtx.stroke();
          physCtx.strokeStyle = 'rgba(232, 184, 90, 0.55)';
          physCtx.setLineDash([5, 4]);
          physCtx.beginPath(); physCtx.moveTo(gx0, gyTarget); physCtx.lineTo(gx1, gyTarget); physCtx.stroke();
          physCtx.setLineDash([]);

          // Plot curve
          const pts = computeStepCurve(72, 1.5);
          physCtx.strokeStyle = '#1ED1BD';
          physCtx.lineWidth = 2.6;
          physCtx.beginPath();
          for (let i = 0; i < pts.length; i++) {
            const px = gx0 + (i / (pts.length - 1)) * (gx1 - gx0);
            const py = gyBase - pts[i] * (gyBase - gyTarget);
            if (i === 0) physCtx.moveTo(px, py); else physCtx.lineTo(px, py);
          }
          physCtx.stroke();

          // Annotate max overshoot / anticipation
          let maxV = 0, minV = 0;
          pts.forEach((v) => { if (v > maxV) maxV = v; if (v < minV) minV = v; });
          physCtx.fillStyle = 'rgba(255,255,255,0.55)';
          physCtx.font = '10px "JetBrains Mono", monospace';
          physCtx.fillText(`Vượt lố: ${Math.max(0, (maxV - 1) * 100).toFixed(0)}% · Lấy đà: ${Math.abs(Math.min(0, minV) * 100).toFixed(0)}%`, gx0, H - 14);
        }
      }

      sp.rafId = requestAnimationFrame(frame);
    }

    sp.rafId = requestAnimationFrame(frame);
  }

  function renderPads() {
    const grid = document.getElementById('foley-pads-grid');
    if (!grid) return;
    grid.innerHTML = '';

    MATERIALS.forEach((m) => {
      const card = document.createElement('div');
      const active = m.id === foleyState.selectedId;
      card.className = `foley-pad p-3.5 rounded-2xl border transition flex flex-col justify-between gap-2.5 cursor-pointer select-none ${
        active
          ? 'bg-[var(--v-card)] border-[var(--v-primary)] ring-2 ring-[var(--v-primary)]/30 shadow-md'
          : 'bg-[var(--v-card)] border-[var(--v-border)] hover:border-[var(--v-primary)]/60'
      }`;
      card.innerHTML = `
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-lg leading-none">${m.icon}</span>
            <span class="w-2.5 h-2.5 rounded-full" style="background:${escapeHtml(m.color)}"></span>
          </div>
          <h3 class="text-xs sm:text-sm font-bold leading-snug">${escapeHtml(m.name)}</h3>
          <div class="text-[10px] font-mono text-[var(--v-muted)]">${escapeHtml(m.tag)}</div>
          <p class="text-[11px] text-[var(--v-muted)] leading-relaxed">${escapeHtml(m.desc)}</p>
        </div>
        <div class="flex items-center justify-between gap-1.5 pt-2 border-t border-[var(--v-border)]">
          <button type="button" class="foley-play-btn px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[var(--v-primary)] text-[var(--v-primary-fg)] hover:opacity-90 cursor-pointer">▶ Gõ thử</button>
          <button type="button" class="foley-copy-btn px-2 py-1 rounded-lg text-[11px] font-mono bg-[var(--v-bg)] border border-[var(--v-border)] hover:border-[var(--v-primary)] cursor-pointer" title="Copy hàm WebAudio JS độc lập">📋 Copy JS</button>
        </div>
      `;

      const fire = () => {
        foleyState.selectedId = m.id;
        triggerFoley(m.id);
        card.style.transform = 'scale(0.96)';
        setTimeout(() => { card.style.transform = ''; }, 90);
        grid.querySelectorAll('.foley-pad').forEach((el) => {
          el.classList.remove('border-[var(--v-primary)]', 'ring-2', 'ring-[var(--v-primary)]/30', 'shadow-md');
          el.classList.add('border-[var(--v-border)]');
        });
        card.classList.remove('border-[var(--v-border)]');
        card.classList.add('border-[var(--v-primary)]', 'ring-2', 'ring-[var(--v-primary)]/30', 'shadow-md');
      };

      card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.foley-copy-btn')) return;
        fire();
      });

      card.querySelector('.foley-copy-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        copyText(buildFoleyCode(m.id), `Đã copy hàm WebAudio "${m.name}" (0 file MP3)!`);
      });

      grid.appendChild(card);
    });
  }

  function renderPresets() {
    const bar = document.getElementById('spring-presets-bar');
    if (!bar) return;
    bar.innerHTML = '';
    SPRING_PRESETS.forEach((pr) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--v-bg)] border border-[var(--v-border)] hover:border-[var(--v-primary)] cursor-pointer transition';
      b.textContent = pr.name;
      b.addEventListener('click', () => {
        sp.f = pr.f; sp.z = pr.z; sp.r = pr.r;
        const rf = document.getElementById('sp-range-f');
        const rz = document.getElementById('sp-range-z');
        const rr = document.getElementById('sp-range-r');
        if (rf) rf.value = String(pr.f);
        if (rz) rz.value = String(pr.z);
        if (rr) rr.value = String(pr.r);
        syncSpringParams();
        foleyState.selectedId = pr.foley;
        triggerFoley(pr.foley);
        // Kick target across arena so user immediately feels the new preset!
        sp.tx = sp.tx < 220 ? 350 : 100;
        sp.ty = sp.ty < 120 ? 185 : 75;
        sp.btnTarget = 0.82;
        setTimeout(() => { sp.btnTarget = 1.0; }, 110);
      });
      bar.appendChild(b);
    });
  }

  function init() {
    const host = document.getElementById('view-foley');
    if (!host || host.dataset.bound) return;
    host.dataset.bound = '1';

    renderPads();
    renderPresets();
    syncSpringParams();

    // Foley global sliders
    document.getElementById('foley-pitch')?.addEventListener('input', (e) => {
      foleyState.pitch = parseFloat(e.target.value);
      document.getElementById('foley-pitch-val').textContent = `${foleyState.pitch.toFixed(2)}×`;
    });
    document.getElementById('foley-decay')?.addEventListener('input', (e) => {
      foleyState.decay = parseFloat(e.target.value);
      document.getElementById('foley-decay-val').textContent = `${foleyState.decay.toFixed(2)}×`;
    });

    // Spring sliders
    document.getElementById('sp-range-f')?.addEventListener('input', (e) => { sp.f = parseFloat(e.target.value); syncSpringParams(); });
    document.getElementById('sp-range-z')?.addEventListener('input', (e) => { sp.z = parseFloat(e.target.value); syncSpringParams(); });
    document.getElementById('sp-range-r')?.addEventListener('input', (e) => { sp.r = parseFloat(e.target.value); syncSpringParams(); });

    // Interactive spring arena canvas
    const arena = document.getElementById('spring-arena-canvas');
    const setTarget = (e) => {
      const r = arena.getBoundingClientRect();
      const x = ((e.clientX - r.left) / Math.max(1, r.width)) * arena.width;
      const y = ((e.clientY - r.top) / Math.max(1, r.height)) * arena.height;
      const maxX = arena.width * 0.54 - 22;
      sp.tx = Math.max(22, Math.min(maxX, x));
      sp.ty = Math.max(24, Math.min(arena.height - 24, y));
    };
    let arenaDown = false;
    arena?.addEventListener('pointerdown', (e) => {
      arenaDown = true;
      setTarget(e);
      triggerFoley(foleyState.selectedId);
    });
    arena?.addEventListener('pointermove', (e) => {
      if (arenaDown) setTarget(e);
    });
    window.addEventListener('pointerup', () => { arenaDown = false; });

    // Tactile spring UI test button
    const testBtn = document.getElementById('spring-test-btn');
    testBtn?.addEventListener('pointerdown', () => {
      sp.btnTarget = 0.80;
      triggerFoley(foleyState.selectedId);
    });
    const releaseBtn = () => { sp.btnTarget = 1.0; };
    testBtn?.addEventListener('pointerup', releaseBtn);
    testBtn?.addEventListener('pointerleave', releaseBtn);

    // Exporters
    document.getElementById('sp-copy-js')?.addEventListener('click', () => {
      triggerFoley('mech');
      copyText(buildSpringJsCode(), 'Đã copy class SecondOrderDynamics JS!');
    });
    document.getElementById('sp-copy-css')?.addEventListener('click', () => {
      triggerFoley('chime' === 'chime' ? 'ceramic' : 'mech');
      copyText(buildCssLinearSpring(), 'Đã copy CSS transition-timing-function: linear(...)!');
    });

    startLoop();
  }

  return { init, triggerFoley };
})();
