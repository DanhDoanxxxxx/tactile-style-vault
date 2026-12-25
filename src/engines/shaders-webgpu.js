// ============================================================================
// TACTILE STYLE VAULT — Wave 7: REAL WebGPU Compute WGSL Shaders (#53-#54)
// Uses genuine navigator.gpu + WGSL @compute pipelines when WebGPU is available,
// with automatic high-FPS Canvas/WebGL2 fallback on non-WebGPU browsers!
//   #53 webgpu-sand: 32,768 Quartz Kinetic Sand Particles (WGSL Compute @workgroup_size(64))
//   #54 webgpu-ink : 256x128 Kubelka-Munk Capillary Sumi-e Ink Diffusion (WGSL Ping-Pong)
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.Engines = window.Vault.Engines || {};

window.Vault.Engines.ShadersWebGPU = (() => {
  const playSfx = (t) => window.Vault.Audio && window.Vault.Audio.play(t);

  // --------------------------------------------------------------------------
  // #53 WGSL COMPUTE + RENDER: 32,768 QUARTZ KINETIC SAND GRAINS
  // --------------------------------------------------------------------------
  const SAND_COMMON_WGSL = `struct Params {
  dt: f32,
  time: f32,
  ptrX: f32,
  ptrY: f32,
  ptrDown: f32,
  mode: f32,
  aspect: f32,
  _pad: f32,
};

struct Grain {
  pos: vec2<f32>,
  vel: vec2<f32>,
};

fn hash11(p: f32) -> f32 {
  var x = fract(p * 0.1031);
  x *= x + 33.33;
  x *= x + x;
  return fract(x);
}`;

  const SAND_COMP_WGSL = `// WebGPU WGSL Compute Stage — 32,768 Quartz Sand Particles
${SAND_COMMON_WGSL}

@group(0) @binding(0) var<uniform> u: Params;
@group(0) @binding(1) var<storage, read_write> grains: array<Grain>;

@compute @workgroup_size(64)
fn cs_main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= arrayLength(&grains)) { return; }
  var g = grains[i];
  let idf = f32(i);

  // Gravity & subtle wind ripple field (asymmetric dune drift)
  let grav = select(-0.42, 0.0, u.mode > 0.5);
  g.vel.y += grav * u.dt;
  g.vel.x += sin(g.pos.y * 5.5 + u.time * 1.4 + idf * 0.001) * 0.14 * u.dt;

  // Interactive pointer force (vortex swirl or magnetic scoop)
  let dp = g.pos - vec2<f32>(u.ptrX, u.ptrY);
  let d2 = dot(dp, dp) + 0.006;
  let reach = select(0.18, 0.36, u.ptrDown > 0.5);
  if (d2 < reach) {
    let f = (1.0 - d2 / reach) * select(1.4, 3.8, u.ptrDown > 0.5);
    let invD = 1.0 / sqrt(d2);
    let tang = vec2<f32>(-dp.y, dp.x) * invD;
    let rad = dp * invD;
    if (u.mode > 0.5) {
      g.vel += (tang * 2.2 - rad * 0.45) * f * u.dt;
    } else {
      g.vel += (rad * 1.6 + vec2<f32>(0.0, 0.9)) * f * u.dt;
    }
  }

  // Granular air drag + integration
  g.vel *= pow(0.32, u.dt);
  g.pos += g.vel * u.dt;

  // Dune bed floor with repose-angle height profile
  let bedY = -0.82 + 0.18 * sin(g.pos.x * 2.8 + 0.5) + 0.08 * sin(g.pos.x * 7.2);
  if (g.pos.y < bedY) {
    g.pos.y = bedY + hash11(idf + u.time) * 0.03;
    g.vel.y = abs(g.vel.y) * 0.14;
    g.vel.x *= 0.76;
  }
  if (g.pos.x < -0.98) { g.pos.x = 0.96; }
  if (g.pos.x > 0.98) { g.pos.x = -0.96; }
  if (g.pos.y > 0.96) { g.pos.y = 0.96; g.vel.y *= -0.3; }

  grains[i] = g;
}`;

  const SAND_REND_WGSL = `// WebGPU WGSL Render Stage — Instanced Quartz Glint Grains
${SAND_COMMON_WGSL}

@group(0) @binding(0) var<uniform> u: Params;
@group(0) @binding(1) var<storage, read> grains: array<Grain>;

struct VsOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) color: vec3<f32>,
};

@vertex
fn vs_main(@builtin(vertex_index) vIdx: u32, @builtin(instance_index) iIdx: u32) -> VsOut {
  let g = grains[iIdx];
  var quad = array<vec2<f32>, 6>(
    vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(-1.0, 1.0),
    vec2<f32>(-1.0, 1.0),  vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0)
  );
  let r = 0.0085;
  let off = quad[vIdx] * vec2<f32>(r / max(0.5, u.aspect), r);

  // Quartz microfacet glint based on grain velocity + deterministic seed
  let seed = hash11(f32(iIdx) * 1.13);
  let spd = clamp(length(g.vel) * 1.4, 0.0, 1.0);
  let glint = pow(max(0.0, sin(seed * 62.8 + u.time * 3.0 + g.pos.x * 8.0)), 14.0);
  let baseSand = mix(vec3<f32>(0.62, 0.45, 0.28), vec3<f32>(0.93, 0.80, 0.58), seed);
  let col = baseSand * (0.82 + 0.35 * spd) + vec3<f32>(1.0, 0.97, 0.86) * glint * 0.95;

  var out: VsOut;
  out.pos = vec4<f32>(g.pos + off, 0.0, 1.0);
  out.color = col;
  return out;
}

@fragment
fn fs_main(in: VsOut) -> @location(0) vec4<f32> {
  return vec4<f32>(in.color, 1.0);
}`;

  const SAND_WGSL = `${SAND_COMP_WGSL}\n\n${SAND_REND_WGSL}`;

  // --------------------------------------------------------------------------
  // #54 WGSL COMPUTE + RENDER: KUBELKA-MUNK SUMI-E INK DIFFUSION (PING-PONG)
  // --------------------------------------------------------------------------
  const INK_WGSL = `// WebGPU WGSL Compute + Render Pipeline — 256x128 Kubelka-Munk Capillary Ink Diffusion
struct InkParams {
  w: u32,
  h: u32,
  dropX: f32,
  dropY: f32,
  dropActive: f32,
  pigment: f32, // 0 = Sumi Black, 1 = Prussian Blue, 2 = Vermilion Cinnabar
  time: f32,
  clearFlag: f32,
};

@group(0) @binding(0) var<uniform> u: InkParams;
@group(0) @binding(1) var<storage, read> srcBuf: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> dstBuf: array<vec4<f32>>;

fn hash21(p: vec2<f32>) -> f32 {
  let h = dot(p, vec2<f32>(127.1, 311.7));
  return fract(sin(h) * 43758.5453);
}

fn washiFiber(x: u32, y: u32) -> f32 {
  let fx = f32(x) * 0.14;
  let fy = f32(y) * 0.14;
  return 0.55 + 0.25 * sin(fx * 1.7 + sin(fy * 0.9)) + 0.20 * hash21(vec2<f32>(f32(x), f32(y)));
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

  // Capillary diffusion modulated by Washi cotton fiber permeability (w = wetness)
  let perm = washiFiber(gid.x, gid.y);
  let lap = (n + s + e + w) * 0.25 - c;
  let rate = 0.22 * perm * clamp(c.w * 2.4 + 0.08, 0.0, 1.0);
  var next = c + lap * rate;

  // Edge-darkening (coffee-ring pigment pileup at wet/dry boundary)
  let wetGrad = length(vec2<f32>(e.w - w.w, s.w - n.w));
  next.r += wetGrad * next.r * 0.045;
  next.g += wetGrad * next.g * 0.045;
  next.b += wetGrad * next.b * 0.045;
  next.w = max(0.0, next.w * 0.992 - 0.0005); // Slow paper drying

  // Drop new wet pigment from pointer or gentle ambient brush stroke
  let uv = vec2<f32>(f32(gid.x) / f32(u.w), f32(gid.y) / f32(u.h));
  let d = length((uv - vec2<f32>(u.dropX, u.dropY)) * vec2<f32>(2.0, 1.0));
  if (u.dropActive > 0.5 && d < 0.085) {
    let amt = (1.0 - d / 0.085) * 0.26;
    if (u.pigment < 0.5) {
      next += vec4<f32>(amt * 1.1, amt * 1.05, amt * 0.95, amt * 1.4); // Sumi Carbon
    } else if (u.pigment < 1.5) {
      next += vec4<f32>(amt * 1.2, amt * 0.45, amt * 0.12, amt * 1.4); // Prussian Blue (absorbs R)
    } else {
      next += vec4<f32>(amt * 0.12, amt * 0.95, amt * 1.15, amt * 1.4); // Vermilion (absorbs G,B)
    }
  }

  dstBuf[idx] = clamp(next, vec4<f32>(0.0), vec4<f32>(3.0, 3.0, 3.0, 1.0));
}

struct VsOut {
  @builtin(position) pos: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn vs_quad(@builtin(vertex_index) vi: u32) -> VsOut {
  let pts = array<vec2<f32>, 6>(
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

  // Warm Washi mulberry paper stock + Beer-Lambert / Kubelka-Munk subtractive pigment absorption
  let paper = vec3<f32>(0.945, 0.922, 0.875) * (0.94 + 0.08 * grain);
  let transmittance = exp(-cell.rgb * 1.55);
  let wetDarken = 1.0 - cell.w * 0.07;
  return vec4<f32>(paper * transmittance * wetDarken, 1.0);
}`;

  let sharedGpuPromise = null;
  function getWebGpuDevice() {
    if (sharedGpuPromise) return sharedGpuPromise;
    sharedGpuPromise = (async () => {
      if (!navigator.gpu) return null;
      try {
        const adapter = await navigator.gpu.requestAdapter();
        if (!adapter) return null;
        return await adapter.requestDevice();
      } catch (_) {
        return null;
      }
    })();
    return sharedGpuPromise;
  }

  function getStageMarkup(id) {
    if (id === 'webgpu-sand') {
      return `
        <div id="wgpu-sand-wrap" class="relative h-56 overflow-hidden select-none bg-[#17130f] cursor-crosshair">
          <canvas id="wgpu-sand-canvas" width="520" height="260" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-3 pointer-events-none flex items-center gap-1.5">
            <span id="wgpu-sand-badge" class="px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-black/75 text-[#f0ede6] border border-white/15">KHỞI TẠO WEBGPU...</span>
          </div>
          <div class="absolute bottom-2.5 right-3 flex items-center gap-1.5">
            <button id="wgpu-sand-mode" type="button" class="px-2.5 py-1 rounded-[2px] text-[10.5px] font-mono font-semibold bg-black/75 text-[#f0ede6] border border-white/20 hover:border-[#ff5a26] cursor-pointer">Trọng lực Đụn cát</button>
          </div>
        </div>`;
    }
    if (id === 'webgpu-ink') {
      return `
        <div id="wgpu-ink-wrap" class="relative h-56 overflow-hidden select-none bg-[#f1ebdf] cursor-crosshair">
          <canvas id="wgpu-ink-canvas" width="520" height="260" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-3 pointer-events-none flex items-center gap-1.5">
            <span id="wgpu-ink-badge" class="px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-black/75 text-[#f0ede6] border border-white/15">KHỞI TẠO WEBGPU...</span>
          </div>
          <div class="absolute bottom-2.5 right-3 flex items-center gap-1.5">
            <button id="wgpu-ink-pigment" type="button" class="px-2.5 py-1 rounded-[2px] text-[10.5px] font-mono font-semibold bg-black/75 text-[#f0ede6] border border-white/20 hover:border-[#ff5a26] cursor-pointer">Mực Tàu Đen</button>
            <button id="wgpu-ink-clear" type="button" class="px-2.5 py-1 rounded-[2px] text-[10.5px] font-mono font-semibold bg-black/75 text-[#f0ede6] border border-white/20 hover:border-[#ff5a26] cursor-pointer">Giấy mới</button>
          </div>
        </div>`;
    }
    return '';
  }

  // Fallback high-speed Canvas 2D sand simulator when WebGPU isn't enabled
  function mountSandFallback(canvas, st, badgeEl) {
    if (badgeEl) badgeEl.textContent = 'FALLBACK 2D · 2,400 HẠT · Kéo khuấy cát';
    const ctx = canvas.getContext('2d');
    const N = 2400;
    const px = new Float32Array(N), py = new Float32Array(N);
    const vx = new Float32Array(N), vy = new Float32Array(N);
    const col = new Array(N);
    for (let i = 0; i < N; i++) {
      px[i] = Math.random() * 2 - 1;
      py[i] = Math.random() * 1.4 - 0.7;
      const t = Math.random();
      col[i] = `rgb(${Math.round(145 + t * 80)},${Math.round(108 + t * 80)},${Math.round(68 + t * 65)})`;
    }
    return (sec) => {
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = '#17130f';
      ctx.fillRect(0, 0, W, H);
      const dt = 0.016;
      for (let i = 0; i < N; i++) {
        if (!st.mode) vy[i] -= 0.48 * dt;
        vx[i] += Math.sin(py[i] * 5 + sec * 1.4 + i * 0.01) * 0.14 * dt;
        const dx = px[i] - st.px, dy = py[i] - st.py;
        const d2 = dx * dx + dy * dy + 0.008;
        const reach = st.down ? 0.34 : 0.16;
        if (d2 < reach) {
          const inv = 1 / Math.sqrt(d2);
          const f = (1 - d2 / reach) * (st.down ? 3.2 : 1.3);
          if (st.mode) {
            vx[i] += (-dy * inv * 2.0 - dx * inv * 0.4) * f * dt;
            vy[i] += (dx * inv * 2.0 - dy * inv * 0.4) * f * dt;
          } else {
            vx[i] += dx * inv * 1.6 * f * dt;
            vy[i] += (dy * inv * 1.6 + 0.85) * f * dt;
          }
        }
        vx[i] *= 0.96; vy[i] *= 0.96;
        px[i] += vx[i] * dt; py[i] += vy[i] * dt;
        const bed = -0.82 + 0.15 * Math.sin(px[i] * 2.8 + 0.5) + 0.06 * Math.sin(px[i] * 7.2);
        if (py[i] < bed) { py[i] = bed + (i % 7) * 0.002; vy[i] = Math.abs(vy[i]) * 0.1; vx[i] *= 0.72; }
        if (px[i] < -0.98) px[i] = 0.96;
        if (px[i] > 0.98) px[i] = -0.96;
        if (py[i] > 0.96) { py[i] = 0.96; vy[i] *= -0.3; }
        const sx = (px[i] * 0.5 + 0.5) * W;
        const sy = (0.5 - py[i] * 0.5) * H;
        ctx.fillStyle = col[i];
        ctx.fillRect(sx, sy, 2, 2);
      }
    };
  }

  // Fallback Kubelka-Munk capillary ink diffusion when WebGPU isn't enabled
  function mountInkFallback(canvas, st, badgeEl) {
    if (badgeEl) badgeEl.textContent = 'FALLBACK CPU · KUBELKA-MUNK · Chấm vẽ mực';
    const ctx = canvas.getContext('2d');
    const GW = 130, GH = 65;
    let aR = new Float32Array(GW * GH), aG = new Float32Array(GW * GH), aB = new Float32Array(GW * GH), aW = new Float32Array(GW * GH);
    let bR = new Float32Array(GW * GH), bG = new Float32Array(GW * GH), bB = new Float32Array(GW * GH), bW = new Float32Array(GW * GH);
    const img = ctx.createImageData(GW, GH);
    const off = document.createElement('canvas'); off.width = GW; off.height = GH;
    const octx = off.getContext('2d');

    const dropAt = (ux, uy, pig, amt) => {
      const cx = Math.floor(ux * GW), cy = Math.floor(uy * GH);
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 1 || x >= GW - 1 || y < 1 || y >= GH - 1) continue;
          const d = Math.hypot(dx, dy) / 5.2;
          if (d >= 1) continue;
          const w = (1 - d) * amt;
          const idx = y * GW + x;
          if (pig === 0) { aR[idx] += w * 1.1; aG[idx] += w * 1.05; aB[idx] += w * 0.95; }
          else if (pig === 1) { aR[idx] += w * 1.25; aG[idx] += w * 0.45; aB[idx] += w * 0.12; }
          else { aR[idx] += w * 0.12; aG[idx] += w * 0.95; aB[idx] += w * 1.15; }
          aW[idx] = Math.min(1, aW[idx] + w * 1.5);
        }
      }
    };
    dropAt(0.32, 0.48, 0, 0.75);
    dropAt(0.58, 0.44, 1, 0.7);
    dropAt(0.68, 0.56, 2, 0.65);

    return (sec) => {
      if (st.clear) {
        aR.fill(0); aG.fill(0); aB.fill(0); aW.fill(0);
        st.clear = false;
      }
      if (st.down) dropAt(st.ux, st.uy, st.pigment, 0.28);
      else if (Math.sin(sec * 1.3) > 0.96) dropAt(0.25 + 0.5 * (0.5 + 0.5 * Math.sin(sec * 0.7)), 0.35 + 0.3 * (0.5 + 0.5 * Math.cos(sec * 0.9)), st.pigment, 0.18);

      for (let y = 1; y < GH - 1; y++) {
        for (let x = 1; x < GW - 1; x++) {
          const i = y * GW + x;
          const perm = 0.65 + 0.25 * Math.sin(x * 0.25 + Math.sin(y * 0.2));
          const rate = 0.22 * perm * Math.min(1, aW[i] * 2.2 + 0.06);
          const avgR = (aR[i - 1] + aR[i + 1] + aR[i - GW] + aR[i + GW]) * 0.25;
          const avgG = (aG[i - 1] + aG[i + 1] + aG[i - GW] + aG[i + GW]) * 0.25;
          const avgB = (aB[i - 1] + aB[i + 1] + aB[i - GW] + aB[i + GW]) * 0.25;
          const avgW = (aW[i - 1] + aW[i + 1] + aW[i - GW] + aW[i + GW]) * 0.25;
          bR[i] = Math.min(3, aR[i] + (avgR - aR[i]) * rate);
          bG[i] = Math.min(3, aG[i] + (avgG - aG[i]) * rate);
          bB[i] = Math.min(3, aB[i] + (avgB - aB[i]) * rate);
          bW[i] = Math.max(0, (aW[i] + (avgW - aW[i]) * rate) * 0.99 - 0.0005);
        }
      }
      [aR, bR] = [bR, aR]; [aG, bG] = [bG, aG]; [aB, bB] = [bB, aB]; [aW, bW] = [bW, aW];

      const d = img.data;
      for (let i = 0; i < GW * GH; i++) {
        const g = 0.94 + 0.06 * Math.sin((i % GW) * 0.4 + Math.floor(i / GW) * 0.3);
        const wet = 1 - aW[i] * 0.07;
        d[i * 4]     = Math.round(241 * g * Math.exp(-aR[i] * 1.55) * wet);
        d[i * 4 + 1] = Math.round(235 * g * Math.exp(-aG[i] * 1.55) * wet);
        d[i * 4 + 2] = Math.round(223 * g * Math.exp(-aB[i] * 1.55) * wet);
        d[i * 4 + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
    };
  }

  async function initWebGpuSand(canvas, st, badgeEl) {
    const device = await getWebGpuDevice();
    if (!device) return mountSandFallback(canvas, st, badgeEl);
    const context = canvas.getContext('webgpu');
    if (!context) return mountSandFallback(canvas, st, badgeEl);

    try {
      const format = navigator.gpu.getPreferredCanvasFormat();
      context.configure({ device, format, alphaMode: 'opaque' });
      const COUNT = 32768;
      const initData = new Float32Array(COUNT * 4);
      for (let i = 0; i < COUNT; i++) {
        initData[i * 4] = Math.random() * 1.94 - 0.97;
        initData[i * 4 + 1] = Math.random() * 1.5 - 0.72;
        initData[i * 4 + 2] = (Math.random() - 0.5) * 0.08;
        initData[i * 4 + 3] = (Math.random() - 0.5) * 0.08;
      }

      const grainBuf = device.createBuffer({
        size: initData.byteLength,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
      });
      device.queue.writeBuffer(grainBuf, 0, initData);

      const uniformBuf = device.createBuffer({
        size: 32,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      });
      const uArr = new Float32Array(8);

      device.pushErrorScope('validation');
      const compMod = device.createShaderModule({ code: SAND_COMP_WGSL });
      const rendMod = device.createShaderModule({ code: SAND_REND_WGSL });
      const compBgl = device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
          { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }
        ]
      });
      const rendBgl = device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: 'uniform' } },
          { binding: 1, visibility: GPUShaderStage.VERTEX, buffer: { type: 'read-only-storage' } }
        ]
      });

      const compPipe = device.createComputePipeline({
        layout: device.createPipelineLayout({ bindGroupLayouts: [compBgl] }),
        compute: { module: compMod, entryPoint: 'cs_main' }
      });
      const renderPipe = device.createRenderPipeline({
        layout: device.createPipelineLayout({ bindGroupLayouts: [rendBgl] }),
        vertex: { module: rendMod, entryPoint: 'vs_main' },
        fragment: { module: rendMod, entryPoint: 'fs_main', targets: [{ format }] },
        primitive: { topology: 'triangle-list' }
      });
      const compGroup = device.createBindGroup({
        layout: compBgl,
        entries: [
          { binding: 0, resource: { buffer: uniformBuf } },
          { binding: 1, resource: { buffer: grainBuf } }
        ]
      });
      const rendGroup = device.createBindGroup({
        layout: rendBgl,
        entries: [
          { binding: 0, resource: { buffer: uniformBuf } },
          { binding: 1, resource: { buffer: grainBuf } }
        ]
      });
      const valErr = await device.popErrorScope();
      if (valErr) {
        console.warn('[WebGPU Sand] Validation fallback:', valErr.message);
        return mountSandFallback(canvas, st, badgeEl);
      }

      if (badgeEl) badgeEl.textContent = 'WGSL COMPUTE · 32,768 HẠT · Kéo khuấy cát';

      return (sec) => {
        uArr[0] = 0.016;
        uArr[1] = sec;
        uArr[2] = st.px;
        uArr[3] = st.py;
        uArr[4] = st.down ? 1.0 : 0.0;
        uArr[5] = st.mode ? 1.0 : 0.0;
        uArr[6] = canvas.width / Math.max(1, canvas.height);
        uArr[7] = 0;
        device.queue.writeBuffer(uniformBuf, 0, uArr);

        const enc = device.createCommandEncoder();
        const cp = enc.beginComputePass();
        cp.setPipeline(compPipe);
        cp.setBindGroup(0, compGroup);
        cp.dispatchWorkgroups(Math.ceil(COUNT / 64));
        cp.end();

        const rp = enc.beginRenderPass({
          colorAttachments: [{
            view: context.getCurrentTexture().createView(),
            clearValue: { r: 0.09, g: 0.075, b: 0.06, a: 1.0 },
            loadOp: 'clear',
            storeOp: 'store'
          }]
        });
        rp.setPipeline(renderPipe);
        rp.setBindGroup(0, rendGroup);
        rp.draw(6, COUNT);
        rp.end();
        device.queue.submit([enc.finish()]);
      };
    } catch (_) {
      return mountSandFallback(canvas, st, badgeEl);
    }
  }

  async function initWebGpuInk(canvas, st, badgeEl) {
    const device = await getWebGpuDevice();
    if (!device) return mountInkFallback(canvas, st, badgeEl);
    const context = canvas.getContext('webgpu');
    if (!context) return mountInkFallback(canvas, st, badgeEl);

    try {
      const format = navigator.gpu.getPreferredCanvasFormat();
      context.configure({ device, format, alphaMode: 'opaque' });
      const GW = 256, GH = 128;
      const init = new Float32Array(GW * GH * 4);
      // Seed 3 poetic watercolor / sumi-e ink blooms on boot
      const seedDrop = (cx, cy, r, kR, kG, kB) => {
        for (let y = 0; y < GH; y++) {
          for (let x = 0; x < GW; x++) {
            const d = Math.hypot((x / GW - cx) * 2.0, y / GH - cy);
            if (d < r) {
              const w = (1 - d / r) * 1.1;
              const i = (y * GW + x) * 4;
              init[i] += kR * w; init[i + 1] += kG * w; init[i + 2] += kB * w; init[i + 3] = Math.min(1, init[i + 3] + w);
            }
          }
        }
      };
      seedDrop(0.30, 0.50, 0.16, 1.05, 1.0, 0.92);
      seedDrop(0.56, 0.44, 0.14, 1.15, 0.42, 0.12);
      seedDrop(0.70, 0.56, 0.12, 0.12, 0.92, 1.10);

      const bufA = device.createBuffer({ size: init.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      const bufB = device.createBuffer({ size: init.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(bufA, 0, init);
      device.queue.writeBuffer(bufB, 0, init);

      const uBuf = device.createBuffer({ size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      const uBufArr = new ArrayBuffer(32);
      const uU32 = new Uint32Array(uBufArr);
      const uF32 = new Float32Array(uBufArr);

      const mod = device.createShaderModule({ code: INK_WGSL });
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

      let ping = 0;
      if (badgeEl) badgeEl.textContent = 'WGSL COMPUTE · 256×128 PING-PONG · Chấm vẽ mực';

      return (sec) => {
        uU32[0] = GW;
        uU32[1] = GH;
        const autoDrop = !st.down && Math.sin(sec * 1.4) > 0.96;
        uF32[2] = st.down ? st.ux : (0.24 + 0.52 * (0.5 + 0.5 * Math.sin(sec * 0.65)));
        uF32[3] = st.down ? st.uy : (0.32 + 0.36 * (0.5 + 0.5 * Math.cos(sec * 0.85)));
        uF32[4] = (st.down || autoDrop) ? 1.0 : 0.0;
        uF32[5] = st.pigment;
        uF32[6] = sec;
        uF32[7] = st.clear ? 1.0 : 0.0;
        st.clear = false;
        device.queue.writeBuffer(uBuf, 0, uBufArr);

        const enc = device.createCommandEncoder();
        const cp = enc.beginComputePass();
        cp.setPipeline(compPipe);
        cp.setBindGroup(0, compGroups[ping]);
        cp.dispatchWorkgroups(Math.ceil(GW / 8), Math.ceil(GH / 8));
        cp.end();

        const rp = enc.beginRenderPass({
          colorAttachments: [{
            view: context.getCurrentTexture().createView(),
            clearValue: { r: 0.945, g: 0.922, b: 0.875, a: 1.0 },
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
      return mountInkFallback(canvas, st, badgeEl);
    }
  }

  function mountAll() {
    const Sched = window.Vault.Scheduler;

    // #53 WebGPU Compute Sand
    const cSand = document.getElementById('wgpu-sand-canvas');
    if (cSand && !cSand.dataset.bound) {
      cSand.dataset.bound = '1';
      const st = { px: 0, py: 0, down: false, mode: 0 };
      const wrap = document.getElementById('wgpu-sand-wrap');
      const badge = document.getElementById('wgpu-sand-badge');
      let stepFn = null;
      initWebGpuSand(cSand, st, badge).then((fn) => { stepFn = fn; });

      const upd = (e) => {
        const r = wrap.getBoundingClientRect();
        st.px = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
        st.py = 1 - ((e.clientY - r.top) / Math.max(1, r.height)) * 2;
      };
      wrap?.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { st.down = true; upd(e); playSfx('sand'); } });
      wrap?.addEventListener('pointermove', upd);
      window.addEventListener('pointerup', () => { st.down = false; });
      document.getElementById('wgpu-sand-mode')?.addEventListener('click', (e) => {
        st.mode = st.mode ? 0 : 1;
        e.currentTarget.textContent = st.mode ? 'Xoáy Không Trọng Lực' : 'Trọng lực Đụn cát';
        playSfx('mech');
      });

      Sched.register('wgpu-sand', cSand, (ms) => {
        if (window.Vault.GpuPool?.isPaused?.()) return;
        if (stepFn) stepFn(ms * 0.001 * (window.Vault.GpuPool?.getSpeed?.() ?? 1));
      });
    }

    // #54 WebGPU Compute Ink Diffusion
    const cInk = document.getElementById('wgpu-ink-canvas');
    if (cInk && !cInk.dataset.bound) {
      cInk.dataset.bound = '1';
      const st = { ux: 0.5, uy: 0.5, down: false, pigment: 0, clear: false };
      const wrap = document.getElementById('wgpu-ink-wrap');
      const badge = document.getElementById('wgpu-ink-badge');
      let stepFn = null;
      initWebGpuInk(cInk, st, badge).then((fn) => { stepFn = fn; });

      const upd = (e) => {
        const r = wrap.getBoundingClientRect();
        st.ux = Math.max(0.02, Math.min(0.98, (e.clientX - r.left) / Math.max(1, r.width)));
        st.uy = Math.max(0.02, Math.min(0.98, (e.clientY - r.top) / Math.max(1, r.height)));
      };
      wrap?.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { st.down = true; upd(e); playSfx('paper'); } });
      wrap?.addEventListener('pointermove', (e) => { if (st.down) upd(e); });
      window.addEventListener('pointerup', () => { st.down = false; });

      const pigLabels = ['Mực Tàu Đen', 'Xanh Phổ Prussian', 'Chu Sa Đỏ Son'];
      document.getElementById('wgpu-ink-pigment')?.addEventListener('click', (e) => {
        st.pigment = (st.pigment + 1) % 3;
        e.currentTarget.textContent = pigLabels[st.pigment];
        playSfx('chime');
      });
      document.getElementById('wgpu-ink-clear')?.addEventListener('click', () => {
        st.clear = true;
        playSfx('stamp');
      });

      Sched.register('wgpu-ink', cInk, (ms) => {
        if (window.Vault.GpuPool?.isPaused?.()) return;
        if (stepFn) stepFn(ms * 0.001 * (window.Vault.GpuPool?.getSpeed?.() ?? 1));
      });
    }
  }

  function getShaderSource(id) {
    if (id === 'webgpu-sand') return { vert: '// Embedded in WGSL module', frag: SAND_WGSL, lang: 'wgsl' };
    if (id === 'webgpu-ink') return { vert: '// Embedded in WGSL module', frag: INK_WGSL, lang: 'wgsl' };
    return null;
  }

  return { getStageMarkup, mountAll, getShaderSource };
})();
