// ============================================================================
// TACTILE STYLE VAULT — Wave 6 Research-Authentic GPU Shaders (#48-#52)
// Built directly from "5 Chất Liệu WebGPU 60fps" Deep Research Report (2026):
//   #48 Anisotropic Brushed Metal, Rose-Engine Guilloche & Damascus 15N20/1095 (Gulbrandsen Fresnel + Heitz GGX + SpecAA T=0.10)
//   #49 Volumetric Baltic Amber (n=1.54, 12-Layer Snell Parallax, Beer-Lambert #F8E5A5->#7B0700, TIR 40.49 deg Sun Spangles, UV 475nm)
//   #50 Cloisonne Enamel / Phap Lam (Concave Capillary Meniscus 23.6 deg + Round-Trip Beer-Lambert + Hammered Paillon Foil)
//   #51 E-Ink Carta EPD & Thermal POS Receipt (EON Matte 42% Refl, 4-Bit Microcapsules, DU Ghosting / GC16 Flash + Nail Friction Burn!)
//   #52 Molten Wax Seal, 600gsm Debossed Letterpress & Hot-Foil Stamping (n=1.48 Dual Roughness + Wax SSS + Pillowing + Foil Flatten)
// Strict GLSL ES 3.00 compliance: precision highp float/int, zero pow(neg), zero reversed smoothstep!
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.Engines = window.Vault.Engines || {};

window.Vault.Engines.ShadersWave6 = (() => {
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
  // #48 ANISOTROPIC BRUSHED METAL, ROSE-ENGINE GUILLOCHE & DAMASCUS 15N20/1095
  // --------------------------------------------------------------------------
  const DAMASCUS_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Radial Guilloche & Brushed Rose Gold/SS316, 1 = Damascus 15N20/1095 Acid-Etched, 2 = Flat Gradient (AI Slop)

  const float PI = 3.14159265;

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p = p * 2.04 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  // Exact Unpolarized Conductor Fresnel (Johnson & Christy complex n + ik)
  vec3 fresnelConductor(float cosT, vec3 n, vec3 k) {
    float c2 = cosT * cosT;
    float s2 = max(0.0, 1.0 - c2);
    vec3 n2 = n * n, k2 = k * k;
    vec3 t0 = n2 - k2 - vec3(s2);
    vec3 a2b2 = sqrt(max(vec3(1e-6), t0 * t0 + 4.0 * n2 * k2));
    vec3 a = sqrt(0.5 * (a2b2 + t0));
    vec3 twoAC = 2.0 * a * cosT;
    vec3 Rs = (a2b2 - twoAC + c2) / max(vec3(1e-5), a2b2 + twoAC + c2);
    vec3 Rp = Rs * (a2b2 * c2 + s2 * s2 - twoAC * s2) / max(vec3(1e-5), a2b2 * c2 + s2 * s2 + twoAC * s2);
    return 0.5 * (Rs + Rp);
  }

  // Anisotropic GGX NDF + Height-Correlated Smith-GGX Visibility (Heitz 2014 / KHR_materials_anisotropy)
  float evalAnisoGGX(vec3 N, vec3 T, vec3 B, vec3 V, vec3 L, float at, float ab) {
    vec3 H = normalize(V + L);
    float NoH = max(dot(N, H), 1e-4);
    float NoV = max(dot(N, V), 1e-4);
    float NoL = max(dot(N, L), 1e-4);
    float ToH = dot(T, H);
    float BoH = dot(B, H);
    float a2 = at * ab;
    vec3 v = vec3(ab * ToH, at * BoH, a2 * NoH);
    float v2 = dot(v, v);
    float w2 = a2 / max(v2, 1e-6);
    float D = a2 * w2 * w2 / PI;

    float ToV = dot(T, V), BoV = dot(B, V);
    float ToL = dot(T, L), BoL = dot(B, L);
    float lambdaV = NoL * length(vec3(at * ToV, ab * BoV, NoV));
    float lambdaL = NoV * length(vec3(at * ToL, ab * BoL, NoL));
    float Vis = 0.5 / max(lambdaV + lambdaL, 1e-5);
    return D * Vis * NoL;
  }

  // Domain-warped 15N20/1095 forged Damascus strata height
  float damascusStrata(vec2 p) {
    vec2 q = p * 2.2;
    float w1 = fbm(q);
    float w2 = fbm(q * 2.1 + vec2(w1 * 1.4, -w1 * 1.1));
    float strata = sin((q.y * 1.15 + q.x * 0.28 + w1 * 0.92 + w2 * 0.42) * 26.0);
    return smoothstep(-0.18, 0.18, strata); // 1.0 = raised bright Nickel 15N20, 0.0 = etched dark 1095
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;
    float r = length(p);
    float ang = atan(p.y, p.x);

    // Light orbits smoothly + follows pointer so user sees rotating bowtie cross & micro-bevels!
    float orbit = u_time * 0.65;
    vec3 L1 = normalize(vec3(0.68 * cos(orbit) + u_ptr.x * 1.15, 0.52 * sin(orbit) + u_ptr.y * 1.15, 0.68));
    vec3 L2 = normalize(vec3(-0.62, 0.45, 0.64));
    vec3 V = normalize(vec3(-p * 0.22, 1.0));

    if (u_mode == 2) {
      // AI Slop: static radial grey bowtie gradient painted onto UV (ignores light direction!)
      float fakeCross = 0.35 + 0.55 * abs(sin(ang * 2.0 + 0.6));
      float rings = 0.94 + 0.06 * sin(r * 180.0);
      vec3 slop = vec3(fakeCross * rings);
      outColor = vec4(pow(clamp(slop, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
      return;
    }

    if (u_mode == 1) {
      // Damascus Steel 15N20 / 1095 Acid-Etched in FeCl3
      float eps = 0.0022;
      float mC = damascusStrata(p);
      float mX = damascusStrata(p + vec2(eps, 0.0));
      float mY = damascusStrata(p + vec2(0.0, eps));
      // Micron-scale acid-etch micro-bevel normal at 15N20/1095 transition
      vec3 N = normalize(vec3((mC - mX) / eps * 0.0042, (mC - mY) / eps * 0.0042, 1.0));

      // Fine linear belt-sanding brush streaks along blade axis
      float brushNoise = vnoise(vec2(p.x * 18.0, p.y * 280.0));
      N = normalize(N + vec3(0.0, (brushNoise - 0.5) * 0.045 * mC, 0.0));

      // Kaplanyan-Tokuyoshi Geometric Specular AA (T = 0.10 to prevent ridge over-glow!)
      vec3 du = dFdx(N), dv = dFdy(N);
      float kernel = min(0.30 * (dot(du, du) + dot(dv, dv)), 0.10);
      float baseRough = mix(0.56, 0.20, mC);
      float rough = sqrt(sqrt(clamp(baseRough * baseRough * baseRough * baseRough + kernel, 0.002, 1.0)));

      vec3 T = normalize(vec3(1.0, 0.0, -N.x / max(N.z, 0.1)));
      vec3 B = cross(N, T);
      float aniso = mix(0.25, 0.78, mC);
      float at = max(0.04, rough * (1.0 + aniso));
      float ab = max(0.04, rough * (1.0 - aniso * 0.72));

      // Nickel 15N20 (n=1.9648, k=3.8352, F0=66.55%) vs FeCl3 oxidized dark 1095 (metalness 0.42)
      float NoV = max(dot(N, V), 0.01);
      vec3 F_ni = fresnelConductor(NoV, vec3(1.96, 1.97, 2.02), vec3(3.84, 3.80, 3.72));
      vec3 base1095 = vec3(0.042, 0.046, 0.055);
      vec3 F_surf = mix(mix(vec3(0.045), base1095 * 1.4, 0.42), F_ni, mC);

      float s1 = evalAnisoGGX(N, T, B, V, L1, at, ab);
      float s2 = evalAnisoGGX(N, T, B, V, L2, at, ab) * 0.55;
      vec3 diff1095 = base1095 * (1.0 - mC * 0.92) * (0.35 + 0.65 * max(0.0, dot(N, L1)));

      // Bent-normal environment reflection along brush axis
      vec3 R = reflect(-V, N);
      float envBand = smoothstep(0.15, 0.85, 0.5 + 0.5 * R.y) * 0.45 + smoothstep(0.65, 0.95, abs(R.x)) * 0.28;
      vec3 col = diff1095 + F_surf * (s1 * 1.65 + s2 * 1.2 + envBand * mix(0.32, 0.92, mC));
      // Subtle forged bevel glint along 15N20 edges
      float edgeBevel = smoothstep(0.05, 0.5, length(vec2(mC - mX, mC - mY) / eps * 0.02));
      col += vec3(0.85, 0.90, 0.96) * edgeBevel * (s1 + 0.12) * 0.35;

      col = col / (col + vec3(0.85));
      outColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
      return;
    }

    // Mode 0: Watchmaker's Dial — Outer Radial Brushed SS316 + Inner Rose-Engine Guilloche (18k Rose Gold 5N #FDE1AA!)
    float inDial = 1.0 - smoothstep(0.36, 0.37, r);
    float inCenter = 1.0 - smoothstep(0.24, 0.248, r);
    float bezelRing = (1.0 - smoothstep(0.012, 0.020, abs(r - 0.365))) + (1.0 - smoothstep(0.008, 0.015, abs(r - 0.245)));

    // Concentric radial lathe tangent field (produces authentic rotating bowtie cross!)
    vec3 T_rad = normalize(vec3(-sin(ang), cos(ang), 0.0));
    vec3 B_rad = normalize(vec3(cos(ang), sin(ang), 0.0));

    // Rose-Engine Guilloche Grain d'orge / Vagues analytical V-cut grooves (0.03-0.08mm sharp ridges!)
    float camWave = 0.014 * sin(ang * 12.0 + floor(r * 42.0) * 1.57);
    float gPhase = (r + camWave) * 115.0;
    float triSlope = (fract(gPhase) < 0.5 ? 1.0 : -1.0) * inCenter;
    float radialScratch = (vnoise(vec2(r * 240.0, ang * 6.0)) - 0.5) * 0.10 * (1.0 - inCenter);
    float vGroove = (triSlope * 0.24 + radialScratch) * inDial;

    vec3 N = normalize(vec3(B_rad.xy * vGroove, 1.0));
    // Re-orthonormalize T & B on perturbed guilloche facet
    vec3 T = normalize(T_rad - N * dot(T_rad, N));
    vec3 B = cross(N, T);

    // Geometric Specular AA T = 0.10
    vec3 du = dFdx(N), dv = dFdy(N);
    float kernel = min(0.30 * (dot(du, du) + dot(dv, dv)), 0.10);
    float baseR = mix(0.24, 0.17, inCenter);
    float rough = sqrt(sqrt(clamp(baseR * baseR * baseR * baseR + kernel, 0.002, 1.0)));

    float aniso = mix(0.84, 0.62, inCenter);
    float at = max(0.04, rough * (1.0 + aniso));
    float ab = max(0.035, rough * (1.0 - aniso * 0.78));

    float NoV = max(dot(N, V), 0.01);
    // SS316 Stainless Steel outer case (n=2.1849, k=3.8885) vs 18k 5N Rose Gold center (#FDE1AA linear 0.981,0.754,0.400)
    vec3 F_ss316 = fresnelConductor(NoV, vec3(2.18, 2.18, 2.22), vec3(3.89, 3.85, 3.78));
    vec3 F_roseGold = mix(vec3(0.981, 0.754, 0.400), vec3(1.0), pow(max(0.0, 1.0 - NoV), 5.0));
    vec3 F_mat = mix(F_ss316, F_roseGold, inCenter);

    float s1 = evalAnisoGGX(N, T, B, V, L1, at, ab);
    float s2 = evalAnisoGGX(N, T, B, V, L2, at, ab) * 0.6;
    // Bent-normal IBL studio reflection along tangent axis
    vec3 bentN = normalize(mix(N, B, 0.25));
    vec3 R = reflect(-V, bentN);
    float env = 0.18 + 0.42 * smoothstep(-0.3, 0.85, R.y) + 0.35 * pow(max(0.0, abs(dot(T, normalize(V + L1)))), 2.5);

    vec3 metalCol = F_mat * (s1 * 1.45 + s2 * 1.1 + env * 0.65);
    // Polished chapter-ring hour indices on dial
    float tickAng = mod(ang + PI / 12.0, PI / 6.0) - PI / 12.0;
    float tick = (1.0 - smoothstep(0.012, 0.022, abs(tickAng))) * smoothstep(0.26, 0.27, r) * (1.0 - smoothstep(0.33, 0.34, r));
    metalCol = mix(metalCol, vec3(0.98, 0.90, 0.70) * (0.6 + s1), tick * 0.85);
    metalCol += vec3(0.95, 0.88, 0.72) * clamp(bezelRing, 0.0, 1.0) * 0.45;

    // Dark brushed slate outer plate behind watch dial
    vec3 plate = F_ss316 * 0.22 * (0.65 + 0.35 * vnoise(vec2(p.x * 16.0, p.y * 220.0))) * (0.6 + 0.6 * max(0.0, dot(vec3(0,0,1), L1)));
    vec3 col = mix(plate, metalCol, inDial);
    col = col / (col + vec3(0.85));
    outColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #49 VOLUMETRIC BALTIC AMBER, FOSSIL INCLUSION & SUN-SPANGLE CRAZING
  // --------------------------------------------------------------------------
  const AMBER_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Baltic Succinite + Sun Spangles (TIR 40.49 deg), 1 = UV 365nm Fluorescence (475nm), 2 = Orange Plastic (AI Slop)

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  // Stylized prehistoric botanical fern frond & ancient insect silhouette suspended inside amber!
  float fossilInclusion(vec2 uv, float depthT) {
    // Rotate slightly around amber center
    float c = cos(0.42), s = sin(0.42);
    vec2 p = mat2(c, -s, s, c) * (uv - vec2(-0.02, -0.01));
    // Central fern stem
    float stemCurve = 0.03 * sin(p.x * 11.0);
    float dStem = abs(p.y - stemCurve);
    float stem = (1.0 - smoothstep(0.003, 0.008, dStem)) * step(-0.24, p.x) * step(p.x, 0.24);
    // Repeating angled fern leaflets tapering toward tip
    float lx = fract((p.x + 0.24) * 18.0) - 0.5;
    float env = clamp(1.0 - abs(p.x) / 0.26, 0.0, 1.0);
    float leafLen = 0.095 * env + 0.01;
    float ay = abs(p.y - stemCurve);
    float leafDist = abs(lx - ay * 3.8);
    float leaves = (1.0 - smoothstep(0.14, 0.28, leafDist)) * (1.0 - smoothstep(leafLen * 0.65, leafLen, ay)) * step(-0.22, p.x) * step(p.x, 0.22);
    // Focus plane around mid-depth (depthT ~ 0.42)
    float zSlice = exp(-pow(abs(depthT - 0.42) / 0.14, 2.0));
    return clamp(max(stem, leaves), 0.0, 1.0) * zSlice;
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;
    vec2 q = p / vec2(0.56, 0.38);
    float r2 = dot(q, q);
    float mask = 1.0 - smoothstep(0.95, 1.005, r2);

    // Warm antique museum linen / dark slate backdrop
    vec3 bg = vec3(0.045, 0.035, 0.028) * (1.0 - 0.35 * length(p)) + hash21(floor(gl_FragCoord.xy)) * 0.015;
    if (mask < 0.001) {
      // Warm transmitted amber caustic shadow cast onto museum table!
      vec2 ps = (p - vec2(0.04, -0.04)) / vec2(0.58, 0.40);
      float ds = dot(ps, ps);
      float sh = (1.0 - smoothstep(0.85, 1.35, ds)) * 0.65;
      float caust = (1.0 - smoothstep(0.35, 0.92, ds)) * 0.22;
      vec3 bgOut = bg * (1.0 - sh) + vec3(0.92, 0.42, 0.03) * caust;
      outColor = vec4(pow(clamp(bgOut, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
      return;
    }

    float z = sqrt(max(0.001, 1.0 - min(r2, 0.999)));
    vec3 N = normalize(vec3(q.x * 0.78, q.y * 0.78, z));
    vec3 V = normalize(vec3(-u_ptr * 0.72, 1.0));
    float sw = u_time * 0.45;
    vec3 L = normalize(vec3(0.52 * cos(sw) + u_ptr.x * 1.1, 0.42 * sin(sw * 0.8) + u_ptr.y * 0.95, 0.78));
    vec3 H = normalize(V + L);
    float NoV = clamp(dot(N, V), 0.01, 1.0);
    float NoL = clamp(dot(N, L), 0.0, 1.0);

    if (u_mode == 2) {
      // AI Slop: opaque uniform orange plastic ball lacking Beer-Lambert thickness shift & internal parallax!
      vec3 slop = vec3(0.86, 0.44, 0.06) * (0.28 + 0.72 * NoL) + vec3(pow(max(0.0, dot(N, H)), 64.0) * 0.85);
      outColor = vec4(pow(clamp(mix(bg, slop, mask), 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
      return;
    }

    // Baltic Succinite calibrated Beer-Lambert absorption sigma_a (mm^-1):
    // 1mm thin edge -> Honey #F8E5A5 | 7mm -> Deep Amber #D17603 | 25mm core -> Cherry #7B0700!
    const vec3 SIGMA_AMBER = vec3(0.072, 0.34, 1.55);
    const float N_AMBER = 1.54; // F0 = 4.52%, TIR = 40.49 deg (cosTheta_c = 0.7605)

    // Physical optical thickness (thin at rim ~1.2mm, deep at dome center ~18mm)
    float thicknessMm = 1.2 + z * 16.5;
    // Snell-refracted internal ray
    vec3 R_in = refract(-V, N, 1.0 / N_AMBER);
    vec2 stepUV = (R_in.xy / max(-R_in.z, 0.32)) * 0.16;

    // Transmitted golden backlight glowing through domed Baltic amber
    vec3 backLight = vec3(1.85, 1.48, 0.95) * (0.45 + 0.75 * pow(max(0.0, dot(normalize(-L + N * 0.4), V)), 2.0) + 0.35 * NoL);
    vec3 volumeCol = backLight * exp(-SIGMA_AMBER * thicknessMm);

    // 12-Layer Adaptive Snell-Refracted Parallax: Fossil Inclusion + Butterscotch Micro-Bubbles + TIR Sun Spangles!
    vec3 internalFlash = vec3(0.0);
    float fossilOcc = 0.0;

    for (int i = 0; i < 12; i++) {
      float t = (float(i) + 0.4) / 12.0;
      float dMm = t * thicknessMm;
      vec2 layerUV = p + stepUV * t;
      vec3 trans = exp(-SIGMA_AMBER * (dMm * 1.35));

      // 1. Suspended fossilized botanical fern inclusion
      float fMask = fossilInclusion(layerUV, t);
      fossilOcc = max(fossilOcc, fMask * (1.0 - 0.4 * t));

      // 2. Sun Spangles (discoid crazing cracks containing air n=1.0 -> TIR at 40.49 deg, cosTheta <= 0.7605!)
      if (i == 2 || i == 5 || i == 8) {
        vec2 gUV = layerUV * (6.2 + float(i) * 0.55) + vec2(float(i) * 3.7, -float(i) * 2.1);
        vec2 cid = floor(gUV);
        vec2 cf = fract(gUV) - 0.5;
        vec2 rnd = hash22(cid + float(i) * 11.3);
        float spRad = 0.10 + 0.16 * rnd.x;
        float distD = length(cf - (rnd - 0.5) * 0.45);
        float hasDisc = step(0.62, rnd.y);
        // Random tilted air-filled crazing disc normal
        float phi = rnd.x * 6.2831853;
        vec3 discN = normalize(vec3(cos(phi) * 0.72, sin(phi) * 0.72, 0.68));
        float cosInc = abs(dot(-R_in, discN));
        // Exact TIR jump around 40.49 deg (cosTheta = 0.76): reversed smoothstep converted to (1 - smoothstep)!
        float tirJump = 1.0 - smoothstep(0.62, 0.79, cosInc);
        // Concentric thermal shock rings inside sun spangle disc
        float rings = 0.72 + 0.28 * sin(distD * 58.0);
        float discMask = (1.0 - smoothstep(spRad * 0.72, spRad, distD)) * hasDisc;
        internalFlash += vec3(1.65, 1.15, 0.25) * discMask * (0.28 + 1.85 * tirJump) * rings * trans;
      }

      // 3. Butterscotch micro-bubbles & ancient suspended pollen specks
      vec2 bUV = layerUV * (16.0 + float(i) * 1.4) + vec2(float(i) * 7.1);
      vec2 bId = floor(bUV);
      vec2 bF = fract(bUV) - 0.5;
      vec2 bR = hash22(bId + 5.7);
      float bDot = (1.0 - smoothstep(0.03, 0.11, length(bF - (bR - 0.5) * 0.5))) * step(0.84, bR.x);
      internalFlash += vec3(1.25, 0.85, 0.35) * bDot * trans * 0.55;
    }

    // Darken transmitted volume where fossil blocks light (deep parts naturally redden via Beer-Lambert!)
    volumeCol = mix(volumeCol, vec3(0.055, 0.014, 0.003), fossilOcc * 0.82);

    // Subtle natural 1-2mm oxidized dark brown crust near outer rim
    float oxRim = smoothstep(0.62, 0.98, r2);
    volumeCol *= mix(vec3(1.0), vec3(0.42, 0.16, 0.04), oxRim * 0.55);

    // Barre-Brisebois butterscotch subsurface glow cloud
    float cloud = vnoise(p * 5.2 + stepUV * 0.6);
    float sss = pow(clamp(dot(V, -normalize(L + N * 0.35)), 0.0, 1.0), 2.5);
    volumeCol += vec3(0.95, 0.58, 0.08) * cloud * (0.14 + 0.35 * sss) * (1.0 - oxRim * 0.6);

    // Dielectric resin Fresnel (n=1.54 -> F0=0.0452) + studio polish highlight
    float fres = 0.0452 + (1.0 - 0.0452) * pow(max(0.0, 1.0 - NoV), 5.0);
    float spec = pow(max(0.0, dot(N, H)), 170.0) * 1.65;
    float softbox = smoothstep(0.76, 0.96, dot(reflect(-V, N), normalize(vec3(-0.52, 0.68, 0.52)))) * 0.42;

    vec3 amberCol = volumeCol + internalFlash + vec3(1.0, 0.95, 0.85) * (spec + softbox + fres * 0.38);

    // Mode 1: Authentic Baltic Succinite UV 365nm Surface Fluorescence (470-475 nm cyan-green milky glow!)
    if (u_mode == 1) {
      float uvSheen = 0.32 + 0.68 * (1.0 - NoV) + 0.25 * cloud;
      amberCol = amberCol * 0.38 + vec3(0.14, 0.68, 0.62) * uvSheen * (0.65 + 0.45 * NoL);
      amberCol += vec3(0.45, 0.95, 0.90) * (spec * 0.6 + fres * 0.55);
    }

    vec3 fin = mix(bg, amberCol, mask);
    fin = fin / (fin + vec3(0.85));
    outColor = vec4(pow(clamp(fin, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #50 CLOISONNE ENAMEL / PHAP LAM (CONCAVE MENISCUS 23.6 DEG + PAILLON FOIL)
  // --------------------------------------------------------------------------
  const CLOISONNE_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Cloisonne Translucent + Paillon Foil, 1 = Phap Lam Hue (Opaque Enamel), 2 = Flat Vector (AI Slop)

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Ornamental Lotus & Arabesque Cloison Wire SDF (returns distance to nearest wire & cell color ID)
  vec3 cloisonField(vec2 p) {
    float r = length(p);
    float a = atan(p.y, p.x);

    // 8-petal Imperial Lotus rosette wires + concentric medallions + outer scrollwork
    float petalR = 0.25 + 0.075 * cos(a * 8.0);
    float innerPetalR = 0.115 + 0.025 * cos(a * 8.0 + 0.3927);
    float outerRingR = 0.42 + 0.028 * cos(a * 16.0);

    float dInner = abs(r - innerPetalR);
    float dPetal = abs(r - petalR);
    float dOuter = abs(r - outerRingR);

    // Radial cloison ribs dividing the 8 petals
    float secA = mod(a + 3.14159265 / 8.0, 3.14159265 / 4.0) - 3.14159265 / 8.0;
    float dRib = abs(sin(secA)) * r;
    // Ribs sit between inner ring and outer petal
    float ribMask = smoothstep(innerPetalR - 0.01, innerPetalR + 0.01, r) * (1.0 - smoothstep(outerRingR - 0.01, outerRingR + 0.01, r));
    dRib = mix(1.0, dRib, ribMask);

    // Secondary scroll circles outside rosette
    vec2 sp = vec2(abs(p.x) - 0.56, p.y);
    float dSide = abs(length(sp) - 0.16);
    float dSideIn = abs(length(sp) - 0.075);

    float dWire = min(min(dInner, dPetal), min(min(dOuter, dRib), min(dSide, dSideIn)));

    // Assign canonical enamel oxide color ID per cell: 0=Cobalt, 1=Turquoise, 2=Cinnabar Ruby
    float cid = 0.0;
    if (r < innerPetalR) cid = 2.0; // Cinnabar Ruby lotus heart
    else if (r < petalR) cid = (mod(floor((a + 3.14159265) / (3.14159265 / 4.0)), 2.0) < 0.5) ? 1.0 : 2.0;
    else if (r < outerRingR) cid = 0.0; // Royal Cobalt halo
    else if (length(sp) < 0.075) cid = 2.0;
    else if (length(sp) < 0.16) cid = 1.0;
    else cid = 0.0;

    return vec3(dWire, cid, r);
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    vec3 cf = cloisonField(p);
    float dWire = cf.x;
    float cid = cf.y;

    // Analytical gradient of wire SDF (points away from nearest cloison wire -> drives 23.6-deg concave meniscus!)
    float eps = 0.002;
    vec2 gradD = normalize(vec2(
      cloisonField(p + vec2(eps, 0.0)).x - cloisonField(p - vec2(eps, 0.0)).x,
      cloisonField(p + vec2(0.0, eps)).x - cloisonField(p - vec2(0.0, eps)).x
    ) + vec2(1e-5));

    const float wireHalfW = 0.0095;
    float wireMask = 1.0 - smoothstep(wireHalfW - 0.002, wireHalfW + 0.002, dWire);
    float dFromWall = max(0.0, dWire - wireHalfW);

    // 3 Canonical Report Enamel Oxide Absorption Coefficients sigma_a (mm^-1):
    // 0: Royal Cobalt (3.60, 1.45, 0.22) | 1: Turquoise (3.10, 0.32, 0.48) | 2: Cinnabar Ruby (0.28, 2.95, 3.85)
    vec3 sigmaA = (cid > 1.5) ? vec3(0.28, 2.95, 3.85)
                : (cid > 0.5) ? vec3(3.10, 0.32, 0.48)
                              : vec3(3.60, 1.45, 0.22);

    vec3 V = normalize(vec3(-p * 0.22, 1.0));
    float sw = u_time * 0.55;
    vec3 L = normalize(vec3(0.55 * cos(sw) + u_ptr.x * 1.15, 0.45 * sin(sw * 0.85) + u_ptr.y * 1.05, 0.72));
    vec3 H = normalize(V + L);

    if (u_mode == 2) {
      // AI Slop: flat 2D stained-glass fill with painted yellow outlines (zero meniscus, zero paillon shimmer!)
      vec3 flatCol = (cid > 1.5) ? vec3(0.84, 0.14, 0.08) : (cid > 0.5) ? vec3(0.12, 0.80, 0.74) : vec3(0.10, 0.38, 0.86);
      vec3 slop = mix(flatCol, vec3(0.86, 0.70, 0.28), wireMask);
      outColor = vec4(slop, 1.0);
      return;
    }

    // 1. Concave Capillary Meniscus Clearcoat Normal:
    // Slope reaches ~23.6 deg (tan = 0.437) right at wire wall and decays exponentially to ~2 deg at cell center!
    float meniscusTilt = 0.44 * exp(-dFromWall * 24.0);
    vec3 N_meniscus = normalize(vec3(gradD * meniscusTilt, 1.0));

    // Glass enamel clearcoat Fresnel (n = 1.52 -> F0 = 0.0426) + bright ring specular hugging every gold wire!
    float NoV_m = clamp(dot(N_meniscus, V), 0.01, 1.0);
    float F_coat = 0.0426 + (1.0 - 0.0426) * pow(max(0.0, 1.0 - NoV_m), 5.0);
    float coatSpec = pow(max(0.0, dot(N_meniscus, H)), 140.0) * 1.75;
    float coatEnv = smoothstep(0.68, 0.95, dot(reflect(-V, N_meniscus), normalize(vec3(-0.45, 0.65, 0.6)))) * 0.55;

    // 2. Round-Trip Beer-Lambert Absorption (thicker near meniscus wall -> deeper saturated rim, bright thin center!)
    float Lrt = 0.40 + 1.05 * exp(-dFromWall * 18.0); // 0.4mm thin center -> 1.45mm thick meniscus edge
    vec3 glazeTrans = exp(-sigmaA * Lrt);

    // 3. Refracted Hammered Paillon Silver/Gold Foil underneath the glass enamel (n = 1.52)
    vec3 refr = refract(-V, N_meniscus, 1.0 / 1.52);
    vec2 paillonUV = p + (refr.xy / max(-refr.z, 0.35)) * 0.024;
    // Hammered foil dimples (high-frequency crushed metallic micro-facets)
    vec2 fCell = floor(paillonUV * 68.0);
    vec2 fRnd = hash22(fCell + 9.3);
    vec3 N_foil = normalize(vec3((fRnd.x - 0.5) * 0.65, (fRnd.y - 0.5) * 0.65, 1.0));
    float foilSpec = pow(max(0.0, dot(N_foil, H)), 24.0) * 1.85 + 0.38 * max(0.0, dot(N_foil, L));
    // Warm gold paillon under Cinnabar Ruby, crisp silver paillon under Cobalt & Turquoise
    vec3 foilMetal = (cid > 1.5) ? vec3(0.98, 0.82, 0.42) : vec3(0.95, 0.96, 0.99);

    // Tiny kiln-fired micro-bubbles suspended at half depth h/2
    vec2 bUV = (p + (refr.xy / max(-refr.z, 0.35)) * 0.012) * 52.0;
    vec2 bR = hash22(floor(bUV) + 4.1);
    float bubble = (1.0 - smoothstep(0.04, 0.14, length(fract(bUV) - 0.5))) * step(0.90, bR.x);

    vec3 enamelCol;
    if (u_mode == 1) {
      // Phap Lam Hue (Opaque pigmented vitreous enamel painted on copper — rich opaque glaze with meniscus sheen!)
      vec3 opaqueBase = exp(-sigmaA * 0.95) * (0.42 + 0.62 * max(0.0, dot(N_meniscus, L)));
      enamelCol = opaqueBase * (1.0 - F_coat) + vec3(0.96, 0.98, 1.0) * (coatSpec + coatEnv * 0.45 + F_coat * 0.38);
    } else {
      // Translucent Cloisonne + Paillon Foil shimmering beneath glass glaze!
      vec3 baseLit = foilMetal * (0.28 + foilSpec) * glazeTrans + vec3(0.85, 0.95, 1.0) * bubble * glazeTrans * 0.45;
      enamelCol = baseLit * (1.0 - F_coat) + vec3(0.97, 0.99, 1.0) * (coatSpec + coatEnv * 0.55 + F_coat * 0.42);
    }

    // 4. Raised Polished Gold/Brass Cloison Wire Dividers (metalness = 1.0, clearcoat = 0.0, rounded top bevel!)
    float wireBevel = clamp(dWire / wireHalfW, 0.0, 1.0);
    vec3 N_wire = normalize(vec3(gradD * wireBevel * 0.55, sqrt(max(0.05, 1.0 - wireBevel * wireBevel * 0.3))));
    float wSpec = pow(max(0.0, dot(N_wire, H)), 64.0) * 1.85;
    float wDiff = 0.32 + 0.68 * max(0.0, dot(N_wire, L));
    // Gold Au (F0=89.13%) for Cloisonne, warm Copper Cu (F0=75.58%) for Phap Lam Hue
    vec3 wireTint = (u_mode == 1) ? vec3(0.92, 0.58, 0.38) : vec3(0.98, 0.80, 0.36);
    vec3 wireCol = wireTint * (wDiff * 0.68 + wSpec * 0.95 + 0.25);

    vec3 col = mix(enamelCol, wireCol, wireMask);
    col = col / (col + vec3(0.85));
    outColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #51 E-INK CARTA EPD (4-BIT GHOSTING / GC16) & THERMAL POS RECEIPT PAPER
  // --------------------------------------------------------------------------
  const EINK_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode;       // 0 = E-Ink Carta 1300 (DU Ghosting / GC16 Flash), 1 = Thermal POS Receipt (Nail Friction Burn!), 2 = Flat CSS B/W (AI Slop)
  uniform int u_page;       // Current page (0 or 1) toggled on click
  uniform float u_flash;    // GC16 full-refresh black/white inversion timer [1..0]
  uniform float u_ghost;    // Residual ghosting strength [0..0.28]
  uniform vec2 u_burnA;     // Recent fast pointer friction segment start (for POS thermal scratch!)
  uniform vec2 u_burnB;     // Recent fast pointer friction segment end
  uniform float u_burnAmt;  // Thermal friction intensity [0..1]

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float sdSeg(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h);
  }

  // Procedural crisp typography & diagram layout for Page 0 (Field Dossier) vs Page 1 (Cartography)
  float renderPageContent(vec2 uv, int page) {
    float ink = 0.0;
    // Top rule + header blocks
    float topRule = (1.0 - smoothstep(0.003, 0.006, abs(uv.y - 0.82))) * step(0.08, uv.x) * step(uv.x, 0.92);
    float botRule = (1.0 - smoothstep(0.003, 0.006, abs(uv.y - 0.14))) * step(0.08, uv.x) * step(uv.x, 0.92);
    ink = max(ink, max(topRule, botRule) * 0.85);

    if (page == 0) {
      // Page 0: Dossier card + shaded botanical/geometric plate (left) + typographic lines (right)
      float box = step(0.09, uv.x) * step(uv.x, 0.42) * step(0.24, uv.y) * step(uv.y, 0.74);
      vec2 cp = (uv - vec2(0.255, 0.49)) * vec2(2.0, 1.0);
      float sphereD = length(cp);
      float sphere = (1.0 - smoothstep(0.19, 0.20, sphereD)) * box;
      // 16-level grayscale shading on sphere to showcase 4-bit microcapsule quantization!
      float shade = clamp(0.18 + 0.82 * max(0.0, dot(normalize(vec3(cp * 4.2, sqrt(max(0.01, 1.0 - min(sphereD * 5.0, 0.99))))), normalize(vec3(-0.5, 0.6, 0.7)))), 0.0, 1.0);
      ink = max(ink, sphere * (1.0 - shade * 0.82));
      float frame = (1.0 - smoothstep(0.003, 0.006, min(min(abs(uv.x - 0.09), abs(uv.x - 0.42)), min(abs(uv.y - 0.24), abs(uv.y - 0.74))))) * box;
      ink = max(ink, frame * 0.9);

      // Right column crisp justified text lines
      if (uv.x > 0.47 && uv.x < 0.91 && uv.y > 0.24 && uv.y < 0.75) {
        float row = floor((0.75 - uv.y) * 18.0);
        float ry = fract((0.75 - uv.y) * 18.0);
        float lineEnd = 0.76 + 0.14 * hash21(vec2(row, 3.1));
        float isTitle = step(row, 1.5);
        float wordGap = step(0.14, hash21(vec2(floor(uv.x * (isTitle > 0.5 ? 24.0 : 46.0)), row + 1.0)));
        float bar = step(0.22, ry) * step(ry, isTitle > 0.5 ? 0.76 : 0.62) * step(uv.x, lineEnd) * wordGap;
        ink = max(ink, bar * (isTitle > 0.5 ? 0.95 : 0.78));
      }
    } else {
      // Page 1: Cartographic Contour Map & Telemetry Bars (creates super obvious ghosting contrast!)
      vec2 mp = (uv - vec2(0.50, 0.48)) * vec2(1.9, 1.0);
      float topo = sin(mp.x * 7.5 + sin(mp.y * 6.0) * 1.4) + cos(mp.y * 8.5 - mp.x * 3.0);
      float contour = 1.0 - smoothstep(0.04, 0.11, abs(fract(topo * 1.4) - 0.5));
      float mapWin = step(0.10, uv.x) * step(uv.x, 0.90) * step(0.20, uv.y) * step(uv.y, 0.76);
      ink = max(ink, contour * mapWin * 0.85);
      // Bold compass crosshair & station diamond
      float crossH = (1.0 - smoothstep(0.002, 0.005, abs(uv.y - 0.48))) * mapWin * 0.55;
      float crossV = (1.0 - smoothstep(0.002, 0.005, abs(uv.x - 0.50))) * mapWin * 0.55;
      float diamond = 1.0 - smoothstep(0.075, 0.085, abs(mp.x) + abs(mp.y));
      ink = max(ink, max(max(crossH, crossV), diamond * 0.92));
    }
    return clamp(ink, 0.0, 1.0);
  }

  void main() {
    vec2 uv = v_uv;
    float curInk = renderPageContent(uv, u_page);
    float prevInk = renderPageContent(uv, 1 - u_page);

    if (u_mode == 2) {
      // AI Slop: sterile pure #FFFFFF / #000000 CSS monochrome (unrealistic 100% reflectance, zero ghosting!)
      vec3 slop = mix(vec3(1.0), vec3(0.0), step(0.45, curInk));
      outColor = vec4(slop, 1.0);
      return;
    }

    vec3 L = normalize(vec3(0.45 + u_ptr.x * 0.9, 0.55 + u_ptr.y * 0.85, 0.85));
    vec3 V = normalize(vec3(-(uv - 0.5) * 0.3, 1.0));
    vec3 H = normalize(V + L);

    if (u_mode == 1) {
      // Direct Thermal POS Receipt Paper (203 DPI + Vertical Printhead Banding + Bekk Glossy Clearcoat + Interactive Nail Friction Burn!)
      vec2 dpiUv = floor(uv * vec2(230.0, 110.0)) / vec2(230.0, 110.0);
      float posInk = renderPageContent(dpiUv, u_page);

      // Vertical printhead heating-element resistance banding (fixed along X!)
      float headBand = 0.86 + 0.14 * hash21(vec2(floor(uv.x * 230.0), 7.3));
      // Thermal UV aging fade gradient toward top/edges
      float uvFade = smoothstep(0.0, 0.95, uv.y) * 0.25 + 0.12;
      float burnedInk = clamp(posInk * headBand * (1.0 - uvFade * 0.35), 0.0, 1.0);

      // Interactive Nail Friction Thermal Burn (>60 deg C leuco dye darkening!)
      float dScratch = sdSeg(uv, u_burnA, u_burnB);
      float scratchBurn = (1.0 - smoothstep(0.008, 0.026, dScratch)) * u_burnAmt * (0.75 + 0.25 * hash21(floor(gl_FragCoord.xy)));
      burnedInk = max(burnedInk, scratchBurn * 0.92);

      // Subtle receipt paper curl shading along edges (48-55 gsm thin thermal roll)
      float curl = pow(abs(uv.x - 0.5) * 2.0, 2.2);
      vec3 N_pos = normalize(vec3((uv.x - 0.5) * 0.35, 0.0, 1.0));
      float NoL = clamp(dot(N_pos, L), 0.0, 1.0);
      // High Bekk smoothness clearcoat (clearcoat = 0.28, roughness = 0.38 -> distinct satin sheen on thermal side!)
      float bekkSheen = pow(max(0.0, dot(N_pos, H)), 26.0) * 0.34;

      vec3 paperCol = mix(vec3(0.89, 0.89, 0.87), vec3(0.81, 0.80, 0.76), curl * 0.45 + uvFade * 0.25);
      vec3 leucoInk = vec3(0.11, 0.115, 0.13); // Aged thermal dark charcoal
      vec3 col = mix(paperCol, leucoInk, burnedInk) * (0.76 + 0.28 * NoL) + vec3(bekkSheen);

      // Serrated receipt tear teeth along top edge
      float teeth = step(0.968 + 0.014 * abs(fract(uv.x * 36.0) - 0.5), uv.y);
      col = mix(col, vec3(0.09, 0.095, 0.11), teeth);

      outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      return;
    }

    // Mode 0: E-Ink Carta 1300 EPD (300 PPI Microcapsules, 4-bit 16 Gray, EON Matte r=0.85, DU Ghosting & GC16 Flash!)
    // Combine current page + residual DU waveform ghosting from previous page
    float combined = clamp(curInk + prevInk * u_ghost * (1.0 - curInk * 0.7), 0.0, 1.0);

    // GC16 Full-Refresh black-white polarity inversion flash wave
    if (u_flash > 0.02) {
      float invPhase = sin(u_flash * 9.4247); // Brief crisp black -> white clearing pulse
      combined = invPhase > 0.0 ? (1.0 - combined) : combined * 0.15;
    }

    // Electrophoretic microcapsule speckle (TiO2 / Carbon Black clustering) + 4-bit (16-level) quantization
    float capsule = (hash21(floor(gl_FragCoord.xy * 1.15)) - 0.5) * 0.085;
    float q4bit = floor(clamp(combined + capsule, 0.0, 1.0) * 15.0 + 0.5) / 15.0;

    // Report calibrated Carta palette: Warm Matte Paper #E6E2D8 (0.902, 0.886, 0.847) -> Carbon Ink #232528 (0.137, 0.145, 0.157)
    vec3 cartaWhite = vec3(0.902, 0.886, 0.847);
    vec3 cartaBlack = vec3(0.137, 0.145, 0.157);
    vec3 albedo = mix(cartaWhite, cartaBlack, q4bit);

    // EON-like matte diffuse flattening (anti-glare top film, near-zero glossy highlight!)
    float NoL = clamp(dot(vec3(0.0, 0.0, 1.0), L), 0.0, 1.0);
    float eonFlat = 0.72 + 0.28 * pow(NoL, 0.65);
    float agFilmSheen = pow(max(0.0, dot(vec3(0.0, 0.0, 1.0), H)), 8.0) * 0.04;
    vec3 col = albedo * eonFlat + vec3(agFilmSheen);

    // Recessed bezel shadow around EPD panel
    vec2 bd = min(uv, 1.0 - uv);
    float bezelShadow = smoothstep(0.0, 0.032, min(bd.x, bd.y));
    col *= (0.86 + 0.14 * bezelShadow);

    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #52 MOLTEN WAX SEAL, 600GSM DEBOSSED LETTERPRESS & HOT-FOIL STAMPING
  // --------------------------------------------------------------------------
  const WAX_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Venetian Crimson Wax + Letterpress + Foil, 1 = Forest Green Wax + Gold Foil, 2 = Flat Sticker (AI Slop)

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  // Organic molten wax seal heightfield (asymmetric squeeze-out overflow rim + recessed stamped royal star crest)
  float waxHeight(vec2 p, out float inRim, out float inCrest) {
    float r = length(p);
    float a = atan(p.y, p.x);
    // Low-order organic harmonics for molten poured puddle perimeter
    float outerR = 0.285 + 0.022 * sin(a * 3.0 + 0.5) + 0.015 * cos(a * 5.0 - 1.2) + 0.008 * sin(a * 7.0 + 2.1);
    float innerR = 0.195;

    float puddle = 1.0 - smoothstep(outerR - 0.025, outerR + 0.010, r);
    // Thickened molten squeeze-out overflow torus rim around brass stamp edge!
    float rimMid = mix(innerR, outerR, 0.54);
    float rimDist = abs(r - rimMid) / max(0.025, (outerR - innerR) * 0.55);
    float rimBulge = exp(-rimDist * rimDist * 2.2) * puddle;
    inRim = clamp(rimBulge, 0.0, 1.0);

    // Recessed stamped basin with raised 8-point royal compass star crest
    float basin = (1.0 - smoothstep(innerR - 0.012, innerR + 0.012, r));
    float starR = 0.068 + 0.056 * pow(max(0.0, cos(a * 4.0)), 2.0);
    float starCrest = (1.0 - smoothstep(starR - 0.010, starR + 0.008, r)) * basin;
    float centerDot = (1.0 - smoothstep(0.024, 0.032, r)) * basin;
    float ringBead = (1.0 - smoothstep(0.008, 0.014, abs(r - 0.162))) * basin;
    inCrest = clamp(max(max(starCrest, centerDot), ringBead), 0.0, 1.0);

    float h = puddle * 0.42 + rimBulge * 0.48 - basin * 0.16 + inCrest * 0.24;
    // Tiny cooling wax micro-dimples on outer rim
    h -= vnoise(p * 42.0) * 0.015 * rimBulge;
    return max(0.0, h);
  }

  // Debossed 600gsm letterpress border & royal invitation frame SDF (negative = inside recessed impression)
  float letterpressSDF(vec2 p, vec2 asp) {
    vec2 box = abs(p) - (asp * 0.42);
    float outerRect = abs(max(box.x, box.y)) - 0.008;
    vec2 box2 = abs(p) - (asp * 0.385);
    float innerRect = abs(max(box2.x, box2.y)) - 0.004;
    // Corner hot-foil diamond accents
    vec2 cornerP = abs(p) - (asp * 0.385);
    float cornerDia = (abs(cornerP.x) + abs(cornerP.y)) - 0.028;
    return min(min(outerRect, innerRect), cornerDia);
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    float sw = u_time * 0.50;
    vec3 L = normalize(vec3(0.62 * cos(sw) + u_ptr.x * 1.1, 0.52 * sin(sw * 0.8) + u_ptr.y * 1.05, 0.58));
    vec3 V = normalize(vec3(-p * 0.20, 1.0));
    vec3 H = normalize(V + L);

    float inRim = 0.0, inCrest = 0.0;
    float wH = waxHeight(p, inRim, inCrest);
    float waxMask = smoothstep(0.04, 0.11, wH);

    if (u_mode == 2) {
      // AI Slop: flat red circle sticker with CSS shadow on sterile cream rectangle (no squeeze rim, no SSS, no cotton fiber!)
      float d = length(p);
      float circ = 1.0 - smoothstep(0.26, 0.27, d);
      float sh = (1.0 - smoothstep(0.25, 0.31, length(p - vec2(0.02, -0.02)))) * 0.35;
      vec3 slop = mix(vec3(0.96, 0.94, 0.90) * (1.0 - sh), vec3(0.75, 0.12, 0.12), circ);
      outColor = vec4(slop, 1.0);
      return;
    }

    // 1. 600 gsm Cotton Rag Paper (#F7F4EC) + Debossed Letterpress Pillowing + Hot-Foil Stamping!
    float f1 = vnoise(vec2(p.x * 170.0, p.y * 45.0));
    float f2 = vnoise(vec2(p.x * 45.0, p.y * 170.0));
    float cottonH = (f1 * 0.5 + f2 * 0.5);

    float lpD = letterpressSDF(p, asp);
    float eps = 0.0025;
    float lpDX = letterpressSDF(p + vec2(eps, 0.0), asp) - lpD;
    float lpDY = letterpressSDF(p + vec2(0.0, eps), asp) - lpD;

    // Debossed cavity + soft outer pillowing ridge around recessed impression
    float debossMask = 1.0 - smoothstep(-0.003, 0.003, lpD);
    float pillowRidge = exp(-pow(abs(lpD - 0.009) / 0.007, 2.0)) * 0.35;
    // Hot-foil stamping on inner rule & corner diamonds (flattens 85% of cotton fiber normal!)
    vec2 box2 = abs(p) - (asp * 0.385);
    float foilMask = 1.0 - smoothstep(-0.003, 0.004, min(abs(max(box2.x, box2.y)) - 0.004, (abs(box2.x) + abs(box2.y)) - 0.028));

    float fiberAmp = mix(0.18, 0.025, foilMask); // Heat + 5-ton pressure flattens cotton fibers under foil!
    vec3 N_cotton = normalize(vec3(
      (f1 - 0.5) * fiberAmp - (lpDX / eps) * (debossMask * 0.35 - pillowRidge * 0.25),
      (f2 - 0.5) * fiberAmp - (lpDY / eps) * (debossMask * 0.35 - pillowRidge * 0.25),
      1.0
    ));

    // EON-like matte cotton rag diffuse (#F7F4EC)
    float NoL_p = clamp(dot(N_cotton, L), 0.0, 1.0);
    float cavityAO = 1.0 - debossMask * 0.24;
    // Viscous letterpress ink-squeeze dark edge along outer debossed border
    float inkSqueeze = (1.0 - smoothstep(0.0, 0.0035, abs(lpD))) * (1.0 - foilMask);
    vec3 paperCol = vec3(0.955, 0.935, 0.895) * (0.72 + 0.30 * pow(NoL_p, 0.72)) * cavityAO;
    paperCol = mix(paperCol, vec3(0.24, 0.20, 0.18), debossMask * (1.0 - foilMask) * (0.48 + 0.35 * inkSqueeze));

    // Metallic Hot-Foil Gold Stamping (metalness=1.0, roughness=0.11, AA T=0.10, >85% mirror reflectance!)
    float foilMicro = 0.88 + 0.12 * vnoise(p * 260.0);
    float foilSpec = pow(max(0.0, dot(N_cotton, H)), 72.0) * 1.95;
    vec3 foilGold = vec3(0.98, 0.79, 0.34) * foilMicro * (0.45 + 0.65 * NoL_p + foilSpec);
    paperCol = mix(paperCol, foilGold, foilMask);

    // Contact shadow cast by thick 3D molten wax seal onto 600gsm cotton paper
    float shR, shC;
    float wShadow = waxHeight(p - L.xy * 0.032, shR, shC);
    float castShadow = smoothstep(0.05, 0.45, wShadow) * (1.0 - waxMask);
    paperCol *= (1.0 - castShadow * 0.52);

    if (waxMask < 0.001) {
      outColor = vec4(clamp(paperCol, 0.0, 1.0), 1.0);
      return;
    }

    // 2. 3D Molten Sealing Wax (Shellac + Venice Turpentine + Beeswax, n=1.48 -> F0=3.75%)
    float dummyR, dummyC;
    float hX = waxHeight(p + vec2(eps, 0.0), dummyR, dummyC);
    float hY = waxHeight(p + vec2(0.0, eps), dummyR, dummyC);
    vec3 N_wax = normalize(vec3((wH - hX) / eps * 0.068, (wH - hY) / eps * 0.068, 1.0));

    float NoL_w = clamp(dot(N_wax, L), 0.0, 1.0);
    float NoV_w = clamp(dot(N_wax, V), 0.01, 1.0);
    // Dual Roughness: glossy brass-stamped center (roughness 0.18 -> exp 130) vs satin overflow rim (roughness 0.34 -> exp 36)!
    float specExp = mix(130.0, 36.0, inRim);
    float fresWax = 0.0375 + (1.0 - 0.0375) * pow(max(0.0, 1.0 - NoV_w), 5.0);
    float specWax = pow(max(0.0, dot(N_wax, H)), specExp) * mix(1.35, 0.68, inRim);

    // Report Venetian Crimson (#8B1A1A linear) vs Forest Green Wax (#1B4332 linear)
    vec3 waxAlbedo = (u_mode == 1) ? vec3(0.012, 0.058, 0.032) : vec3(0.255, 0.012, 0.012);
    vec3 waxSssTint = (u_mode == 1) ? vec3(0.08, 0.36, 0.20) : vec3(0.88, 0.12, 0.06);

    // Barre-Brisebois Shallow Waxy Subsurface Scattering (fLTDistortion=0.35, iLTPower=3.0) glowing on raised crest & rim!
    vec3 ltLight = normalize(L + N_wax * 0.35);
    float sss = pow(clamp(dot(V, -ltLight), 0.0, 1.0), 3.0) * 0.85;
    float thinEdge = clamp(inCrest * 0.85 + inRim * 0.45 + (1.0 - NoV_w) * 0.5, 0.0, 1.0);
    float wrapDiff = clamp((dot(N_wax, L) + 0.32) / 1.32, 0.0, 1.0);

    vec3 waxCol = waxAlbedo * (0.28 + 0.95 * wrapDiff)
                + waxSssTint * (sss * 0.65 + wrapDiff * 0.24) * thinEdge
                + vec3(1.0, 0.94, 0.88) * (specWax + fresWax * 0.48);

    // Optional gold highlight rub on raised royal star crest in Mode 1
    if (u_mode == 1) {
      float crestGold = smoothstep(0.65, 0.95, inCrest) * 0.55;
      waxCol = mix(waxCol, foilGold * 0.92, crestGold);
    }

    vec3 fin = mix(paperCol, waxCol, waxMask);
    fin = fin / (fin + vec3(0.85));
    outColor = vec4(pow(clamp(fin, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // Shared WebGL2 Quad Runner Helper
  // --------------------------------------------------------------------------
  function createQuadRunner(canvas, fragSrc) {
    const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
    if (!gl) return null;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('[Wave6 Shader]', gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, QUAD_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('[Wave6 Program]', gl.getProgramInfoLog(prog));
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
    switch (id) {
      case 'damascus':
        return `
          <div id="damascus-wrap" class="relative h-48 overflow-hidden bg-[#121418] select-none cursor-crosshair">
            <canvas id="damascus-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-black/75 text-amber-200 text-[10px] font-mono border border-amber-400/35">ANISO GGX · GUILLOCHÉ · 15N20/1095</span>
              <button id="damascus-mode-btn" type="button" class="pointer-events-auto px-2.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">Guilloché + Phay tròn</button>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-white/85 pointer-events-none">Xoay đèn bằng chuột · Quan sát vệt cánh bướm dị hướng &amp; gờ khắc axit</div>
          </div>`;

      case 'amberresin':
        return `
          <div id="amber-wrap" class="relative h-48 overflow-hidden bg-[#120A05] select-none cursor-crosshair">
            <canvas id="amber-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-black/75 text-amber-300 text-[10px] font-mono border border-amber-400/35">BALTIC n=1.54 · 12-LAYER · TIR 40.5°</span>
              <button id="amber-mode-btn" type="button" class="pointer-events-auto px-2.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">Hổ phách + Sun Spangle</button>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-white/85 pointer-events-none">Nghiêng chuột soi hóa thạch dương xỉ &amp; đĩa rạn Sun Spangle lóe vàng</div>
          </div>`;

      case 'cloisonne':
        return `
          <div id="cloisonne-wrap" class="relative h-48 overflow-hidden bg-[#081A38] select-none cursor-crosshair">
            <canvas id="cloisonne-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-black/75 text-cyan-200 text-[10px] font-mono border border-cyan-400/35">MENISCUS 23.6° · PAILLON · n=1.52</span>
              <button id="cloisonne-mode-btn" type="button" class="pointer-events-auto px-2.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">Pháp Lam Paillon</button>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-white/85 pointer-events-none">Quét đèn soi vòng sáng mặt khum ôm dây vàng &amp; lá bạc dập đáy men</div>
          </div>`;

      case 'einkpos':
        return `
          <div id="einkpos-wrap" class="relative h-48 overflow-hidden bg-[#E6E2D8] select-none cursor-pointer">
            <canvas id="einkpos-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-[#232528]/90 text-[#E6E2D8] text-[10px] font-mono border border-white/20">E-INK CARTA 4-BIT · POS 203 DPI</span>
              <div class="flex items-center gap-1 pointer-events-auto">
                <button id="einkpos-refresh-btn" type="button" class="px-2 py-0.5 rounded bg-[#232528]/90 text-amber-200 text-[10px] font-mono border border-amber-300/35 hover:bg-black cursor-pointer" title="Làm tươi toàn phần xóa bóng ma">GC16 Flash</button>
                <button id="einkpos-mode-btn" type="button" class="px-2.5 py-0.5 rounded bg-[#232528]/90 text-white text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">E-Ink Carta</button>
              </div>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-[#232528] bg-[#E6E2D8]/90 px-1.5 py-0.5 rounded pointer-events-none">Bấm để lật trang (bóng ma DU) · Ở chế độ POS, kéo nhanh để cào cháy nhiệt!</div>
          </div>`;

      case 'waxseal':
        return `
          <div id="wax-wrap" class="relative h-48 overflow-hidden bg-[#F7F4EC] select-none cursor-crosshair">
            <canvas id="wax-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-[#2A1412]/85 text-[#F7F4EC] text-[10px] font-mono border border-amber-400/35">WAX SSS · 600GSM LETTERPRESS · FOIL</span>
              <button id="wax-mode-btn" type="button" class="pointer-events-auto px-2.5 py-0.5 rounded bg-[#2A1412]/90 text-white text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">Sáp Đỏ Son + Ép Kim</button>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-[#2A1412] bg-[#F7F4EC]/90 px-1.5 py-0.5 rounded pointer-events-none">Rê đèn xiên soi gờ sáp tràn SSS, rãnh giấy cotton 600gsm &amp; ép kim vàng</div>
          </div>`;

      default:
        return '';
    }
  }

  function mountAll() {
    const Pool = window.Vault.GpuPool;
    if (!Pool) return;

    const st = {
      damascus:  { px: 0.15, py: 0.10, mode: 0 },
      amber:     { px: 0.14, py: 0.08, mode: 0 },
      cloisonne: { px: 0.12, py: 0.08, mode: 0 },
      eink:      { px: 0.10, py: 0.10, mode: 0, page: 0, flash: 0.0, ghost: 0.22, bx0: 0.25, by0: 0.5, bx1: 0.65, by1: 0.56, burn: 0.0, dragging: false },
      wax:       { px: 0.16, py: 0.12, mode: 0 }
    };

    const bindPtr = (wrapId, target) => {
      const el = document.getElementById(wrapId);
      el?.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        target.px = (((e.clientX - r.left) / Math.max(1, r.width)) - 0.5) * 1.4;
        target.py = -(((e.clientY - r.top) / Math.max(1, r.height)) - 0.5) * 1.4;
      });
    };

    // #48 Anisotropic Brushed Metal, Guilloche & Damascus
    const cDam = document.getElementById('damascus-canvas');
    if (cDam && !cDam.dataset.bound) {
      cDam.dataset.bound = '1';
      Pool.register('w6-damascus', cDam, {
        mount: (cv) => createQuadRunner(cv, DAMASCUS_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.damascus.px, st.damascus.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.damascus.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      bindPtr('damascus-wrap', st.damascus);
      const damLabels = ['Guilloché + Phay tròn', 'Damascus 15N20/1095', 'Gradient phẳng (AI)'];
      document.getElementById('damascus-mode-btn')?.addEventListener('click', (e) => {
        st.damascus.mode = (st.damascus.mode + 1) % 3;
        e.currentTarget.textContent = damLabels[st.damascus.mode];
        playSfx('chime');
      });
    }

    // #49 Volumetric Baltic Amber
    const cAmb = document.getElementById('amber-canvas');
    if (cAmb && !cAmb.dataset.bound) {
      cAmb.dataset.bound = '1';
      Pool.register('w6-amber', cAmb, {
        mount: (cv) => createQuadRunner(cv, AMBER_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.amber.px, st.amber.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.amber.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      bindPtr('amber-wrap', st.amber);
      const ambLabels = ['Hổ phách + Sun Spangle', 'Đèn UV 365nm (475nm)', 'Nhựa cam (AI Slop)'];
      document.getElementById('amber-mode-btn')?.addEventListener('click', (e) => {
        st.amber.mode = (st.amber.mode + 1) % 3;
        e.currentTarget.textContent = ambLabels[st.amber.mode];
        playSfx('chime');
      });
    }

    // #50 Cloisonne Enamel / Phap Lam
    const cClo = document.getElementById('cloisonne-canvas');
    if (cClo && !cClo.dataset.bound) {
      cClo.dataset.bound = '1';
      Pool.register('w6-cloisonne', cClo, {
        mount: (cv) => createQuadRunner(cv, CLOISONNE_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.cloisonne.px, st.cloisonne.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.cloisonne.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      bindPtr('cloisonne-wrap', st.cloisonne);
      const cloLabels = ['Pháp Lam Paillon', 'Pháp Lam Huế (Men đục)', 'Kính phẳng (AI Slop)'];
      document.getElementById('cloisonne-mode-btn')?.addEventListener('click', (e) => {
        st.cloisonne.mode = (st.cloisonne.mode + 1) % 3;
        e.currentTarget.textContent = cloLabels[st.cloisonne.mode];
        playSfx('chime');
      });
    }

    // #51 E-Ink Carta EPD & Thermal POS Receipt
    const cEink = document.getElementById('einkpos-canvas');
    if (cEink && !cEink.dataset.bound) {
      cEink.dataset.bound = '1';
      Pool.register('w6-eink', cEink, {
        mount: (cv) => createQuadRunner(cv, EINK_FRAG),
        render: ({ gl, prog }, sec) => {
          st.eink.flash = Math.max(0.0, st.eink.flash - 0.045);
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.eink.px, st.eink.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.eink.mode);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_page'), st.eink.page);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_flash'), st.eink.flash);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_ghost'), st.eink.ghost);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_burnA'), st.eink.bx0, st.eink.by0);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_burnB'), st.eink.bx1, st.eink.by1);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_burnAmt'), st.eink.burn);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const eWrap = document.getElementById('einkpos-wrap');
      eWrap?.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        const r = eWrap.getBoundingClientRect();
        const ux = (e.clientX - r.left) / Math.max(1, r.width);
        const uy = 1.0 - (e.clientY - r.top) / Math.max(1, r.height);
        if (st.eink.mode === 1) {
          st.eink.dragging = true;
          st.eink.bx0 = ux; st.eink.by0 = uy;
          st.eink.bx1 = ux + 0.01; st.eink.by1 = uy;
          st.eink.burn = 1.0;
          playSfx('paper');
        } else {
          // DU Partial Update page flip -> leaves authentic electrophoretic ghosting!
          st.eink.page = 1 - st.eink.page;
          st.eink.ghost = 0.25;
          playSfx('mech');
        }
      });
      eWrap?.addEventListener('pointermove', (e) => {
        const r = eWrap.getBoundingClientRect();
        const ux = (e.clientX - r.left) / Math.max(1, r.width);
        const uy = 1.0 - (e.clientY - r.top) / Math.max(1, r.height);
        st.eink.px = (ux - 0.5) * 1.4;
        st.eink.py = (uy - 0.5) * 1.4;
        if (st.eink.mode === 1 && st.eink.dragging) {
          st.eink.bx1 = ux; st.eink.by1 = uy;
          st.eink.burn = 1.0;
        }
      });
      window.addEventListener('pointerup', () => { st.eink.dragging = false; });

      document.getElementById('einkpos-refresh-btn')?.addEventListener('click', () => {
        st.eink.flash = 1.0;
        st.eink.ghost = 0.0;
        st.eink.burn = 0.0;
        playSfx('stamp');
      });
      const einkLabels = ['E-Ink Carta', 'Giấy In Nhiệt POS', 'CSS Đen/Trắng (AI)'];
      document.getElementById('einkpos-mode-btn')?.addEventListener('click', (e) => {
        st.eink.mode = (st.eink.mode + 1) % 3;
        e.currentTarget.textContent = einkLabels[st.eink.mode];
        if (st.eink.mode === 1) st.eink.burn = 0.85;
        playSfx('mech');
      });
    }

    // #52 Molten Wax Seal, Letterpress 600gsm & Hot-Foil
    const cWax = document.getElementById('wax-canvas');
    if (cWax && !cWax.dataset.bound) {
      cWax.dataset.bound = '1';
      Pool.register('w6-wax', cWax, {
        mount: (cv) => createQuadRunner(cv, WAX_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.wax.px, st.wax.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.wax.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      bindPtr('wax-wrap', st.wax);
      const waxLabels = ['Sáp Đỏ Son + Ép Kim', 'Sáp Xanh Rừng + Nhũ', 'Sticker phẳng (AI)'];
      document.getElementById('wax-mode-btn')?.addEventListener('click', (e) => {
        st.wax.mode = (st.wax.mode + 1) % 3;
        e.currentTarget.textContent = waxLabels[st.wax.mode];
        playSfx('stamp');
      });
    }
  }

  function getShaderSource(id) {
    const map = {
      damascus: DAMASCUS_FRAG,
      amberresin: AMBER_FRAG,
      cloisonne: CLOISONNE_FRAG,
      einkpos: EINK_FRAG,
      waxseal: WAX_FRAG
    };
    return map[id] ? { vert: QUAD_VERT, frag: map[id] } : null;
  }

  return { getStageMarkup, mountAll, getShaderSource };
})();
