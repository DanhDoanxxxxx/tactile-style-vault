// ============================================================================
// TACTILE STYLE VAULT — Wave 5 Research-Authentic GPU Shaders (#43-#47)
// Upgraded directly from "5 Phong Cách Shader WebGPU" Deep Research Report (2026):
//   #43 Dichroic Prism (Wyman-Sloan-Shirley 7-Band Cauchy N-SF11/CZ + Exact TIR + Super-Gaussian R+T=1 Blue-Shift)
//   #44 Black Opal & Nacre (3-Layer 3D Refracted Voronoi Bragg-Snell n=1.45 + JCGT Eq.2 XYZ + Akoya Nacre 360nm)
//   #45 Kinetic Sand (Asymmetric 14.5/33-deg + EON JCGT 2025 Diffuse + Deliot-Belcour 2023 Binomial Glint BRDF)
//   #46 Ukiyo-e / Mokuhanga (Beer-Lambert Subtractive Edo Pigments + Independent Kento + Yamazakura Mokume + Baren)
//   #47 Deep Glacial Ice (Warren & Brandt 2008 Beer-Lambert + 6-Layer Snell n=1.309 + 6-Fold 60-deg Dendritic Frost)
// Strict GLSL ES 3.00 compliance: precision highp float/int, zero pow(neg), zero reversed smoothstep!
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.Engines = window.Vault.Engines || {};

window.Vault.Engines.ShadersWave5 = (() => {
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
  // #43 DICHROIC PRISM & OPTICAL CRYSTAL DISPERSION (CAUCHY 7-BAND + R+T=1)
  // --------------------------------------------------------------------------
  const DICHROIC_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Dichroic N-SF11 (620nm Red/Cyan), 1 = Cubic Zirconia Fire (nd=2.1585, Vd=33.48), 2 = Flat RGB (AI Slop)

  // Wyman, Sloan & Shirley (2013) normalized 7-band Linear sRGB spectral weights (sum = 1,1,1)
  const float LAMBDA_NM[7] = float[7](420.0, 460.0, 500.0, 540.0, 580.0, 620.0, 660.0);
  const vec3 SPECTRAL_W[7] = vec3[7](
    vec3(0.0194, 0.0000, 0.2924),
    vec3(0.0108, 0.0000, 0.6516),
    vec3(0.0000, 0.2340, 0.0560),
    vec3(0.0000, 0.5211, 0.0000),
    vec3(0.3967, 0.2449, 0.0000),
    vec3(0.4770, 0.0000, 0.0000),
    vec3(0.0961, 0.0000, 0.0000)
  );

  // Exact unpolarized dielectric Fresnel (returns 1.0 on TIR)
  float fresnelDielectric(float cosThetaI, float etaI, float etaT) {
    float sinThetaI2 = max(0.0, 1.0 - cosThetaI * cosThetaI);
    float sinThetaT2 = (etaI / etaT) * (etaI / etaT) * sinThetaI2;
    if (sinThetaT2 >= 1.0) return 1.0;
    float cosThetaT = sqrt(max(0.0, 1.0 - sinThetaT2));
    float rs = (etaI * cosThetaI - etaT * cosThetaT) / max(1e-5, etaI * cosThetaI + etaT * cosThetaT);
    float rp = (etaT * cosThetaI - etaI * cosThetaT) / max(1e-5, etaT * cosThetaI + etaI * cosThetaT);
    return 0.5 * (rs * rs + rp * rp);
  }

  // Lossless multilayer dichroic reflectance R(lambda, theta) with mandatory blue-shift (n_eff = 1.75)
  float dichroicReflectance(float lamNm, float cosTheta, float lam0, float bw, float nEff) {
    float sin2 = max(0.0, 1.0 - cosTheta * cosTheta);
    float shift = sqrt(max(0.05, 1.0 - sin2 / (nEff * nEff)));
    float lamPeak = lam0 * shift;
    float x = (lamNm - lamPeak) / bw;
    float x2 = x * x;
    return 0.985 * exp(-x2 * x2);
  }

  // A/B Calibration Backdrop: Half-Black (left, reveals reflected Red->Gold->Green) / Half-Light (right, reveals complementary Cyan transmission) + white calibration slit!
  vec3 sampleBench(vec2 p) {
    float split = smoothstep(-0.006, 0.006, p.x);
    vec2 g = abs(fract(p * 6.0 - 0.5) - 0.5) / 0.045;
    float gridLine = 1.0 - min(min(g.x, g.y), 1.0);
    // Crisp high-contrast white dispersion slit bar behind crystal
    float slit = 1.0 - smoothstep(0.018, 0.042, abs(p.y - 0.06 * sin(p.x * 3.0)));
    float diagStrip = 1.0 - smoothstep(0.025, 0.065, abs(p.x * 0.65 + p.y * 0.76 + 0.18));

    vec3 darkHalf = vec3(0.018, 0.022, 0.032) + vec3(0.06, 0.08, 0.11) * gridLine;
    vec3 lightHalf = vec3(0.84, 0.87, 0.91) - vec3(0.10, 0.12, 0.14) * gridLine;
    vec3 col = mix(darkHalf, lightHalf, split);
    col += vec3(1.15, 1.15, 1.18) * (slit * (1.0 - split * 0.72) + diagStrip * 0.45 * (1.0 - split));
    return col;
  }

  // Studio HDR environment for reflections & per-wavelength TIR bounce
  vec3 sampleStudioEnv(vec3 dir) {
    float s1 = smoothstep(0.72, 0.98, dot(dir, normalize(vec3(0.52, 0.72, 0.46))));
    float s2 = smoothstep(0.76, 0.98, dot(dir, normalize(vec3(-0.68, 0.42, 0.60))));
    float rim = smoothstep(0.65, 0.95, abs(dir.y));
    return vec3(0.16, 0.18, 0.22) + vec3(1.45) * s1 + vec3(1.05) * s2 + vec3(0.32) * rim;
  }

  float sdHex(vec2 p, float r) {
    const vec3 k = vec3(-0.8660254, 0.5, 0.57735027);
    p = abs(p);
    p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
    p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
    return length(p) * sign(p.y);
  }

  float prismHeight(vec2 p) {
    float a = u_time * 0.22 + u_ptr.x * 0.95;
    float c = cos(a), s = sin(a);
    vec2 q = mat2(c, -s, s, c) * p;
    float dOuter = sdHex(q, 0.34);
    float dTable = sdHex(q, 0.165);
    float ang = atan(q.y, q.x);
    float bevel = clamp(1.0 - max(0.0, dTable) / 0.175, 0.0, 1.0);
    float star = 0.020 * abs(sin(ang * 3.0)) * smoothstep(0.0, 0.04, dTable);
    return dOuter < 0.0 ? (bevel * 0.26 + star * bevel) : 0.0;
  }

  // AgX-inspired smooth desaturating rolloff (preserves hue on saturated spectral peaks)
  vec3 agxTone(vec3 x) {
    vec3 l = max(vec3(0.0), x);
    float m = max(max(l.r, l.g), l.b);
    vec3 desaturated = mix(l, vec3(m), smoothstep(0.8, 3.2, m) * 0.35);
    return desaturated / (desaturated + vec3(0.85));
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;
    vec3 bench = sampleBench(p);

    float a = u_time * 0.22 + u_ptr.x * 0.95;
    float c = cos(a), s = sin(a);
    vec2 q = mat2(c, -s, s, c) * p;
    float dOuter = sdHex(q, 0.34);
    float mask = 1.0 - smoothstep(-0.004, 0.004, dOuter);

    // Dispersed 7-band caustic fan cast onto bench outside prism
    vec2 beamDir = normalize(vec2(-0.84, -0.32) + u_ptr * 0.28);
    float along = dot(p, beamDir);
    float across = dot(p, vec2(-beamDir.y, beamDir.x));
    vec3 causticFan = vec3(0.0);
    if (along > 0.16 && u_mode != 2) {
      float spread = (u_mode == 1 ? 0.16 : 0.12) * (along - 0.08);
      for (int i = 0; i < 7; i++) {
        float t = float(i) / 6.0;
        float offset = (t - 0.5) * spread * 1.8;
        float w = 0.022 + along * 0.05;
        float distNorm = (across - offset) / w;
        float band = exp(-distNorm * distNorm) * smoothstep(0.16, 0.36, along) * (1.0 - smoothstep(0.55, 1.05, along));
        causticFan += SPECTRAL_W[i] * band * 0.55;
      }
    }

    if (mask < 0.001) {
      float sh = (1.0 - smoothstep(0.0, 0.11, dOuter)) * 0.36;
      vec3 bgOut = bench * (1.0 - sh) + causticFan;
      outColor = vec4(pow(clamp(agxTone(bgOut), 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
      return;
    }

    float eps = 0.0028;
    float hC = prismHeight(p);
    float hX = prismHeight(p + vec2(eps, 0.0));
    float hY = prismHeight(p + vec2(0.0, eps));
    vec3 N = normalize(vec3((hC - hX) / eps * 1.55, (hC - hY) / eps * 1.55, 1.0));
    // Tilt view angle smoothly from 0 deg to ~68 deg with pointer to demonstrate mandatory blue-shift!
    vec3 V = normalize(vec3(-p * 0.25 + u_ptr * 0.85, 0.85));
    vec3 I = -V;
    float NoV = clamp(dot(N, V), 0.02, 1.0);

    if (u_mode == 2) {
      // AI Slop: 3-tap fake RGB chromatic aberration + additive rainbow violating R+T=1!
      vec3 rS = sampleBench(p + N.xy * 0.06 + vec2(0.028, 0.0));
      vec3 gS = sampleBench(p + N.xy * 0.06);
      vec3 bS = sampleBench(p + N.xy * 0.06 - vec2(0.028, 0.0));
      vec3 fakeRb = 0.5 + 0.5 * cos(NoV * 6.0 + vec3(0.0, 2.0, 4.0));
      vec3 slop = vec3(rS.r, gS.g, bS.b) + fakeRb * 0.38;
      vec3 fin = mix(bench, slop, mask);
      outColor = vec4(pow(clamp(fin, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
      return;
    }

    // Analytical Cauchy (A, B) from Fraunhofer (nd, Vd):
    // Mode 0: N-SF11 Dense Flint (nd=1.7847, Vd=25.68, TIR=34.08 deg) + Dichroic Cyan/Red 620nm
    // Mode 1: Cubic Zirconia (nd=2.1585, Vd=33.48, TIR=27.60 deg — maximum spectral fire!)
    float nd = (u_mode == 1) ? 2.1585 : 1.7847;
    float Vd = (u_mode == 1) ? 33.48 : 25.68;
    const float invDiffFC = (1.0 / (0.48613 * 0.48613)) - (1.0 / (0.65627 * 0.65627));
    float cauchyB = (nd - 1.0) / (Vd * invDiffFC);
    float cauchyA = nd - cauchyB / (0.58756 * 0.58756);

    float dichroicMix = (u_mode == 1) ? 0.12 : 0.92;
    float lam0 = 620.0 + 30.0 * sin(u_time * 0.35); // Red reflection (620nm) <-> Cyan transmission
    vec3 envReflBase = sampleStudioEnv(reflect(I, N));

    vec3 accumLinear = vec3(0.0);
    for (int i = 0; i < 7; i++) {
      float lamNm = LAMBDA_NM[i];
      float lamUm = lamNm * 0.001;
      float nLam = cauchyA + cauchyB / (lamUm * lamUm);

      // 1. Entry interface (air -> crystal) & 2. Exit interface with exact per-wavelength TIR!
      vec3 tIn = refract(I, N, 1.0 / nLam);
      vec3 exitN = normalize(mix(-N, vec3(N.xy * 1.4, -0.55), 0.48));
      vec3 tOut = refract(tIn, exitN, nLam);
      bool isTIR = (dot(tOut, tOut) < 0.0001);

      vec3 sampleTrans;
      if (isTIR) {
        sampleTrans = sampleStudioEnv(reflect(tIn, exitN)) * 1.15;
      } else {
        vec2 refractUV = p + (tOut.xy - I.xy) * (0.14 + hC * 0.35);
        vec3 bgSample = sampleBench(refractUV);
        vec3 envSample = sampleStudioEnv(tOut);
        sampleTrans = mix(bgSample, envSample, 0.24);
      }

      // 3. Strict Energy Conservation: R(lam) + T(lam) = 1.0
      float F_diel = fresnelDielectric(NoV, 1.0, nLam);
      float R_dich = dichroicReflectance(lamNm, NoV, lam0, 44.0, 1.75);
      float R_lam = mix(F_diel, clamp(R_dich + F_diel * (1.0 - R_dich), 0.0, 0.995), dichroicMix);
      float T_lam = 1.0 - R_lam;

      accumLinear += (envReflBase * R_lam + sampleTrans * T_lam) * SPECTRAL_W[i];
    }

    // Crisp crystal table & bevel facet specular lines
    vec3 L = normalize(vec3(0.45 + u_ptr.x * 0.5, 0.65 + u_ptr.y * 0.5, 0.85));
    float spec = pow(max(0.0, dot(N, normalize(L + V))), 150.0) * 1.65;
    float edgeLine = (1.0 - smoothstep(0.0, 0.011, abs(sdHex(q, 0.165)))) * 0.32
                   + (1.0 - smoothstep(0.0, 0.013, abs(dOuter + 0.005))) * 0.42;
    accumLinear += vec3(0.95, 0.98, 1.0) * (spec + edgeLine);

    vec3 finCol = mix(bench + causticFan, accumLinear, mask);
    outColor = vec4(pow(clamp(agxTone(finCol), 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #44 BLACK OPAL PLAY-OF-COLOR (3-LAYER 3D BRAGG-SNELL) & AKOYA NACRE
  // --------------------------------------------------------------------------
  const OPAL_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Black Opal Harlequin (N1, Bragg-Snell), 1 = Akoya Nacre (360nm Aragonite), 2 = Disco Slop

  vec3 hash33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // 3D Voronoi for subsurface Harlequin / Pinfire silica crystal domains
  void voronoi3D(vec3 x, float jitter, out vec3 cellHash, out float edgeDist) {
    vec3 n = floor(x);
    vec3 f = fract(x);
    float d1 = 8.0, d2 = 8.0;
    vec3 bestId = vec3(0.0);
    for (int k = -1; k <= 1; k++) {
      for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
          vec3 g = vec3(float(i), float(j), float(k));
          vec3 id = n + g;
          vec3 rnd = hash33(id);
          vec3 r = g + mix(vec3(0.5), rnd, jitter) - f;
          float d = dot(r, r);
          if (d < d1) { d2 = d1; d1 = d; bestId = id; }
          else if (d < d2) { d2 = d; }
        }
      }
    }
    cellHash = hash33(bestId + 17.13);
    edgeDist = sqrt(d2) - sqrt(d1);
  }

  // Wyman, Sloan & Shirley (2013) JCGT Eq. 2 analytic CIE 1931 XYZ -> Linear sRGB
  vec3 wavelengthToLinearRGB(float lamNm) {
    if (lamNm < 380.0 || lamNm > 710.0) return vec3(0.0);
    float t1 = (lamNm - 595.8) / 33.33;
    float t2 = (lamNm - 446.8) / 19.44;
    float x = 1.065 * exp(-0.5 * t1 * t1) + 0.366 * exp(-0.5 * t2 * t2);
    float ty = (log(lamNm) - log(556.3)) / 0.075;
    float y = 1.014 * exp(-0.5 * ty * ty);
    float tz = (log(lamNm) - log(449.8)) / 0.051;
    float z = 1.839 * exp(-0.5 * tz * tz);
    mat3 xyzToSrgb = mat3(
       3.2404542, -0.9692660,  0.0556434,
      -1.5371385,  1.8760108, -0.2040259,
      -0.4985314,  0.0415560,  1.0572252
    );
    return max(xyzToSrgb * vec3(x, y, z), vec3(0.0));
  }

  vec3 agxTone(vec3 x) {
    vec3 l = max(vec3(0.0), x);
    float m = max(max(l.r, l.g), l.b);
    vec3 desat = mix(l, vec3(m), smoothstep(0.9, 3.4, m) * 0.30);
    return desat / (desat + vec3(0.85));
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;
    vec2 q = p / vec2(0.56, 0.38);
    float r2 = dot(q, q);
    float gemMask = 1.0 - smoothstep(0.96, 1.01, r2);

    float vGrain = hash21(floor(gl_FragCoord.xy * 0.7)) * 0.02;
    vec3 velvet = vec3(0.025, 0.028, 0.038) * (1.0 - 0.42 * length(p)) + vGrain;

    if (gemMask < 0.001) {
      vec2 ps = (p - vec2(0.025, -0.035)) / vec2(0.58, 0.40);
      float sh = (1.0 - smoothstep(0.95, 1.38, dot(ps, ps))) * 0.65;
      outColor = vec4(pow(max(vec3(0.0), velvet * (1.0 - sh)), vec3(1.0 / 2.2)), 1.0);
      return;
    }

    float z = sqrt(max(0.001, 1.0 - min(r2, 0.999)));
    vec3 localPos = vec3(q.x * 0.56, q.y * 0.38, z * 0.34);
    vec3 N = normalize(vec3(q.x * 0.78, q.y * 0.78, z));
    vec3 V = normalize(vec3(-u_ptr * 0.65, 1.0));
    float sw = u_time * 0.45;
    vec3 L = normalize(vec3(0.42 * cos(sw) + u_ptr.x * 1.1, 0.36 * sin(sw * 0.8) + u_ptr.y * 1.0, 0.82));
    vec3 H = normalize(V + L);
    float NoV = clamp(dot(N, V), 0.001, 1.0);
    float NoL = clamp(dot(N, L), 0.0, 1.0);

    vec3 gemLinear = vec3(0.0);

    if (u_mode == 2) {
      // AI Slop: "Disco Opal" — all Voronoi tiles glow simultaneously with no Bragg angular shut-off!
      vec3 cHash; float edge;
      voronoi3D(vec3(p * 11.0, 0.5), 0.85, cHash, edge);
      float wl = mix(410.0, 670.0, fract(cHash.x + u_time * 0.15 + NoV * 0.5));
      gemLinear = vec3(0.02, 0.025, 0.035) + wavelengthToLinearRGB(wl) * 0.95;
      gemLinear += vec3(pow(max(0.0, dot(N, H)), 140.0) * 1.2);
    } else if (u_mode == 1) {
      // Akoya Nacre Mother-of-Pearl: 360nm Aragonite (n=1.685) + 25nm Conchiolin (~1.53) higher-order pastel orient!
      vec3 pN = localPos * 9.0;
      float macroWave = sin(pN.x * 1.8 + sin(pN.y * 2.3) * 1.4) * 28.0;
      float microStep = cos(pN.x * 19.0 + pN.z * 17.0) * sin(pN.y * 21.0) * 12.0;
      float dArag = 360.0 + macroWave + microStep; // Akoya Pink-Green mean = 360nm
      float cosT = sqrt(max(0.05, 1.0 - (1.0 - NoV * NoV) / (1.685 * 1.685)));
      float opd = 2.0 * (dArag * 1.685 + 25.0 * 1.53) * cosT;

      vec3 orient = vec3(
        0.5 + 0.5 * cos(opd / 630.0 * 6.2831853),
        0.5 + 0.5 * cos(opd / 540.0 * 6.2831853),
        0.5 + 0.5 * cos(opd / 460.0 * 6.2831853)
      ) * 0.34 + 0.66; // Softened for ~1000-layer Gaussian thickness dispersion

      vec3 bodyCol = vec3(0.865, 0.842, 0.798);     // Akoya cream #EFECE6 (linear)
      vec3 overtone = vec3(0.920, 0.680, 0.775);    // Pink-Green overtone #F5D7E3
      vec3 nacreCol = mix(bodyCol, orient * overtone, smoothstep(0.15, 0.85, 1.0 - NoV));

      // Dielectric biomineral shading (never metalness=1.0!): soft wrapped EON scatter + clearcoat
      float softDiff = 0.36 + 0.64 * NoL;
      float fres = 0.065 + 0.935 * pow(max(0.0, 1.0 - NoV), 5.0);
      float coatSpec = pow(max(0.0, dot(N, H)), 140.0) * 1.15;
      float satinSpec = pow(max(0.0, dot(N, H)), 24.0) * 0.25;
      gemLinear = nacreCol * softDiff + vec3(0.98, 0.96, 0.94) * (satinSpec + coatSpec * (0.45 + 0.55 * fres));
    } else {
      // Lightning Ridge Black Opal (Potch N1 #0D0F14) — 3-Layer 3D Refracted Voronoi Bragg-Snell!
      const float nOpal = 1.45;
      vec3 Vt = -refract(-V, N, 1.0 / nOpal);
      vec3 Lt = -refract(-L, N, 1.0 / nOpal);
      vec3 Ht = normalize(Vt + Lt);
      float cosBragg = clamp(dot(Vt, Ht), 0.0, 1.0);

      vec3 playOfColor = vec3(0.0);
      for (int layer = 0; layer < 3; layer++) {
        float depth = (float(layer) + 0.35) * 0.06;
        // Harlequin near-grid patches (jitter=0.32) blended with deeper fine mosaic
        float scale = (layer == 0) ? 7.8 : (layer == 1 ? 11.5 : 16.5);
        float jitter = (layer == 0) ? 0.32 : 0.72;
        vec3 samplePos = (localPos - Vt * depth) * scale + vec3(float(layer) * 11.7);

        vec3 cellRnd; float edge;
        voronoi3D(samplePos, jitter, cellRnd, edge);

        vec3 randTilt = normalize(cellRnd * 2.0 - 1.0);
        vec3 domainN = normalize(mix(N, randTilt, 0.48));

        // Selective Bragg lobe: domain ONLY flashes when Ht aligns with crystal (111) plane!
        float align = clamp(dot(domainN, Ht), 0.0, 1.0);
        float dAlign = 1.0 - align;
        float flashMask = exp(-(dAlign * dAlign) / (0.21 * 0.21 * 0.14));

        // Silica FCC nanospheres 185..292 nm -> d111 = sqrt(2/3) * D = 0.81649658 * D
        float sphereD = mix(185.0, 292.0, cellRnd.x);
        float lambdaBragg = 2.0 * nOpal * (0.81649658 * sphereD) * cosBragg;

        float cellMask = smoothstep(0.015, 0.08, edge);
        float depthAtten = exp(-depth * 6.5);
        playOfColor += wavelengthToLinearRGB(lambdaBragg) * flashMask * cellMask * depthAtten * (1.85 - float(layer) * 0.35);
      }

      // Dielectric cabochon polish (F0 = ((1.45-1)/(1.45+1))^2 = 0.0337)
      float fres = 0.0337 + (1.0 - 0.0337) * pow(max(0.0, 1.0 - NoV), 5.0);
      float specCab = pow(max(0.0, dot(N, H)), 180.0) * 1.65;
      float softbox = smoothstep(0.76, 0.96, dot(reflect(-V, N), normalize(vec3(-0.55, 0.65, 0.52)))) * 0.38;

      vec3 potchN1 = vec3(0.004, 0.005, 0.009) * (0.25 + 0.75 * NoL);
      gemLinear = mix(potchN1 + playOfColor * (0.45 + 0.75 * NoL), vec3(0.85, 0.92, 1.0) * (0.22 + specCab + softbox), fres);
      gemLinear += vec3(0.98, 0.99, 1.0) * (specCab * 0.55 + softbox * 0.45);
    }

    // Fine gold bezel rim
    float bezel = (1.0 - smoothstep(0.0, 0.04, abs(r2 - 0.96))) * 0.28;
    gemLinear += vec3(0.68, 0.54, 0.28) * bezel;

    vec3 outCol = mix(velvet, gemLinear, gemMask);
    outColor = vec4(pow(clamp(agxTone(outCol), 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #45 KINETIC SAND — EON (JCGT 2025) + DELIOT & BELCOUR (2023) GLINT BRDF
  // --------------------------------------------------------------------------
  const SAND_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = EON 2025 + Deliot-Belcour Binomial Glints, 1 = Symmetric Sine + Static Noise (AI Slop)

  const float PI = 3.14159265;
  const float INV_PI = 0.318309886;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
      mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  // Exact skewed aeolian ripple: sin(phase - 0.52 * sin(phase)) -> ~14.5 deg windward / ~33 deg leeward
  float rippleHeight(vec2 p) {
    float warp = sin(p.y * 1.85 + sin(p.x * 1.15)) * 1.25 + (vnoise(p * 1.8) - 0.5) * 1.1;
    float phase = p.x * 9.5 + p.y * 2.2 + warp;
    float major = sin(phase - 0.52 * sin(phase)) * 0.125;
    float p2 = p.x * 26.0 + p.y * 6.0 + warp * 2.2;
    float fine = sin(p2 - 0.48 * sin(p2)) * 0.018;
    return major + fine + vnoise(p * 80.0) * 0.004;
  }

  // EON (Energy-Preserving Oren-Nayar, Portsmouth et al. JCGT 2025)
  float G_FON_poly(float mu) {
    float x = clamp(1.0 - mu, 0.0, 1.0);
    return PI * x * (0.0571085289 + x * (0.491881867 + x * (-0.332181442 + x * 0.0714429953)));
  }

  vec3 evalEON(vec3 rho, float r, vec3 N, vec3 L, vec3 V) {
    float muI = clamp(dot(N, L), 1e-4, 1.0);
    float muO = clamp(dot(N, V), 1e-4, 1.0);
    const float c1 = 0.5 - 2.0 / (3.0 * PI);
    const float c2 = 2.0 / 3.0 - 28.0 / (15.0 * PI);
    float AF = 1.0 / (1.0 + c1 * r);
    float BF = r * AF;

    float s = dot(L, V) - muI * muO;
    float tF = (s > 0.0) ? max(muI, muO) : 1.0;
    vec3 fSingle = rho * INV_PI * (AF + BF * (s / tF));

    float EF_i = AF + (BF * INV_PI) * G_FON_poly(muI);
    float EF_o = AF + (BF * INV_PI) * G_FON_poly(muO);
    float avgEF = AF + c2 * BF;

    vec3 rhoMS = (rho * rho * avgEF) / max(vec3(1e-4), vec3(1.0) - rho * (1.0 - avgEF));
    vec3 fMulti = rhoMS * INV_PI * ((1.0 - EF_i) * (1.0 - EF_o)) / max(1e-4, 1.0 - avgEF);
    return fSingle + fMulti;
  }

  // Deliot & Belcour (2023) Anisotropic Grid Binomial Gated-Gaussian Glint NDF
  float invNormCDF(float u) {
    float x = clamp(u, 1e-4, 1.0 - 1e-4) - 0.5;
    float r = x * x;
    return x * (2.506628 + r * (-18.61500 + r * 41.39119)) / (1.0 + r * (-8.47351 + r * 23.08336));
  }

  float sampleBinomialGated(float N, float p, float xi1, float xi2) {
    if (N <= 0.0 || p <= 1e-6) return 0.0;
    float pAtLeastOne = 1.0 - pow(max(1.0 - p, 0.0), N);
    if (xi1 >= pAtLeastOne) return 0.0;
    float mu = N * p;
    float sigma = sqrt(max(N * p * (1.0 - p), 1e-6));
    return clamp(floor(mu + sigma * invNormCDF(0.5 + 0.5 * xi2) + 0.5), 1.0, N);
  }

  float evalAnisotropicGlintNDF(vec2 uv, vec2 duvdx, vec2 duvdy, vec2 slopeH, float alphaMacro, float alphaMicro) {
    float a2 = alphaMacro * alphaMacro;
    float r2 = dot(slopeH, slopeH);
    float D_smooth = exp(-r2 / a2) / (PI * a2);
    float microSolidAngle = PI * alphaMicro * alphaMicro;
    float pHit = clamp(D_smooth * microSolidAngle, 0.0, 0.99);

    float lenX = length(duvdx);
    float lenY = length(duvdy);
    float minorLen = max(min(lenX, lenY), 1e-5);
    float majorLen = max(max(lenX, lenY), minorLen);
    float anisoRatio = clamp(majorLen / minorLen, 1.0, 8.0);
    float footArea = max(abs(duvdx.x * duvdy.y - duvdx.y * duvdy.x), 1e-9);

    float lodF = log2(1.0 / minorLen);
    float lod0 = floor(lodF);
    float lodFrac = fract(lodF);

    float D_glint = 0.0;
    vec2 hCell = floor(slopeH / max(alphaMicro * 1.4, 0.025));
    const float glintDensity = 4.2e5;

    for (int l = 0; l < 2; l++) {
      float wLod = (l == 0) ? (1.0 - lodFrac) : lodFrac;
      float scale = pow(2.0, clamp(lod0 + float(l) - 1.2, 4.0, 11.0));
      vec2 gridUV = uv * scale * vec2(1.0, 1.0 / sqrt(anisoRatio));
      vec2 cellId = floor(gridUV);
      vec2 cellF = fract(gridUV);
      float N_cell = max(1.0, glintDensity * footArea);

      float acc = 0.0;
      for (int dy = 0; dy <= 1; dy++) {
        for (int dx = 0; dx <= 1; dx++) {
          vec2 corner = cellId + vec2(float(dx), float(dy));
          float bw = ((dx == 0) ? (1.0 - cellF.x) : cellF.x) * ((dy == 0) ? (1.0 - cellF.y) : cellF.y);
          float xi1 = hash12(corner + hCell * 13.7 + float(l) * 71.3);
          float xi2 = hash12(corner * 1.91 - hCell * 5.3 + 41.1);
          float kHits = sampleBinomialGated(N_cell, pHit, xi1, xi2);
          acc += bw * (kHits / (N_cell * microSolidAngle));
        }
      }
      D_glint += wLod * acc;
    }

    float conv = smoothstep(400.0, 4000.0, glintDensity * footArea);
    return mix(D_glint, D_smooth, conv);
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp * 1.5;

    // Low grazing desert sun swept by pointer (flip azimuth 180 deg to see asymmetric 14.5 vs 33 deg test!)
    float sunDrift = sin(u_time * 0.35) * 0.16;
    vec3 L = normalize(vec3(-0.78 + u_ptr.x * 1.65 + sunDrift, 0.36 + u_ptr.y * 0.85, 0.38));
    vec3 V = normalize(vec3(-p * 0.18, 1.0));
    vec3 H = normalize(V + L);

    if (u_mode == 1) {
      // AI Slop: symmetric sine wave (roof corrugation) + glossy plastic Lambert + TV static noise!
      float h0 = sin(p.x * 9.5 + p.y * 2.2) * 0.12;
      float hx = sin((p.x + 0.005) * 9.5 + p.y * 2.2) * 0.12;
      float hy = sin(p.x * 9.5 + (p.y + 0.005) * 2.2) * 0.12;
      vec3 Ns = normalize(vec3((h0 - hx) / 0.005, (h0 - hy) / 0.005, 1.0));
      float lamb = max(0.0, dot(Ns, L));
      float plastic = pow(max(0.0, dot(Ns, H)), 24.0) * 0.45;
      float tvNoise = step(0.986, hash12(floor(gl_FragCoord.xy) + floor(u_time * 30.0) * 19.7));
      vec3 slop = vec3(0.68, 0.42, 0.20) * (0.18 + 0.82 * lamb) + vec3(plastic + tvNoise * 0.85);
      outColor = vec4(pow(clamp(slop, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
      return;
    }

    float eps = 0.004;
    float hC = rippleHeight(p);
    float hX = rippleHeight(p + vec2(eps, 0.0));
    float hY = rippleHeight(p + vec2(0.0, eps));
    vec3 N = normalize(vec3((hC - hX) / eps * 0.88, (hC - hY) / eps * 0.88, 1.0));

    float NoL = clamp(dot(N, L), 0.0, 1.0);
    float NoV = clamp(dot(N, V), 1e-4, 1.0);
    float NoH = clamp(dot(N, H), 1e-4, 1.0);

    // Geometric Specular AA on dune crests (variance=0.15, clamp=0.15)
    vec3 dNdx = dFdx(N), dNdy = dFdy(N);
    float variance = min(0.30 * (dot(dNdx, dNdx) + dot(dNdy, dNdy)), 0.15);
    float alphaAA = sqrt(clamp(0.42 * 0.42 + variance, 0.01, 1.0));

    // Sahara Quartz Albedo (#D6B180 linear) with fine mineral grain variation
    float grain = vnoise(p * 120.0);
    vec3 sandAlbedo = mix(vec3(0.62, 0.41, 0.20), vec3(0.74, 0.51, 0.27), grain);
    // Sharp self-shadowing right behind 33-deg leeward crest
    float hShadow = rippleHeight(p + L.xy * 0.075);
    float selfVis = 1.0 - smoothstep(0.012, 0.075, hShadow - hC);

    // EON Energy-Preserving Rough Diffuse (r = 0.88 -> powdery bright windward slopes!)
    vec3 diffuse = evalEON(sandAlbedo, 0.88, N, L, V) * 2.4;

    // Deliot & Belcour Anisotropic Binomial Glint BRDF (Quartz n=1.5442 -> F0=0.0458)
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.01), N));
    vec3 B = cross(N, T);
    vec2 slopeH = vec2(dot(H, T), dot(H, B)) / max(NoH, 0.06);
    float D_glint = evalAnisotropicGlintNDF(p * 0.35, dFdx(p * 0.35), dFdy(p * 0.35), slopeH, alphaAA, 0.07);
    float F_quartz = 0.0458 + (1.0 - 0.0458) * pow(max(0.0, 1.0 - max(dot(H, V), 0.0)), 5.0);
    float G_smith = 1.0 / (4.0 * max(NoL * NoV, 0.06));
    vec3 specular = vec3(1.0, 0.96, 0.88) * (D_glint * F_quartz * G_smith) * 0.42;

    vec3 shadowSky = vec3(0.11, 0.085, 0.095) * sandAlbedo * 2.1; // Cool sky fill in slip-face trough
    vec3 col = shadowSky + (diffuse + specular) * vec3(1.18, 1.08, 0.94) * NoL * (0.18 + 0.82 * selfVis);

    col *= 1.0 - 0.14 * dot(p * 0.5, p * 0.5);
    col = col / (col + vec3(0.85));
    outColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #46 JAPANESE WOODBLOCK PRINT — UKIYO-E / MOKUHANGA (BEER-LAMBERT + KENTO)
  // --------------------------------------------------------------------------
  const UKIYOE_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Mokuhanga (Beer-Lambert + Kento + Mokume + Baren), 1 = Halftone + RGB CA (AI Slop)

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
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

  // Long intertwined kozo mulberry fibers (anisotropic multi-angle strands)
  float kozoPaperField(vec2 uv) {
    float f1 = vnoise(vec2(uv.x * 160.0, uv.y * 22.0));
    float f2 = vnoise(vec2(uv.x * 24.0 + uv.y * 18.0, uv.y * 145.0 - uv.x * 20.0));
    float f3 = vnoise(uv * 280.0);
    return 0.45 * f1 + 0.35 * f2 + 0.20 * f3;
  }

  // Yamazakura plank-side cherry woodgrain (mokume rings)
  float yamazakuraMokume(vec2 uv, float seed) {
    vec2 p = vec2(uv.x * 3.5, uv.y * 28.0 + seed * 13.0);
    float warp = vnoise(vec2(uv.x * 4.5 + seed, uv.y * 2.2)) * 3.8;
    return smoothstep(-0.7, 0.85, sin(p.y + warp * 4.2));
  }

  // Hand-rubbed circular baren-suji pressure arcs
  float barenSuji(vec2 uv, float seed) {
    vec2 c = vec2(0.45 + 0.14 * sin(seed), 0.52 + 0.12 * cos(seed));
    float r = length((uv - c) * vec2(1.0, 1.35));
    return 0.5 + 0.5 * sin(r * 105.0 + vnoise(uv * 9.0 + seed) * 2.5);
  }

  // Subtractive Beer-Lambert water-pigment glaze into linear kozo fibers!
  vec3 applyWaterPigment(vec3 paperLin, vec3 pigmentLin, float cov, float fiber, float mokume, float baren) {
    float tr = cov * (1.0 - 0.24 * (1.0 - mokume));
    tr *= (0.88 + 0.22 * baren);
    tr *= mix(0.88, 1.08, fiber);
    tr = clamp(tr, 0.0, 1.0);
    vec3 k = -log(max(pigmentLin, vec3(0.015)));
    return paperLin * exp(-k * tr);
  }

  float fujiY(float x) {
    float d = abs(x - 0.56);
    return 0.34 + 0.34 * exp(-d * d * 24.0) - 0.03 * exp(-d * d * 180.0);
  }

  float waveBackY(float x, float t) {
    return 0.33 + 0.068 * sin(x * 7.2 + t * 0.6) + 0.026 * cos(x * 16.0 - t * 0.8);
  }

  float waveFrontY(float x, float t) {
    float swell = 0.24 + 0.24 * exp(-pow(abs(x - 0.25) / 0.19, 2.0));
    float claw = 0.030 * sin(x * 38.0 - t * 1.2) * exp(-pow(abs(x - 0.28) / 0.15, 2.0));
    return swell + claw + 0.022 * sin(x * 11.0 + t * 0.7);
  }

  // Procedural multi-block masks (R: Bero-ai Blue, G: Shu-iro Red, B: Ukon-iro Yellow, A: Sumiban Keyline)
  vec4 samplePlates(vec2 uv, float t, float aspect) {
    float fy = fujiY(uv.x);
    float wby = waveBackY(uv.x, t);
    float wfy = waveFrontY(uv.x, t);

    // Ukon-iro Yellow block: warm horizon cloud + right coastal hill (overprints Bero-ai -> Edo Green!)
    float hillY = 0.31 + 0.09 * exp(-pow(abs(uv.x - 0.82) / 0.22, 2.0));
    float yellowMask = (1.0 - smoothstep(hillY - 0.006, hillY + 0.006, uv.y)) * smoothstep(wfy - 0.01, wfy + 0.01, uv.y);
    yellowMask = max(yellowMask, smoothstep(0.40, 0.56, uv.y) * (1.0 - smoothstep(0.56, 0.74, uv.y)) * 0.55);

    // Shu-iro Red block: Edo Sun disc + Red Hanko seal
    float dSun = length((uv - vec2(0.79, 0.76)) * vec2(aspect, 1.0));
    float redMask = 1.0 - smoothstep(0.086, 0.094, dSun);

    // Bero-ai Prussian Blue block: Sky Ichimonji-bokashi + Fuji + Waves + overlap edge on hill
    float fujiM = (1.0 - smoothstep(fy - 0.005, fy + 0.005, uv.y)) * (1.0 - smoothstep(fy - 0.09, fy - 0.075, uv.y));
    float waveBM = 1.0 - smoothstep(wby - 0.005, wby + 0.005, uv.y);
    float waveFM = (1.0 - smoothstep(wfy - 0.005, wfy + 0.005, uv.y)) * (1.0 - smoothstep(wfy - 0.052, wfy - 0.015, uv.y));
    float wetEdge = (vnoise(vec2(uv.x * 14.0, uv.y * 6.0)) - 0.5) * 0.045;
    float skyBokashi = smoothstep(0.54, 0.96, uv.y + wetEdge) * 0.92;
    float blueMask = clamp(max(max(skyBokashi, fujiM * 0.88), max(waveBM * 0.68, waveFM * 0.96)), 0.0, 1.0);

    // Sumiban Keyline anchor (strictly stationary!)
    float lw = 0.0072 + 0.0022 * sin(uv.x * 24.0);
    float kFuji = (1.0 - smoothstep(lw * 0.45, lw, abs(uv.y - fy))) * step(wfy, uv.y);
    float kWaveB = (1.0 - smoothstep(lw * 0.42, lw * 0.9, abs(uv.y - wby))) * step(wfy, uv.y);
    float kWaveF = 1.0 - smoothstep(lw * 0.5, lw * 1.1, abs(uv.y - wfy));
    float kHill = (1.0 - smoothstep(lw * 0.45, lw * 0.95, abs(uv.y - hillY))) * step(wfy, uv.y) * step(0.62, uv.x);
    vec2 bd = min(uv, 1.0 - uv);
    float frame = (1.0 - smoothstep(0.022, 0.027, min(bd.x, bd.y))) * smoothstep(0.014, 0.019, min(bd.x, bd.y));
    float sumiMask = clamp(max(max(kFuji, kWaveB), max(max(kWaveF, kHill), frame)), 0.0, 1.0);

    return vec4(blueMask, redMask, yellowMask, sumiMask);
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(1.0, u_res.y);
    float t = u_time * 0.45;

    if (u_mode == 1) {
      // AI Slop: digital linear gradient + comic halftone dots + global RGB chromatic aberration on keylines!
      vec3 sky = mix(vec3(0.94, 0.88, 0.74), vec3(0.14, 0.40, 0.78), uv.y);
      vec2 hc = fract(gl_FragCoord.xy / 6.0) - 0.5;
      float dotM = step(length(hc), 0.34 * uv.y);
      sky = mix(sky, vec3(0.06, 0.14, 0.36), dotM * 0.38);
      vec4 plR = samplePlates(uv + vec2(0.005, 0.0), t, aspect);
      vec4 plG = samplePlates(uv, t, aspect);
      vec4 plB = samplePlates(uv - vec2(0.005, 0.0), t, aspect);
      vec3 slop = sky;
      slop = mix(slop, vec3(0.10, 0.25, 0.55), plG.r * 0.85);
      slop = mix(slop, vec3(0.90, 0.26, 0.22), plG.g);
      // Bad RGB fringe around sumi keylines
      slop.r *= (1.0 - plR.a * 0.9);
      slop.g *= (1.0 - plG.a * 0.9);
      slop.b *= (1.0 - plB.a * 0.9);
      outColor = vec4(slop, 1.0);
      return;
    }

    vec2 moistureWarp = (vec2(vnoise(uv * 5.0), vnoise(uv * 5.0 + 7.1)) - 0.5) * 0.0025;
    float fiber = kozoPaperField(uv);

    // Warm unbleached Kozo Washi linear base (#F2EBDB -> linear 0.888, 0.831, 0.708)
    vec3 washiBase = vec3(0.888, 0.831, 0.708) * mix(0.955, 1.028, fiber);

    // Independent per-block Kento registration shifts (Sumiban keyline stays 100% anchored!)
    vec2 kBlue   = vec2(0.0024, -0.0016) + u_ptr * 0.0040;
    vec2 kRed    = vec2(-0.0020, 0.0022) - u_ptr * 0.0032;
    vec2 kYellow = vec2(0.0018,  0.0024) + u_ptr * 0.0036;

    float maskBlue   = samplePlates(uv + kBlue + moistureWarp, t, aspect).r;
    float maskRed    = samplePlates(uv + kRed - moistureWarp * 0.7, t, aspect).g;
    float maskYellow = samplePlates(uv + kYellow + moistureWarp * 0.5, t, aspect).b;
    float maskSumi   = samplePlates(uv, t, aspect).a;

    // Canonical Edo Nishiki-e pigments (Linear RGB from report table)
    const vec3 C_UKON_YELLOW = vec3(0.791, 0.328, 0.042); // #E69B3A
    const vec3 C_SHU_RED     = vec3(0.823, 0.080, 0.076); // #EA504E
    const vec3 C_BERO_BLUE   = vec3(0.004, 0.031, 0.165); // #003171 (Prussian Blue)
    const vec3 C_SUMI_INK    = vec3(0.020, 0.016, 0.014); // #27221F

    // Traditional printing order: Yellow -> Red -> Blue -> Sumiban Keyblock (subtractive Beer-Lambert!)
    vec3 col = washiBase;
    col = applyWaterPigment(col, C_UKON_YELLOW, maskYellow, fiber, yamazakuraMokume(uv, 1.1), barenSuji(uv, 1.0));
    col = applyWaterPigment(col, C_SHU_RED,     maskRed,    fiber, yamazakuraMokume(uv, 2.7), barenSuji(uv, 2.3));
    col = applyWaterPigment(col, C_BERO_BLUE,   maskBlue,   fiber, yamazakuraMokume(uv, 4.3), barenSuji(uv, 3.8));

    float sumiTooth = smoothstep(0.30, 0.68, maskSumi + (fiber - 0.5) * 0.14);
    col = applyWaterPigment(col, C_SUMI_INK, sumiTooth * 0.96, fiber, yamazakuraMokume(uv, 0.2), 0.7);

    // Artist's Red Hanko Stamp (bottom-right)
    vec2 hp = uv - vec2(0.895, 0.145);
    float inHanko = step(abs(hp.x), 0.026) * step(abs(hp.y), 0.048);
    float carve = step(0.45, vnoise(hp * 165.0 + 3.1));
    col = applyWaterPigment(col, C_SHU_RED, inHanko * (0.72 + 0.28 * carve) * 0.92, fiber, 0.9, 0.8);

    // Clean bare Kozo Washi paper margin outside sumi frame
    vec2 bd = min(uv, 1.0 - uv);
    float margin = 1.0 - smoothstep(0.013, 0.016, min(bd.x, bd.y));
    col = mix(col, washiBase, margin);

    outColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #47 DEEP GLACIAL ICE — 6-LAYER SNELL (n=1.309) + WARREN-BRANDT + 6-FOLD FROST
  // --------------------------------------------------------------------------
  const ICE_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = 6-Layer Snell Ice + 6-Fold Dendritic Frost, 1 = Bare Deep Glacier, 2 = Opaque Plastic (AI Slop)

  const float PI = 3.14159265;
  const float N_ICE = 1.309;
  // Pure ice Beer-Lambert absorption (m^-1) at 650, 550, 450 nm (Warren & Brandt 2008)
  const vec3 ALPHA_ICE = vec3(0.25, 0.05, 0.005);

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  void voronoiCrack(vec2 x, out float edgeDist, out vec2 toSeed, out vec2 seedId) {
    vec2 n = floor(x), f = fract(x);
    float d1 = 8.0, d2 = 8.0;
    vec2 bestVec = vec2(0.0), bestId = vec2(0.0);
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 id = n + g;
        vec2 r = g + hash22(id) - f;
        float d = dot(r, r);
        if (d < d1) { d2 = d1; d1 = d; bestVec = r; bestId = id; }
        else if (d < d2) { d2 = d; }
      }
    }
    edgeDist = sqrt(d2) - sqrt(d1);
    toSeed = bestVec;
    seedId = bestId;
  }

  // Analytical 6-fold (60-deg Ice Ih basal symmetry) hexagonal dendritic frost fern crystals!
  float dendriticFrost(vec2 uv, float coverage) {
    if (coverage <= 0.001) return 0.0;
    float edge; vec2 toSeed, id;
    voronoiCrack(uv * 8.5, edge, toSeed, id);
    vec2 rnd = hash22(id + 31.4);
    float rot = rnd.x * PI * 2.0;
    mat2 R = mat2(cos(rot), -sin(rot), sin(rot), cos(rot));
    vec2 p = R * toSeed;

    // 6-fold polar folding (60-deg symmetry)
    float r = length(p);
    float a = atan(p.y, p.x);
    float sector = mod(a + PI / 6.0, PI / 3.0) - PI / 6.0;
    vec2 q = vec2(cos(sector), abs(sin(sector))) * r;

    float maxX = max(0.08, 0.56 * coverage);
    float trunk = (1.0 - smoothstep(0.006, 0.040, q.y)) * (1.0 - smoothstep(0.05, maxX, q.x));
    float branchCoord = fract(q.x * 16.0);
    float sideDist = abs(q.y - (branchCoord - 0.15) * 0.11 * 1.732);
    float maxY = max(0.02, 0.28 * max(0.0, 1.0 - q.x * 1.4));
    float sideBranch = (1.0 - smoothstep(0.004, 0.026, sideDist))
                     * (1.0 - smoothstep(0.08, max(0.10, 0.48 * coverage), q.x))
                     * (1.0 - smoothstep(0.01, maxY, q.y));

    float crystal = clamp(max(trunk, sideBranch * 0.92), 0.0, 1.0);
    float edgeFocus = smoothstep(0.20, 0.72, length((uv - 0.5) * vec2(1.15, 1.35)));
    float growGate = smoothstep(rnd.y * 0.55, rnd.y * 0.55 + 0.35, coverage * (0.45 + 0.85 * edgeFocus));
    return crystal * growGate;
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;
    vec3 N = normalize(vec3(sin(p.x * 5.0) * 0.06, cos(p.y * 5.0) * 0.06, 1.0));
    vec3 V = normalize(vec3(-p * 0.25 + u_ptr * 0.92, 0.95));
    vec3 L = normalize(vec3(0.45 + u_ptr.x * 0.85, 0.58 + u_ptr.y * 0.75, 0.82));
    vec3 H = normalize(V + L);

    if (u_mode == 2) {
      // AI Slop: flat opaque cyan plastic + 2D painted white lines (no depth color shift or Snell parallax!)
      float e; vec2 ts, id;
      voronoiCrack(p * 4.5, e, ts, id);
      float line = 1.0 - smoothstep(0.012, 0.045, e);
      vec3 slop = mix(vec3(0.18, 0.62, 0.82), vec3(0.95, 0.99, 1.0), line * 0.7);
      slop += vec3(0.32) * pow(max(0.0, dot(N, H)), 18.0);
      outColor = vec4(pow(clamp(slop, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
      return;
    }

    // 1. Exact Snell refraction into Ice Ih (n = 1.309 -> F0 = 0.0179)
    vec3 R_ts = refract(-V, N, 1.0 / N_ICE);
    vec2 parallaxStep = (R_ts.xy / max(-R_ts.z, 0.28)) * 0.19;

    // Glacial shear flow elongation matrix
    vec2 fDir = normalize(vec2(0.85, 0.52));
    mat2 flowMat = mat2(fDir.x, -fDir.y, fDir.y, fDir.x);

    // 2. 6-Layer Snell Parallax Accumulation with Warren & Brandt (2008) Beer-Lambert Depth Absorption
    const float iceThicknessM = 11.5;
    vec3 internalAccum = vec3(0.0);
    vec3 deepBackTint = exp(-ALPHA_ICE * (iceThicknessM * 1.45));

    for (int i = 0; i < 6; i++) {
      float t = (float(i) + 0.35) / 6.0;
      vec2 uvLayer = p + parallaxStep * t;
      float pathMeters = (t * iceThicknessM) * (1.0 + 1.0 / max(-R_ts.z, 0.35));
      vec3 transmittance = exp(-ALPHA_ICE * pathMeters);

      // Internal Voronoi fracture sheets (shallow cracks stay crisp white, deep cracks turn deep glacial blue!)
      float edge; vec2 toSeed, id;
      voronoiCrack(uvLayer * (3.2 + float(i) * 0.82) + vec2(float(i) * 4.7, -float(i) * 2.3), edge, toSeed, id);
      float crackLine = 1.0 - smoothstep(0.005, 0.044, edge);
      float crackGlint = crackLine * (0.48 + 0.82 * pow(max(0.0, 1.0 - max(V.z, 0.0)), 2.0));

      // Shear-elongated trapped air bubbles (compressed along glacier flow)
      vec2 bubUV = flowMat * uvLayer * vec2(12.0, 40.0) + vec2(float(i) * 19.1, u_time * 0.03 * float(i));
      float bEdge; vec2 bTo, bId;
      voronoiCrack(bubUV, bEdge, bTo, bId);
      vec2 bRnd = hash22(bId + float(i) * 7.3);
      float bRad = mix(0.08, 0.22, bRnd.x) * (1.0 - 0.52 * t);
      float bubbleMask = (1.0 - smoothstep(bRad * 0.35, bRad, length(bTo))) * step(0.50, bRnd.y);

      internalAccum += (vec3(crackGlint * 0.72) + vec3(bubbleMask * 0.48)) * transmittance;
    }

    // 3. Barre-Brisebois (2011) Subsurface Backlit Translucency
    vec3 ltLight = L + N * 0.35;
    float sssBack = pow(clamp(dot(V, -ltLight), 0.0, 1.0), 3.0) * 0.85;
    float NoL = clamp(dot(N, L), 0.0, 1.0);
    float NoV = clamp(dot(N, V), 0.001, 1.0);
    vec3 glacialBody = deepBackTint * (0.24 + 0.55 * NoL + sssBack);

    // 4. Surface 6-Fold Dendritic Frost Overlay (roughness jumps 0.045 -> 0.68, severing mirror specular!)
    float frostCov = (u_mode == 1) ? 0.0 : 0.78;
    float frost = dendriticFrost(v_uv, frostCov);

    float fresIce = 0.0179 + (1.0 - 0.0179) * pow(max(0.0, 1.0 - NoV), 5.0);
    float specPower = mix(220.0, 18.0, frost);
    float specIce = pow(max(0.0, dot(N, H)), specPower) * mix(1.45, 0.22, frost);

    vec3 iceCore = glacialBody + internalAccum * (0.38 + 0.62 * NoL);
    vec3 frostCol = vec3(0.86, 0.93, 0.98) * (0.36 + 0.74 * NoL + 0.22 * sssBack);

    vec3 surface = mix(iceCore, frostCol, frost * 0.88);
    surface += vec3(specIce) + vec3(0.65, 0.84, 0.98) * fresIce * 0.58 * (1.0 - frost * 0.72);

    surface = surface / (surface + vec3(0.82));
    outColor = vec4(pow(clamp(surface, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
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
        console.warn('[Wave5 Shader]', gl.getShaderInfoLog(sh));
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
      console.warn('[Wave5 Program]', gl.getProgramInfoLog(prog));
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
      case 'dichroic':
        return `
          <div id="dichroic-wrap" class="relative h-48 overflow-hidden bg-[#0A0D14] select-none cursor-crosshair">
            <canvas id="dichroic-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-black/75 text-cyan-200 text-[10px] font-mono border border-cyan-400/35">N-SF11 · WYMAN 7-BAND · R+T=1</span>
              <button id="dichroic-mode-btn" type="button" class="pointer-events-auto px-2.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">Lưỡng sắc N-SF11</button>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-white bg-black/55 px-1.5 py-0.5 rounded pointer-events-none">Nền Đen (Phản xạ Đỏ→Vàng→Lục) | Nền Trắng (Truyền qua Lam bù sắc)</div>
          </div>`;

      case 'blackopal':
        return `
          <div id="opal-wrap" class="relative h-48 overflow-hidden bg-[#0B0C10] select-none cursor-crosshair">
            <canvas id="opal-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-black/75 text-emerald-300 text-[10px] font-mono border border-emerald-400/35">3D BRAGG-SNELL n=1.45 · N1 POTCH</span>
              <button id="opal-mode-btn" type="button" class="pointer-events-auto px-2.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">Opal Harlequin (N1)</button>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-white/80 pointer-events-none">Nghiêng chuột để từng mảng tinh thể FCC bật/tắt (Rolling Flash)</div>
          </div>`;

      case 'kineticsand':
        return `
          <div id="sand-wrap" class="relative h-48 overflow-hidden bg-[#2C2017] select-none cursor-crosshair">
            <canvas id="sand-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-black/70 text-amber-200 text-[10px] font-mono border border-amber-400/35">EON 2025 · DELIOT-BELCOUR GLINT</span>
              <button id="sand-mode-btn" type="button" class="pointer-events-auto px-2.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">EON + Glint Nhị thức</button>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-white/85 pointer-events-none">Đảo hướng nắng trái ↔ phải để thấy sườn 14.5° khác hẳn sườn 33°</div>
          </div>`;

      case 'ukiyoe':
        return `
          <div id="ukiyoe-wrap" class="relative h-48 overflow-hidden bg-[#F2EBDB] select-none cursor-crosshair">
            <canvas id="ukiyoe-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-[#27221F]/90 text-[#F2EBDB] text-[10px] font-mono border border-[#EA504E]/50">BEER-LAMBERT · KENTO · MOKUME</span>
              <button id="ukiyoe-mode-btn" type="button" class="pointer-events-auto px-2.5 py-0.5 rounded bg-[#27221F]/90 text-[#F2EBDB] text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">Khắc gỗ Mokuhanga</button>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-[#27221F] bg-[#F2EBDB]/90 px-1.5 py-0.5 rounded pointer-events-none">Di chuột chỉnh lệch Kento từng bản màu (nét Sumi #27221F đứng yên!)</div>
          </div>`;

      case 'glacialice':
        return `
          <div id="ice-wrap" class="relative h-48 overflow-hidden bg-[#041526] select-none cursor-crosshair">
            <canvas id="ice-canvas" width="460" height="220" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded bg-black/75 text-sky-200 text-[10px] font-mono border border-sky-400/35">6-LAYER SNELL n=1.309 · 60° FROST</span>
              <button id="ice-mode-btn" type="button" class="pointer-events-auto px-2.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono border border-white/25 hover:bg-black cursor-pointer">Băng + Sương giá 60°</button>
            </div>
            <div class="absolute bottom-2 left-3 text-[10px] font-mono text-white/85 pointer-events-none">Vết nứt nông trắng trong → sâu xanh cô-ban (Warren &amp; Brandt 2008)</div>
          </div>`;

      default:
        return '';
    }
  }

  function mountAll() {
    const Pool = window.Vault.GpuPool;
    if (!Pool) return;

    const st = {
      dichroic: { px: 0.14, py: 0.08, mode: 0 },
      opal:     { px: 0.12, py: 0.05, mode: 0 },
      sand:     { px: 0.12, py: 0.08, mode: 0 },
      ukiyoe:   { px: 0.0,  py: 0.0,  mode: 0 },
      ice:      { px: 0.14, py: 0.08, mode: 0 }
    };

    const bindPtr = (wrapId, target) => {
      const el = document.getElementById(wrapId);
      el?.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        target.px = (((e.clientX - r.left) / Math.max(1, r.width)) - 0.5) * 1.4;
        target.py = -(((e.clientY - r.top) / Math.max(1, r.height)) - 0.5) * 1.4;
      });
    };

    // #43 Dichroic Prism
    const cDic = document.getElementById('dichroic-canvas');
    if (cDic && !cDic.dataset.bound) {
      cDic.dataset.bound = '1';
      Pool.register('w5-dichroic', cDic, {
        mount: (cv) => createQuadRunner(cv, DICHROIC_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.dichroic.px, st.dichroic.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.dichroic.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      bindPtr('dichroic-wrap', st.dichroic);
      const dicLabels = ['Lưỡng sắc N-SF11', 'Lửa CZ (n=2.16)', 'RGB 3 kênh (AI Slop)'];
      document.getElementById('dichroic-mode-btn')?.addEventListener('click', (e) => {
        st.dichroic.mode = (st.dichroic.mode + 1) % 3;
        e.currentTarget.textContent = dicLabels[st.dichroic.mode];
        playSfx('chime');
      });
    }

    // #44 Black Opal & Nacre
    const cOpal = document.getElementById('opal-canvas');
    if (cOpal && !cOpal.dataset.bound) {
      cOpal.dataset.bound = '1';
      Pool.register('w5-opal', cOpal, {
        mount: (cv) => createQuadRunner(cv, OPAL_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.opal.px, st.opal.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.opal.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      bindPtr('opal-wrap', st.opal);
      const opalLabels = ['Opal Harlequin (N1)', 'Xà cừ Akoya 360nm', 'Đèn Disco (AI Slop)'];
      document.getElementById('opal-mode-btn')?.addEventListener('click', (e) => {
        st.opal.mode = (st.opal.mode + 1) % 3;
        e.currentTarget.textContent = opalLabels[st.opal.mode];
        playSfx('chime');
      });
    }

    // #45 Kinetic Sand & Glint BRDF
    const cSand = document.getElementById('sand-canvas');
    if (cSand && !cSand.dataset.bound) {
      cSand.dataset.bound = '1';
      Pool.register('w5-sand', cSand, {
        mount: (cv) => createQuadRunner(cv, SAND_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.sand.px, st.sand.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.sand.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      bindPtr('sand-wrap', st.sand);
      document.getElementById('sand-mode-btn')?.addEventListener('click', (e) => {
        st.sand.mode = st.sand.mode ? 0 : 1;
        e.currentTarget.textContent = st.sand.mode ? 'Sóng sin + Nhiễu (AI)' : 'EON + Glint Nhị thức';
        playSfx('mech');
      });
    }

    // #46 Ukiyo-e / Mokuhanga Woodblock
    const cUki = document.getElementById('ukiyoe-canvas');
    if (cUki && !cUki.dataset.bound) {
      cUki.dataset.bound = '1';
      Pool.register('w5-ukiyoe', cUki, {
        mount: (cv) => createQuadRunner(cv, UKIYOE_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.ukiyoe.px, st.ukiyoe.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.ukiyoe.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      bindPtr('ukiyoe-wrap', st.ukiyoe);
      document.getElementById('ukiyoe-mode-btn')?.addEventListener('click', (e) => {
        st.ukiyoe.mode = st.ukiyoe.mode ? 0 : 1;
        e.currentTarget.textContent = st.ukiyoe.mode ? 'Halftone + CA (AI)' : 'Khắc gỗ Mokuhanga';
        playSfx('stamp');
      });
    }

    // #47 Deep Glacial Ice
    const cIce = document.getElementById('ice-canvas');
    if (cIce && !cIce.dataset.bound) {
      cIce.dataset.bound = '1';
      Pool.register('w5-ice', cIce, {
        mount: (cv) => createQuadRunner(cv, ICE_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.ice.px, st.ice.py);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.ice.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      bindPtr('ice-wrap', st.ice);
      const iceLabels = ['Băng + Sương giá 60°', 'Băng trần 6-Tầng', 'Nhựa Cyan (AI Slop)'];
      document.getElementById('ice-mode-btn')?.addEventListener('click', (e) => {
        st.ice.mode = (st.ice.mode + 1) % 3;
        e.currentTarget.textContent = iceLabels[st.ice.mode];
        playSfx('chime');
      });
    }
  }

  function getShaderSource(id) {
    const map = {
      dichroic: DICHROIC_FRAG,
      blackopal: OPAL_FRAG,
      kineticsand: SAND_FRAG,
      ukiyoe: UKIYOE_FRAG,
      glacialice: ICE_FRAG
    };
    return map[id] ? { vert: QUAD_VERT, frag: map[id] } : null;
  }

  return { getStageMarkup, mountAll, getShaderSource };
})();
