// ============================================================================
// MÀI SƠN TA — Real-Time WebGL2 Subtractive Laccol Burnishing Game
// Uses Wave 8 physics: Laccol n=1.54 clearcoat, Beer-Lambert Son Canh Gian,
// Belcour-Barla Haliotis Nacre, 2-Level Voronoi Duck Eggshell & live burnish map!
// ============================================================================
(() => {
  const WORKS = [
    {
      code: 'TÁC PHẨM I · SƠN THEN',
      title: 'NHẬT NGUYỆT & LIÊN HOA',
      desc: 'Trăng vỏ trứng vịt, đài sen khảm trai Haliotis và dải mây vàng quỳ ẩn sâu dưới 250 µm Sơn Cánh Gián. Mài nước vừa tay để vàng quỳ hửng mật ong (35–80 µm).'
    },
    {
      code: 'TÁC PHẨM II · SƠN THEN',
      title: 'LÝ NGƯ VỌNG NGUYỆT',
      desc: 'Đôi cá chép khảm xà cừ uốn quanh ánh trăng vỏ trứng trên sóng vàng cánh gián. Dùng đá mịn [2] chạm viền vảy trai rồi dùng than hoa [3] đánh gương Laccol.'
    },
    {
      code: 'TÁC PHẨM III · SƠN THEN',
      title: 'SƠN THỦY HOÀNG HÔN',
      desc: 'Dãy núi mài lộ tầng vàng quỳ chuyển sắc từ nâu đỏ cánh gián sang vàng rực, phản chiếu xuống mặt hồ xà cừ lấp lánh dưới vầng trăng vỏ trứng nướng.'
    },
    {
      code: 'TÁC PHẨM IV · SƠN SON THẾP VÀNG',
      title: 'PHỤNG HOÀNG CỐ ĐÔ',
      desc: 'Nền đỏ son thần sa (HgS #A61C14) phối hào quang vàng quỳ và cánh phượng khảm xà cừ ngũ sắc. Cẩn thận không mài lố lộ cốt gỗ vóc!'
    }
  ];

  const MAP_W = 256;
  const MAP_H = 160;
  // RGBA burnish map: R = remaining Canh Gian thickness (255 = 250um, 35 = 35um, <14 = raw wood scratch!)
  // G = charcoal polish sheen (0 = matte sanded, 255 = mirror Laccol n=1.54)
  // B = water film wetness trail (decays softly after sanding!)
  const burnData = new Uint8Array(MAP_W * MAP_H * 4);

  let currentWork = 0;
  let currentTool = 0; // 0 = P400 coarse, 1 = P1200 fine, 2 = Charcoal polish
  let brushScale = 1.0;
  let autoLight = true;
  let ptrX = 0, ptrY = 0;
  let dragging = false;
  let lastPt = null;
  let mapDirty = true;

  const VERT = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform sampler2D u_burnTex;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_light;
  uniform int u_work;

  const float PI = 3.14159265359;
  const float N_LACCOL = 1.54;
  const float F0_LACCOL = 0.0452;
  const vec3  SIGMA_CG = vec3(2.2, 6.8, 16.5);

  vec2 hash22(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453);
  }

  vec3 voronoiEdge(vec2 x, float jitter) {
    vec2 n = floor(x), f = fract(x);
    vec2 mg = vec2(0.0), mr = vec2(0.0), bestCell = vec2(0.0);
    float md = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash22(n + g) * jitter;
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < md) { md = d; mr = r; mg = g; bestCell = n + g; }
      }
    }
    float edgeDist = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = mg + vec2(float(i), float(j));
        vec2 o = hash22(n + g) * jitter;
        vec2 r = g + o - f;
        if (dot(mr - r, mr - r) > 1e-5) {
          edgeDist = min(edgeDist, dot(0.5 * (mr + r), normalize(r - mr)));
        }
      }
    }
    float id = fract(sin(dot(bestCell, vec2(41.1, 289.7))) * 43758.5453);
    return vec3(sqrt(md), edgeDist, id);
  }

  vec3 evalSensitivity(float opd_nm, float shift) {
    float opd_m = opd_nm * 1e-9;
    vec3 val = vec3(5.4856e-13, 4.4201e-13, 5.2481e-13);
    vec3 pos = vec3(1.6810e+06, 1.7953e+06, 2.2084e+06);
    vec3 var = vec3(4.3278e+09, 9.3046e+09, 6.6121e+09);
    vec3 xyz = val * sqrt(2.0 * PI * var)
             * cos(pos * opd_m * 2.0 * PI + shift)
             * exp(-var * opd_m * opd_m * 2.0 * PI * PI);
    xyz.x += 9.7470e-14 * sqrt(2.0 * PI * 4.5282e+09)
           * cos(2.2399e+06 * opd_m * 2.0 * PI + shift)
           * exp(-4.5282e+09 * opd_m * opd_m * 2.0 * PI * PI);
    return xyz / 1.0685e-7;
  }

  vec3 haliotisNacre(float cosThetaI, float d_nm) {
    float n1 = N_LACCOL, n2 = 1.66, n3 = 1.32;
    float sin2t = (n1 / n2) * (n1 / n2) * max(0.0, 1.0 - cosThetaI * cosThetaI);
    float cosTheta2 = sqrt(max(0.001, 1.0 - sin2t));
    float opd = 2.0 * n2 * d_nm * cosTheta2;
    float r12 = (n1 - n2) / (n1 + n2);
    float r23 = (n2 - n3) / (n2 + n3);
    float R12 = r12 * r12, R23 = r23 * r23;
    float T121 = 1.0 - R12;
    float r_prod = sqrt(R12 * R23);
    float C0 = R12 + (T121 * T121 * R23) / max(1e-4, 1.0 - R12 * R23);
    vec3 I_xyz = vec3(C0);
    float Cm = 2.0 * (C0 - R12) * r_prod;
    I_xyz += 2.9 * Cm * evalSensitivity(opd, PI);
    I_xyz += 1.5 * Cm * r_prod * evalSensitivity(2.0 * opd, 2.0 * PI);
    const mat3 XYZ_TO_SRGB = mat3(
       3.2404542, -0.9692660,  0.0556434,
      -1.5371385,  1.8760108, -0.2040259,
      -0.4985314,  0.0415560,  1.0572252
    );
    return clamp(XYZ_TO_SRGB * I_xyz, 0.0, 1.6);
  }

  float D_GGX(float NoH, float a) {
    float a2 = a * a;
    float d = (NoH * NoH) * (a2 - 1.0) + 1.0;
    return a2 / (PI * d * d + 1e-6);
  }

  vec3 F_Schlick(vec3 F0, float VoH) {
    return F0 + (1.0 - F0) * pow(clamp(1.0 - VoH, 0.0, 1.0), 5.0);
  }

  // Returns vec3(goldMask, nacreMask, eggshellMask) for 4 heritage lacquer compositions
  vec3 evalArtwork(vec2 p, int workId) {
    float g = 0.0, n = 0.0, e = 0.0;
    if (workId == 0) {
      // I. Nhat Nguyet & Lien Hoa
      e = max(1.0 - smoothstep(-0.008, 0.008, length(p - vec2(-0.46, 0.16)) - 0.19),
              1.0 - smoothstep(-0.008, 0.008, length(p - vec2(-0.26, -0.22)) - (0.13 + 0.04 * cos(atan(p.y + 0.22, p.x + 0.26) * 5.0))));
      vec2 np = p - vec2(0.36, 0.04);
      n = (1.0 - smoothstep(-0.008, 0.008, length(np) - (0.24 + 0.055 * cos(atan(np.y, np.x) * 8.0)))) * (1.0 - e);
      float wy = -0.08 + 0.13 * sin(p.x * 3.8 + 0.3) + 0.04 * cos(p.x * 7.5);
      g = (1.0 - smoothstep(-0.012, 0.012, abs(p.y - wy) - (0.11 + 0.03 * cos(p.x * 2.8)))) * (1.0 - e) * (1.0 - n);
    } else if (workId == 1) {
      // II. Ly Ngu Vong Nguyet (Twin Haliotis Koi + Eggshell Moon + Gold Ripples)
      e = 1.0 - smoothstep(-0.008, 0.008, length(p - vec2(0.0, 0.18)) - 0.16);
      float r = length(p - vec2(0.0, -0.04));
      float a = atan(p.y + 0.04, p.x);
      float koiArc = (1.0 - smoothstep(-0.01, 0.01, abs(r - 0.30) - (0.075 * (0.45 + 0.55 * cos(a * 2.0 + 0.4)))));
      n = koiArc * (1.0 - e);
      float ripple = 1.0 - smoothstep(0.015, 0.035, abs(sin(r * 28.0))) * smoothstep(0.16, 0.58, r);
      g = (1.0 - smoothstep(-0.01, 0.01, abs(r - 0.44) - 0.045)) * (1.0 - n) * (1.0 - e) + ripple * 0.45 * (1.0 - n) * (1.0 - e);
    } else if (workId == 2) {
      // III. Son Thuy Hoang Hon (Layered Gold Mountains + Roasted Eggshell Sun + Nacre Lake)
      e = 1.0 - smoothstep(-0.008, 0.008, length(p - vec2(0.32, 0.24)) - 0.14);
      float m1 = -0.02 + 0.22 * exp(-pow((p.x + 0.36) * 2.4, 2.0)) + 0.16 * exp(-pow((p.x - 0.15) * 2.2, 2.0)) + 0.03 * sin(p.x * 18.0);
      float m2 = -0.14 + 0.14 * exp(-pow((p.x + 0.05) * 2.0, 2.0)) + 0.12 * exp(-pow((p.x - 0.48) * 2.6, 2.0));
      g = (1.0 - smoothstep(-0.01, 0.01, p.y - m1)) * smoothstep(-0.18, -0.15, p.y) * (1.0 - e);
      g = max(g, (1.0 - smoothstep(-0.01, 0.01, p.y - m2)) * smoothstep(-0.22, -0.19, p.y) * 0.85);
      float lake = 1.0 - smoothstep(-0.18, -0.15, p.y);
      n = lake * (0.55 + 0.45 * smoothstep(-0.2, 0.6, sin(p.y * 45.0 + sin(p.x * 12.0)))) * (1.0 - e);
    } else {
      // IV. Phung Hoang Co Do (Imperial Phoenix Wings on Vermilion Lacquer)
      vec2 cp = p - vec2(0.0, 0.02);
      float r = length(cp);
      float a = atan(cp.y, cp.x);
      e = 1.0 - smoothstep(-0.008, 0.008, r - 0.11);
      float wing = 1.0 - smoothstep(-0.01, 0.01, abs(r - (0.28 + 0.09 * cos(a * 4.0))) - 0.065);
      n = wing * (1.0 - e);
      float halo = (1.0 - smoothstep(-0.012, 0.012, r - (0.42 + 0.05 * cos(a * 12.0)))) * smoothstep(0.14, 0.18, r);
      g = halo * (1.0 - n) * (1.0 - e);
    }
    return clamp(vec3(g, n, e), 0.0, 1.0);
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    vec4 bSample = texture(u_burnTex, vec2(v_uv.x, 1.0 - v_uv.y));
    float remain = bSample.r;   // 1.0 = 250um thick, 0.15 = 38um sweet spot, <0.055 = scratched wood core!
    float polish = bSample.g;   // 0.0 = satin sanded, 1.0 = mirror charcoal burnished
    float wetness = bSample.b;  // wet water sheen

    vec3 zones = evalArtwork(p, u_work);
    float goldMask = zones.x;
    float nacreMask = zones.y;
    float eggMask = zones.z;

    // Over-sanded raw wood voc core mask (happens when remain < 0.055!)
    float scratchCore = 1.0 - smoothstep(0.025, 0.065, remain);

    // Clearcoat roughness blends from matte water-sanded (0.24) -> mirror charcoal polish (0.055)
    float baseRough = mix(0.24, 0.055, clamp(polish + wetness * 0.45, 0.0, 1.0));
    vec3 N_coat = normalize(vec3(0.012 * sin(p.x * 6.0), 0.012 * cos(p.y * 6.0), 1.0));
    vec3 duN = dFdx(N_coat), dvN = dFdy(N_coat);
    float specAA = min(2.0 * 0.15 * (dot(duN, duN) + dot(dvN, dvN)), 0.15);
    float aCoat = sqrt(clamp(baseRough * baseRough + specAA, 0.002, 1.0));

    vec3 V = normalize(vec3(-p * 0.30 + u_light * 0.25, 1.0));
    vec3 L = normalize(vec3(u_light.x, u_light.y, 0.78));
    vec3 H = normalize(V + L);

    float NoV = max(dot(N_coat, V), 1e-4);
    float NoL = max(dot(N_coat, L), 1e-4);
    float NoH = max(dot(N_coat, H), 0.0);
    float VoH = max(dot(V, H), 0.0);

    // Unified Laccol Clearcoat Specular + Environmental Gallery Strip
    float Fc = F0_LACCOL + (1.0 - F0_LACCOL) * pow(clamp(1.0 - VoH, 0.0, 1.0), 5.0);
    vec3 specCoat = vec3(Fc * D_GGX(NoH, aCoat) * 0.34 / max(NoL * NoV, 0.06));
    vec3 R_env = reflect(-V, N_coat);
    float strip = smoothstep(0.35, 0.92, sin(R_env.x * 4.2 + u_time * 0.25) * 0.5 + 0.5);
    vec3 envCoat = vec3(0.96, 0.92, 0.85) * Fc * (0.06 + strip * 0.22 * (0.3 + 0.7 * polish));
    float transmitCoat = 1.0 - Fc;

    // Physical Beer-Lambert thickness in mm (0.020mm -> 0.250mm) driven live by player sanding!
    float cgThick_mm = mix(0.018, 0.280, remain);
    float cosTv = sqrt(max(0.05, 1.0 - (1.0 - NoV * NoV) / (N_LACCOL * N_LACCOL)));
    float cosTl = sqrt(max(0.05, 1.0 - (1.0 - NoL * NoL) / (N_LACCOL * N_LACCOL)));
    float rtPath = cgThick_mm * (1.0 / cosTv + 1.0 / cosTl);
    vec3 beerCG = exp(-SIGMA_CG * rtPath);

    // Sub-layer A: Son Then (works 0-2) or Son Son HgS (work 3)
    vec3 baseBg = (u_work == 3)
      ? vec3(0.38, 0.020, 0.012) / PI
      : vec3(0.009, 0.007, 0.006) / PI;

    // Sub-layer B: Gold Leaf (Au) beneath variable-thickness Son Canh Gian
    vec3 goldF0 = vec3(0.99, 0.78, 0.34);
    float leafGrain = 0.88 + 0.12 * sin(p.x * 90.0) * cos(p.y * 85.0);
    vec3 goldSpec = F_Schlick(goldF0, VoH) * D_GGX(NoH, 0.18) * 0.32 / max(NoL * NoV, 0.08);
    vec3 baseGold = ((goldF0 * 0.22 / PI) + goldSpec) * leafGrain * beerCG;

    // Sub-layer C: Haliotis Nacre mosaic (emerges as thick top brown lacquer is sanded thin!)
    vec3 nCell = voronoiEdge(p * 17.0, 0.84);
    float pD = mix(335.0, 495.0, nCell.z) + 22.0 * sin(p.x * 46.0 + nCell.z * 6.283);
    float nSeam = smoothstep(0.0, 0.038, nCell.y);
    vec3 nMicroN = normalize(vec3((hash22(vec2(nCell.z * 31.0, 7.0)) - 0.5) * 0.24, 1.0));
    vec3 nIrid = haliotisNacre(max(dot(nMicroN, V), 0.15), pD) * (0.45 + 0.85 * D_GGX(max(dot(nMicroN, H), 0.0), 0.22));
    vec3 baseNacre = mix(baseBg, (nIrid * 0.48 + vec3(0.03, 0.055, 0.065) / PI) * mix(beerCG, vec3(1.0), 1.0 - smoothstep(0.05, 0.35, remain)), nSeam);

    // Sub-layer D: 2-Level Voronoi Duck Eggshell
    vec3 macroV = voronoiEdge(p * 19.0, 0.92);
    vec3 microV = voronoiEdge(p * 56.0 + macroV.z * 19.7, 0.88);
    float crackMask = smoothstep(0.024, 0.065, macroV.y) * smoothstep(0.015, 0.048, microV.y);
    float roast = clamp(0.10 + 0.45 * (1.0 - smoothstep(-0.35, 0.30, p.y)) + (macroV.z - 0.5) * 0.25, 0.0, 1.0);
    vec3 eggAlb = mix(vec3(0.88, 0.85, 0.77), vec3(0.38, 0.21, 0.10), roast);
    vec3 baseEgg = mix(vec3(0.010, 0.008, 0.006) / PI, (eggAlb / PI) * mix(beerCG, vec3(1.0), 1.0 - smoothstep(0.05, 0.38, remain)), crackMask);

    // Thick unsanded top Canh Gian veil (faint silhouette hint guides the artisan's hand!)
    float veil = smoothstep(0.45, 0.96, remain);
    vec3 veilCol = mix(vec3(0.032, 0.016, 0.008), vec3(0.065, 0.032, 0.012), (goldMask + nacreMask + eggMask) * 0.42);

    float wBg = max(0.0, 1.0 - (goldMask + nacreMask + eggMask));
    vec3 sub = wBg * baseBg + goldMask * baseGold + nacreMask * baseNacre + eggMask * baseEgg;
    sub = mix(sub, veilCol / PI, veil * 0.72);

    // Over-sanded raw wood voc core (matte tan wood grain warning!)
    float woodGrain = 0.75 + 0.25 * sin(p.x * 160.0 + sin(p.y * 22.0) * 2.0);
    vec3 rawVoc = vec3(0.48, 0.36, 0.23) * woodGrain / PI;
    sub = mix(sub, rawVoc, scratchCore);

    vec3 col = envCoat * (1.0 - scratchCore * 0.85)
             + (specCoat * (1.0 - scratchCore * 0.9) + transmitCoat * sub * 2.9) * NoL
             + transmitCoat * sub * 0.55;
    // Wet water film subtle ring
    col += vec3(0.10, 0.11, 0.13) * wetness * Fc * 0.6;

    col = col / (col + vec3(0.66));
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    outColor = vec4(col, 1.0);
  }`;

  // CPU mirror of artwork mask for fast real-time scoring (reveal / intact / polish)
  function evalArtMaskCPU(u, v, workId) {
    const px = (u - 0.5) * (768 / 480);
    const py = (0.5 - v);
    if (workId === 0) {
      const e = Math.hypot(px + 0.46, py - 0.16) < 0.19 || Math.hypot(px + 0.26, py + 0.22) < 0.14;
      const n = Math.hypot(px - 0.36, py - 0.04) < 0.25;
      const wy = -0.08 + 0.13 * Math.sin(px * 3.8 + 0.3) + 0.04 * Math.cos(px * 7.5);
      const g = Math.abs(py - wy) < 0.11;
      return (e || n || g) ? 1 : 0;
    }
    if (workId === 1) {
      const e = Math.hypot(px, py - 0.18) < 0.16;
      const r = Math.hypot(px, py + 0.04);
      const n = Math.abs(r - 0.30) < 0.075;
      const g = Math.abs(r - 0.44) < 0.045;
      return (e || n || g) ? 1 : 0;
    }
    if (workId === 2) {
      const e = Math.hypot(px - 0.32, py - 0.24) < 0.14;
      const m1 = -0.02 + 0.22 * Math.exp(-Math.pow((px + 0.36) * 2.4, 2)) + 0.16 * Math.exp(-Math.pow((px - 0.15) * 2.2, 2));
      const g = py < m1 && py > -0.17;
      const n = py <= -0.17;
      return (e || g || n) ? 1 : 0;
    }
    const r = Math.hypot(px, py - 0.02);
    return r < 0.43 ? 1 : 0;
  }

  let artMaskLUT = new Uint8Array(MAP_W * MAP_H);
  let artPixelsTotal = 1;

  function rebuildArtLUT() {
    let tot = 0;
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const m = evalArtMaskCPU((x + 0.5) / MAP_W, (y + 0.5) / MAP_H, currentWork);
        artMaskLUT[y * MAP_W + x] = m;
        tot += m;
      }
    }
    artPixelsTotal = Math.max(1, tot);
  }

  function resetPanel() {
    for (let i = 0; i < MAP_W * MAP_H; i++) {
      burnData[i * 4] = 250;     // 250 um untouched Canh Gian
      burnData[i * 4 + 1] = 28;  // satin unfinished coat
      burnData[i * 4 + 2] = 0;   // dry
      burnData[i * 4 + 3] = 255;
    }
    mapDirty = true;
    rebuildArtLUT();
    document.getElementById('lac-rank-banner')?.classList.add('hidden');
    const nextBtn = document.getElementById('lac-next-btn');
    if (nextBtn) nextBtn.style.display = 'none';
    updateStats(250);
  }

  function applyBurnish(ux, uy, speed) {
    const cx = ux * MAP_W;
    const cy = uy * MAP_H;
    const rad = (currentTool === 0 ? 15 : currentTool === 1 ? 11 : 18) * brushScale;
    const r2 = rad * rad;
    const x0 = Math.max(0, Math.floor(cx - rad));
    const x1 = Math.min(MAP_W - 1, Math.ceil(cx + rad));
    const y0 = Math.max(0, Math.floor(cy - rad));
    const y1 = Math.min(MAP_H - 1, Math.ceil(cy + rad));

    let hitScratch = false;
    let centerUm = 250;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const fall = 1.0 - Math.sqrt(d2) / rad;
        const w = fall * fall;
        const idx = (y * MAP_W + x) * 4;
        if (currentTool === 0) {
          // Coarse P400 cuts fast (-18 per dab) and leaves satin finish
          burnData[idx] = Math.max(4, Math.round(burnData[idx] - 18 * w));
          burnData[idx + 1] = Math.max(12, Math.round(burnData[idx + 1] - 14 * w));
          burnData[idx + 2] = Math.min(255, Math.round(burnData[idx + 2] + 95 * w));
        } else if (currentTool === 1) {
          // Fine P1200 water-sands smoothly (-6 per dab) with mild sheen
          burnData[idx] = Math.max(6, Math.round(burnData[idx] - 6.5 * w));
          burnData[idx + 1] = Math.min(145, Math.round(burnData[idx + 1] + 5 * w));
          burnData[idx + 2] = Math.min(255, Math.round(burnData[idx + 2] + 130 * w));
        } else {
          // Charcoal polish: 0 cutting, buffs mirror Laccol sheen to 255!
          burnData[idx + 1] = Math.min(255, Math.round(burnData[idx + 1] + 28 * w));
        }
        if (burnData[idx] < 14) hitScratch = true;
      }
    }

    const cIdx = (Math.min(MAP_H - 1, Math.max(0, Math.round(cy))) * MAP_W + Math.min(MAP_W - 1, Math.max(0, Math.round(cx)))) * 4;
    centerUm = burnData[cIdx];
    mapDirty = true;
    window.LacquerFoley?.stroke(currentTool, speed, hitScratch);
    updateStats(centerUm);
  }

  function computeMetrics() {
    let revealed = 0, polished = 0, scratched = 0;
    for (let i = 0; i < MAP_W * MAP_H; i++) {
      const rem = burnData[i * 4];
      const pol = burnData[i * 4 + 1];
      if (rem < 14) scratched += 1;
      if (artMaskLUT[i]) {
        if (rem >= 16 && rem <= 115) revealed += 1;
        if (pol >= 165) polished += 1;
      }
    }
    const revealPct = Math.min(100, Math.round((revealed / artPixelsTotal) * 100));
    const polishPct = Math.min(100, Math.round((polished / artPixelsTotal) * 100));
    const intactPct = Math.max(0, Math.round(100 - (scratched / (artPixelsTotal * 0.35)) * 100));
    return { revealPct, polishPct, intactPct };
  }

  function updateStats(centerUm) {
    const { revealPct, polishPct, intactPct } = computeMetrics();
    const elDepth = document.getElementById('lac-depth-um');
    const elRev = document.getElementById('lac-reveal-pct');
    const elPol = document.getElementById('lac-polish-pct');
    const elInt = document.getElementById('lac-intact-pct');
    if (elDepth && typeof centerUm === 'number') {
      elDepth.textContent = centerUm < 14 ? 'TRẦY VÓC!' : `${centerUm} µm`;
      elDepth.style.color = centerUm < 14 ? '#FF6B5A' : (centerUm <= 85 ? '#F0BF64' : '');
    }
    if (elRev) elRev.textContent = `${revealPct}%`;
    if (elPol) elPol.textContent = `${polishPct}%`;
    if (elInt) elInt.textContent = `${intactPct}%`;
  }

  function selectWork(idx) {
    currentWork = idx % WORKS.length;
    const w = WORKS[currentWork];
    document.getElementById('lac-stage-num').textContent = `${currentWork + 1}/${WORKS.length}`;
    document.getElementById('lac-work-code').textContent = w.code;
    document.getElementById('lac-work-title').textContent = w.title;
    document.getElementById('lac-work-desc').textContent = w.desc;
    document.querySelectorAll('.work-tab').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.work) === currentWork));
    resetPanel();
    window.LacquerFoley?.click();
  }

  function selectTool(idx) {
    currentTool = idx;
    document.querySelectorAll('.tool-btn').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.tool) === idx));
    window.LacquerFoley?.click();
  }

  function gradeMasterpiece() {
    const { revealPct, polishPct, intactPct } = computeMetrics();
    const score = Math.round(revealPct * 0.55 + polishPct * 0.25 + intactPct * 0.20);
    let seal = 'C', title = 'CHƯA ĐẠT ĐỘ SÂU', sub = 'Lớp Sơn Cánh Gián vẫn còn dày. Hãy mài lộ thêm vàng quỳ & xà cừ rồi đánh bóng than hoa.';
    if (score >= 86 && intactPct >= 92) {
      seal = 'S+'; title = 'NGHỆ NHÂN ĐẠI SƯ';
      sub = `Tuyệt tác! Lộ tầng ${revealPct}%, bóng gương Laccol ${polishPct}%, cốt vóc nguyên vẹn ${intactPct}%.`;
    } else if (score >= 70 && intactPct >= 80) {
      seal = 'A'; title = 'BẬC THẦY SƠN MÀI';
      sub = `Rất sắc nét (${score} điểm). Mài lộ ${revealPct}%, đánh bóng ${polishPct}%, giữ vóc ${intactPct}%.`;
    } else if (score >= 48) {
      seal = 'B'; title = 'THỢ KHÉO TAY';
      sub = `Đạt ${score} điểm. Dùng đá mịn [2] chạm đều vùng tối và than hoa [3] để nâng độ bóng gương.`;
    }
    const banner = document.getElementById('lac-rank-banner');
    document.getElementById('lac-rank-seal').textContent = seal;
    document.getElementById('lac-rank-title').textContent = title;
    document.getElementById('lac-rank-sub').textContent = sub;
    banner?.classList.remove('hidden');
    const nextBtn = document.getElementById('lac-next-btn');
    if (nextBtn) nextBtn.style.display = 'inline-flex';
    document.getElementById('lac-msg').textContent = `${title} (${score}/100) — Bạn có thể Lưu PNG tác phẩm hoặc chuyển sang bức tiếp theo!`;
    window.LacquerFoley?.chime(seal === 'S+' || seal === 'A');
  }

  function init() {
    const canvas = document.getElementById('lac-canvas');
    const frame = document.getElementById('lac-stage-frame');
    const ring = document.getElementById('lac-cursor-ring');
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) {
      document.getElementById('lac-engine-badge').textContent = 'KHÔNG HỖ TRỢ WEBGL2';
      return;
    }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('Mai Son Ta shader error:', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const locPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const uBurn = gl.getUniformLocation(prog, 'u_burnTex');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uLight = gl.getUniformLocation(prog, 'u_light');
    const uWork = gl.getUniformLocation(prog, 'u_work');

    resetPanel();

    const getUV = (e) => {
      const r = frame.getBoundingClientRect();
      return {
        ux: Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width))),
        uy: Math.min(1, Math.max(0, (e.clientY - r.top) / Math.max(1, r.height))),
        px: e.clientX - r.left,
        py: e.clientY - r.top
      };
    };

    frame.addEventListener('pointerdown', (e) => {
      dragging = true;
      const p = getUV(e);
      lastPt = p;
      applyBurnish(p.ux, p.uy, 10);
    });
    frame.addEventListener('pointermove', (e) => {
      const p = getUV(e);
      ptrX = (p.ux - 0.5) * 1.8;
      ptrY = -(p.uy - 0.5) * 1.4;
      if (ring) {
        const size = (currentTool === 0 ? 48 : currentTool === 1 ? 36 : 56) * brushScale;
        ring.style.width = `${size}px`;
        ring.style.height = `${size}px`;
        ring.style.left = `${p.px}px`;
        ring.style.top = `${p.py}px`;
        ring.style.opacity = '1';
        ring.style.borderColor = currentTool === 2 ? '#E2E8F0' : (currentTool === 1 ? '#F0BF64' : '#D98C2B');
      }
      if (!dragging) return;
      const dist = lastPt ? Math.hypot(p.px - lastPt.px, p.py - lastPt.py) : 4;
      const steps = Math.max(1, Math.ceil(dist / 8));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const ix = lastPt ? lastPt.ux + (p.ux - lastPt.ux) * t : p.ux;
        const iy = lastPt ? lastPt.uy + (p.uy - lastPt.uy) * t : p.uy;
        applyBurnish(ix, iy, dist);
      }
      lastPt = p;
    });
    frame.addEventListener('pointerleave', () => { if (ring) ring.style.opacity = '0'; });
    window.addEventListener('pointerup', () => { dragging = false; lastPt = null; });

    document.querySelectorAll('.work-tab').forEach((b) => b.addEventListener('click', () => selectWork(Number(b.dataset.work))));
    document.querySelectorAll('.tool-btn').forEach((b) => b.addEventListener('click', () => selectTool(Number(b.dataset.tool))));
    document.getElementById('lac-radius')?.addEventListener('input', (e) => {
      brushScale = parseFloat(e.target.value);
      document.getElementById('lac-radius-lbl').textContent = brushScale < 0.9 ? 'Nhỏ' : brushScale > 1.25 ? 'Lớn' : 'Vừa';
    });
    document.getElementById('lac-light-btn')?.addEventListener('click', (e) => {
      autoLight = !autoLight;
      e.currentTarget.textContent = autoLight ? 'Đèn tự quét' : 'Đèn theo chuột';
      window.LacquerFoley?.click();
    });
    document.getElementById('lac-reset-btn')?.addEventListener('click', () => { resetPanel(); window.LacquerFoley?.click(); });
    document.getElementById('lac-grade-btn')?.addEventListener('click', gradeMasterpiece);
    document.getElementById('lac-next-btn')?.addEventListener('click', () => selectWork(currentWork + 1));
    document.getElementById('lac-save-btn')?.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `mai-son-ta-tac-pham-${currentWork + 1}.png`;
      a.click();
      window.LacquerFoley?.click();
    });
    document.getElementById('lac-mute-btn')?.addEventListener('click', (e) => {
      const on = window.LacquerFoley?.toggleMute();
      e.currentTarget.textContent = on ? 'SFX: BẬT' : 'SFX: TẮT';
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === '1') selectTool(0);
      else if (e.key === '2') selectTool(1);
      else if (e.key === '3') selectTool(2);
      else if (e.key === 'r' || e.key === 'R') resetPanel();
      else if (e.key === ' ') { e.preventDefault(); gradeMasterpiece(); }
    });

    // Hide back button when embedded inside Vault Showcase iframe
    if (window.self !== window.top) {
      const back = document.getElementById('lac-back-vault');
      if (back) back.style.display = 'none';
    }

    const startMs = performance.now();
    function frameLoop(now) {
      const sec = (now - startMs) * 0.001;
      // Gently dry water trail channel B
      let wetChanged = false;
      for (let i = 2; i < burnData.length; i += 4) {
        if (burnData[i] > 0) {
          burnData[i] = Math.max(0, burnData[i] - 3);
          wetChanged = true;
        }
      }
      if (mapDirty || wetChanged) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MAP_W, MAP_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, burnData);
        mapDirty = false;
      }

      const lx = autoLight ? 0.62 * Math.cos(sec * 0.55) : ptrX;
      const ly = autoLight ? 0.42 * Math.sin(sec * 0.42) : ptrY;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.uniform1i(uBurn, 0);
      gl.uniform1f(uTime, sec);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uLight, lx, ly);
      gl.uniform1i(uWork, currentWork);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(frameLoop);
    }
    requestAnimationFrame(frameLoop);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
