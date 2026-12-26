// ============================================================================
// TACTILE STYLE VAULT — Wave 8 Research-Authentic GPU Shaders (#57-#61)
// Built directly from "Nghiên Cứu Chuyên Sâu Wave 8: 5 Chất Liệu Vật Lý & Quang Học 60fps" (2026):
//   #57 Vietnamese Lacquerware & Nacre Inlay (Laccol n=1.54, Son Canh Gian Beer-Lambert, Belcour-Barla Nacre, 2-Level Duck Eggshell)
//   #58 Frosted Polycarbonate & Multi-Layer FR-4 PCB (n=1.5848, Abbe Vd=27.86, Depth-Scaled Analytic Blur, 45-deg Traces + ENIG Vias)
//   #59 Copperplate Intaglio & Banknote Engraving (Isotropic L2 Analytic TAM, Platemark, Plate Tone, 20-70um Raised Ink Sheen)
//   #60 Volumetric Beer-Lambert X-Ray & Fluoroscopy P20 (48-Step Hollow Cortical Bone SDF, Poisson Quantum Mottle, H&D Film / 550nm P20)
//   #61 Shou Sugi Ban / Yakisugi & Planck Micro-Embers (4:1 Alligator Char, Graphite n=2.77/k=1.54 Fresnel, Aniso GGX Cedar, 900-1600K AgX)
// Strict GLSL ES 3.00 compliance: precision highp, uniform-flow derivatives, zero pow(neg), zero reversed smoothstep!
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.Engines = window.Vault.Engines || {};

window.Vault.Engines.ShadersWave8 = (() => {
  const playSfx = (t) => window.Vault.Audio && window.Vault.Audio.play(t);

  const QUAD_VERT = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #57 VIETNAMESE LACQUERWARE, HALIOTIS NACRE & DUCK EGGSHELL INLAY
  // --------------------------------------------------------------------------
  const LACQUER_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Mai Lo Tang (Laccol), 1 = Son Son Thep Vang, 2 = AI Slop (False Emboss + Rainbow)

  const float PI = 3.14159265359;
  const float N_LACCOL = 1.54;
  const float F0_LACCOL = 0.0452;
  const vec3  SIGMA_CANHGIAN = vec3(2.2, 6.8, 16.5);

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

  // Belcour-Barla (2017) Gaussian-XYZ Fourier Airy Summation (M=2)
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
    I_xyz += 2.8 * Cm * evalSensitivity(opd, PI);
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

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    // 4 artistic Vietnamese lacquer zones on one seamless burnished panel:
    // A: Eggshell Moon (left-upper) + lotus petal cluster
    float dMoon = length(p - vec2(-0.46, 0.14)) - 0.21;
    vec2 lp = p - vec2(-0.34, -0.22);
    float la = atan(lp.y, lp.x);
    float dLotusEgg = length(lp) - (0.14 + 0.045 * cos(la * 5.0));
    float eggMask = max(1.0 - smoothstep(-0.008, 0.008, dMoon), 1.0 - smoothstep(-0.008, 0.008, dLotusEgg));

    // B: Haliotis Nacre inlaid flowing carp/wave medallion (right)
    vec2 np = p - vec2(0.36, 0.02);
    float na = atan(np.y, np.x);
    float nr = length(np);
    float dNacre = nr - (0.27 + 0.06 * sin(na * 6.0 + 0.5));
    float nacreMask = (1.0 - smoothstep(-0.008, 0.008, dNacre)) * (1.0 - eggMask);

    // C: Burnished Gold Leaf under Son Canh Gian sweeping cloud/river sash (center-bottom)
    float waveY = -0.06 + 0.14 * sin(p.x * 3.6 + 0.4) + 0.05 * cos(p.x * 7.2);
    float dGoldBand = abs(p.y - waveY) - (0.13 + 0.04 * cos(p.x * 2.5));
    float goldMask = (1.0 - smoothstep(-0.015, 0.015, dGoldBand)) * (1.0 - eggMask) * (1.0 - nacreMask);

    // Subtractive burnishing thickness: center of gold band is rubbed thin (35 um -> bright honey gold),
    // edges stay thick (220 um -> deep reddish Son Canh Gian!)
    float burnishCenter = 1.0 - smoothstep(0.0, 0.16, abs(p.y - waveY));
    float cgThick_mm = mix(0.22, 0.032, burnishCenter);

    // Uniform-flow clearcoat normal + Geometric Specular AA
    vec3 N_coat = normalize(vec3(
      0.014 * sin(p.x * 7.0 + p.y * 4.0),
      0.014 * cos(p.y * 6.0 - p.x * 3.0),
      1.0
    ));
    vec3 duN = dFdx(N_coat), dvN = dFdy(N_coat);
    float specAA = min(2.0 * 0.15 * (dot(duN, duN) + dot(dvN, dvN)), 0.15);
    float aCoat = sqrt(clamp(0.068 * 0.068 + specAA, 0.002, 1.0));

    // View & animated / pointer-controlled gallery spot light
    float sw = u_time * 0.55;
    vec3 V = normalize(vec3(-p * 0.35 + u_ptr * 0.35, 1.0));
    vec3 L = normalize(vec3(0.52 * cos(sw) + u_ptr.x * 1.15, 0.38 * sin(sw * 0.85) + u_ptr.y * 0.95, 0.78));
    vec3 H = normalize(V + L);

    float NoV = max(dot(N_coat, V), 1e-4);
    float NoL = max(dot(N_coat, L), 1e-4);
    float NoH = max(dot(N_coat, H), 0.0);
    float VoH = max(dot(V, H), 0.0);

    if (u_mode == 2) {
      // AI Slop Comparison: false emboss shadows + naive rainbow oil slick + flat 1-level white eggshell + #000 black
      vec3 rainbow = 0.5 + 0.5 * cos(6.28318 * (v_uv.x * 2.2 + v_uv.y * 1.4 + vec3(0.0, 0.33, 0.67)));
      vec3 fakeEgg = vec3(0.98) * smoothstep(0.04, 0.08, voronoiEdge(p * 18.0, 0.5).y);
      vec3 slop = vec3(0.0);
      slop = mix(slop, vec3(0.76, 0.52, 0.14), goldMask);
      slop = mix(slop, rainbow, nacreMask);
      slop = mix(slop, fakeEgg, eggMask);
      // False raised emboss bevel on inlays (physically wrong for burnished lacquer!)
      float fakeShadow = smoothstep(0.0, 0.025, dMoon) * (1.0 - smoothstep(0.025, 0.055, dMoon));
      slop *= (1.0 - 0.5 * fakeShadow);
      outColor = vec4(slop, 1.0);
      return;
    }

    // 1. Unified flat Laccol clearcoat (sweeps unbroken over all 4 zones!)
    float Fc = F0_LACCOL + (1.0 - F0_LACCOL) * pow(clamp(1.0 - VoH, 0.0, 1.0), 5.0);
    vec3 specCoat = vec3(Fc * D_GGX(NoH, aCoat) * 0.30 / max(NoL * NoV, 0.06));
    // Soft gallery environment strip reflection in clearcoat so Son Then feels liquid-deep
    vec3 R_env = reflect(-V, N_coat);
    float envStrip = smoothstep(0.35, 0.92, sin(R_env.x * 4.5 + u_time * 0.3) * 0.5 + 0.5) * 0.18 + 0.05;
    vec3 envCoat = vec3(0.95, 0.92, 0.86) * Fc * envStrip * 1.6;
    float transmitCoat = 1.0 - Fc;

    // 2. Round-trip Beer-Lambert transmission through Son Canh Gian
    float cosTv = sqrt(max(0.05, 1.0 - (1.0 - NoV * NoV) / (N_LACCOL * N_LACCOL)));
    float cosTl = sqrt(max(0.05, 1.0 - (1.0 - NoL * NoL) / (N_LACCOL * N_LACCOL)));
    float rtPath = cgThick_mm * (1.0 / cosTv + 1.0 / cosTl);
    vec3 beerCG = exp(-SIGMA_CANHGIAN * rtPath);

    // Sub-layer A: Son Then (deep black) or Son Son (Cinnabar Vermilion HgS #A61C14)
    vec3 baseBg = (u_mode == 1)
      ? vec3(0.36, 0.018, 0.010) / PI
      : vec3(0.008, 0.0065, 0.0055) / PI;

    // Sub-layer B: Gold Leaf (Au) beneath Son Canh Gian
    vec3 goldF0 = vec3(0.99, 0.78, 0.34);
    float leafGrain = 0.88 + 0.12 * sin(p.x * 95.0) * cos(p.y * 85.0);
    vec3 goldSpec = F_Schlick(goldF0, VoH) * D_GGX(NoH, 0.19) * 0.30 / max(NoL * NoV, 0.08);
    vec3 baseGold = ((goldF0 * 0.18 / PI) + goldSpec) * leafGrain * ((u_mode == 1) ? mix(vec3(1.0), beerCG, 0.35) : beerCG);

    // Sub-layer C: Haliotis Nacre inlaid mosaic (Belcour-Barla per piece, seam-isolated)
    vec3 nCell = voronoiEdge(p * 16.0, 0.84);
    float plateletD = mix(335.0, 495.0, nCell.z) + 22.0 * sin(p.x * 48.0 + nCell.z * 6.283);
    float nSeam = smoothstep(0.0, 0.038, nCell.y);
    vec3 nMicroN = normalize(vec3((hash22(vec2(nCell.z * 31.0, 7.0)) - 0.5) * 0.24, 1.0));
    float cosIn = max(dot(nMicroN, V), 0.15);
    vec3 nIrid = haliotisNacre(cosIn, plateletD) * (0.42 + 0.85 * D_GGX(max(dot(nMicroN, H), 0.0), 0.24));
    vec3 baseNacre = mix(baseBg, nIrid * 0.44 + vec3(0.03, 0.055, 0.065) / PI, nSeam);

    // Sub-layer D: 2-Level Voronoi Duck Eggshell (primary shards + micro hairlines, roasted gradient)
    vec3 macroV = voronoiEdge(p * 19.0, 0.92);
    vec3 microV = voronoiEdge(p * 58.0 + macroV.z * 19.7, 0.88);
    float crackMask = smoothstep(0.024, 0.065, macroV.y) * smoothstep(0.015, 0.048, microV.y);
    float roast = clamp(0.12 + 0.55 * (1.0 - smoothstep(-0.35, 0.25, p.y)) + (macroV.z - 0.5) * 0.28, 0.0, 1.0);
    vec3 eggAlbedo = mix(vec3(0.86, 0.83, 0.75), vec3(0.34, 0.18, 0.08), roast);
    vec3 baseEgg = mix(vec3(0.010, 0.008, 0.006) / PI, eggAlbedo / PI, crackMask);

    float wBg = max(0.0, 1.0 - (goldMask + nacreMask + eggMask));
    vec3 sub = wBg * baseBg + goldMask * baseGold + nacreMask * baseNacre + eggMask * baseEgg;

    vec3 col = envCoat + (specCoat + transmitCoat * sub * 2.8) * NoL + transmitCoat * sub * 0.55;
    col = col / (col + vec3(0.65)); // soft filmic roll-off
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    outColor = vec4(col, 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #58 FROSTED POLYCARBONATE SHELL (n=1.5848, Vd=27.86) + MULTI-LAYER FR-4 PCB
  // --------------------------------------------------------------------------
  const PCB_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Atomic Purple, 1 = Bondi Blue (iMac), 2 = Glacier Clear, 3 = AI Slop

  const float PI = 3.14159265359;
  const float N_PC = 1.5848;
  const float F0_PC = 0.0512;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  // Analytic depth-blurred SDF with energy preservation for narrow features
  float blurredBox(vec2 p, vec2 b, float blurR) {
    vec2 q = abs(p) - b;
    float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    float w = max(blurR, 1e-4);
    float cov = 1.0 - smoothstep(-w, w, sdf);
    float minDim = min(b.x, b.y);
    float energy = clamp(minDim / max(minDim, w * 0.75), 0.14, 1.0);
    return cov * energy;
  }

  // Layer 3: FR-4 E-glass weave + 45-deg mitered 35um copper bus traces + ENIG gold vias
  vec3 evalPCBLayer(vec2 uv, float blurR, vec3 maskCol) {
    float weaveFade = exp(-blurR * 90.0);
    float weave = 0.5 + 0.5 * sin(uv.x * 240.0) * sin(uv.y * 240.0);
    vec3 fr4Base = maskCol * (0.76 + 0.18 * weave * weaveFade);

    vec2 gUV = uv * 9.0;
    vec2 cell = floor(gUV);
    vec2 f = fract(gUV) - 0.5;
    float h = hash21(cell);
    float dHoriz = abs(f.y - (h - 0.5) * 0.42);
    float dDiag = abs((f.x + f.y) * 0.70710678);
    float dTrace = (h > 0.42) ? min(dHoriz, max(dDiag, abs(f.x) - 0.24)) : abs(f.x - (h - 0.22) * 0.48);
    float halfW = 0.036;
    float wAA = max(blurR * 9.0, 0.0045);
    float traceCov = (1.0 - smoothstep(halfW - wAA, halfW + wAA, dTrace))
                   * clamp(halfW / max(halfW, wAA * 0.75), 0.18, 1.0);
    vec3 traceCol = maskCol * 1.62 + vec3(0.08, 0.12, 0.03);

    vec2 vp = fract(uv * 4.5 + 0.25) - 0.5;
    float rVia = length(vp);
    float vw = max(blurR * 4.8, 0.005);
    float outerVia = 1.0 - smoothstep(0.098 - vw, 0.098 + vw, rVia);
    float drillHole = 1.0 - smoothstep(0.046 - vw, 0.046 + vw, rVia);
    float goldRing = clamp(outerVia - drillHole, 0.0, 1.0);

    vec3 col = mix(fr4Base, traceCol, traceCov);
    col = mix(col, vec3(0.86, 0.68, 0.26), goldRing);
    col = mix(col, vec3(0.015, 0.020, 0.015), drillHole);
    return col;
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    if (u_mode == 3) {
      // AI Slop: flat 50% alpha blend, uniform blur, neon green 90-deg grid, zero ribs/refraction
      vec2 g = abs(fract(p * 12.0) - 0.5);
      float neon = 1.0 - smoothstep(0.03, 0.05, min(g.x, g.y));
      vec3 pcb = mix(vec3(0.05, 0.18, 0.08), vec3(0.0, 1.0, 0.4), neon);
      vec3 slop = mix(pcb, vec3(0.60, 0.40, 0.80), 0.52);
      outColor = vec4(slop, 1.0);
      return;
    }

    // SPI D-1/D-2 frosted micro-pebble normal perturbation
    float frostR = (u_mode == 2) ? 0.30 : (u_mode == 1) ? 0.19 : 0.24;
    float g1 = hash21(floor(v_uv * u_res * 0.55));
    float g2 = hash21(floor(v_uv * u_res * 0.55) + vec2(17.3, 9.1));
    vec3 N_micro = normalize(vec3((g1 - 0.5) * 0.09 * frostR + p.x * 0.18, (g2 - 0.5) * 0.09 * frostR + p.y * 0.18, 1.0));

    // Orbiting camera / view angle driven by mouse + gentle motion to showcase multi-layer parallax!
    float sw = u_time * 0.65;
    vec3 V_ts = normalize(vec3(u_ptr.x * 0.65 + 0.22 * sin(sw), u_ptr.y * 0.55 + 0.16 * cos(sw * 0.8), 1.0));
    vec3 L_ts = normalize(vec3(0.45 + u_ptr.x * 0.7, 0.55 + u_ptr.y * 0.6, 0.82));

    // Exact Snell refraction into Polycarbonate (n = 1.5848)
    vec3 R_ts = refract(-V_ts, N_micro, 1.0 / N_PC);
    float invRz = 1.0 / max(-R_ts.z, 0.25);
    vec2 pDir = R_ts.xy * invRz;

    // Beer-Lambert sigma_mm for iconic translucent PC editions
    vec3 sigma_mm = (u_mode == 1) ? vec3(0.92, 0.22, 0.18)   // Bondi Blue
                  : (u_mode == 2) ? vec3(0.22, 0.12, 0.08)   // Glacier Clear
                                  : vec3(0.42, 0.78, 0.16);  // Atomic Purple

    float frostCone = frostR * 0.38;
    float dispScale = 0.0042 * (1.0 - max(V_ts.z, 0.0)); // Abbe Vd=27.86 dispersion

    // Layer 3 (Deepest z=0.060): FR-4 PCB with 3-tap Abbe chromatic separation
    float zPCB = 0.060;
    vec2 uvPCB = p + pDir * zPCB;
    float blurPCB = zPCB * frostCone;
    vec3 pcbMask = (u_mode == 1) ? vec3(0.04, 0.17, 0.20) : vec3(0.045, 0.25, 0.11);
    vec3 pcbCol;
    pcbCol.r = evalPCBLayer(uvPCB + pDir * dispScale, blurPCB, pcbMask).r;
    pcbCol.g = evalPCBLayer(uvPCB,                    blurPCB, pcbMask).g;
    pcbCol.b = evalPCBLayer(uvPCB - pDir * dispScale, blurPCB, pcbMask).b;

    // Layer 2 (Mid z=0.036): Matte Black Epoxy QFP ASIC Chip + Silver Gull-Wing Leads
    float zIC = 0.036;
    vec2 uvIC = p + pDir * zIC;
    float blurIC = zIC * frostCone;
    float icBody = blurredBox(uvIC - vec2(0.0, 0.0), vec2(0.20, 0.15), blurIC);
    vec2 pinP = vec2(abs(uvIC.x) - 0.23, fract(uvIC.y * 28.0) - 0.5);
    float icPins = blurredBox(pinP, vec2(0.032, 0.22), blurIC * 1.6)
                 * (1.0 - smoothstep(0.12, 0.15, abs(uvIC.y)));
    float dotMark = 1.0 - smoothstep(0.015, 0.025 + blurIC, length(uvIC - vec2(-0.13, 0.09)));
    vec3 interior = mix(pcbCol, vec3(0.76, 0.79, 0.83), icPins * 0.90);
    interior = mix(interior, vec3(0.036, 0.038, 0.044), icBody);
    interior = mix(interior, vec3(0.45, 0.46, 0.48), dotMark * icBody * 0.5);

    // Layer 1 (Near inner wall z=0.010): Structural Ribs + Brass Heat-Set Screw Bosses (razor sharp!)
    float zRib = 0.010;
    vec2 uvRib = p + pDir * zRib;
    float blurRib = zRib * frostCone;
    vec2 ribGrid = abs(fract(uvRib * 2.2 + 0.5) - 0.5);
    float ribMask = max(
      1.0 - smoothstep(0.022 - blurRib, 0.022 + blurRib, ribGrid.x),
      1.0 - smoothstep(0.022 - blurRib, 0.022 + blurRib, ribGrid.y)
    );
    vec2 bossP = vec2(abs(uvRib.x) - 0.52, abs(uvRib.y) - 0.28);
    float rBoss = length(bossP);
    float bossPlastic = 1.0 - smoothstep(0.095 - blurRib, 0.095 + blurRib, rBoss);
    float brassRing = clamp(
      (1.0 - smoothstep(0.052 - blurRib, 0.052 + blurRib, rBoss)) -
      (1.0 - smoothstep(0.024 - blurRib, 0.024 + blurRib, rBoss)),
      0.0, 1.0
    );
    interior = mix(interior, vec3(0.86, 0.66, 0.24), brassRing);

    // Beer-Lambert shell thickness: 2.0mm flat wall -> 4.5mm across ribs & screw bosses
    float totalThick_mm = (2.0 + 2.5 * max(ribMask, bossPlastic)) * invRz;
    vec3 transmittance = exp(-sigma_mm * totalThick_mm);

    // Outer SPI frosted GGX specular + Fresnel 5.12% + milky surface scatter
    float NoV = max(dot(N_micro, V_ts), 1e-4);
    float NoL = max(dot(N_micro, L_ts), 0.0);
    vec3 H = normalize(V_ts + L_ts);
    float NoH = max(dot(N_micro, H), 0.0);
    float VoH = max(dot(V_ts, H), 0.0);
    float F = F0_PC + (1.0 - F0_PC) * pow(clamp(1.0 - VoH, 0.0, 1.0), 5.0);

    float a = max(frostR * frostR * 1.4, 0.045);
    float a2 = a * a;
    float dDen = (NoH * NoH) * (a2 - 1.0) + 1.0;
    float D = a2 / (PI * dDen * dDen + 1e-6);
    vec3 outerSpec = vec3(F * D * 0.28 / max(NoV * max(NoL, 0.06), 0.08));
    vec3 shellTint = exp(-sigma_mm * 1.5);
    vec3 milkyHaze = shellTint * (0.085 + 0.14 * pow(clamp(1.0 - NoV, 0.0, 1.0), 2.4)) * (0.65 + frostR);

    vec3 col = outerSpec * NoL + interior * transmittance * (1.0 - F) * (0.55 + 0.75 * NoL) + milkyHaze;
    col = col / (col + vec3(0.75));
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    outColor = vec4(col, 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #59 COPPERPLATE INTAGLIO & BANKNOTE ENGRAVING (L2 ANALYTIC TAM + PLATEMARK)
  // --------------------------------------------------------------------------
  const INTAGLIO_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Antique Map 17c, 1 = Security Banknote, 2 = Prussian Maritime, 3 = AI Slop

  const float PI = 3.14159265359;

  // Isotropic L2 analytic box-filtered periodic stroke (fixes L1 fwidth sqrt(2) 45-deg fade!)
  float analyticHatchLine(float phase, float width) {
    float w = clamp(width, 0.0, 0.96);
    float fw = max(length(vec2(dFdx(phase), dFdy(phase))), 1e-4);
    float p0 = phase - 0.5 * fw;
    float p1 = phase + 0.5 * fw;
    float i0 = w * floor(p0) + min(fract(p0), w);
    float i1 = w * floor(p1) + min(fract(p1), w);
    return clamp((i1 - i0) / fw, 0.0, 1.0);
  }

  float roughPaperDiffuse(float NoL, float NoV, float sigma) {
    float A = 1.0 - 0.5 * (sigma * sigma) / (sigma * sigma + 0.33);
    return (NoL / PI) * (A + 0.18 * sigma * (1.0 - NoV));
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    // Platemark beveled rectangular deboss frame
    vec2 qPlate = abs(v_uv - 0.5) - vec2(0.415, 0.395);
    float dPlate = length(max(qPlate, 0.0)) + min(max(qPlate.x, qPlate.y), 0.0);
    float insidePlate = 1.0 - smoothstep(-0.004, 0.004, dPlate);
    float hPlate = -(1.0 - smoothstep(-0.006, 0.014, dPlate));

    // Engraved motif: Classical shaded relief sphere/medallion + guilloche border + compass rose rays
    vec2 sp = p - vec2(-0.18, 0.0);
    float rSph = length(sp);
    float inSph = 1.0 - smoothstep(0.285, 0.295, rSph);
    vec3 sphN = vec3(sp / 0.29, sqrt(max(0.0, 1.0 - dot(sp / 0.29, sp / 0.29))));
    float sphTone = clamp(dot(sphN, normalize(vec3(-0.48, 0.55, 0.68))) * 0.78 + 0.22, 0.0, 1.0);

    // Compass rose star on the right
    vec2 cp = p - vec2(0.36, 0.0);
    float cr = length(cp);
    float ca = atan(cp.y, cp.x);
    float starR = 0.22 * (0.45 + 0.55 * pow(abs(cos(ca * 4.0)), 0.45));
    float inStar = 1.0 - smoothstep(starR - 0.006, starR + 0.006, cr);
    float starShade = mix(0.24, 0.78, step(0.0, sin(ca * 8.0)));
    float ringLine = (1.0 - smoothstep(0.004, 0.009, abs(cr - 0.24))) + (1.0 - smoothstep(0.003, 0.007, abs(cr - 0.16)));

    // Guilloche border waves inside plate
    float borderBand = smoothstep(-0.045, -0.025, dPlate) * insidePlate;
    float guilloche = 0.5 + 0.5 * sin((p.x * 28.0 + p.y * 28.0) + 2.2 * sin(p.x * 16.0 - p.y * 16.0));

    float targetTone = 0.88;
    targetTone = mix(targetTone, 0.76, borderBand * guilloche * 0.65);
    targetTone = mix(targetTone, sphTone, inSph);
    targetTone = mix(targetTone, starShade, inStar);
    targetTone = mix(targetTone, 0.12, clamp(ringLine, 0.0, 1.0));

    // Nested 3-Layer Intaglio TAM evaluated in uniform control flow
    float darkness = (1.0 - targetTone) * insidePlate;
    float fiberCreep = 0.016 * sin(v_uv.x * 210.0 + sin(v_uv.y * 155.0));
    float freq = (u_mode == 1) ? 115.0 : 88.0;

    // Layer 1: Primary burin contour lines (curved gently over the medallion)
    float curve = inSph * 0.22 * sphN.z;
    float w1 = smoothstep(0.05, 0.86, darkness) * 0.58;
    float h1 = analyticHatchLine((p.y + curve + 0.03 * sin(p.x * 12.0)) * freq + fiberCreep, w1);

    // Layer 2: Cross-hatching nested at +38 deg
    vec2 p2 = vec2(0.7880 * p.x - 0.6157 * p.y, 0.6157 * p.x + 0.7880 * p.y);
    float w2 = smoothstep(0.30, 0.92, darkness) * 0.46;
    float h2 = analyticHatchLine(p2.x * freq * 1.04 + fiberCreep, w2);

    // Layer 3: Deep shadow tertiary cuts at -34 deg
    vec2 p3 = vec2(0.8290 * p.x + 0.5592 * p.y, -0.5592 * p.x + 0.8290 * p.y);
    float w3 = smoothstep(0.60, 1.00, darkness) * 0.40;
    float h3 = analyticHatchLine(p3.x * freq * 1.12, w3);

    float inkCov = clamp(1.0 - (1.0 - h1) * (1.0 - h2) * (1.0 - h3), 0.0, 1.0) * insidePlate;
    float inkRelief = clamp(h1 * (0.35 + 0.65 * w1) + h2 * 0.45 * w2 + h3 * 0.35 * w3, 0.0, 1.0) * insidePlate;

    // Uniform-flow height derivatives for platemark deboss + raised 20-70um V-groove oil ink relief
    float cottonGrain = fract(sin(dot(floor(v_uv * 480.0), vec2(127.1, 311.7))) * 43758.5453);
    float totalH = hPlate * 0.0042 + inkRelief * 0.0018 + cottonGrain * 0.00022 * (1.0 - 0.45 * insidePlate);
    vec3 N = normalize(vec3(-dFdx(totalH) * 68.0, -dFdy(totalH) * 68.0, 1.0));

    if (u_mode == 3) {
      // AI Slop: flat digital laser lines on pure #FFFFFF paper, zero platemark, zero relief sheen
      float rawLine = step(0.5, sin(p.y * 280.0) * 0.5 + 0.5) * step(0.35, 1.0 - targetTone);
      outColor = vec4(mix(vec3(1.0), vec3(0.0), rawLine), 1.0);
      return;
    }

    // Palette per printmaking edition (linear space)
    vec3 paperCol = (u_mode == 1) ? vec3(0.79, 0.77, 0.67)
                  : (u_mode == 2) ? vec3(0.87, 0.84, 0.74)
                                  : vec3(0.84, 0.76, 0.59);
    vec3 inkCol   = (u_mode == 1) ? vec3(0.015, 0.042, 0.026)
                  : (u_mode == 2) ? vec3(0.012, 0.036, 0.072)
                                  : vec3(0.022, 0.017, 0.013);
    float plateToneStr = (u_mode == 1) ? 0.08 : (u_mode == 2) ? 0.38 : 0.62;

    // Raking studio light (moves with pointer to reveal raised oil-ink sheen & platemark bevel!)
    float sw = u_time * 0.45;
    vec3 V = normalize(vec3(0.0, 0.0, 1.0));
    vec3 L = normalize(vec3(0.62 * cos(sw) + u_ptr.x * 1.1, 0.45 * sin(sw * 0.8) + u_ptr.y * 0.9, 0.48));
    vec3 H = normalize(V + L);

    float NoL = max(dot(N, L), 0.0);
    float NoV = max(dot(N, V), 1e-4);
    float NoH = max(dot(N, H), 0.0);

    float wipeVar = 0.76 + 0.24 * sin(v_uv.x * 11.0 + v_uv.y * 7.0);
    vec3 tonedPaper = mix(paperCol, mix(paperCol, inkCol, 0.16 * plateToneStr * wipeVar), insidePlate);
    vec3 albedo = mix(tonedPaper, inkCol, inkCov);

    float diff = roughPaperDiffuse(NoL, NoV, mix(0.78, 0.25, inkCov));
    float aInk = 0.26;
    float dDen = NoH * NoH * (aInk * aInk - 1.0) + 1.0;
    float D_ink = (aInk * aInk) / (PI * dDen * dDen + 1e-6);
    float specInk = inkCov * 0.055 * D_ink * 0.25 / max(NoV * max(NoL, 0.06), 0.10);

    float plateAO = 1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.018, abs(hPlate + 0.5)));
    vec3 col = (albedo * (diff * 2.5 + 0.34) + vec3(specInk) * 1.5) * plateAO;
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    outColor = vec4(col, 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #60 VOLUMETRIC BEER-LAMBERT X-RAY FILM & FLUOROSCOPY P20 (550nm)
  // --------------------------------------------------------------------------
  const XRAY_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Blue-Base Film (H&D), 1 = Fluoroscopy P20 (550nm), 2 = C-Arm DICOM Inverted, 3 = AI Slop

  // NIST ICRU-44 Linear Attenuation at 60 keV (cm^-1)
  const float MU_CORTICAL_BONE = 0.6044;
  const float MU_SOFT_TISSUE   = 0.2171;
  const float MU_MARROW        = 0.1950;
  const float MU_AIR           = 0.0002;

  float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
  }

  mat2 rot2(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  // Hollow cortical radius + ulna pair (crossed slightly to prove additive tau1+tau2 superposition!)
  float sampleAnatomicalMu(vec3 p) {
    // Rotate anatomical specimen interactively with pointer + gentle scan sway
    float ry = u_ptr.x * 1.2 + 0.28 * sin(u_time * 0.55);
    float rx = u_ptr.y * 0.7;
    p.xz = rot2(ry) * p.xz;
    p.yz = rot2(rx) * p.yz;

    // Soft-tissue envelope
    float dSoft = sdCapsule(p, vec3(0.0, -5.0, 0.0), vec3(0.0, 5.0, 0.0), 3.3);

    // Bone 1 (Hollow Cortical Shaft R=1.18cm, Marrow r=0.82cm + Joint head)
    vec3 p1 = p - vec3(-0.95, 0.0, 0.35);
    p1.xy = rot2(0.14) * p1.xy;
    float dB1Out = min(sdCapsule(p1, vec3(0.0, -4.6, 0.0), vec3(0.0, 4.6, 0.0), 1.18),
                       length(p1 - vec3(0.0, 4.2, 0.0)) - 1.48);
    float dB1Mar = sdCapsule(p1, vec3(0.0, -4.0, 0.0), vec3(0.0, 4.0, 0.0), 0.82);

    // Bone 2 (Crossing Hollow Cortical Bone to verify Beer-Lambert superposition!)
    vec3 p2 = p - vec3(0.95, 0.0, -0.45);
    p2.xy = rot2(-0.26) * p2.xy;
    float dB2Out = min(sdCapsule(p2, vec3(0.0, -4.5, 0.0), vec3(0.0, 4.5, 0.0), 1.02),
                       length(p2 - vec3(0.0, -4.1, 0.0)) - 1.32);
    float dB2Mar = sdCapsule(p2, vec3(0.0, -3.9, 0.0), vec3(0.0, 3.9, 0.0), 0.68);

    float wSoft = 1.0 - smoothstep(-0.08, 0.08, dSoft);
    float wB1   = (1.0 - smoothstep(-0.04, 0.04, dB1Out)) * smoothstep(-0.04, 0.04, dB1Mar);
    float wB2   = (1.0 - smoothstep(-0.04, 0.04, dB2Out)) * smoothstep(-0.04, 0.04, dB2Mar);
    float wMar  = max(1.0 - smoothstep(-0.04, 0.04, dB1Mar), 1.0 - smoothstep(-0.04, 0.04, dB2Mar));

    float trab = 0.88 + 0.12 * sin(p.x * 16.0) * cos(p.y * 16.0) * sin(p.z * 16.0);
    float mu = MU_AIR;
    mu = mix(mu, MU_SOFT_TISSUE, wSoft);
    mu = mix(mu, MU_MARROW, wMar);
    // Additive cortical attenuation when two bones overlap!
    mu += (wB1 + wB2) * (MU_CORTICAL_BONE * trab - MU_SOFT_TISSUE * 0.5);
    return max(mu, MU_AIR);
  }

  float gaussianNoise(vec2 fc, float seed) {
    vec2 p = fc + vec2(seed * 137.3, seed * 293.7);
    float u1 = max(fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453), 1e-5);
    float u2 = fract(sin(dot(p, vec2(39.3468, 11.135))) * 43758.5453);
    return sqrt(-2.0 * log(u1)) * cos(6.2831853 * u2);
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 uv = (v_uv - 0.5) * asp;

    if (u_mode == 3) {
      // AI Slop: fake surface Fresnel cyan neon rim (no volumetric Beer-Lambert, no bone overlap)
      float d1 = abs(uv.x + 0.22) / 0.14;
      float d2 = abs(uv.x - 0.22) / 0.14;
      float f1 = pow(clamp(d1, 0.0, 1.0), 3.0) * step(d1, 1.0);
      float f2 = pow(clamp(d2, 0.0, 1.0), 3.0) * step(d2, 1.0);
      float neon = max(f1, f2);
      outColor = vec4(mix(vec3(0.0, 0.06, 0.11), vec3(0.0, 1.0, 1.0), neon), 1.0);
      return;
    }

    // Orthographic-like radiological beam (SID = 100cm, specimen centered at z=0)
    vec3 rayOrig = vec3(uv.x * 11.5, uv.y * 11.5, -6.5);
    vec3 rayDir = normalize(vec3(uv.x * 0.08, uv.y * 0.08, 1.0));

    const int STEPS = 44;
    float tNear = 1.5, tFar = 11.5;
    float ds = (tFar - tNear) / float(STEPS);
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);

    float opticalDepth = 0.0;
    for (int i = 0; i < STEPS; i++) {
      float t = tNear + (float(i) + jitter) * ds;
      opticalDepth += sampleAnatomicalMu(rayOrig + rayDir * t) * ds;
    }

    float trans = exp(-opticalDepth);

    // Signal-dependent Poisson Quantum Mottle (higher relative noise behind thick cortical bone!)
    float doseN0 = (u_mode == 1) ? 420.0 : 3800.0;
    float tSeed = (u_mode == 1) ? floor(u_time * 24.0) : 1.0;
    float gNoise = gaussianNoise(gl_FragCoord.xy, tSeed);
    float noisyTrans = max(1e-4, trans + sqrt(max(trans, 1e-4) / doseN0) * gNoise);

    // Subtle lightbox vignette + collimator framing
    float vig = 1.0 - 0.18 * dot(uv * 0.85, uv * 0.85);
    vec3 col;

    if (u_mode == 0) {
      // Blue-Base Silver Halide Radiographic Film (Hurter-Driffield S-curve)
      float logE = log(noisyTrans) / log(10.0);
      float OD = 0.16 + (2.55 - 0.16) / (1.0 + exp(-2.55 * (logE - (-0.72))));
      float filmTrans = pow(10.0, -OD);
      vec3 bluePET = vec3(0.76, 0.87, 1.00);
      col = bluePET * filmTrans * 1.48 * vig;
    } else if (u_mode == 1) {
      // Fluoroscopy P20 ((Zn,Cd)S:Ag peak 550nm -> #A1FF00)
      vec3 p20Spec = vec3(0.357, 1.000, 0.025);
      float lum = clamp(pow(noisyTrans, 0.82) * 1.25, 0.0, 1.35);
      // Circular image intensifier mask
      float intensifier = 1.0 - smoothstep(0.46, 0.50, length(uv));
      col = p20Spec * lum * intensifier;
    } else {
      // C-Arm Surgical DICOM Inverted (dark sharp bone on bright clinical ground)
      float invL = clamp(pow(noisyTrans, 0.78) * 1.15, 0.04, 0.96);
      col = vec3(0.92, 0.95, 0.98) * invL * vig;
    }

    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    outColor = vec4(col, 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #61 SHOU SUGI BAN / YAKISUGI & PLANCK BLACKBODY MICRO-EMBERS (900-1600K AgX)
  // --------------------------------------------------------------------------
  const SUGI_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Ember 1550K (AgX), 1 = Gendai Brushed Cedar, 2 = Suyaki Raw Char, 3 = AI Slop

  const float PI = 3.14159265359;

  vec2 hash22(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453);
  }

  // 4:1 Anisotropic Alligator Char Voronoi elongated along wood grain
  vec3 alligatorVoronoi(vec2 uv, float aspectRatio) {
    float ringWarp = 0.032 * sin(uv.y * 18.0 + sin(uv.x * 5.0) * 1.4);
    vec2 p = vec2(uv.x * 13.0, (uv.y + ringWarp) * 13.0 * aspectRatio);
    vec2 n = floor(p), f = fract(p);
    vec2 mg = vec2(0.0), mr = vec2(0.0), bestCell = vec2(0.0);
    float md = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = 0.15 + 0.70 * hash22(n + g);
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < md) { md = d; mr = r; mg = g; bestCell = n + g; }
      }
    }
    float edge = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = mg + vec2(float(i), float(j));
        vec2 o = 0.15 + 0.70 * hash22(n + g);
        vec2 r = g + o - f;
        if (dot(mr - r, mr - r) > 1e-5) {
          edge = min(edge, dot(0.5 * (mr + r), normalize(r - mr)));
        }
      }
    }
    float id = fract(sin(dot(bestCell, vec2(41.1, 289.7))) * 43758.5453);
    return vec3(sqrt(md), edge, id);
  }

  // Djurisic & Li (1999) Conductor Fresnel for Graphitized Carbon (n=2.7712, k=1.5391)
  float fresnelGraphite(float cosTheta) {
    float n = 2.7712, k = 1.5391;
    float cos2 = cosTheta * cosTheta;
    float sin2 = max(0.0, 1.0 - cos2);
    float t0 = n * n - k * k - sin2;
    float a2b2 = sqrt(max(1e-6, t0 * t0 + 4.0 * n * n * k * k));
    float a = sqrt(max(0.0, 0.5 * (a2b2 + t0)));
    float rs = (a2b2 - 2.0 * a * cosTheta + cos2) / max(1e-5, a2b2 + 2.0 * a * cosTheta + cos2);
    float rp = rs * (a2b2 * cos2 + sin2 * sin2 - 2.0 * a * cosTheta * sin2)
                  / max(1e-5, a2b2 * cos2 + sin2 * sin2 + 2.0 * a * cosTheta * sin2);
    return 0.5 * (rs + rp);
  }

  float D_GGX_Aniso(vec3 H, vec3 T, vec3 B, vec3 N, float at, float ab) {
    float ToH = dot(T, H), BoH = dot(B, H), NoH = max(dot(N, H), 0.0);
    float d = (ToH * ToH) / (at * at) + (BoH * BoH) / (ab * ab) + NoH * NoH;
    return 1.0 / (PI * at * ab * d * d + 1e-6);
  }

  // Planck Blackbody HDR Radiance (900K - 1600K, Draper cutoff 798K)
  vec3 planckEmberHDR(float tempK, float gain) {
    if (tempK < 800.0) return vec3(0.0);
    float tNorm = clamp((tempK - 800.0) / 1000.0, 0.0, 1.2);
    vec3 chrom = vec3(
      1.0,
      clamp(0.22 * pow(max(0.0, tNorm), 1.32), 0.0, 1.0),
      clamp(0.05 * pow(max(0.0, (tempK - 1350.0) / 600.0), 2.2), 0.0, 1.0)
    );
    float relLum = exp(24380.0 * (1.0 / 1400.0 - 1.0 / tempK));
    return chrom * relLum * gain;
  }

  // AgX-like highlight-preserving tone map (keeps 1550K embers fiery orange-red, never ACES yellow!)
  vec3 agxToneMap(vec3 hdr) {
    const mat3 inset = mat3(
      0.842479, 0.042328, 0.042376,
      0.078434, 0.878469, 0.078434,
      0.079224, 0.079166, 0.879143
    );
    vec3 x = max(inset * hdr, 0.0);
    vec3 y = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
    return clamp(y, 0.0, 1.0);
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 uv = v_uv * asp * 0.65;

    float aspectChar = (u_mode == 3) ? 1.0 : 4.0;
    vec3 av = alligatorVoronoi(uv, aspectChar);

    float brushAmt = (u_mode == 1) ? 0.65 : (u_mode == 2) ? 0.06 : 0.16;
    float crackWidth = mix(0.075, 0.27, brushAmt);
    float charMask = smoothstep(crackWidth * 0.55, crackWidth * 1.45, av.y);

    float grainFibers = 0.5 + 0.5 * sin(uv.y * 340.0 + sin(uv.x * 16.0) * 2.0);
    float blister = smoothstep(0.0, 0.36, av.y) * (0.82 + 0.18 * av.z);
    float height = charMask * (0.0055 * blister) + (1.0 - charMask) * (0.0006 * grainFibers);

    // Uniform-flow height normal derivation
    vec3 N = normalize(vec3(-dFdx(height) * 62.0, -dFdy(height) * 62.0, 1.0));
    vec3 T = vec3(1.0, 0.0, 0.0); // Along horizontal wood grain
    vec3 B = vec3(0.0, 1.0, 0.0);

    if (u_mode == 3) {
      // AI Slop: 1:1 isotropic mud cracks, flat plastic black, yellow #FFFF00 fire bleeding onto scale tops
      float glow = 1.0 - smoothstep(0.0, 0.22, av.y);
      vec3 slop = mix(vec3(0.11, 0.11, 0.11), vec3(1.0, 0.96, 0.05), glow);
      outColor = vec4(slop, 1.0);
      return;
    }

    // Grazing view angle driven by pointer to showcase silvery graphite sheen (>65 deg!)
    float sw = u_time * 0.55;
    vec3 V = normalize(vec3(u_ptr.x * 1.15 + 0.35 * sin(sw), u_ptr.y * 0.85, 0.62));
    vec3 L = normalize(vec3(0.58 * cos(sw * 0.8) + u_ptr.x * 0.9, 0.42 + u_ptr.y * 0.7, 0.65));
    vec3 H = normalize(V + L);

    float NoV = max(dot(N, V), 1e-4);
    float NoL = max(dot(N, L), 0.0);
    float NoH = max(dot(N, H), 0.0);
    float VoH = max(dot(V, H), 0.0);

    // Domain A: Graphitized Carbon Char (pitch black head-on, silvery grazing sheen >65 deg)
    float microTrap = mix(0.24, 1.0, pow(clamp(1.0 - NoV, 0.0, 1.0), 2.0));
    float F_char = fresnelGraphite(VoH) * microTrap;
    float aChar = mix(0.28, 0.42, av.z);
    float dC = NoH * NoH * (aChar * aChar - 1.0) + 1.0;
    float D_char = (aChar * aChar) / (PI * dC * dC + 1e-6);
    float grazeRim = pow(clamp(1.0 - NoV, 0.0, 1.0), 2.6) * fresnelGraphite(NoV) * 0.55;
    vec3 charCol = vec3(0.015, 0.014, 0.013) / PI
                 + vec3(0.84, 0.89, 0.96) * (F_char * D_char * 0.30 / max(NoV * max(NoL, 0.06), 0.12) + grazeRim);

    // Domain B: Wire-brushed Cryptomeria japonica cedar grooves (Anisotropic GGX)
    float ringBand = smoothstep(-0.3, 0.5, sin(uv.y * 44.0 + sin(uv.x * 8.0) * 1.4));
    vec3 cedarAlb = mix(vec3(0.10, 0.042, 0.016), vec3(0.32, 0.135, 0.046), ringBand * grainFibers);
    float F_wood = 0.04 + 0.96 * pow(clamp(1.0 - VoH, 0.0, 1.0), 5.0);
    float D_wood = D_GGX_Aniso(H, T, B, N, 0.18, 0.58);
    vec3 woodCol = cedarAlb / PI + vec3(F_wood * D_wood * 0.26 / max(NoV * max(NoL, 0.06), 0.12));

    float crackAO = mix(0.28, 1.0, charMask);
    vec3 lit = mix(woodCol, charCol, charMask) * crackAO * (NoL * 2.5 + 0.24);

    // Planck Blackbody Micro-Embers strictly inside deep fissures (breathing with breeze)
    float emberAct = (u_mode == 0) ? 1.0 : 0.0;
    float deepCrack = 1.0 - smoothstep(0.0, crackWidth * 1.15, av.y);
    float softHalo = 1.0 - smoothstep(0.0, crackWidth * 2.8, av.y);
    float windWave = 0.5 + 0.5 * sin(uv.x * 11.0 - u_time * 1.9 + sin(uv.y * 8.0 + u_time * 0.8) + u_ptr.x * 2.5);
    float tempK = mix(760.0, 1580.0, clamp(deepCrack * emberAct * (0.58 + 0.42 * windWave), 0.0, 1.0));
    vec3 emberHDR = planckEmberHDR(tempK, 1.8) * deepCrack
                  + planckEmberHDR(mix(760.0, 1340.0, emberAct * windWave), 0.35) * softHalo * (1.0 - charMask * 0.65);

    vec3 col = agxToneMap(lit + emberHDR);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    outColor = vec4(col, 1.0);
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Wave8 Shader compile error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createQuadRunner(canvas, fragSrc) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const vs = compile(gl, gl.VERTEX_SHADER, QUAD_VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Wave8 Program link error:', gl.getProgramInfoLog(prog));
      return null;
    }
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return { gl, prog };
  }

  function getStageMarkup(id) {
    if (id === 'lacquer-inlay') {
      return `
        <div class="relative h-60 bg-[#0D0B0A] overflow-hidden select-none cursor-crosshair" id="w8-lacquer-wrap">
          <canvas id="w8-lacquer-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-black/65 text-[#F0BF64] border border-[#D98C2B]/40 whitespace-nowrap truncate">
              LACCOL n=1.54 · Soi mài lộ tầng
            </span>
            <button id="w8-lacquer-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#1E1510]/90 text-[#F0BF64] border border-[#F0BF64]/45 cursor-pointer whitespace-nowrap shrink-0">
              Mài Lộ Tầng
            </button>
          </div>
        </div>`;
    }
    if (id === 'atomic-pcb') {
      return `
        <div class="relative h-60 bg-[#1B1228] overflow-hidden select-none cursor-move" id="w8-pcb-wrap">
          <canvas id="w8-pcb-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-black/65 text-[#D5B4F8] border border-[#B07EDD]/45 whitespace-nowrap truncate">
              PC n=1.5848 · Nghiêng PCB 3 tầng
            </span>
            <button id="w8-pcb-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#2B1945]/90 text-[#E9D5FF] border border-[#B07EDD]/50 cursor-pointer whitespace-nowrap shrink-0">
              Atomic Purple
            </button>
          </div>
        </div>`;
    }
    if (id === 'intaglio') {
      return `
        <div class="relative h-60 bg-[#EDE2CA] overflow-hidden select-none cursor-crosshair" id="w8-intaglio-wrap">
          <canvas id="w8-intaglio-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#231E1A]/85 text-[#EDE2CA] border border-[#EDE2CA]/30 whitespace-nowrap truncate">
              L₂ TAM · Đèn 12° soi mực nổi
            </span>
            <button id="w8-intaglio-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#EDE2CA]/95 text-[#231E1A] border border-[#231E1A]/50 cursor-pointer whitespace-nowrap shrink-0">
              Bản Đồ Cổ 17c
            </button>
          </div>
        </div>`;
    }
    if (id === 'xray-p20') {
      return `
        <div class="relative h-60 bg-[#070C12] overflow-hidden select-none cursor-grab active:cursor-grabbing" id="w8-xray-wrap">
          <canvas id="w8-xray-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-black/70 text-[#CBE2F8] border border-[#CBE2F8]/35 whitespace-nowrap truncate">
              60 keV SDF · Xoay xương rỗng
            </span>
            <button id="w8-xray-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#0E1E30]/90 text-[#CBE2F8] border border-[#CBE2F8]/45 cursor-pointer whitespace-nowrap shrink-0">
              Phim Xanh Lam
            </button>
          </div>
        </div>`;
    }
    if (id === 'shousugiban') {
      return `
        <div class="relative h-60 bg-[#151413] overflow-hidden select-none cursor-move" id="w8-sugi-wrap">
          <canvas id="w8-sugi-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-black/70 text-[#FF8C42] border border-[#FF6200]/40 whitespace-nowrap truncate">
              YAKISUGI 4:1 · Ánh bạc &gt;65°
            </span>
            <button id="w8-sugi-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#24130A]/90 text-[#FF944D] border border-[#FF6200]/45 cursor-pointer whitespace-nowrap shrink-0">
              Than Hồng 1550K
            </button>
          </div>
        </div>`;
    }
    return '';
  }

  const st = {
    lacquer:  { px: 0, py: 0, mode: 0 },
    pcb:      { px: 0, py: 0, mode: 0 },
    intaglio: { px: 0, py: 0, mode: 0 },
    xray:     { px: 0, py: 0, mode: 0 },
    sugi:     { px: 0, py: 0, mode: 0 }
  };

  function bindPtr(wrapId, target) {
    const el = document.getElementById(wrapId);
    if (!el || el.dataset.ptrBound) return;
    el.dataset.ptrBound = '1';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      target.px = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 1.6;
      target.py = -((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 1.6;
    });
    el.addEventListener('pointerleave', () => {
      target.px = 0;
      target.py = 0;
    });
  }

  function registerStd(Pool, poolKey, canvasId, wrapId, btnId, frag, stateObj, labels, sfx) {
    const cv = document.getElementById(canvasId);
    if (!cv || cv.dataset.bound) return;
    cv.dataset.bound = '1';
    Pool.register(poolKey, cv, {
      mount: (c) => createQuadRunner(c, frag),
      render: ({ gl, prog }, sec) => {
        gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
        gl.useProgram(prog);
        gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
        gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
        gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), stateObj.px, stateObj.py);
        gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), stateObj.mode);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    });
    bindPtr(wrapId, stateObj);
    document.getElementById(btnId)?.addEventListener('click', (e) => {
      stateObj.mode = (stateObj.mode + 1) % labels.length;
      e.currentTarget.textContent = labels[stateObj.mode];
      playSfx(sfx);
    });
  }

  function mountAll() {
    const Pool = window.Vault.GpuPool;
    if (!Pool) return;

    registerStd(Pool, 'w8-lacquer', 'w8-lacquer-canvas', 'w8-lacquer-wrap', 'w8-lacquer-btn', LACQUER_FRAG, st.lacquer,
      ['Mài Lộ Tầng', 'Sơn Son Thếp Vàng', 'Dập nổi (AI Slop)'], 'glass');

    registerStd(Pool, 'w8-pcb', 'w8-pcb-canvas', 'w8-pcb-wrap', 'w8-pcb-btn', PCB_FRAG, st.pcb,
      ['Atomic Purple', 'Bondi Blue', 'Glacier Clear', 'Alpha 50% (AI Slop)'], 'mech');

    registerStd(Pool, 'w8-intaglio', 'w8-intaglio-canvas', 'w8-intaglio-wrap', 'w8-intaglio-btn', INTAGLIO_FRAG, st.intaglio,
      ['Bản Đồ Cổ 17c', 'Tiền Giấy Intaglio', 'Hải Đồ Xanh Phổ', 'Laser (AI Slop)'], 'paper');

    registerStd(Pool, 'w8-xray', 'w8-xray-canvas', 'w8-xray-wrap', 'w8-xray-btn', XRAY_FRAG, st.xray,
      ['Phim Xanh Lam', 'Fluoroscopy P20', 'C-Arm DICOM Đảo', 'Fresnel (AI Slop)'], 'glass');

    registerStd(Pool, 'w8-sugi', 'w8-sugi-canvas', 'w8-sugi-wrap', 'w8-sugi-btn', SUGI_FRAG, st.sugi,
      ['Than Hồng 1550K', 'Gendai Chải Đồng', 'Suyaki Nguyên Bản', 'Nứt Bùn (AI Slop)'], 'stamp');
  }

  function getShaderSource(id) {
    const map = {
      'lacquer-inlay': LACQUER_FRAG,
      'atomic-pcb': PCB_FRAG,
      'intaglio': INTAGLIO_FRAG,
      'xray-p20': XRAY_FRAG,
      'shousugiban': SUGI_FRAG
    };
    return map[id] ? { vert: QUAD_VERT, frag: map[id] } : null;
  }

  return { getStageMarkup, mountAll, getShaderSource };
})();
