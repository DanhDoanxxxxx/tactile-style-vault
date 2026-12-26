// ============================================================================
// SUMI CHRONICLE — WebGPU Compute Ping-Pong Capillary Ink Calligraphy Game
// Uses real navigator.gpu WGSL @compute (256x160 Kubelka-Munk Washi diffusion)
// with automatic high-FPS Canvas 2D Kubelka-Munk fallback!
// 100% Secure-by-Design: zero inline script, zero unsafe innerHTML.
// ============================================================================
(() => {
  const F = window.SumiChronicle.Foley;

  const PIGMENT_NAMES = ['Mực Tàu Đen [1]', 'Xanh Phổ Bero-ai [2]', 'Chu Sa Đỏ Son [3]'];
  const PIGMENT_HEX = ['#201f1d', '#1a4b7a', '#c43022'];

  // 6 Classical Calligraphy Seals (normalized 0..1 Washi scroll coordinates)
  const SEALS = [
    {
      code: 'PHÙ CHÚ 01 · NHẤT',
      title: 'NHẤT · KHỞI NGUYÊN',
      desc: 'Một nét ngang trầm ổn đi xuyên qua 5 điểm dẫn trên thớ giấy Washi — luyện nhịp thở cọ lông.',
      reqPigment: 0,
      strokes: [
        [{ x: 0.18, y: 0.50 }, { x: 0.34, y: 0.49 }, { x: 0.50, y: 0.50 }, { x: 0.66, y: 0.49 }, { x: 0.82, y: 0.50 }]
      ]
    },
    {
      code: 'PHÙ CHÚ 02 · THỦY',
      title: 'THỦY · MẠCH NƯỚC',
      desc: 'Trục nước trung tâm cùng hai dòng rẽ bằng sắc tố Xanh Phổ Bero-ai để mực loang theo mạch sợi.',
      reqPigment: 1,
      strokes: [
        [{ x: 0.50, y: 0.16 }, { x: 0.50, y: 0.38 }, { x: 0.50, y: 0.62 }, { x: 0.50, y: 0.84 }],
        [{ x: 0.24, y: 0.42 }, { x: 0.36, y: 0.54 }, { x: 0.24, y: 0.72 }],
        [{ x: 0.76, y: 0.36 }, { x: 0.64, y: 0.54 }, { x: 0.76, y: 0.74 }]
      ]
    },
    {
      code: 'PHÙ CHÚ 03 · HỎA',
      title: 'HỎA · CHU SA ẤN',
      desc: 'Tam giác ngọn lửa Chu Sa Đỏ Son — giữ đều tay để góc giao mực kết viền coffee-ring sắc nét.',
      reqPigment: 2,
      strokes: [
        [{ x: 0.50, y: 0.16 }, { x: 0.36, y: 0.48 }, { x: 0.24, y: 0.78 }],
        [{ x: 0.50, y: 0.16 }, { x: 0.64, y: 0.48 }, { x: 0.76, y: 0.78 }],
        [{ x: 0.32, y: 0.64 }, { x: 0.50, y: 0.64 }, { x: 0.68, y: 0.64 }]
      ]
    },
    {
      code: 'PHÙ CHÚ 04 · VIÊN TƯỚNG',
      title: 'ENSŌ · VÒNG THIỀN',
      desc: 'Một vòng tròn Thiền mở nhẹ góc phải trên bằng Mực Tàu Đen — trọn vẹn trong một hơi cọ.',
      reqPigment: 0,
      strokes: [
        [
          { x: 0.64, y: 0.22 }, { x: 0.46, y: 0.18 }, { x: 0.30, y: 0.30 },
          { x: 0.26, y: 0.52 }, { x: 0.36, y: 0.74 }, { x: 0.56, y: 0.80 },
          { x: 0.72, y: 0.68 }, { x: 0.74, y: 0.46 }
        ]
      ]
    },
    {
      code: 'PHÙ CHÚ 05 · SƠN',
      title: 'SƠN · TAM PHONG MỘC BẢN',
      desc: 'Ba đỉnh núi trập trùng đậm chất khắc gỗ Ukiyo-e dùng Xanh Phổ Bero-ai.',
      reqPigment: 1,
      strokes: [
        [{ x: 0.18, y: 0.74 }, { x: 0.30, y: 0.42 }, { x: 0.42, y: 0.70 }, { x: 0.52, y: 0.22 }, { x: 0.64, y: 0.70 }, { x: 0.74, y: 0.44 }, { x: 0.84, y: 0.74 }]
      ]
    },
    {
      code: 'PHÙ CHÚ 06 · LONG ẤN',
      title: 'LONG · BÁT QUÁI HOÀNG GIA',
      desc: 'Đại ấn kết nối 4 trục tinh tú — tự do phối Chu Sa Đỏ Son để tạo điểm tụ mực uy quyền.',
      reqPigment: 2,
      strokes: [
        [{ x: 0.24, y: 0.24 }, { x: 0.50, y: 0.24 }, { x: 0.76, y: 0.24 }],
        [{ x: 0.24, y: 0.76 }, { x: 0.50, y: 0.76 }, { x: 0.76, y: 0.76 }],
        [{ x: 0.50, y: 0.16 }, { x: 0.50, y: 0.50 }, { x: 0.50, y: 0.84 }],
        [{ x: 0.24, y: 0.28 }, { x: 0.24, y: 0.52 }, { x: 0.76, y: 0.52 }, { x: 0.76, y: 0.72 }]
      ]
    }
  ];

  function generateEndlessSeal(num) {
    const pig = num % 3;
    const pts = [];
    const count = 6 + (num % 3);
    const r = 0.26;
    const phase = (num * 1.13) % (Math.PI * 2);
    for (let i = 0; i < count; i++) {
      const a = phase + (i / count) * Math.PI * 1.75;
      pts.push({
        x: 0.5 + Math.cos(a) * r * (i % 2 === 0 ? 1.1 : 0.72),
        y: 0.5 + Math.sin(a) * r * (i % 2 === 0 ? 0.95 : 1.12)
      });
    }
    return {
      code: `CUỘN VÔ TẬN #${num + 1}`,
      title: `VÂN ẤN THỨ ${num + 1}`,
      desc: 'Phù chú sinh ngẫu nhiên cho ca thư pháp vô tận — chọn đúng sắc tố khuyến nghị để đạt điểm tối đa.',
      reqPigment: pig,
      strokes: [pts]
    };
  }

  // Real WebGPU WGSL Compute + Render Pipeline (256x160 Ping-Pong Washi Diffusion)
  const SUMI_WGSL = `
struct Params {
  w: u32,
  h: u32,
  dropX: f32,
  dropY: f32,
  dropActive: f32,
  pigment: f32,
  radius: f32,
  clearFlag: f32,
};

@group(0) @binding(0) var<uniform> u: Params;
@group(0) @binding(1) var<storage, read> srcBuf: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> dstBuf: array<vec4<f32>>;

fn hash21(p: vec2<f32>) -> f32 {
  let h = dot(p, vec2<f32>(127.1, 311.7));
  return fract(sin(h) * 43758.5453);
}

fn washiFiber(x: u32, y: u32) -> f32 {
  let fx = f32(x) * 0.13;
  let fy = f32(y) * 0.13;
  return 0.56 + 0.24 * sin(fx * 1.6 + sin(fy * 0.85)) + 0.20 * hash21(vec2<f32>(f32(x), f32(y)));
}

@compute @workgroup_size(8, 8)
fn cs_diffuse(@builtin(global_invocation_id) gid: vec3<u32>) {
  if (gid.x >= u.w || gid.y >= u.h) { return; }
  let idx = gid.y * u.w + gid.x;
  if (u.clearFlag > 0.5) {
    dstBuf[idx] = vec4<f32>(0.0, 0.0, 0.0, 0.0);
    return;
  }

  let xm = select(gid.x - 1u, 0u, gid.x == 0u);
  let xp = min(gid.x + 1u, u.w - 1u);
  let ym = select(gid.y - 1u, 0u, gid.y == 0u);
  let yp = min(gid.y + 1u, u.h - 1u);

  let c = srcBuf[idx];
  let n = srcBuf[ym * u.w + gid.x];
  let s = srcBuf[yp * u.w + gid.x];
  let e = srcBuf[gid.y * u.w + xp];
  let w = srcBuf[gid.y * u.w + xm];

  let perm = washiFiber(gid.x, gid.y);
  let lap = (n + s + e + w) * 0.25 - c;
  let rate = 0.21 * perm * clamp(c.w * 2.5 + 0.04, 0.0, 1.0);
  var next = c + lap * rate;

  // Coffee-ring capillary edge darkening
  let wetGrad = length(vec2<f32>(e.w - w.w, s.w - n.w));
  next.r += wetGrad * next.r * 0.04;
  next.g += wetGrad * next.g * 0.04;
  next.b += wetGrad * next.b * 0.04;
  next.w = max(0.0, next.w * 0.986 - 0.0008);

  let uv = vec2<f32>(f32(gid.x) / f32(u.w), f32(gid.y) / f32(u.h));
  let aspect = f32(u.w) / f32(u.h);
  let d = length((uv - vec2<f32>(u.dropX, u.dropY)) * vec2<f32>(aspect, 1.0));
  let rad = 0.048 * u.radius;
  if (u.dropActive > 0.5 && d < rad) {
    let amt = (1.0 - d / rad) * 0.36;
    if (u.pigment < 0.5) {
      next += vec4<f32>(amt * 1.15, amt * 1.10, amt * 1.00, amt * 1.5);
    } else if (u.pigment < 1.5) {
      next += vec4<f32>(amt * 1.30, amt * 0.45, amt * 0.12, amt * 1.5);
    } else {
      next += vec4<f32>(amt * 0.12, amt * 1.02, amt * 1.22, amt * 1.5);
    }
  }

  dstBuf[idx] = clamp(next, vec4<f32>(0.0), vec4<f32>(3.4, 3.4, 3.4, 1.0));
}

struct VsOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn vs_quad(@builtin(vertex_index) vi: u32) -> VsOut {
  var pts = array<vec2<f32>, 6>(
    vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(-1.0, 1.0),
    vec2<f32>(-1.0, 1.0),  vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0)
  );
  var o: VsOut;
  o.pos = vec4<f32>(pts[vi], 0.0, 1.0);
  o.uv = pts[vi] * 0.5 + 0.5;
  o.uv.y = 1.0 - o.uv.y;
  return o;
}

@fragment
fn fs_render(in: VsOut) -> @location(0) vec4<f32> {
  let gx = min(u32(in.uv.x * f32(u.w)), u.w - 1u);
  let gy = min(u32(in.uv.y * f32(u.h)), u.h - 1u);
  let cell = srcBuf[gy * u.w + gx];
  let grain = washiFiber(gx, gy);
  let paper = vec3<f32>(0.949, 0.925, 0.878) * (0.94 + 0.075 * grain);
  let trans = exp(-cell.rgb * 1.52);
  let wet = 1.0 - cell.w * 0.06;
  return vec4<f32>(paper * trans * wet, 1.0);
}`;

  const state = {
    mode: 'story', // 'story' | 'endless'
    idx: 0,
    score: 0,
    pigment: 0,
    brush: 1.0,
    drawing: false,
    ux: 0.5,
    uy: 0.5,
    lastUx: 0.5,
    lastUy: 0.5,
    clearReq: true,
    activeSeal: null,
    nodeHits: [],
    totalSamples: 0,
    onPathSamples: 0,
    rightPigmentSamples: 0,
    stamped: false,
    hankoRank: ''
  };

  let inkCanvas = null;
  let guideCanvas = null;
  let gctx = null;
  let stepInkFn = null;

  function currentSeal() {
    if (state.mode === 'endless') {
      if (!state.activeSeal) state.activeSeal = generateEndlessSeal(state.idx);
      return state.activeSeal;
    }
    return SEALS[state.idx % SEALS.length];
  }

  function allNodesOf(seal) {
    const out = [];
    seal.strokes.forEach((st) => st.forEach((pt) => out.push(pt)));
    return out;
  }

  function distToSegment(px, py, a, b) {
    const vx = b.x - a.x, vy = b.y - a.y;
    const wx = px - a.x, wy = py - a.y;
    const len2 = vx * vx + vy * vy || 1e-6;
    const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2));
    return Math.hypot(px - (a.x + t * vx), py - (a.y + t * vy));
  }

  function recordStrokeSample(ux, uy) {
    if (state.stamped) return;
    const seal = currentSeal();
    const nodes = allNodesOf(seal);
    state.totalSamples += 1;
    if (state.pigment === seal.reqPigment) state.rightPigmentSamples += 1;

    let minDist = 999;
    seal.strokes.forEach((st) => {
      for (let i = 0; i < st.length - 1; i++) {
        minDist = Math.min(minDist, distToSegment(ux, uy, st[i], st[i + 1]));
      }
    });
    if (minDist < 0.085) state.onPathSamples += 1;

    nodes.forEach((pt, idx) => {
      if (!state.nodeHits[idx] && Math.hypot(ux - pt.x, uy - pt.y) < 0.068) {
        state.nodeHits[idx] = true;
        const hitCount = state.nodeHits.filter(Boolean).length;
        F.nodeChime(hitCount - 1);
      }
    });
    syncHud();
  }

  function computeAccuracy() {
    const seal = currentSeal();
    const nodes = allNodesOf(seal);
    const cov = nodes.length ? state.nodeHits.filter(Boolean).length / nodes.length : 0;
    const pathPrec = state.totalSamples > 0 ? state.onPathSamples / state.totalSamples : 0;
    const pigPrec = state.totalSamples > 0 ? state.rightPigmentSamples / state.totalSamples : 0;
    return Math.round((cov * 0.60 + pathPrec * 0.28 + pigPrec * 0.12) * 100);
  }

  function drawGuideOverlay() {
    if (!gctx || !guideCanvas) return;
    const W = guideCanvas.width, H = guideCanvas.height;
    gctx.clearRect(0, 0, W, H);
    const seal = currentSeal();

    // Subtle Washi woodblock border frame
    gctx.strokeStyle = 'rgba(82, 66, 48, 0.22)';
    gctx.lineWidth = 1.5;
    gctx.strokeRect(18, 18, W - 36, H - 36);

    // Faint guide strokes & glowing calligraphy waypoints
    let flatIdx = 0;
    seal.strokes.forEach((st) => {
      gctx.save();
      gctx.strokeStyle = state.stamped ? 'rgba(120, 96, 70, 0.12)' : 'rgba(130, 96, 66, 0.30)';
      gctx.lineWidth = 2;
      gctx.setLineDash([6, 6]);
      gctx.beginPath();
      st.forEach((pt, i) => {
        const x = pt.x * W, y = pt.y * H;
        if (i === 0) gctx.moveTo(x, y); else gctx.lineTo(x, y);
      });
      gctx.stroke();
      gctx.restore();

      st.forEach((pt) => {
        const hit = Boolean(state.nodeHits[flatIdx]);
        const x = pt.x * W, y = pt.y * H;
        if (!state.stamped) {
          gctx.beginPath();
          gctx.arc(x, y, hit ? 7 : 9, 0, Math.PI * 2);
          gctx.fillStyle = hit ? 'rgba(60, 163, 116, 0.32)' : 'rgba(196, 48, 34, 0.14)';
          gctx.fill();
          gctx.strokeStyle = hit ? '#2d8a60' : 'rgba(196, 48, 34, 0.65)';
          gctx.lineWidth = 1.6;
          gctx.stroke();
        }
        flatIdx += 1;
      });
    });

    // Vermilion Hanko Stamp in bottom-left when finished
    if (state.stamped) {
      const sx = 68, sy = H - 68;
      gctx.save();
      gctx.translate(sx, sy);
      gctx.rotate(-0.05);
      gctx.fillStyle = 'rgba(196, 48, 34, 0.90)';
      gctx.fillRect(-26, -26, 52, 52);
      gctx.strokeStyle = '#f8efe2';
      gctx.lineWidth = 2;
      gctx.strokeRect(-21, -21, 42, 42);
      gctx.fillStyle = '#f8efe2';
      gctx.textAlign = 'center';
      gctx.font = '700 22px "Cormorant Garamond", Georgia, serif';
      gctx.fillText(state.hankoRank, 0, 7);
      gctx.font = '600 8px "IBM Plex Mono", monospace';
      gctx.fillText('SUMI SEAL', 0, 18);
      gctx.restore();
    }
  }

  function mountFallbackInk(canvas, badge) {
    if (badge) badge.textContent = 'KUBELKA-MUNK 2D · GIẤY WASHI';
    const ctx = canvas.getContext('2d');
    const GW = 160, GH = 100;
    let aR = new Float32Array(GW * GH), aG = new Float32Array(GW * GH), aB = new Float32Array(GW * GH), aW = new Float32Array(GW * GH);
    let bR = new Float32Array(GW * GH), bG = new Float32Array(GW * GH), bB = new Float32Array(GW * GH), bW = new Float32Array(GW * GH);
    const img = ctx.createImageData(GW, GH);
    const off = document.createElement('canvas'); off.width = GW; off.height = GH;
    const octx = off.getContext('2d');

    const dropAt = (ux, uy) => {
      const cx = Math.floor(ux * GW), cy = Math.floor(uy * GH);
      const rad = Math.max(3, Math.round(5.5 * state.brush));
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 1 || x >= GW - 1 || y < 1 || y >= GH - 1) continue;
          const d = Math.hypot(dx, dy) / (rad + 0.5);
          if (d >= 1) continue;
          const w = (1 - d) * 0.42;
          const i = y * GW + x;
          if (state.pigment === 0) { aR[i] += w * 1.15; aG[i] += w * 1.1; aB[i] += w * 1.0; }
          else if (state.pigment === 1) { aR[i] += w * 1.3; aG[i] += w * 0.45; aB[i] += w * 0.12; }
          else { aR[i] += w * 0.12; aG[i] += w * 1.02; aB[i] += w * 1.22; }
          aW[i] = Math.min(1, aW[i] + w * 1.6);
        }
      }
    };

    return () => {
      if (state.clearReq) {
        aR.fill(0); aG.fill(0); aB.fill(0); aW.fill(0);
        state.clearReq = false;
      }
      if (state.drawing) dropAt(state.ux, state.uy);

      for (let y = 1; y < GH - 1; y++) {
        for (let x = 1; x < GW - 1; x++) {
          const i = y * GW + x;
          const perm = 0.65 + 0.25 * Math.sin(x * 0.25 + Math.sin(y * 0.2));
          const rate = 0.20 * perm * Math.min(1, aW[i] * 2.3 + 0.04);
          const avgR = (aR[i - 1] + aR[i + 1] + aR[i - GW] + aR[i + GW]) * 0.25;
          const avgG = (aG[i - 1] + aG[i + 1] + aG[i - GW] + aG[i + GW]) * 0.25;
          const avgB = (aB[i - 1] + aB[i + 1] + aB[i - GW] + aB[i + GW]) * 0.25;
          const avgW = (aW[i - 1] + aW[i + 1] + aW[i - GW] + aW[i + GW]) * 0.25;
          bR[i] = Math.min(3.4, aR[i] + (avgR - aR[i]) * rate);
          bG[i] = Math.min(3.4, aG[i] + (avgG - aG[i]) * rate);
          bB[i] = Math.min(3.4, aB[i] + (avgB - aB[i]) * rate);
          bW[i] = Math.max(0, (aW[i] + (avgW - aW[i]) * rate) * 0.985 - 0.0008);
        }
      }
      [aR, bR] = [bR, aR]; [aG, bG] = [bG, aG]; [aB, bB] = [bB, aB]; [aW, bW] = [bW, aW];

      const d = img.data;
      for (let i = 0; i < GW * GH; i++) {
        const g = 0.94 + 0.06 * Math.sin((i % GW) * 0.35 + Math.floor(i / GW) * 0.28);
        const wet = 1 - aW[i] * 0.06;
        d[i * 4]     = Math.round(242 * g * Math.exp(-aR[i] * 1.52) * wet);
        d[i * 4 + 1] = Math.round(236 * g * Math.exp(-aG[i] * 1.52) * wet);
        d[i * 4 + 2] = Math.round(224 * g * Math.exp(-aB[i] * 1.52) * wet);
        d[i * 4 + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
    };
  }

  async function initWebGpuInk(canvas, badge) {
    if (!navigator.gpu) return mountFallbackInk(canvas, badge);
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (!adapter) return mountFallbackInk(canvas, badge);
      const device = await adapter.requestDevice();
      const context = canvas.getContext('webgpu');
      if (!context) return mountFallbackInk(canvas, badge);

      const format = navigator.gpu.getPreferredCanvasFormat();
      context.configure({ device, format, alphaMode: 'opaque' });

      const GW = 256, GH = 160;
      const bytes = GW * GH * 16;
      const bufA = device.createBuffer({ size: bytes, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      const bufB = device.createBuffer({ size: bytes, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      const uBuf = device.createBuffer({ size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      const uRaw = new ArrayBuffer(32);
      const uU32 = new Uint32Array(uRaw);
      const uF32 = new Float32Array(uRaw);

      device.pushErrorScope('validation');
      const mod = device.createShaderModule({ code: SUMI_WGSL });
      const compBgl = device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
          { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
          { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }
        ]
      });
      const rendBgl = device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
          { binding: 1, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'read-only-storage' } }
        ]
      });
      const compPipe = device.createComputePipeline({
        layout: device.createPipelineLayout({ bindGroupLayouts: [compBgl] }),
        compute: { module: mod, entryPoint: 'cs_diffuse' }
      });
      const rendPipe = device.createRenderPipeline({
        layout: device.createPipelineLayout({ bindGroupLayouts: [rendBgl] }),
        vertex: { module: mod, entryPoint: 'vs_quad' },
        fragment: { module: mod, entryPoint: 'fs_render', targets: [{ format }] },
        primitive: { topology: 'triangle-list' }
      });
      const compGroups = [
        device.createBindGroup({ layout: compBgl, entries: [{ binding: 0, resource: { buffer: uBuf } }, { binding: 1, resource: { buffer: bufA } }, { binding: 2, resource: { buffer: bufB } }] }),
        device.createBindGroup({ layout: compBgl, entries: [{ binding: 0, resource: { buffer: uBuf } }, { binding: 1, resource: { buffer: bufB } }, { binding: 2, resource: { buffer: bufA } }] })
      ];
      const rendGroups = [
        device.createBindGroup({ layout: rendBgl, entries: [{ binding: 0, resource: { buffer: uBuf } }, { binding: 1, resource: { buffer: bufB } }] }),
        device.createBindGroup({ layout: rendBgl, entries: [{ binding: 0, resource: { buffer: uBuf } }, { binding: 1, resource: { buffer: bufA } }] })
      ];
      const err = await device.popErrorScope();
      if (err) return mountFallbackInk(canvas, badge);

      let ping = 0;
      if (badge) badge.textContent = 'WGSL COMPUTE · 256×160 WASHI';

      return () => {
        uU32[0] = GW;
        uU32[1] = GH;
        uF32[2] = state.ux;
        uF32[3] = state.uy;
        uF32[4] = state.drawing ? 1.0 : 0.0;
        uF32[5] = state.pigment;
        uF32[6] = state.brush;
        uF32[7] = state.clearReq ? 1.0 : 0.0;
        state.clearReq = false;
        device.queue.writeBuffer(uBuf, 0, uRaw);

        const enc = device.createCommandEncoder();
        const cp = enc.beginComputePass();
        cp.setPipeline(compPipe);
        cp.setBindGroup(0, compGroups[ping]);
        cp.dispatchWorkgroups(Math.ceil(GW / 8), Math.ceil(GH / 8));
        cp.end();

        const rp = enc.beginRenderPass({
          colorAttachments: [{
            view: context.getCurrentTexture().createView(),
            clearValue: { r: 0.949, g: 0.925, b: 0.878, a: 1.0 },
            loadOp: 'clear',
            storeOp: 'store'
          }]
        });
        rp.setPipeline(rendPipe);
        rp.setBindGroup(0, rendGroups[ping]);
        rp.draw(6);
        rp.end();
        device.queue.submit([enc.finish()]);
        ping = 1 - ping;
      };
    } catch (_) {
      return mountFallbackInk(canvas, badge);
    }
  }

  function syncHud() {
    const seal = currentSeal();
    document.getElementById('sc-seal-code').textContent = seal.code;
    document.getElementById('sc-seal-title').textContent = seal.title;
    document.getElementById('sc-seal-desc').textContent = seal.desc;
    document.getElementById('sc-req-pigment').textContent = PIGMENT_NAMES[seal.reqPigment];
    document.getElementById('sc-req-pigment').style.color = PIGMENT_HEX[seal.reqPigment] === '#201f1d' ? '#f2ece0' : PIGMENT_HEX[seal.reqPigment];
    document.getElementById('sc-stage').textContent = state.mode === 'endless' ? `#${state.idx + 1}` : `${state.idx + 1}/${SEALS.length}`;
    document.getElementById('sc-acc').textContent = `${computeAccuracy()}%`;
    document.getElementById('sc-score').textContent = String(state.score);
    const modeBtn = document.getElementById('sc-mode-btn');
    if (modeBtn) {
      modeBtn.textContent = state.mode === 'endless' ? '∞ CUỘN VÔ TẬN' : 'CUỘN CHUẨN (6)';
      modeBtn.classList.toggle('active', state.mode === 'endless');
    }
    document.querySelectorAll('.pig-btn').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.pig) === state.pigment);
    });
  }

  function loadSeal(idx, resetScore = false) {
    state.idx = state.mode === 'endless' ? idx : idx % SEALS.length;
    if (resetScore) state.score = 0;
    state.activeSeal = state.mode === 'endless' ? generateEndlessSeal(state.idx) : null;
    const seal = currentSeal();
    state.pigment = seal.reqPigment;
    state.nodeHits = allNodesOf(seal).map(() => false);
    state.totalSamples = 0;
    state.onPathSamples = 0;
    state.rightPigmentSamples = 0;
    state.stamped = false;
    state.hankoRank = '';
    state.clearReq = true;
    F.paperSweep();

    const vBox = document.getElementById('sc-verdict');
    const vMsg = document.getElementById('sc-verdict-msg');
    const nextBtn = document.getElementById('sc-next-btn');
    if (vBox && vMsg && nextBtn) {
      vBox.className = 'verdict-strip';
      vMsg.textContent = 'Kéo cọ theo chuỗi điểm dẫn mờ trên giấy Washi — xong bấm [SPACE] để đóng ấn triện!';
      nextBtn.style.display = 'none';
    }
    syncHud();
  }

  function stampCurrentScroll() {
    if (state.stamped) return;
    const acc = computeAccuracy();
    state.stamped = true;
    state.hankoRank = acc >= 88 ? 'S' : acc >= 72 ? 'A' : acc >= 52 ? 'B' : 'C';
    const gained = acc * 4;
    state.score += gained;
    F.hankoStamp();

    const vBox = document.getElementById('sc-verdict');
    const vMsg = document.getElementById('sc-verdict-msg');
    const nextBtn = document.getElementById('sc-next-btn');
    if (vBox && vMsg && nextBtn) {
      vBox.className = `verdict-strip ${acc >= 70 ? 'pass' : 'warn'}`;
      vMsg.textContent = `Ấn triện hạng ${state.hankoRank} · Độ khớp ${acc}% (+${gained} điểm). Bạn có thể bấm Lưu PNG để giữ bức thư pháp này!`;
      nextBtn.style.display = 'inline-block';
      nextBtn.textContent = (state.mode === 'story' && state.idx + 1 >= SEALS.length) ? 'CHƠI LẠI TỪ ĐẦU ↺' : 'CUỘN TIẾP THEO →';
    }
    syncHud();
  }

  function saveCompositePng() {
    if (!inkCanvas || !guideCanvas) return;
    try {
      const tmp = document.createElement('canvas');
      tmp.width = inkCanvas.width;
      tmp.height = inkCanvas.height;
      const tctx = tmp.getContext('2d');
      tctx.drawImage(inkCanvas, 0, 0);
      tctx.drawImage(guideCanvas, 0, 0);
      const a = document.createElement('a');
      a.href = tmp.toDataURL('image/png');
      a.download = `sumi-chronicle-seal-${state.idx + 1}.png`;
      a.click();
      F.hankoStamp();
    } catch (_) {}
  }

  function loop() {
    if (stepInkFn) stepInkFn();
    drawGuideOverlay();
    requestAnimationFrame(loop);
  }

  function boot() {
    if (window.self !== window.top) {
      const backBtn = document.getElementById('sc-back-vault');
      if (backBtn) backBtn.style.display = 'none';
    }

    inkCanvas = document.getElementById('sc-ink-canvas');
    guideCanvas = document.getElementById('sc-guide-canvas');
    gctx = guideCanvas.getContext('2d');
    const badge = document.getElementById('sc-engine-badge');

    initWebGpuInk(inkCanvas, badge).then((fn) => { stepInkFn = fn; });

    const setPtr = (e) => {
      const r = inkCanvas.getBoundingClientRect();
      state.lastUx = state.ux;
      state.lastUy = state.uy;
      state.ux = Math.max(0.02, Math.min(0.98, (e.clientX - r.left) / Math.max(1, r.width)));
      state.uy = Math.max(0.02, Math.min(0.98, (e.clientY - r.top) / Math.max(1, r.height)));
    };

    inkCanvas.addEventListener('pointerdown', (e) => {
      if (state.stamped) return;
      state.drawing = true;
      setPtr(e);
      recordStrokeSample(state.ux, state.uy);
      F.brushGlide(14);
    });
    inkCanvas.addEventListener('pointermove', (e) => {
      if (!state.drawing || state.stamped) return;
      setPtr(e);
      const spd = Math.hypot(state.ux - state.lastUx, state.uy - state.lastUy) * 800;
      recordStrokeSample(state.ux, state.uy);
      F.brushGlide(spd);
    });
    window.addEventListener('pointerup', () => { state.drawing = false; });

    document.querySelectorAll('.pig-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pigment = Number(btn.dataset.pig) || 0;
        F.nodeChime(state.pigment);
        syncHud();
      });
    });

    document.getElementById('sc-brush-size')?.addEventListener('input', (e) => {
      state.brush = parseFloat(e.target.value) || 1.0;
      const lbl = document.getElementById('sc-brush-val');
      if (lbl) lbl.textContent = state.brush < 0.9 ? 'Mảnh' : state.brush > 1.25 ? 'Đậm' : 'Vừa';
    });

    document.getElementById('sc-clear-btn')?.addEventListener('click', () => {
      loadSeal(state.idx, false);
    });
    document.getElementById('sc-stamp-btn')?.addEventListener('click', stampCurrentScroll);
    document.getElementById('sc-save-btn')?.addEventListener('click', saveCompositePng);
    document.getElementById('sc-next-btn')?.addEventListener('click', () => {
      if (state.mode === 'endless') loadSeal(state.idx + 1, false);
      else {
        const restart = state.idx + 1 >= SEALS.length;
        loadSeal(restart ? 0 : state.idx + 1, restart);
      }
    });
    document.getElementById('sc-mode-btn')?.addEventListener('click', () => {
      state.mode = state.mode === 'story' ? 'endless' : 'story';
      loadSeal(0, true);
    });
    document.getElementById('sc-mute-btn')?.addEventListener('click', (e) => {
      const on = F.toggleMute();
      e.currentTarget.textContent = on ? 'SFX: BẬT' : 'SFX: TẮT';
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === '1') { state.pigment = 0; syncHud(); }
      else if (e.key === '2') { state.pigment = 1; syncHud(); }
      else if (e.key === '3') { state.pigment = 2; syncHud(); }
      else if (e.key === 'r' || e.key === 'R') loadSeal(state.idx, false);
      else if (e.code === 'Space') { e.preventDefault(); stampCurrentScroll(); }
    });

    loadSeal(0, true);
    requestAnimationFrame(loop);
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
