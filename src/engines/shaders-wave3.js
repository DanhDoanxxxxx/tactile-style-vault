// ============================================================================
// TACTILE STYLE VAULT — Wave 3 Physics & Hardware-Authentic GPU Shaders (#33-#37)
// Built directly from "Kỹ Thuật Shader Wave 3" Deep Research:
//   #33 PS1 Authentic Low-Poly (11-bit Screen Snap + Affine UV + 2x Overbright + psx-spx Dither)
//   #34 Anisotropic Kuwahara (Structure Tensor 8-Sector) + Oil Impasto Relief Lighting
//   #35 35mm/16mm Old Film Halation (Linear HDR -> R>G>B -> ACES Tone Map -> Grain + Gate Weave)
//   #36 Analog VHS Color-Under (YIQ 40 TVL Chroma Delay + 6.5-line Head Switch + Tracking + DOC)
//   #37 Brass Astrolabe (Stereographic + Anisotropic GGX TBN) & Raised Gold Leaf on Armenian Bole
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.Engines = window.Vault.Engines || {};

window.Vault.Engines.ShadersWave3 = (() => {
  const playSfx = (t) => window.Vault.Audio && window.Vault.Audio.play(t);

  const QUAD_VERT = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #33 PS1 AUTHENTIC LOW-POLY 3D MESH PIPELINE (REAL VERTEX + FRAGMENT SHADER)
  // --------------------------------------------------------------------------
  const PS1_VERT = `#version 300 es
  precision highp float;
  precision highp int;
  in vec3 a_pos;
  in vec3 a_norm;
  in vec2 a_uv;
  uniform mat4 u_mvp;
  uniform mat3 u_nmat;
  uniform int u_mode; // 0 = PS1 Authentic, 1 = Fake Modern PS1, 2 = Perspective Clean
  out vec2 v_uvPersp;
  out vec2 v_uvAffine;
  out vec3 v_gouraud;

  void main() {
    vec4 clip = u_mvp * vec4(a_pos, 1.0);

    // PS1 Authentic: 11-bit integer screen-space vertex snap AFTER perspective divide (320x240)
    if (u_mode == 0) {
      vec2 grid = vec2(160.0, 100.0); // Authentic low-res internal screen grid
      vec2 ndc = clip.xy / clip.w;
      ndc = floor(ndc * grid + 0.5) / grid;
      clip.xy = ndc * clip.w;
    } else if (u_mode == 1) {
      // Common modern mistake: coarse world-space snap causing unnatural uniform wobble
      vec3 snappedObj = floor(a_pos * 7.0 + 0.5) / 7.0;
      clip = u_mvp * vec4(snappedObj, 1.0);
    }

    gl_Position = clip;
    v_uvPersp = a_uv;
    // Exact screen-space linear Affine UV in WebGL2: multiply by w here, multiply by gl_FragCoord.w in frag!
    v_uvAffine = a_uv * clip.w;

    // Gouraud per-vertex lighting in GTE
    vec3 n = normalize(u_nmat * a_norm);
    vec3 l1 = normalize(vec3(0.65, 0.85, 0.55));
    vec3 l2 = normalize(vec3(-0.6, -0.2, 0.4));
    float d1 = max(dot(n, l1), 0.0);
    float d2 = max(dot(n, l2), 0.0);
    // PS1 Texture Modulation neutral = 0.5 (128/255) -> allows up to 2x OVERBRIGHT specular highlights!
    vec3 gCol = vec3(0.18, 0.20, 0.26) + vec3(0.74, 0.68, 0.58) * d1 + vec3(0.24, 0.36, 0.54) * d2;
    v_gouraud = clamp(gCol, 0.0, 1.0);
  }`;

  const PS1_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uvPersp;
  in vec2 v_uvAffine;
  in vec3 v_gouraud;
  uniform int u_mode; // 0 = PS1 Authentic, 1 = Fake Modern PS1, 2 = Perspective Clean
  out vec4 outColor;

  // Exact PS1 hardware 4x4 dithering matrix from psx-spx (amplitude +-4/256 = half a 5-bit step!)
  float ps1Dither(ivec2 p) {
    int m[16] = int[16](
      -4,  0, -3,  1,
       2, -2,  3, -1,
      -3,  1, -4,  0,
       3, -1,  2, -2
    );
    return float(m[(p.y & 3) * 4 + (p.x & 3)]) / 256.0;
  }

  // Procedural 32x32 15bpp PS1 stone/crate texture (fits Sony GPU 2KB texture cache!)
  vec3 samplePs1Tex(vec2 uv) {
    vec2 t = floor(fract(uv) * 32.0);
    float border = (t.x < 2.0 || t.x > 29.0 || t.y < 2.0 || t.y > 29.0) ? 1.0 : 0.0;
    float diag = abs(t.x - t.y) < 2.2 ? 1.0 : 0.0;
    float plank = mod(t.y, 8.0) < 1.0 ? 0.82 : 1.0;
    float grain = fract(sin(dot(t, vec2(12.9898, 78.233))) * 43758.5453) * 0.14;
    vec3 wood = vec3(0.58, 0.44, 0.30) * plank + grain;
    vec3 trim = vec3(0.36, 0.31, 0.28) + grain * 0.5;
    vec3 mark = vec3(0.82, 0.34, 0.22);
    vec3 col = mix(wood, trim, clamp(border + diag * 0.65, 0.0, 1.0));
    if (t.x > 11.0 && t.x < 20.0 && t.y > 11.0 && t.y < 20.0) col = mix(col, mark, 0.85);
    return col;
  }

  void main() {
    // Mode 0 & 1 use Affine UV (warps along triangle diagonal!), Mode 2 uses Perspective-Correct UV
    vec2 uv = (u_mode == 2) ? v_uvPersp : (v_uvAffine * gl_FragCoord.w);
    vec3 tex = samplePs1Tex(uv);

    vec3 col;
    if (u_mode == 0) {
      // PS1 Authentic: 2x Overbright Modulation (neutral 0.5) + exact +-4/256 hardware dither + RGB555
      col = clamp(tex * (v_gouraud * 2.0), 0.0, 1.0);
      col += ps1Dither(ivec2(gl_FragCoord.xy));
      col = floor(clamp(col, 0.0, 1.0) * 31.0 + 0.5) / 31.0;
    } else if (u_mode == 1) {
      // Fake Modern PS1 mistake: neutral 1.0 (loses 2x overbright dynamic range) + 6x overdone Bayer dither!
      col = tex * v_gouraud;
      col += ps1Dither(ivec2(gl_FragCoord.xy)) * 6.5;
      col = floor(clamp(col, 0.0, 1.0) * 15.0 + 0.5) / 15.0;
    } else {
      // Clean modern perspective comparison
      col = clamp(tex * (v_gouraud * 1.8), 0.0, 1.0);
    }

    outColor = vec4(col, 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #34 ANISOTROPIC KUWAHARA (STRUCTURE TENSOR) + OIL IMPASTO RELIEF LIGHTING
  // --------------------------------------------------------------------------
  const IMPASTO_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_light;
  uniform int u_mode; // 0 = Kuwahara + Impasto Relief, 1 = Raw Scene

  // Rich procedural still-life / sunset harbor scene to filter with Kuwahara
  vec3 evalScene(vec2 p) {
    // Sunset coastal sky & ocean reflections
    vec3 sky = mix(vec3(0.95, 0.56, 0.30), vec3(0.14, 0.25, 0.48), clamp(p.y * 1.15 + 0.35, 0.0, 1.0));
    float sun = exp(-length(p - vec2(0.28, 0.24)) * 5.2);
    sky += vec3(1.0, 0.90, 0.58) * sun * 1.25;

    // Distant indigo headland
    float hillY = -0.05 + sin(p.x * 3.1 + 0.4) * 0.14 + cos(p.x * 6.5) * 0.04;
    vec3 col = sky;
    if (p.y < hillY) col = mix(vec3(0.16, 0.21, 0.36), vec3(0.32, 0.24, 0.38), clamp((hillY - p.y) * 4.0, 0.0, 1.0));

    // Impasto sunlit water below horizon y = -0.10
    if (p.y < -0.10) {
      float wave = sin(p.x * 16.0 + p.y * 32.0 + u_time * 0.6) * 0.5 + 0.5;
      col = mix(vec3(0.08, 0.24, 0.40), vec3(0.20, 0.48, 0.58), wave);
      float glint = exp(-abs(p.x - 0.28 + sin(p.y * 24.0) * 0.05) * 9.0);
      col += vec3(1.0, 0.72, 0.32) * glint * (0.6 + 0.4 * wave);
    }

    // Crimson sailboat hull & sunlit ochre sail
    vec2 sp = p - vec2(-0.24, -0.04);
    if (sp.y > 0.0 && sp.y < 0.34 && sp.x > -0.02 && sp.x < (0.20 - sp.y * 0.58)) {
      col = mix(vec3(0.96, 0.86, 0.62), vec3(0.90, 0.48, 0.24), clamp(sp.x * 5.0, 0.0, 1.0));
    }
    if (sp.y < 0.0 && sp.y > -0.09 && abs(sp.x - 0.06) < 0.17 + sp.y * 0.6) {
      col = vec3(0.72, 0.16, 0.18);
    }
    return col;
  }

  float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    vec2 px = vec2(1.0 / u_res.y);

    if (u_mode == 1) {
      outColor = vec4(evalScene(p), 1.0);
      return;
    }

    // Step 1: Unnormalized Structure Tensor J smoothed over 3x3 neighborhood (Kyprianidis 2009/2010)
    float Jxx = 0.0, Jyy = 0.0, Jxy = 0.0;
    for (int gy = -1; gy <= 1; gy++) {
      for (int gx = -1; gx <= 1; gx++) {
        vec2 o = p + vec2(float(gx), float(gy)) * px * 2.5;
        vec3 dx = (evalScene(o + vec2(px.x * 2.0, 0.0)) - evalScene(o - vec2(px.x * 2.0, 0.0))) * 0.5;
        vec3 dy = (evalScene(o + vec2(0.0, px.y * 2.0)) - evalScene(o - vec2(0.0, px.y * 2.0))) * 0.5;
        float w = (gx == 0 && gy == 0) ? 0.25 : 0.09375;
        Jxx += dot(dx, dx) * w;
        Jyy += dot(dy, dy) * w;
        Jxy += dot(dx, dy) * w;
      }
    }

    // Step 2: Eigenvalues -> tangent angle phi + anisotropy A in [0, 1]
    float diff = Jxx - Jyy;
    float disc = sqrt(diff * diff + 4.0 * Jxy * Jxy);
    float lam1 = 0.5 * (Jxx + Jyy + disc);
    float lam2 = max(0.0, 0.5 * (Jxx + Jyy - disc));
    float A = (lam1 + lam2 > 1e-5) ? (lam1 - lam2) / (lam1 + lam2) : 0.0;
    float phi = 0.5 * atan(2.0 * Jxy, diff) + 1.5707963; // tangent along edge

    // Step 3: Elliptical Anisotropic Kuwahara (4 rotated sectors aligned to tangent phi, max eccentricity 4)
    float rad = 6.0;
    float maj = rad * (1.0 + A);
    float minAx = rad / (1.0 + A);
    float cs = cos(phi), sn = sin(phi);
    mat2 R = mat2(cs, -sn, sn, cs);

    vec3 mSum[4];
    vec3 sSum[4];
    for (int k = 0; k < 4; k++) { mSum[k] = vec3(0.0); sSum[k] = vec3(0.0); }

    for (int k = 0; k < 4; k++) {
      float sx = (k == 0 || k == 3) ? 1.0 : -1.0;
      float sy = (k < 2) ? 1.0 : -1.0;
      float cnt = 0.0;
      for (int j = 0; j < 3; j++) {
        for (int i = 0; i < 3; i++) {
          vec2 local = vec2(sx * (float(i) + 0.5) * maj * 0.34, sy * (float(j) + 0.5) * minAx * 0.34);
          vec3 c = evalScene(p + (R * local) * px);
          mSum[k] += c;
          sSum[k] += c * c;
          cnt += 1.0;
        }
      }
      mSum[k] /= cnt;
      sSum[k] = abs(sSum[k] / cnt - mSum[k] * mSum[k]);
    }

    // Smooth inverse-variance weighting (Papari / Kyprianidis q = 8)
    vec3 kuwaharaCol = vec3(0.0);
    float wTot = 0.0;
    for (int k = 0; k < 4; k++) {
      float stdDev = sqrt(sSum[k].r + sSum[k].g + sSum[k].b + 1e-5);
      float wk = 1.0 / (1.0 + pow(stdDev * 18.0, 6.0));
      kuwaharaCol += mSum[k] * wk;
      wTot += wk;
    }
    kuwaharaCol /= max(wTot, 1e-5);

    // Step 4: Oil Impasto Relief Heightmap (bristle grooves aligned along tangent phi) + Raking Side-Light!
    vec2 alignedP = mat2(cs, sn, -sn, cs) * (p * 42.0);
    float bristle = sin(alignedP.y * 4.5 + sin(alignedP.x * 0.9) * 1.8) * 0.5 + 0.5;
    float ridge = sin(alignedP.x * 0.7 + alignedP.y * 0.35) * 0.5 + 0.5;
    float hC = luma(kuwaharaCol) * 0.65 + bristle * 0.25 + ridge * 0.30;

    // Finite-difference impasto normal perturbation + micro self-shadow under raking light
    vec2 eps = vec2(0.008, 0.0);
    vec2 apX = mat2(cs, sn, -sn, cs) * ((p + eps.xy) * 42.0);
    vec2 apY = mat2(cs, sn, -sn, cs) * ((p + eps.yx) * 42.0);
    float hX = luma(evalScene(p + eps.xy)) * 0.65 + (sin(apX.y * 4.5 + sin(apX.x * 0.9) * 1.8) * 0.5 + 0.5) * 0.25 + (sin(apX.x * 0.7 + apX.y * 0.35) * 0.5 + 0.5) * 0.30;
    float hY = luma(evalScene(p + eps.yx)) * 0.65 + (sin(apY.y * 4.5 + sin(apY.x * 0.9) * 1.8) * 0.5 + 0.5) * 0.25 + (sin(apY.x * 0.7 + apY.y * 0.35) * 0.5 + 0.5) * 0.30;

    vec3 impNorm = normalize(vec3((hC - hX) * 4.2, (hC - hY) * 4.2, 1.0));
    vec3 lDir = normalize(vec3(u_light - p, 0.32)); // Raking side light!
    float diffL = 0.72 + 0.42 * max(dot(impNorm, lDir), 0.0);
    // Glossy linseed oil resin specular concentrated along paint ridges
    vec3 hVec = normalize(lDir + vec3(0.0, 0.0, 1.0));
    float linseedSpec = pow(max(dot(impNorm, hVec), 0.0), 42.0) * 0.45;
    float creviceShadow = mix(0.84, 1.0, smoothstep(0.15, 0.75, bristle));

    vec3 finalCol = kuwaharaCol * diffL * creviceShadow + vec3(1.0, 0.95, 0.86) * linseedSpec;
    outColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #35 OLD FILM 35mm/16mm HALATION (LINEAR HDR -> R>G>B -> ACES -> GRAIN + GATE WEAVE)
  // --------------------------------------------------------------------------
  const FILM_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_lamp;
  uniform int u_stock; // 0 = CineStill 800T (No Remjet), 1 = Vision3 500T (Remjet), 2 = Generic Bloom (Washed)

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

  // Linear HDR night street scene (values >> 1.0 for tungsten lamps & neon signs!)
  vec3 evalHdrScene(vec2 p) {
    // Deep dark shadow buildings & night sky (very low linear reflectance!)
    vec3 col = vec3(0.012, 0.016, 0.026);
    if (p.y < -0.22) col = vec3(0.018, 0.018, 0.022); // Wet asphalt
    // Dark building silhouette on left
    if (p.x < -0.18 && p.y < 0.32) col = vec3(0.008, 0.009, 0.012);

    // Bright HDR Neon DINER window box (intensity = 10.0 linear!)
    vec2 boxD = abs(p - vec2(-0.50, 0.06)) - vec2(0.16, 0.09);
    float dWin = length(max(boxD, 0.0)) + min(max(boxD.x, boxD.y), 0.0);
    if (dWin < 0.0) {
      float bars = step(0.014, abs(p.x + 0.50));
      col += vec3(10.0, 8.2, 5.5) * bars;
    }

    // Draggable high-intensity tungsten streetlamp (intensity = 22.0 linear!)
    float dLamp = length(p - u_lamp);
    if (dLamp < 0.065) col += vec3(22.0, 18.5, 13.5);
    // Dark lamp pole silhouette crossing in front of high-contrast edge
    if (abs(p.x - u_lamp.x) < 0.012 && p.y < u_lamp.y - 0.05) col = vec3(0.006);

    // Distant cyan neon sign (intensity = 8.0 linear)
    float dNeon = length(p - vec2(0.55, 0.14));
    if (dNeon < 0.05) col += vec3(2.5, 9.5, 11.0);

    return col;
  }

  // ACES Filmic Tone Mapping (soft highlight roll-off from HDR -> [0,1])
  vec3 acesTonemap(vec3 x) {
    const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    // 24fps mechanical Gate Weave (sub-pixel frame jitter + subtle film breath!)
    float frame24 = floor(u_time * 24.0);
    vec2 weave = vec2(hash(vec2(frame24, 1.3)) - 0.5, hash(vec2(frame24, 7.9)) - 0.5) * 0.0045;
    float filmBreath = 1.0 + (hash(vec2(frame24, 19.1)) - 0.5) * 0.04;

    vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y + weave;

    // PASS 1: Evaluate raw Linear HDR scene
    vec3 hdr = evalHdrScene(p);

    // PASS 2: Linear HDR Halation vs Optical Bloom (BEFORE Tone Mapping!)
    vec3 scatter = vec3(0.0);
    if (u_stock == 0 || u_stock == 1) {
      // Physical film-base back-scatter: asymmetric channel radii (Red widest -> hits Red emulsion first!)
      float strength = (u_stock == 0) ? 0.24 : 0.055; // CineStill 800T vs Vision3 Remjet
      float radR = (u_stock == 0) ? 0.095 : 0.038;
      float radG = radR * 0.42;
      float radB = radR * 0.16;

      for (int i = 0; i < 12; i++) {
        float ang = float(i) * 0.5235987;
        vec2 dir = vec2(cos(ang), sin(ang));
        for (int r = 1; r <= 2; r++) {
          float s = float(r) * 0.5;
          float w = (r == 1) ? 0.65 : 0.35;
          scatter.r += max(0.0, evalHdrScene(p + dir * radR * s).r - 1.2) * w;
          scatter.g += max(0.0, evalHdrScene(p + dir * radG * s).g - 1.8) * w * 0.38;
          scatter.b += max(0.0, evalHdrScene(p + dir * radB * s).b - 3.0) * w * 0.08;
        }
      }
      hdr += (scatter / 12.0) * strength;
    } else {
      // Generic Neutral Lens Bloom (lifts blacks & washes out contrast across all channels equally)
      for (int i = 0; i < 12; i++) {
        float ang = float(i) * 0.5235987;
        vec2 dir = vec2(cos(ang), sin(ang));
        scatter += evalHdrScene(p + dir * 0.075);
      }
      hdr += (scatter / 12.0) * 0.16 + vec3(0.055);
    }

    // PASS 3: Exposure + ACES Filmic Tone Mapping
    vec3 col = acesTonemap(hdr * 0.72 * filmBreath);

    // PASS 4: Luminance-Dependent Dynamic Dye-Cloud Film Grain (strongest in midtones/shadows, fades in pure highlights!)
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    float grainMask = smoothstep(0.0, 0.18, lum) * (1.0 - smoothstep(0.55, 0.98, lum)) + 0.18 * (1.0 - lum);
    vec3 dyeGrain = vec3(
      hash(gl_FragCoord.xy + frame24 * 13.7),
      hash(gl_FragCoord.xy + frame24 * 29.3 + 5.1),
      hash(gl_FragCoord.xy + frame24 * 47.9 + 11.4)
    ) - 0.5;
    col += dyeGrain * 0.095 * grainMask;

    // Film gate frame vignette
    col *= 1.0 - 0.32 * dot(p * vec2(0.75, 1.0), p * vec2(0.75, 1.0));
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #36 ANALOG VHS COLOR-UNDER (YIQ 629kHz BLEED + 6.5-LINE HEAD SWITCH + TRACKING + DOC)
  // --------------------------------------------------------------------------
  const VHS_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform float u_track; // 0..1 tracking error bar trigger
  uniform int u_mode;    // 0 = Authentic VHS Color-Under YIQ, 1 = Fake Sharp RGB Split
  uniform int u_doc;     // 1 = Dropout Compensator ON (copies y-1), 0 = Raw black/white dropout streaks

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  // Classic SMPTE-inspired broadcast test & retro title scene
  vec3 evalBroadcast(vec2 uv) {
    // 7 SMPTE color bars on upper 65%
    if (uv.y > 0.34) {
      int bar = int(floor(uv.x * 7.0));
      vec3 cols[7] = vec3[7](
        vec3(0.78, 0.78, 0.78), vec3(0.84, 0.80, 0.12), vec3(0.12, 0.78, 0.82),
        vec3(0.14, 0.74, 0.22), vec3(0.76, 0.16, 0.78), vec3(0.82, 0.14, 0.16), vec3(0.14, 0.22, 0.82)
      );
      vec3 c = cols[clamp(bar, 0, 6)];
      // High-contrast white center title box & moving timestamp bar
      if (abs(uv.x - 0.5) < 0.24 && abs(uv.y - 0.66) < 0.11) {
        c = vec3(0.08, 0.10, 0.16);
        if (abs(uv.x - 0.5) < 0.21 && abs(uv.y - 0.66) < 0.07) {
          float stripe = step(0.45, fract((uv.x + u_time * 0.18) * 14.0));
          c = mix(vec3(0.92, 0.24, 0.18), vec3(0.96, 0.94, 0.88), stripe);
        }
      }
      return c;
    }
    // Lower dark studio band with crisp red REC indicator
    vec3 low = vec3(0.07, 0.08, 0.11);
    if (length((uv - vec2(0.16, 0.20)) * vec2(1.9, 1.0)) < 0.045) low = vec3(0.95, 0.14, 0.12);
    if (uv.x > 0.28 && uv.x < 0.84 && abs(uv.y - 0.20) < 0.025) low = vec3(0.88, 0.86, 0.78);
    return low;
  }

  vec3 rgbToYiq(vec3 c) {
    return vec3(
      dot(c, vec3(0.299, 0.587, 0.114)),
      dot(c, vec3(0.596, -0.274, -0.322)),
      dot(c, vec3(0.211, -0.523, 0.312))
    );
  }
  vec3 yiqToRgb(vec3 y) {
    return vec3(
      dot(y, vec3(1.0, 0.956, 0.621)),
      dot(y, vec3(1.0, -0.272, -0.647)),
      dot(y, vec3(1.0, -1.106, 1.703))
    );
  }

  void main() {
    vec2 uv = v_uv;
    float lineIdx = floor((1.0 - uv.y) * 240.0); // 240 visible NTSC lines

    // ARTIFACT 1: Timebase horizontal jitter per scanline
    float tbJitter = (hash(vec2(lineIdx, floor(u_time * 30.0))) - 0.5) * 0.0038;

    // ARTIFACT 2: 6.5-line Bottom Head-Switching Tear (lines 233..240!)
    float headTear = 0.0;
    if (lineIdx > 232.0) {
      float tProg = (lineIdx - 232.0) / 8.0;
      headTear = (0.045 + 0.02 * sin(u_time * 40.0)) * tProg;
    }

    // ARTIFACT 3: Tracking Error FM loss-of-lock band (triggered on click or gentle drift)
    float trackY = fract(0.78 - u_time * 0.14);
    float trackBand = u_track * exp(-pow(abs(uv.y - trackY) * 18.0, 2.0));
    float trackShift = trackBand * (hash(vec2(lineIdx, u_time)) - 0.5) * 0.075;

    vec2 sampleUv = vec2(fract(uv.x + tbJitter + headTear + trackShift), uv.y);

    vec3 col;
    if (u_mode == 0) {
      // AUTHENTIC VHS COLOR-UNDER (YIQ):
      // Luma Y stays sharp (~240 TVL), Chroma I/Q is heavily low-pass blurred + DELAYED TO THE RIGHT!
      float Y = rgbToYiq(evalBroadcast(sampleUv)).x;
      // Soft horizontal Luma bandwidth (~3 MHz)
      Y = Y * 0.6 + rgbToYiq(evalBroadcast(sampleUv - vec2(0.003, 0.0))).x * 0.2 + rgbToYiq(evalBroadcast(sampleUv + vec2(0.003, 0.0))).x * 0.2;

      vec2 IQ = vec2(0.0);
      float wSum = 0.0;
      // Wide asymmetric FIR low-pass filter shifted right (+0.45us chroma delay!)
      for (int k = -5; k <= 5; k++) {
        float off = (float(k) * 0.0065) - 0.011; // negative sample offset shifts chroma RIGHT!
        float w = exp(-float(k * k) * 0.14);
        IQ += rgbToYiq(evalBroadcast(vec2(clamp(sampleUv.x + off, 0.0, 1.0), sampleUv.y))).yz * w;
        wSum += w;
      }
      IQ /= wSum;

      // Subtle NTSC hue wandering per scanline + stretched chroma noise
      float hueDrift = sin(lineIdx * 0.08 + u_time * 2.5) * 0.06;
      float cs = cos(hueDrift), sn = sin(hueDrift);
      IQ = mat2(cs, -sn, sn, cs) * IQ;
      float cNoise = (hash(vec2(floor(uv.x * 28.0), lineIdx + floor(u_time * 24.0))) - 0.5) * 0.07;
      IQ += vec2(cNoise, -cNoise * 0.5);

      col = yiqToRgb(vec3(Y, IQ));
    } else {
      // FAKE VHS: Naive sharp RGB channel split (the cliché mistake warned against in Wave 3 report!)
      col.r = evalBroadcast(sampleUv + vec2(0.014, 0.0)).r;
      col.g = evalBroadcast(sampleUv).g;
      col.b = evalBroadcast(sampleUv - vec2(0.014, 0.0)).b;
    }

    // Desaturated FM snow inside Tracking Error band
    if (trackBand > 0.05) {
      float snow = hash(vec2(floor(uv.x * 220.0), lineIdx + u_time * 60.0));
      col = mix(col, vec3(snow), trackBand * 0.85);
    }

    // ARTIFACT 4: Oxide Dropouts + Optional DOC (Dropout Compensator repeats line y - 1!)
    float dropSeed = hash(vec2(lineIdx, floor(u_time * 12.0)));
    if (dropSeed > 0.986) {
      float startX = hash(vec2(lineIdx * 3.1, floor(u_time * 12.0)));
      if (uv.x > startX && uv.x < startX + 0.14) {
        if (u_doc == 1) {
          // DOC replaces lost oxide streak with previous scanline y - 1
          col = evalBroadcast(vec2(sampleUv.x, clamp(uv.y + 1.0 / 240.0, 0.0, 1.0)));
        } else {
          // Raw white/black dropout comet streak
          col = vec3(smoothstep(startX + 0.14, startX, uv.x));
        }
      }
    }

    // Mild 240p interlaced scanline texture
    col *= 0.92 + 0.08 * sin(uv.y * 240.0 * 3.14159);
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #37 BRASS ASTROLABE (ANISOTROPIC GGX + RE-ORTHOGONALIZED TBN) &
  //     ILLUMINATED MANUSCRIPT RAISED GOLD LEAF ON ARMENIAN BOLE GESSO
  // --------------------------------------------------------------------------
  const ASTRO_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_light;
  uniform int u_mode; // 0 = Brass Astrolabe (Anisotropic GGX), 1 = Raised Gold Leaf on Armenian Bole

  // Anisotropic GGX Microfacet Distribution D_aniso (Walter / Disney / glTF KHR_materials_anisotropy)
  float D_GGX_Aniso(float ndoth, float hdotT, float hdotB, float at, float ab) {
    float a2 = at * ab;
    vec3 v = vec3(ab * hdotT, at * hdotB, a2 * ndoth);
    float v2 = dot(v, v);
    float w2 = a2 / max(v2, 1e-6);
    return a2 * w2 * w2 * 0.318309886;
  }

  // Conductor Fresnel using Complex IOR approximation (F0 + Edge Tint for Gold Au ~89% reflectance!)
  vec3 fresnelConductor(float vdoth, vec3 f0, vec3 edgeTint) {
    float f = pow(1.0 - clamp(vdoth, 0.0, 1.0), 5.0);
    return mix(f0, edgeTint, f);
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    vec3 V = normalize(vec3(-p * 0.5, 1.0));
    vec3 L = normalize(vec3(u_light - p, 0.65));
    vec3 H = normalize(L + V);

    if (u_mode == 0) {
      // === MODE A: PLANISPHERIC BRASS ASTROLABE ===
      float r = length(p);
      float ang = atan(p.y, p.x);

      // Dark slate desk behind circular brass mater
      if (r > 0.45) {
        vec3 desk = mix(vec3(0.07, 0.08, 0.10), vec3(0.03, 0.04, 0.05), clamp((r - 0.45) * 2.5, 0.0, 1.0));
        float sh = (1.0 - smoothstep(0.45, 0.50, length(p - vec2(0.02, -0.025))));
        outColor = vec4(desk * (1.0 - 0.65 * sh), 1.0);
        return;
      }

      // Polar Stereographic Projection Almucantars (altitude circles on Tympanum!)
      float etchMask = 0.0;
      // Outer limb 360-degree & 24-hour etched ticks
      if (r > 0.37 && r < 0.44) {
        float tick = (1.0 - smoothstep(0.005, 0.018, abs(fract(ang * 3.8197) - 0.5)));
        etchMask = max(etchMask, tick * step(0.385, r));
      }
      // Stereographic almucantars centered along vertical meridian
      for (int i = 0; i < 4; i++) {
        float alt = float(i) * 0.055;
        float cY = 0.11 + alt * 0.55;
        float radA = 0.25 - alt * 0.78;
        float dRing = abs(length(p - vec2(0.0, cY)) - radA);
        etchMask = max(etchMask, (1.0 - smoothstep(0.001, 0.0045, dRing)) * step(r, 0.365));
      }
      // Rotating off-centered Ecliptic Rete ring + Rule pointer
      float reteAng = u_time * 0.28;
      vec2 rp = mat2(cos(reteAng), -sin(reteAng), sin(reteAng), cos(reteAng)) * p;
      float dEcliptic = abs(length(rp - vec2(0.0, -0.07)) - 0.20);
      float isRete = (1.0 - smoothstep(0.011, 0.016, dEcliptic)) * step(r, 0.365);
      float isRule = (1.0 - smoothstep(0.009, 0.014, abs(rp.y))) * step(abs(rp.x), 0.42);

      // Rose-engine Guilloche radial wave micro-grooves!
      float guilloche = sin(r * 140.0 + sin(ang * 12.0) * 1.4) * 0.06;

      // Perturbed normal from etched grooves + Guilloche
      vec3 N = normalize(vec3(
        cos(ang) * guilloche + (etchMask * 0.25),
        sin(ang) * guilloche - (etchMask * 0.25),
        1.0
      ));
      // Radial brushed tangent T_base = (-sin, cos, 0), RE-ORTHOGONALIZED against N (mandatory!)
      vec3 T_raw = normalize(vec3(-sin(ang), cos(ang), 0.0));
      vec3 T = normalize(T_raw - N * dot(N, T_raw));
      vec3 B = cross(N, T);

      // Anisotropic GGX: at (along groove) = 0.10, ab (across groove) = 0.42 -> specular stretches radially!
      float at = mix(0.10, 0.55, etchMask);
      float ab = mix(0.46, 0.65, etchMask);
      float D = D_GGX_Aniso(max(dot(N, H), 0.001), dot(H, T), dot(H, B), at, ab);
      vec3 brassF0 = mix(vec3(0.86, 0.68, 0.30), vec3(0.95, 0.80, 0.42), max(isRete, isRule));
      vec3 F = fresnelConductor(dot(V, H), brassF0, vec3(1.0, 0.96, 0.82));

      // Acid-etched oxidized dark matte recessed grooves vs polished brushed brass
      vec3 spec = F * D * 0.28 * max(dot(N, L), 0.0);
      vec3 diff = brassF0 * (0.22 + 0.35 * max(dot(N, L), 0.0));
      vec3 col = mix(diff + spec, vec3(0.14, 0.11, 0.07) * (0.6 + 0.4 * max(dot(N, L), 0.0)), etchMask * 0.82);

      // Center rivet pin
      if (r < 0.032) col = vec3(0.92, 0.78, 0.45) * (0.5 + 0.6 * max(dot(N, L), 0.0));
      outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      return;
    }

    // === MODE B: ILLUMINATED MANUSCRIPT — RAISED GOLD LEAF ON ARMENIAN BOLE GESSO ===
    // Organic rough vellum parchment (EON rough diffuse)
    float grain = fract(sin(dot(floor(gl_FragCoord.xy * 0.7), vec2(12.9898, 78.233))) * 43758.5453);
    vec3 vellum = vec3(0.92, 0.87, 0.76) * (0.94 + grain * 0.06) * (0.78 + 0.25 * max(dot(vec3(0,0,1), L), 0.0));

    // Gothic illuminated frame & central diamond-circle gold medallion
    vec2 bp = abs(p);
    float dMedallion = min(length(p) - 0.24, max(bp.x, bp.y) - 0.19);
    float inGold = (1.0 - smoothstep(-0.008, 0.008, dMedallion));

    // Ornate Lapis Lazuli blue & Vermilion ink border around medallion
    float dBorder = abs(max(bp.x, bp.y) - 0.34);
    float inLapis = (1.0 - smoothstep(0.025, 0.032, dBorder));
    float inIronInk = (1.0 - smoothstep(0.002, 0.006, abs(dBorder - 0.032))) + (1.0 - smoothstep(0.002, 0.006, abs(dMedallion - 0.012)));

    vec3 basePage = mix(vellum, vec3(0.10, 0.24, 0.56) * (0.85 + grain * 0.12), inLapis);
    basePage = mix(basePage, vec3(0.16, 0.13, 0.11), clamp(inIronInk, 0.0, 1.0));

    if (inGold > 0.01) {
      // Pillowed Gesso Normal Dome (captures light from wide viewing angles!)
      vec2 domeGrad = p * 3.1;
      // Burnished tooling micro-dots around ring
      float toolDots = sin(atan(p.y, p.x) * 24.0) * (1.0 - smoothstep(0.0, 0.03, abs(length(p) - 0.17))) * 0.25;
      vec3 N = normalize(vec3(domeGrad.x + toolDots, domeGrad.y + toolDots, 1.0));

      // Micro-cracks near edge exposing matte red Armenian Bole clay (hematite + kaolinite, metallic = 0!)
      float crackNoise = sin(p.x * 48.0 + sin(p.y * 36.0)) * cos(p.y * 52.0);
      float boleMask = smoothstep(0.17, 0.23, length(p)) * smoothstep(0.45, 0.72, crackNoise);

      // Gold (Au) Complex IOR: ~89% normal reflectance F0 = (1.0, 0.78, 0.34), bright edge tint
      vec3 F_gold = fresnelConductor(dot(V, H), vec3(0.98, 0.77, 0.31), vec3(1.0, 0.94, 0.72));
      float spec = pow(max(dot(N, H), 0.0), 36.0) * 1.35;
      vec3 envBounce = mix(vec3(0.32, 0.22, 0.08), vec3(1.0, 0.88, 0.56), max(dot(N, L), 0.0));
      vec3 goldCol = F_gold * (envBounce * 0.85 + spec);

      // Matte red Armenian Bole clay exposed along worn gold edges
      vec3 armenianBole = vec3(0.54, 0.16, 0.12) * (0.65 + 0.35 * max(dot(N, L), 0.0));
      vec3 leaf = mix(goldCol, armenianBole, boleMask);

      basePage = mix(basePage, leaf, inGold);
    }

    outColor = vec4(clamp(basePage, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // HELPER: WebGL2 Quad & 3D Mesh Compilation with Context Cleanup
  // --------------------------------------------------------------------------
  function releaseRunner(prev) {
    if (prev && prev.gl) {
      try { prev.gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch (_) {}
    }
  }

  function compileProg(gl, vsSrc, fsSrc) {
    const cmp = (t, s) => {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('[Wave3 Shader]', gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };
    const vs = cmp(gl.VERTEX_SHADER, vsSrc);
    const fs = cmp(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn('[Wave3 Program Link]', gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  }

  function createQuadRunner(canvas, fsSrc, prev) {
    releaseRunner(prev);
    const gl = canvas.getContext('webgl2', { antialias: true });
    if (!gl) return null;
    const prog = compileProg(gl, QUAD_VERT, fsSrc);
    if (!prog) return null;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return { gl, prog };
  }

  // Create real 3D Low-Poly Cube Mesh (24 vertices, 12 triangles) for PS1 Affine + Vertex Snap!
  function createPs1Runner(canvas, prev) {
    releaseRunner(prev);
    const gl = canvas.getContext('webgl2', { antialias: false }); // Crisp nearest-neighbor PS1 pixels!
    if (!gl) return null;
    const prog = compileProg(gl, PS1_VERT, PS1_FRAG);
    if (!prog) return null;

    // 6 faces * 4 vertices (pos xyz, norm xyz, uv)
    const faces = [
      { n: [0, 0, 1],  v: [[-1,-1, 1],[ 1,-1, 1],[ 1, 1, 1],[-1, 1, 1]] },
      { n: [0, 0,-1],  v: [[ 1,-1,-1],[-1,-1,-1],[-1, 1,-1],[ 1, 1,-1]] },
      { n: [0, 1, 0],  v: [[-1, 1, 1],[ 1, 1, 1],[ 1, 1,-1],[-1, 1,-1]] },
      { n: [0,-1, 0],  v: [[-1,-1,-1],[ 1,-1,-1],[ 1,-1, 1],[-1,-1, 1]] },
      { n: [1, 0, 0],  v: [[ 1,-1, 1],[ 1,-1,-1],[ 1, 1,-1],[ 1, 1, 1]] },
      { n: [-1, 0, 0], v: [[-1,-1,-1],[-1,-1, 1],[-1, 1, 1],[-1, 1,-1]] }
    ];
    const uvs = [[0, 1], [1, 1], [1, 0], [0, 0]];
    const verts = [], idxs = [];
    faces.forEach((f, fi) => {
      const base = fi * 4;
      f.v.forEach((p, vi) => verts.push(p[0], p[1], p[2], f.n[0], f.n[1], f.n[2], uvs[vi][0], uvs[vi][1]));
      idxs.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const ebo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idxs), gl.STATIC_DRAW);

    const stride = 8 * 4;
    const pLoc = gl.getAttribLocation(prog, 'a_pos');
    const nLoc = gl.getAttribLocation(prog, 'a_norm');
    const uLoc = gl.getAttribLocation(prog, 'a_uv');
    gl.enableVertexAttribArray(pLoc); gl.vertexAttribPointer(pLoc, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(nLoc); gl.vertexAttribPointer(nLoc, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(uLoc); gl.vertexAttribPointer(uLoc, 2, gl.FLOAT, false, stride, 24);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    return { gl, prog, vao, count: idxs.length };
  }

  // Minimal 4x4 perspective + XY rotation matrix helper for #33 PS1 Cube
  function makeMvp(aspect, rx, ry) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    // Rotation Y * X (3x3)
    const r00 = cy,      r01 = sy * sx, r02 = sy * cx;
    const r10 = 0,       r11 = cx,      r12 = -sx;
    const r20 = -sy,     r21 = cy * sx, r22 = cy * cx;
    const nmat = new Float32Array([r00, r10, r20, r01, r11, r21, r02, r12, r22]);

    // Perspective projection (fov ~54deg, z = -3.25 for stronger visible Affine warp!)
    const f = 1.95, near = 0.4, far = 20.0, tz = -3.25;
    const nf = 1 / (near - far);
    const p0 = f / aspect, p5 = f, p10 = (far + near) * nf, p14 = 2 * far * near * nf;

    const mvp = new Float32Array([
      p0 * r00, p5 * r10, p10 * r20, -r20,
      p0 * r01, p5 * r11, p10 * r21, -r21,
      p0 * r02, p5 * r12, p10 * r22, -r22,
      0,        0,        p10 * tz + p14, -tz
    ]);
    return { mvp, nmat };
  }

  const runners = {};
  let globalBound = false;
  const st = {
    ps1: { rx: 0.45, ry: 0.5, mode: 0, drag: false, lx: 0, ly: 0 },
    imp: { lx: -0.55, ly: 0.25, mode: 0, drag: false },
    flm: { lx: 0.14, ly: 0.14, stock: 0, drag: false },
    vhs: { track: 0.18, mode: 0, doc: 1 },
    ast: { lx: 0.32, ly: 0.30, mode: 0 }
  };

  function getStageMarkup(id) {
    if (id === 'ps1retro') {
      return `
        <div class="relative h-60 bg-[#11131D] overflow-hidden select-none cursor-grab active:cursor-grabbing" id="ps1-wrap">
          <canvas id="ps1-canvas" width="320" height="160" class="pixelated-canvas w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-black/75 text-emerald-300 border border-emerald-400/40">
              PS1 320p · Kéo xoay khối Affine
            </span>
            <button id="ps1-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-emerald-400 text-slate-950 cursor-pointer">
              PS1 Chuẩn (±4/256)
            </button>
          </div>
        </div>`;
    }
    if (id === 'impasto') {
      return `
        <div class="relative h-60 bg-[#1B2236] overflow-hidden select-none cursor-move" id="imp-wrap">
          <canvas id="imp-canvas" width="440" height="210" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/65 text-amber-200 border border-amber-400/40">
              Kéo đèn xiên soi sống sơn dầu Impasto
            </span>
            <button id="imp-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-300 text-slate-950 cursor-pointer">
              Kuwahara + Impasto
            </button>
          </div>
        </div>`;
    }
    if (id === 'filmhalation') {
      return `
        <div class="relative h-60 bg-[#080A10] overflow-hidden select-none cursor-move" id="flm-wrap">
          <canvas id="flm-canvas" width="440" height="210" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/70 text-orange-300 border border-orange-400/40">
              HDR → Halation → ACES · Kéo đèn
            </span>
            <button id="flm-stock-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-orange-500 text-white cursor-pointer">
              CineStill 800T
            </button>
          </div>
        </div>`;
    }
    if (id === 'vhscolorunder') {
      return `
        <div class="relative h-60 bg-[#090B0E] overflow-hidden select-none cursor-pointer" id="vhs-wrap">
          <canvas id="vhs-canvas" width="440" height="210" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 pointer-events-none">
            <span class="px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-black/75 text-cyan-200 border border-cyan-400/40">
              Bấm tạo lỗi Tracking · Đáy 6.5 dòng
            </span>
            <div class="flex gap-1 pointer-events-auto">
              <button id="vhs-mode-btn" type="button" class="px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-cyan-400 text-slate-950 cursor-pointer">YIQ Color-Under</button>
              <button id="vhs-doc-btn" type="button" class="px-2 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-white/90 text-slate-950 cursor-pointer">DOC: Bật</button>
            </div>
          </div>
        </div>`;
    }
    if (id === 'astrolabe') {
      return `
        <div class="relative h-60 bg-[#0B0D12] overflow-hidden select-none cursor-move" id="ast-wrap">
          <canvas id="ast-canvas" width="440" height="210" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/70 text-amber-200 border border-amber-400/40">
              Di ánh sáng xem GGX Dị hướng / Lá vàng Au
            </span>
            <button id="ast-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#D4A359] text-slate-950 cursor-pointer">
              Brass Astrolabe
            </button>
          </div>
        </div>`;
    }
    return '';
  }

  function mountAll() {
    const Pool = window.Vault.GpuPool;

    // #33 PS1 Authentic 3D Mesh
    const cPs1 = document.getElementById('ps1-canvas');
    if (cPs1 && !cPs1.dataset.bound) {
      cPs1.dataset.bound = '1';
      Pool.register('w3-ps1', cPs1, {
        mount: (cv) => createPs1Runner(cv),
        render: ({ gl, prog, vao, count }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.clearColor(0.06, 0.08, 0.13, 1.0);
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.useProgram(prog);
          gl.bindVertexArray(vao);
          const rx = st.ps1.rx + (st.ps1.drag ? 0 : Math.sin(sec * 0.7) * 0.18);
          const ry = st.ps1.ry + (st.ps1.drag ? 0 : sec * 0.65);
          const { mvp, nmat } = makeMvp(gl.canvas.width / gl.canvas.height, rx, ry);
          gl.uniformMatrix4fv(gl.getUniformLocation(prog, 'u_mvp'), false, mvp);
          gl.uniformMatrix3fv(gl.getUniformLocation(prog, 'u_nmat'), false, nmat);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.ps1.mode);
          gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        }
      });

      document.getElementById('ps1-wrap')?.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        st.ps1.drag = true; st.ps1.lx = e.clientX; st.ps1.ly = e.clientY;
      });
      const ps1Labels = ['PS1 Chuẩn (±4/256)', 'PS1 Giả (Bayer 6×)', 'Hiện đại (Persp)'];
      document.getElementById('ps1-mode-btn')?.addEventListener('click', (e) => {
        st.ps1.mode = (st.ps1.mode + 1) % 3;
        e.currentTarget.textContent = ps1Labels[st.ps1.mode];
        playSfx('mech');
      });
    }

    // #34 Anisotropic Kuwahara + Oil Impasto
    const cImp = document.getElementById('imp-canvas');
    if (cImp && !cImp.dataset.bound) {
      cImp.dataset.bound = '1';
      Pool.register('w3-impasto', cImp, {
        mount: (cv) => createQuadRunner(cv, IMPASTO_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_light'), st.imp.lx, st.imp.ly);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.imp.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const impWrap = document.getElementById('imp-wrap');
      const moveImp = (e) => {
        const r = impWrap.getBoundingClientRect();
        st.imp.lx = (((e.clientX - r.left) / r.width) - 0.5) * (r.width / Math.max(1, r.height));
        st.imp.ly = -(((e.clientY - r.top) / r.height) - 0.5);
      };
      impWrap?.addEventListener('pointermove', moveImp);
      document.getElementById('imp-mode-btn')?.addEventListener('click', (e) => {
        st.imp.mode = st.imp.mode ? 0 : 1;
        e.currentTarget.textContent = st.imp.mode ? 'Ảnh gốc (Phẳng)' : 'Kuwahara + Impasto';
        playSfx('paper');
      });
    }

    // #35 Old Film Halation (Linear HDR)
    const cFlm = document.getElementById('flm-canvas');
    if (cFlm && !cFlm.dataset.bound) {
      cFlm.dataset.bound = '1';
      Pool.register('w3-film', cFlm, {
        mount: (cv) => createQuadRunner(cv, FILM_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_lamp'), st.flm.lx, st.flm.ly);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_stock'), st.flm.stock);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const flmWrap = document.getElementById('flm-wrap');
      const moveLamp = (e) => {
        const r = flmWrap.getBoundingClientRect();
        st.flm.lx = (((e.clientX - r.left) / r.width) - 0.5) * (r.width / Math.max(1, r.height));
        st.flm.ly = -(((e.clientY - r.top) / r.height) - 0.5);
      };
      flmWrap?.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { st.flm.drag = true; moveLamp(e); } });
      flmWrap?.addEventListener('pointermove', (e) => { if (st.flm.drag) moveLamp(e); });
      const stockLabels = ['CineStill 800T', 'Vision3 (Remjet)', 'Bloom thường (Đục)'];
      document.getElementById('flm-stock-btn')?.addEventListener('click', (e) => {
        st.flm.stock = (st.flm.stock + 1) % 3;
        e.currentTarget.textContent = stockLabels[st.flm.stock];
        playSfx('mech');
      });
    }

    // #36 Analog VHS Color-Under
    const cVhs = document.getElementById('vhs-canvas');
    if (cVhs && !cVhs.dataset.bound) {
      cVhs.dataset.bound = '1';
      Pool.register('w3-vhs', cVhs, {
        mount: (cv) => createQuadRunner(cv, VHS_FRAG),
        render: ({ gl, prog }, sec) => {
          st.vhs.track = Math.max(0.14, st.vhs.track * 0.965);
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_track'), st.vhs.track);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.vhs.mode);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_doc'), st.vhs.doc);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      document.getElementById('vhs-wrap')?.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        st.vhs.track = 1.0;
        playSfx('crank');
      });
      document.getElementById('vhs-mode-btn')?.addEventListener('click', (e) => {
        st.vhs.mode = st.vhs.mode ? 0 : 1;
        e.currentTarget.textContent = st.vhs.mode ? 'RGB Giả (Lệch cứng)' : 'YIQ Color-Under';
        playSfx('mech');
      });
      document.getElementById('vhs-doc-btn')?.addEventListener('click', (e) => {
        st.vhs.doc = st.vhs.doc ? 0 : 1;
        e.currentTarget.textContent = st.vhs.doc ? 'DOC: Bật' : 'DOC: Tắt';
        playSfx('mech');
      });
    }

    // #37 Brass Astrolabe & Raised Gold Leaf Manuscript
    const cAst = document.getElementById('ast-canvas');
    if (cAst && !cAst.dataset.bound) {
      cAst.dataset.bound = '1';
      Pool.register('w3-astrolabe', cAst, {
        mount: (cv) => createQuadRunner(cv, ASTRO_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_light'), st.ast.lx, st.ast.ly);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.ast.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const astWrap = document.getElementById('ast-wrap');
      astWrap?.addEventListener('pointermove', (e) => {
        const r = astWrap.getBoundingClientRect();
        st.ast.lx = (((e.clientX - r.left) / r.width) - 0.5) * (r.width / Math.max(1, r.height));
        st.ast.ly = -(((e.clientY - r.top) / r.height) - 0.5);
      });
      document.getElementById('ast-mode-btn')?.addEventListener('click', (e) => {
        st.ast.mode = st.ast.mode ? 0 : 1;
        e.currentTarget.textContent = st.ast.mode ? 'Lá Vàng Thủ Bản' : 'Brass Astrolabe';
        playSfx('chime');
      });
    }

    if (!globalBound) {
      globalBound = true;
      window.addEventListener('pointerup', () => {
        st.ps1.drag = false;
        st.flm.drag = false;
      });
      window.addEventListener('pointermove', (e) => {
        if (st.ps1.drag) {
          st.ps1.ry += (e.clientX - st.ps1.lx) * 0.015;
          st.ps1.rx += (e.clientY - st.ps1.ly) * 0.015;
          st.ps1.lx = e.clientX; st.ps1.ly = e.clientY;
        }
      });
    }
  }

  function getShaderSource(id) {
    const map = {
      ps1retro: { vert: PS1_VERT, frag: PS1_FRAG },
      impasto: { vert: QUAD_VERT, frag: IMPASTO_FRAG },
      filmhalation: { vert: QUAD_VERT, frag: FILM_FRAG },
      vhscolorunder: { vert: QUAD_VERT, frag: VHS_FRAG },
      astrolabe: { vert: QUAD_VERT, frag: ASTRO_FRAG }
    };
    return map[id] || null;
  }

  return { getStageMarkup, mountAll, getShaderSource };
})();
