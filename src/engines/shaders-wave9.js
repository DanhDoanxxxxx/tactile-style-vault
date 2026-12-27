// ============================================================================
// TACTILE STYLE VAULT — Wave 9 Research-Authentic GPU Shaders (#62-#66)
// Built directly from "Nghiên Cứu Chuyên Sâu Wave 9: 5 Chất Liệu 60fps" (2026):
//   #62 Giấy Dó Phủ Điệp Đông Hồ (EON r=0.88 + Pine Brush Normal + CaCO3 Micro-Flake Glint + Woodblock Overprint)
//   #63 Đá Quý Labradorite & Mắt Hổ (Snell Cabochon + Bøggild Bragg 3-Tap Wyman CIE + Tiger's Eye Chatoyancy)
//   #64 Vải Lụa Tơ Tằm & Nhung Velvet (Triangular Fibroin Dual Aniso GGX + Charlie Sheen NDF Energy-Conserving Dark Core)
//   #65 Gốm Men Raku Đồng Khử (4-Domain Carbon Clay + Voronoi Crazing + Pinholes + 6-Tap Complex Airy Cu2O/Cu)
//   #66 Màn Hình VFD ZnO:Zn 505nm (3-Layer Glass Ghost Parallax + 1000K Tungsten Filaments + Hex Grid + AgX HDR Bloom)
// Strict GLSL ES 3.00 invariants: Shared Linear HDR + EON + SpecAA (T=0.10) + AgX, uniform-flow derivatives, zero pow(neg), zero reversed smoothstep!
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.Engines = window.Vault.Engines || {};

window.Vault.Engines.ShadersWave9 = (() => {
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

  // Shared Wave 9 Prelude: Safe math, EON (Portsmouth et al. 2025), Geom Specular AA (T=0.10), AgX + sRGB
  const SHARED_PRELUDE = `
  const float PI = 3.14159265359;
  const float INV_PI = 0.31830988618;
  const float EON_C1 = 0.2877934;
  const float EON_GF_AVG = 0.0724883;

  float safePow(float x, float e) { return pow(max(x, 1e-6), e); }
  vec3 safePow3(vec3 x, vec3 e) { return pow(max(x, vec3(1e-6)), e); }

  vec3 schlickFresnel(float cosT, vec3 f0) {
    float t = 1.0 - clamp(cosT, 0.0, 1.0);
    float t2 = t * t;
    return f0 + (vec3(1.0) - f0) * (t2 * t2 * t);
  }

  float geomSpecularAAKernel(vec3 nGeom, float variance, float threshold) {
    vec3 du = dFdx(nGeom);
    vec3 dv = dFdy(nGeom);
    return min(2.0 * variance * (dot(du, du) + dot(dv, dv)), threshold);
  }

  float applyGeomAA(float perceptualRoughness, float kernel) {
    float a = perceptualRoughness * perceptualRoughness;
    float a2 = clamp(a * a + kernel, 1e-4, 1.0);
    return sqrt(sqrt(a2));
  }

  float eonGF(float mu) {
    float m = clamp(mu, 0.0, 1.0);
    float s = sqrt(max(1.0 - m * m, 0.0));
    float theta = atan(s, max(m, 1e-6));
    return s * (theta - s * m - (2.0 / 3.0)) + (2.0 / 3.0) * m * s * (1.0 + s + s * s) / max(1.0 + s, 1e-6);
  }

  vec3 evalEONDiffuseLit(vec3 albedo, float r, vec3 N, vec3 V, vec3 L) {
    float NoL = clamp(dot(N, L), 0.0, 1.0);
    float NoV = clamp(dot(N, V), 0.0, 1.0);
    float rc = clamp(r, 0.0, 1.0);
    float AF = 1.0 / (1.0 + EON_C1 * rc);
    float BF = rc * AF;
    float sVec = dot(L, V) - NoL * NoV;
    float ssRatio = (sVec > 0.0) ? (NoL * sVec / max(max(NoL, NoV), 1e-4)) : (NoL * sVec);
    vec3 singleScat = albedo * INV_PI * max(AF * NoL + BF * ssRatio, 0.0);

    float eL = clamp(AF + BF * eonGF(NoL) * INV_PI, 0.0, 1.0);
    float eV = clamp(AF + BF * eonGF(NoV) * INV_PI, 0.0, 1.0);
    float eAvg = clamp(AF + BF * EON_GF_AVG, 1e-4, 0.9999);
    vec3 rhoMS = (albedo * albedo * eAvg) / max(vec3(1.0) - albedo * (1.0 - eAvg), vec3(1e-4));
    vec3 multiScat = rhoMS * INV_PI * ((1.0 - eL) * (1.0 - eV) / max(1.0 - eAvg, 1e-4)) * NoL;
    return singleScat + multiScat;
  }

  vec3 agxContrastPoly(vec3 x) {
    vec3 x2 = x * x;
    vec3 x4 = x2 * x2;
    return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
  }

  vec3 agxToneMap(vec3 hdrLinear, float exposureEV, float punchPower) {
    vec3 col = max(hdrLinear * exp2(exposureEV), vec3(0.0));
    const mat3 agxInset = mat3(
      vec3(0.842479, 0.042328, 0.042376),
      vec3(0.078434, 0.878469, 0.078434),
      vec3(0.079224, 0.079166, 0.879143)
    );
    const mat3 agxOutset = mat3(
      vec3( 1.196879, -0.052897, -0.052972),
      vec3(-0.098021,  1.151903, -0.098043),
      vec3(-0.099029, -0.098961,  1.151074)
    );
    col = agxInset * col;
    col = clamp(log2(max(col, vec3(1e-6))), -12.47393, 4.026069);
    col = (col + 12.47393) / 16.5;
    col = clamp(agxContrastPoly(col), 0.0, 1.0);
    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = max(vec3(luma) + 1.12 * (col - vec3(luma)), vec3(0.0));
    col = safePow3(col, vec3(punchPower));
    col = max(agxOutset * col, vec3(0.0));
    return clamp(safePow3(col, vec3(2.2)), 0.0, 1.0);
  }

  vec3 linearToSrgb(vec3 c) {
    vec3 cl = clamp(c, 0.0, 1.0);
    vec3 lo = cl * 12.92;
    vec3 hi = 1.055 * safePow3(cl, vec3(1.0 / 2.4)) - 0.055;
    return mix(hi, lo, vec3(lessThanEqual(cl, vec3(0.0031308))));
  }

  float ggxNDF(float NoH, float alpha) {
    float a2 = alpha * alpha;
    float d = NoH * NoH * (a2 - 1.0) + 1.0;
    return a2 / max(PI * d * d, 1e-6);
  }`;

  // --------------------------------------------------------------------------
  // #62 GIẤY DÓ PHỦ ĐIỆP ĐÔNG HỒ & KHẮC GỖ DÂN GIAN VIỆT NAM
  // --------------------------------------------------------------------------
  const DONGHO_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0 = Diep Dong Ho, 1 = Ban Diep Tet Day, 2 = Giay Do Moc Co, 3 = AI Slop
  ${SHARED_PRELUDE}

  float hash21(vec2 p) {
    vec2 q = fract(p * vec2(123.34, 456.21));
    q += dot(q, q + 45.32);
    return fract(q.x * q.y);
  }

  vec2 hash22(vec2 p) {
    float n = hash21(p);
    return vec2(n, hash21(p + vec2(19.19, 37.71)));
  }

  // Procedural Vietnamese Dong Ho woodblock motif: Stylized Yin-Yang Lotus, Sun & Folk Frame
  // Returns vec4(soiSon, hoaHoe, chamRiDong, goMitCam) + black woodblock outline via out param
  vec4 sampleDongHoBlocks(vec2 p, float reg, out float blackLine) {
    // Subtle hand-pressed registration drift per wooden block
    vec2 pSon  = p + vec2(reg, -0.5 * reg);
    vec2 pHoe  = p + vec2(-0.7 * reg, 0.6 * reg);
    vec2 pCham = p;
    vec2 pMit  = p + vec2(-reg, -0.4 * reg);

    // 1. Center stylized folk lotus medallion (Red Soi Son petals + Gold Hoa Hoe heart)
    float rC = length(pSon);
    float aC = atan(pSon.y, pSon.x);
    float petalR = 0.25 + 0.065 * cos(aC * 8.0);
    float mSon = (1.0 - smoothstep(petalR - 0.008, petalR + 0.008, rC)) * smoothstep(0.10, 0.115, rC);

    float rH = length(pHoe);
    float mHoe = 1.0 - smoothstep(0.11, 0.125, rH);
    // Flanking folk sun rays / corner coins in Hoa Hoe gold
    vec2 pL = pHoe - vec2(-0.52, 0.0);
    vec2 pR = pHoe - vec2(0.52, 0.0);
    float coinL = 1.0 - smoothstep(0.14, 0.155, length(pL));
    float coinR = 1.0 - smoothstep(0.14, 0.155, length(pR));
    mHoe = clamp(mHoe + (coinL + coinR) * 0.9, 0.0, 1.0);

    // 2. Folk leaves in Cham / Ri Dong green
    vec2 leaf1 = pCham - vec2(-0.30, -0.22);
    vec2 leaf2 = pCham - vec2(0.30, 0.22);
    float mCham = max(
      1.0 - smoothstep(0.0, 0.012, length(leaf1 * vec2(0.75, 1.45)) - 0.11),
      1.0 - smoothstep(0.0, 0.012, length(leaf2 * vec2(0.75, 1.45)) - 0.11)
    );

    // 3. Outer decorative folk border sash in Go Mit orange
    vec2 bBox = abs(pMit) - vec2(0.78, 0.39);
    float dBox = length(max(bBox, 0.0)) + min(max(bBox.x, bBox.y), 0.0);
    float mMit = (1.0 - smoothstep(0.016, 0.024, abs(dBox))) * 0.9;

    // 4. Final Black Key Block (Than La Tre - printed last, crisp bold carved lines!)
    float rB = length(p);
    float aB = atan(p.y, p.x);
    float bPetal = 1.0 - smoothstep(0.008, 0.015, abs(rB - (0.25 + 0.065 * cos(aB * 8.0))));
    float bCore  = 1.0 - smoothstep(0.008, 0.014, abs(rB - 0.112));
    float bCoinL = 1.0 - smoothstep(0.008, 0.014, abs(length(p - vec2(-0.52, 0.0)) - 0.148));
    float bCoinR = 1.0 - smoothstep(0.008, 0.014, abs(length(p - vec2(0.52, 0.0)) - 0.148));
    float bHoleL = 1.0 - smoothstep(0.036, 0.044, max(abs(p.x + 0.52), abs(p.y)));
    float bHoleR = 1.0 - smoothstep(0.036, 0.044, max(abs(p.x - 0.52), abs(p.y)));
    float bFrame = 1.0 - smoothstep(0.007, 0.013, abs(dBox + 0.024));
    // Woodblock radial petal ribs
    float secA = mod(aB + PI / 8.0, PI / 4.0) - PI / 8.0;
    float bRib = (1.0 - smoothstep(0.005, 0.011, abs(sin(secA)) * rB)) * smoothstep(0.11, 0.125, rB) * (1.0 - smoothstep(0.24, 0.255, rB));

    blackLine = clamp(bPetal + bCore + bCoinL + bCoinR + bHoleL + bHoleR + bFrame + bRib, 0.0, 1.0);
    return vec4(mSon, mHoe, mCham, mMit);
  }

  void main() {
    // --- UNIFORM CONTROL FLOW: Derivatives first! ---
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;
    vec3 Ng = normalize(vec3(0.0, 0.0, 1.0));
    float aaKernel = geomSpecularAAKernel(Ng, 0.15, 0.10);
    vec2 duvX = dFdx(v_uv);
    vec2 duvY = dFdy(v_uv);
    float uvArea = abs(duvX.x * duvY.y - duvX.y * duvY.x);

    float regOff = (u_mode == 3) ? 0.0 : 0.0055;
    float blackMask = 0.0;
    vec4 colorMasks = sampleDongHoBlocks(p, regOff, blackMask);

    vec3 T = vec3(1.0, 0.0, 0.0);
    vec3 B = vec3(0.0, 1.0, 0.0);
    float sw = u_time * 0.55;
    vec3 V = normalize(vec3(-p * 0.28, 1.0));
    vec3 L = normalize(vec3(0.62 * cos(sw) + u_ptr.x * 1.15, 0.44 * sin(sw * 0.85) + u_ptr.y * 0.95, 0.68));
    vec3 H = normalize(V + L);

    // Directional pine-needle brush streaks & Do paper fibers
    float ridge1 = sin(v_uv.y * 230.0 + sin(v_uv.x * 16.0) * 1.3);
    float ridge2 = sin(v_uv.y * 540.0 + hash21(floor(v_uv * vec2(14.0, 220.0))) * 6.2831);
    float brushH = 0.65 * ridge1 + 0.35 * ridge2;
    float fiberJitter = hash21(floor(v_uv * vec2(180.0, 32.0))) - 0.5;

    float diepDensity = (u_mode == 1) ? 0.98 : (u_mode == 2) ? 0.18 : 0.78;
    float brushDepth  = (u_mode == 1) ? 0.45 : (u_mode == 2) ? 0.20 : 0.35;
    float diepMask = clamp(diepDensity * (0.55 + 0.45 * smoothstep(-0.3, 0.7, brushH)), 0.0, 1.0);
    vec3 N = normalize(Ng + (brushDepth * 0.18 * brushH) * B + (0.045 * fiberJitter) * T);

    // Authentic Dong Ho mineral & plant pigments (Linear RGB from Wave 9 report)
    vec3 paperBase = (u_mode == 2) ? vec3(0.8070, 0.7379, 0.5776) : vec3(0.8714, 0.8228, 0.6867);
    vec3 colSon   = vec3(0.3813, 0.0343, 0.0194); // #A63426
    vec3 colHoe   = vec3(0.6939, 0.3712, 0.0194); // #D9A426
    vec3 colCham  = vec3(0.0252, 0.1470, 0.0953); // #2C6B57
    vec3 colMit   = vec3(0.5776, 0.1441, 0.0212); // #C86A28
    vec3 colThan  = vec3(0.0152, 0.0130, 0.0110); // #211E1B

    float press = 0.78 + 0.22 * smoothstep(-0.6, 0.6, brushH + 0.4 * fiberJitter);
    vec3 albedo = mix(paperBase, colSon,  colorMasks.r * press);
    albedo = mix(albedo, colHoe,  colorMasks.g * press);
    albedo = mix(albedo, colCham, colorMasks.b * press);
    albedo = mix(albedo, colMit,  colorMasks.a * press);
    albedo = mix(albedo, colThan, blackMask * (0.86 + 0.14 * press));

    float inkTotal = clamp(max(max(colorMasks.r, colorMasks.g), max(colorMasks.b, max(colorMasks.a, blackMask))), 0.0, 1.0);
    float diffRough = mix((u_mode == 2) ? 0.92 : 0.88, 0.74, inkTotal);
    vec3 lightCol = vec3(2.35, 2.26, 2.12);
    vec3 ambientSH = vec3(0.58, 0.56, 0.52);
    vec3 diffuse = evalEONDiffuseLit(albedo, diffRough, N, V, L) * lightCol + albedo * ambientSH * INV_PI;

    // Stochastic CaCO3 Scallop Shell Micro-Flake Glint (F0 = 5.05%, inkAtten = 0.15 on black key lines!)
    float cellScale = 190.0;
    vec2 cellID = floor(v_uv * cellScale);
    vec2 rnd = hash22(cellID);
    float hasFlake = step(1.0 - diepMask * 0.74, rnd.x);
    vec2 tilt = (rnd - 0.5) * 0.44;
    vec3 nFlake = normalize(N + tilt.x * T + tilt.y * B);
    float HoNf = clamp(dot(H, nFlake), 0.0, 1.0);
    float HoN  = clamp(dot(H, N), 0.0, 1.0);
    float NoL  = clamp(dot(N, L), 0.0, 1.0);
    float NoV  = clamp(dot(N, V), 0.0, 1.0);

    float wFar = smoothstep(0.35, 3.0, uvArea * cellScale * cellScale);
    float rFlake = applyGeomAA(0.088, aaKernel);
    float rMacro = applyGeomAA(0.42, aaKernel);
    float dGlint = hasFlake * exp(-(1.0 - HoNf * HoNf) / max(2.0 * rFlake * rFlake, 1e-4)) * 1.15;
    float dMacro = ggxNDF(HoN, rMacro * rMacro);
    float inkAtten = 1.0 - 0.85 * blackMask;
    vec3 fDiep = schlickFresnel(clamp(dot(V, H), 0.0, 1.0), vec3(0.0505));
    vec3 spec = fDiep * vec3(0.9647, 0.9301, 0.8550) * mix(dGlint, dMacro * 0.45, wFar)
              * diepMask * inkAtten * NoL * lightCol / max(4.0 * NoL * NoV + 0.08, 0.08);

    vec3 pbrHDR = diffuse + spec;

    // AI Slop: flat pure white #FFFFFF + neon red #FF0000 + uniform Lambert
    vec3 slopAlb = mix(vec3(1.0), vec3(1.0, 0.0, 0.0), colorMasks.r);
    slopAlb = mix(slopAlb, vec3(1.0, 0.9, 0.0), colorMasks.g);
    slopAlb = mix(slopAlb, vec3(0.0, 0.9, 0.2), colorMasks.b);
    slopAlb = mix(slopAlb, vec3(0.0), blackMask);
    vec3 slopHDR = slopAlb * (INV_PI * clamp(dot(Ng, L), 0.0, 1.0) * lightCol + 0.35);

    vec3 outHDR = (u_mode == 3) ? slopHDR : pbrHDR;
    outColor = vec4(linearToSrgb(agxToneMap(outHDR, 0.0, 1.05)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #63 ĐÁ QUÝ QUANG SẮC LABRADORITE & ĐÁ MẮT HỔ (TIGER'S EYE CHATOYANCY)
  // --------------------------------------------------------------------------
  const GEM_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0=Labradorite 160nm, 1=Spectrolite 193nm, 2=Tiger's Eye, 3=Hawk's Eye, 4=AI Slop
  ${SHARED_PRELUDE}

  vec3 wavelengthToLinearSRGB(float lamNM) {
    float t1 = (lamNM - 442.0) * (lamNM < 442.0 ? 0.0624 : 0.0374);
    float t2 = (lamNM - 599.8) * (lamNM < 599.8 ? 0.0264 : 0.0323);
    float t3 = (lamNM - 501.1) * (lamNM < 501.1 ? 0.0490 : 0.0382);
    float X = 0.362 * exp(-0.5 * t1 * t1) + 1.056 * exp(-0.5 * t2 * t2) - 0.065 * exp(-0.5 * t3 * t3);
    float u1 = (lamNM - 568.8) * (lamNM < 568.8 ? 0.0213 : 0.0247);
    float u2 = (lamNM - 530.9) * (lamNM < 530.9 ? 0.0613 : 0.0322);
    float Y = 0.821 * exp(-0.5 * u1 * u1) + 0.286 * exp(-0.5 * u2 * u2);
    float v1 = (lamNM - 437.0) * (lamNM < 437.0 ? 0.0845 : 0.0278);
    float v2 = (lamNM - 459.0) * (lamNM < 459.0 ? 0.0385 : 0.0725);
    float Z = 1.217 * exp(-0.5 * v1 * v1) + 0.681 * exp(-0.5 * v2 * v2);
    const mat3 xyz2rgb = mat3(
      vec3( 3.2404542, -0.9692660,  0.0556434),
      vec3(-1.5371385,  1.8760108, -0.2040259),
      vec3(-0.4985314,  0.0415560,  1.0572252)
    );
    return max(xyz2rgb * vec3(X, Y, Z), vec3(0.0));
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    // Oval cabochon gemstone silhouette + smooth curved dome normal (uniform control flow!)
    vec2 cabP = p / vec2(0.68, 0.42);
    float r2 = dot(cabP, cabP);
    float inGem = 1.0 - smoothstep(0.95, 1.01, r2);
    vec2 clP = cabP * min(1.0, 0.99 / max(sqrt(r2), 1e-4));
    vec3 Ng = normalize(vec3(clP.x * 0.72, clP.y * 0.72, sqrt(max(0.08, 1.0 - dot(clP * 0.72, clP * 0.72)))));
    float aaKernel = geomSpecularAAKernel(Ng, 0.15, 0.10);

    float sw = u_time * 0.65;
    vec3 V = normalize(vec3(u_ptr.x * 0.65 + 0.24 * sin(sw * 0.7), u_ptr.y * 0.55 + 0.14 * cos(sw * 0.5), 1.0));
    vec3 L = normalize(vec3(0.55 * cos(sw) + u_ptr.x * 1.05, 0.48 * sin(sw * 0.85) + u_ptr.y * 0.85, 0.76));
    vec3 H = normalize(V + L);

    float NoL = clamp(dot(Ng, L), 0.0, 1.0);
    float NoV = clamp(dot(Ng, V), 0.0, 1.0);
    float NoH = clamp(dot(Ng, H), 0.0, 1.0);
    float VoH = clamp(dot(V, H), 0.0, 1.0);

    float isTiger = (u_mode == 2 || u_mode == 3) ? 1.0 : 0.0;
    float nHost = mix((u_mode == 1) ? 1.570 : 1.563, 1.544, isTiger);
    float f0s = (nHost - 1.0) / (nHost + 1.0);
    float f0Host = f0s * f0s;
    vec3 T_rt = (vec3(1.0) - schlickFresnel(NoV, vec3(f0Host))) * (vec3(1.0) - schlickFresnel(NoL, vec3(f0Host)));

    vec3 lightCol = vec3(2.8, 2.75, 2.7);
    vec3 ambSH = vec3(0.32, 0.34, 0.38);

    float coatR = applyGeomAA(0.055, aaKernel);
    vec3 coatSpec = schlickFresnel(VoH, vec3(f0Host)) * ggxNDF(NoH, coatR * coatR) * NoL * lightCol / max(4.0 * NoL * NoV + 0.05, 0.05);

    // Exact Snell refraction into gemstone host
    vec3 Vi = refract(-V, Ng, 1.0 / nHost);
    vec3 Li = refract(-L, Ng, 1.0 / nHost);
    vec3 sumVL = -(Vi + Li);
    vec3 Hi = (dot(sumVL, sumVL) > 1e-6) ? normalize(sumVL) : Ng;

    // LOBE A: Labradorite / Spectrolite Boggild lamellar Bragg interference
    vec3 objP = vec3(p * 1.8, Ng.z * 0.5);
    vec3 nLam = normalize(vec3(0.18, 0.14, 0.97));
    float domWave = sin(objP.x * 8.5 + sin(objP.y * 6.0) * 1.6);
    float basePeriod = (u_mode == 1) ? 193.0 : 162.0;
    float dLocalNM = basePeriod + 28.0 * domWave + 12.0 * cos(objP.y * 14.0);
    float cleavageCrack = 1.0 - smoothstep(0.014, 0.055, abs(fract(objP.x * 2.6 + 0.35 * objP.y) - 0.5));
    float cosTi = clamp(abs(dot(Hi, nLam)), 0.0, 1.0);
    float lamBragg = 2.0 * nHost * dLocalNM * cosTi;
    vec3 schiller = 0.50 * wavelengthToLinearSRGB(lamBragg)
                  + 0.25 * wavelengthToLinearSRGB(lamBragg - 18.0)
                  + 0.25 * wavelengthToLinearSRGB(lamBragg + 18.0);
    float lamAlign = safePow(cosTi, 8.0);
    float domVis = smoothstep(-0.28, 0.38, domWave + 0.35 * sin(objP.y * 7.5));
    vec3 labInt = vec3(0.0212) * (ambSH * INV_PI + NoL * lightCol * INV_PI)
                + schiller * lamAlign * domVis * (1.0 - 0.85 * cleavageCrack) * 2.4 * lightCol * NoL;

    // LOBE B: Tiger's Eye / Hawk's Eye Chatoyancy (band strictly perpendicular to parallel fibers!)
    vec3 tFib = normalize(vec3(1.0, 0.12, 0.0));
    vec3 orthoRaw = cross(Ng, tFib);
    vec3 orthoN = (dot(orthoRaw, orthoRaw) > 1e-6) ? normalize(orthoRaw) : vec3(0.0, 1.0, 0.0);
    float waveTilt = sin(objP.y * 9.0 + objP.x * 3.5) * 0.14;
    vec3 tLocal = normalize(tFib + waveTilt * orthoN);
    float HoTf = clamp(dot(Hi, tLocal), -1.0, 1.0);
    float sinFib = sqrt(max(1.0 - HoTf * HoTf, 0.0));
    float chatoyPeak = safePow(sinFib, (u_mode == 3) ? 44.0 : 58.0);
    float stripeMask = 0.42 + 0.58 * smoothstep(-0.5, 0.8, sin(objP.y * 28.0 + sin(objP.x * 5.0)));
    vec3 bandCol = (u_mode == 3) ? vec3(0.032, 0.145, 0.255) : vec3(0.6584, 0.3278, 0.0704);
    vec3 tigerBase = mix(vec3(0.0133), bandCol * 0.20, stripeMask);
    vec3 tigerInt = tigerBase * (ambSH * INV_PI + NoL * lightCol * INV_PI)
                  + bandCol * chatoyPeak * stripeMask * 2.1 * lightCol * NoL;

    vec3 pbrHDR = coatSpec + T_rt * mix(labInt, tigerInt, isTiger);

    // AI Slop: painted linear cyan-orange metallic gradient
    vec3 slopCol = mix(vec3(0.0, 0.45, 0.85), vec3(0.9, 0.5, 0.1), clamp(cabP.x * 0.5 + 0.5, 0.0, 1.0));
    vec3 slopHDR = slopCol * (ggxNDF(NoH, 0.12) * NoL * lightCol * 0.25 + 0.35);

    vec3 gemHDR = (u_mode == 4) ? slopHDR : pbrHDR;
    // Dark velvet jeweler tray backdrop
    vec3 tray = vec3(0.012, 0.013, 0.016) * (0.7 + 0.3 * smoothstep(0.8, 1.35, r2));
    vec3 finalHDR = mix(tray, gemHDR, inGem);
    outColor = vec4(linearToSrgb(agxToneMap(finalHDR, 0.0, 1.08)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #64 VẢI LỤA TƠ TẰM (SILK CHARMEUSE) & NHUNG VELVET ANISOTROPIC
  // --------------------------------------------------------------------------
  const FABRIC_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0=Shot Silk Do-Vang, 1=Lua Nga Charmeuse, 2=Velvet Burgundy, 3=Velvet Ngoc Luc, 4=AI Slop
  ${SHARED_PRELUDE}

  float dGGXAniso(float NoH, float ToH, float BoH, float at, float ab) {
    float a2 = at * ab;
    vec3 v = vec3(ab * ToH, at * BoH, a2 * NoH);
    float w2 = a2 / max(dot(v, v), 1e-6);
    return a2 * w2 * w2 * INV_PI;
  }

  float vSmithAniso(float at, float ab, float ToV, float BoV, float ToL, float BoL, float NoV, float NoL) {
    float lv = NoL * length(vec3(at * ToV, ab * BoV, NoV));
    float ll = NoV * length(vec3(at * ToL, ab * BoL, NoL));
    return 0.5 / max(lv + ll, 1e-5);
  }

  float dCharlie(float NoH, float alpha) {
    float invA = 1.0 / max(alpha, 0.02);
    float sin2h = max(1.0 - NoH * NoH, 0.0);
    return (2.0 + invA) * safePow(sqrt(sin2h), invA) / (2.0 * PI);
  }

  float vAshikhmin(float NoV, float NoL) {
    return 1.0 / (4.0 * max(NoL + NoV - NoL * NoV, 0.05));
  }

  float sheenAlbedoApprox(float NoV, float alpha) {
    float g = 1.0 - clamp(NoV, 0.0, 1.0);
    return clamp(mix(0.08, 0.65, safePow(g, 2.5)) * (1.0 - 0.35 * alpha), 0.0, 0.85);
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    // Real-time 3D sculptural cloth folds (vertical & diagonal drapery waves)
    float phase = u_time * 0.55;
    float foldH = 0.055 * sin(p.x * 13.5 + sin(p.y * 4.5 + phase * 0.6) * 1.4)
                + 0.028 * cos(p.x * 24.0 - p.y * 8.0 + phase * 0.4)
                + 0.018 * sin(p.y * 9.5 + p.x * 5.0);
    vec3 Ng = normalize(vec3(-dFdx(foldH) * 52.0, -dFdy(foldH) * 52.0, 1.0));
    float aaKernel = geomSpecularAAKernel(Ng, 0.15, 0.10);

    vec3 T = normalize(vec3(1.0, 0.0, 0.0) - Ng * Ng.x);
    vec3 B = normalize(cross(Ng, T));
    vec3 V = normalize(vec3(-p * 0.25 + u_ptr * 0.25, 1.0));
    vec3 L = normalize(vec3(0.55 * cos(phase) + u_ptr.x * 1.05, 0.45 * sin(phase * 0.8) + u_ptr.y * 0.9, 0.72));
    vec3 H = normalize(V + L);

    float isVelvet = (u_mode == 2 || u_mode == 3) ? 1.0 : 0.0;
    float baseR = (u_mode == 1) ? 0.22 : (u_mode == 2) ? 0.48 : (u_mode == 3) ? 0.50 : 0.26;
    float rBase = applyGeomAA(baseR, aaKernel);
    float aBase = max(rBase * rBase, 1e-3);

    float NoV = clamp(dot(Ng, V), 1e-4, 1.0);
    float NoL = clamp(dot(Ng, L), 0.0, 1.0);
    float NoH = clamp(dot(Ng, H), 0.0, 1.0);
    float VoH = clamp(dot(V, H), 0.0, 1.0);
    float ToH = dot(T, H); float BoH = dot(B, H);
    float ToV = dot(T, V); float BoV = dot(B, V);
    float ToL = dot(T, L); float BoL = dot(B, L);

    vec3 warpCol = (u_mode == 1) ? vec3(0.8228, 0.7682, 0.6445)
                 : (u_mode == 2) ? vec3(0.0467, 0.0024, 0.0070)
                 : (u_mode == 3) ? vec3(0.0024, 0.0222, 0.0130)
                                 : vec3(0.2705, 0.0110, 0.0423);
    vec3 weftCol = (u_mode == 1) ? vec3(0.8228, 0.7682, 0.6445)
                 : (u_mode == 2) ? vec3(0.3916, 0.0319, 0.0887)
                 : (u_mode == 3) ? vec3(0.0262, 0.1946, 0.1119)
                                 : vec3(0.6584, 0.3278, 0.0704);

    float wWarp = 0.5 + 0.5 * sin(v_uv.x * 420.0);
    float wWeft = 0.5 + 0.5 * sin(v_uv.y * 340.0);
    float microTex = 0.90 + 0.10 * mix(wWeft, wWarp, 0.72);
    vec3 lightCol = vec3(2.6, 2.52, 2.45);
    vec3 ambSH = vec3(0.45, 0.44, 0.46);

    // LOBE A: Shot Silk Charmeuse (Triangular fibroin dual-lobe Anisotropic GGX, F0=4.79%)
    float sAniso = (u_mode == 1) ? 0.82 : 0.78;
    float at = max(mix(aBase, 1.0, sAniso * sAniso), 0.02);
    float ab = max(aBase, 0.02);
    vec3 N1 = normalize(Ng + 0.11 * B);
    vec3 N2 = normalize(Ng - 0.11 * B);
    float dWarp = 0.5 * (
      dGGXAniso(clamp(dot(N1, H), 0.0, 1.0), ToH, dot(normalize(cross(N1, T)), H), at, ab) +
      dGGXAniso(clamp(dot(N2, H), 0.0, 1.0), ToH, dot(normalize(cross(N2, T)), H), at, ab)
    );
    float dWeft = dGGXAniso(NoH, BoH, ToH, at, ab);
    float vaW = vSmithAniso(at, ab, ToV, BoV, ToL, BoL, NoV, NoL);
    float vaF = vSmithAniso(at, ab, BoV, ToV, BoL, ToL, NoV, NoL);
    vec3 fSilk = schlickFresnel(VoH, vec3(0.0479));
    vec3 silkSpec = (0.72 * dWarp * vaW * mix(vec3(1.0), warpCol * 1.4, 0.45)
                  + 0.28 * dWeft * vaF * mix(vec3(1.0), weftCol * 1.4, 0.45)) * fSilk * NoL * lightCol * 1.4;
    float angShift = clamp(abs(ToV) * 0.85 + (1.0 - NoV) * 0.45, 0.0, 1.0);
    vec3 shotAlb = mix(weftCol, warpCol, angShift) * microTex;
    vec3 silkDiff = (vec3(1.0) - fSilk) * (evalEONDiffuseLit(shotAlb, 0.35, Ng, V, L) * lightCol + shotAlb * ambSH * INV_PI);
    vec3 silkHDR = silkDiff + silkSpec;

    // LOBE B: Velvet (Charlie Sheen NDF + energy-conserving dark core!)
    float aSheen = clamp(rBase * rBase, 0.08, 0.88);
    float dCh = dCharlie(NoH, aSheen);
    float vCh = vAshikhmin(NoV, NoL);
    float sheenMax = max(max(weftCol.r, weftCol.g), weftCol.b);
    float eSheen = sheenAlbedoApprox(NoV, aSheen);
    float diffScale = clamp(1.0 - sheenMax * eSheen, 0.05, 1.0);
    vec3 coreVel = warpCol * (0.75 + 0.25 * wWarp * wWeft);
    vec3 velDiff = diffScale * (evalEONDiffuseLit(coreVel, 0.92, Ng, V, L) * lightCol + coreVel * ambSH * INV_PI);
    vec3 velSheen = weftCol * dCh * vCh * NoL * lightCol * 1.35 + weftCol * eSheen * ambSH * INV_PI * 0.65;
    vec3 velvetHDR = velDiff + velSheen;

    vec3 pbrHDR = mix(silkHDR, velvetHDR, isVelvet);

    // AI Slop: white plastic additive Fresnel rim blowing out edges
    float gSlop = 1.0 - NoV;
    vec3 slopHDR = vec3(0.27, 0.01, 0.04) * (INV_PI * NoL * lightCol + 0.22) + vec3(gSlop * gSlop * gSlop) * 1.6;

    outColor = vec4(linearToSrgb(agxToneMap((u_mode == 4) ? slopHDR : pbrHDR, 0.0, 1.06)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #65 GỐM MEN RAKU NHẬT BẢN & ÁNH KIM ĐỒNG KHỬ (6-TAP COMPLEX AIRY Cu2O/Cu)
  // --------------------------------------------------------------------------
  const RAKU_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0=Raku Dong Khu PbO, 1=Shiro Raku Trang Ran, 2=Huyet Du Khong Chi, 3=AI Slop
  ${SHARED_PRELUDE}

  vec2 cMul(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
  vec2 cDiv(vec2 a, vec2 b) { return vec2(dot(a, b), a.y * b.x - a.x * b.y) / max(dot(b, b), 1e-8); }
  vec2 cSqrt(vec2 z) {
    float r = length(z);
    return vec2(sqrt(max(0.5 * (r + z.x), 0.0)), (z.y < 0.0 ? -1.0 : 1.0) * sqrt(max(0.5 * (r - z.x), 0.0)));
  }

  vec2 cuComplexIOR(float lamNM) {
    float t = clamp((lamNM - 450.0) / 200.0, 0.0, 1.0);
    vec2 c450 = vec2(1.170, 2.380), c550 = vec2(0.960, 2.590), c650 = vec2(0.214, 3.668);
    return (t < 0.5) ? mix(c450, c550, t * 2.0) : mix(c550, c650, (t - 0.5) * 2.0);
  }

  vec3 evalAiryCu2OOnCu(float cos1, float dNM, float sigmaDNM) {
    const float n1 = 1.0, n2 = 2.75;
    float c1 = clamp(cos1, 0.0, 1.0);
    float c2 = sqrt(max(1.0 - (n1 * n1) / (n2 * n2) * max(1.0 - c1 * c1, 0.0), 0.0));
    float r12s = (n1 * c1 - n2 * c2) / max(n1 * c1 + n2 * c2, 1e-6);
    float r12p = (n2 * c1 - n1 * c2) / max(n2 * c1 + n1 * c2, 1e-6);

    vec3 sumR = vec3(0.0), sumW = vec3(0.0);
    for (int i = 0; i < 6; i++) {
      float lam = 420.0 + float(i) * 50.0;
      vec2 n3 = cuComplexIOR(lam);
      vec2 n3sq = cMul(n3, n3);
      vec2 u = cSqrt(n3sq - vec2(n2 * n2 * max(1.0 - c2 * c2, 0.0), 0.0));
      if (u.y < 0.0) u = -u;
      vec2 r23s = cDiv(vec2(n2 * c2, 0.0) - u, vec2(n2 * c2, 0.0) + u);
      vec2 r23p = cDiv(n3sq * c2 - n2 * u, n3sq * c2 + n2 * u);

      float phi = 4.0 * PI * n2 * dNM * c2 / lam;
      float coh = 2.0 * PI * n2 * sigmaDNM * c2 / lam;
      vec2 e = exp(-2.0 * coh * coh) * vec2(cos(phi), sin(phi));
      vec2 rs = cDiv(vec2(r12s, 0.0) + cMul(r23s, e), vec2(1.0, 0.0) + r12s * cMul(r23s, e));
      vec2 rp = cDiv(vec2(r12p, 0.0) + cMul(r23p, e), vec2(1.0, 0.0) + r12p * cMul(r23p, e));
      float R = clamp(0.5 * (dot(rs, rs) + dot(rp, rp)), 0.0, 1.0);

      float t1 = (lam - 442.0) * (lam < 442.0 ? 0.0624 : 0.0374);
      float t2 = (lam - 599.8) * (lam < 599.8 ? 0.0264 : 0.0323);
      float t3 = (lam - 501.1) * (lam < 501.1 ? 0.0490 : 0.0382);
      float u1 = (lam - 568.8) * (lam < 568.8 ? 0.0213 : 0.0247);
      float u2 = (lam - 530.9) * (lam < 530.9 ? 0.0613 : 0.0322);
      float v1 = (lam - 437.0) * (lam < 437.0 ? 0.0845 : 0.0278);
      float v2 = (lam - 459.0) * (lam < 459.0 ? 0.0385 : 0.0725);
      vec3 xyzW = vec3(
        0.362 * exp(-0.5 * t1 * t1) + 1.056 * exp(-0.5 * t2 * t2) - 0.065 * exp(-0.5 * t3 * t3),
        0.821 * exp(-0.5 * u1 * u1) + 0.286 * exp(-0.5 * u2 * u2),
        1.217 * exp(-0.5 * v1 * v1) + 0.681 * exp(-0.5 * v2 * v2)
      );
      sumR += R * xyzW;
      sumW += xyzW;
    }
    vec3 d65 = sumR * (vec3(0.95047, 1.0, 1.08883) / max(sumW, vec3(1e-5)));
    const mat3 xyz2rgb = mat3(
      vec3( 3.2404542, -0.9692660,  0.0556434),
      vec3(-1.5371385,  1.8760108, -0.2040259),
      vec3(-0.4985314,  0.0415560,  1.0572252)
    );
    return clamp(xyz2rgb * d65, vec3(0.0), vec3(1.0));
  }

  float hash21(vec2 p) {
    vec2 q = fract(p * vec2(127.1, 311.7));
    q += dot(q, q + 34.12);
    return fract(q.x * q.y);
  }

  vec2 crackVoronoi(vec2 x) {
    vec2 n = floor(x), f = fract(x);
    float d1 = 8.0, d2 = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = vec2(hash21(n + g), hash21(n + g + vec2(17.3, 41.7)));
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < d1) { d2 = d1; d1 = d; }
        else if (d < d2) { d2 = d; }
      }
    }
    return vec2(sqrt(max(d1, 0.0)), sqrt(max(d2, 0.0)) - sqrt(max(d1, 0.0)));
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    // Curved Raku Chawan vessel normal (cylindrical ceramic curve!)
    float cx = clamp(p.x * 0.92, -0.92, 0.92);
    vec3 Ng = normalize(vec3(cx * 0.72, p.y * 0.28, sqrt(max(0.15, 1.0 - cx * cx * 0.52))));
    float aaKernel = geomSpecularAAKernel(Ng, 0.15, 0.10);
    float uvFp = length(fwidth(v_uv));

    vec3 T = normalize(vec3(1.0, 0.0, 0.0) - Ng * Ng.x);
    vec3 B = normalize(cross(Ng, T));
    float sw = u_time * 0.52;
    vec3 V = normalize(vec3(u_ptr.x * 0.45, u_ptr.y * 0.35, 1.0));
    vec3 L = normalize(vec3(0.62 * cos(sw) + u_ptr.x * 1.15, 0.42 * sin(sw * 0.8) + u_ptr.y * 0.9, 0.72));
    vec3 H = normalize(V + L);

    float crScale = (u_mode == 1) ? 18.0 : 24.0;
    vec2 vor = crackVoronoi(vec2(v_uv.x * asp.x, v_uv.y) * crScale);
    float crackMask = 1.0 - smoothstep(0.014, 0.052 + uvFp * 2.0, vor.y);

    // Thermal gas pinholes & crater rims
    vec2 pinUVFull = vec2(v_uv.x * asp.x, v_uv.y) * 34.0;
    vec2 pinCell = floor(pinUVFull);
    vec2 pinUV = fract(pinUVFull) - 0.5;
    float hasPin = step(0.84, hash21(pinCell));
    float pinR = length(pinUV);
    float pinMask = hasPin * (1.0 - smoothstep(0.08, 0.20, pinR));
    vec2 pinGrad = hasPin * normalize(pinUV + vec2(1e-5)) * (smoothstep(0.04, 0.14, pinR) * (1.0 - smoothstep(0.14, 0.25, pinR)));

    // Organic dipped-glaze foot boundary (bottom 22% shows bare carbonized black clay!)
    float clayEdge = smoothstep(0.16, 0.28, v_uv.y + 0.055 * sin(v_uv.x * 15.0 + 0.8) + 0.025 * cos(v_uv.x * 31.0));
    float glazeMask = clayEdge * (1.0 - crackMask) * (1.0 - pinMask);

    vec3 N = normalize(Ng + pinGrad.x * 0.65 * T + pinGrad.y * 0.65 * B);
    float NoL = clamp(dot(N, L), 0.0, 1.0);
    float NoV = clamp(dot(N, V), 1e-4, 1.0);
    float NoH = clamp(dot(N, H), 0.0, 1.0);
    float VoH = clamp(dot(V, H), 0.0, 1.0);

    vec3 lightCol = vec3(2.8, 2.72, 2.62);
    vec3 ambSH = vec3(0.42, 0.43, 0.46);

    // Domain 1: Bare carbonized clay foot (#282828, Y_lin = 0.0212 < 3%)
    float clayGrain = 0.85 + 0.15 * hash21(floor(v_uv * u_res * 0.6));
    vec3 clayDiff = evalEONDiffuseLit(vec3(0.0212) * clayGrain, 0.92, Ng, V, L) * lightCol + vec3(0.0212) * ambSH * INV_PI;
    float rClay = applyGeomAA(0.85, aaKernel);
    vec3 clayCol = clayDiff + schlickFresnel(VoH, vec3(0.04)) * ggxNDF(NoH, rClay * rClay) * NoL * lightCol * 0.25;

    // Domain 2: Smoked soot crazing cracks (#121110)
    vec3 sootCol = vec3(0.0060, 0.0056, 0.0052) * (ambSH * INV_PI * 0.30 + NoL * lightCol * INV_PI * 0.15);

    // Domain 4: 6-Tap Complex Airy Cu2O/Cu Reduction Luster beneath clear glaze (n=1.52)
    float filmMean = (u_mode == 2) ? 135.0 : 112.0;
    float dLocalNM = filmMean + 56.0 * sin(v_uv.x * 9.5 + cos(v_uv.y * 7.5) * 1.5) + 22.0 * vor.x;
    vec3 thinF = evalAiryCu2OOnCu(VoH, dLocalNM, clamp(uvFp * 900.0, 2.0, 45.0));
    float rLuster = applyGeomAA(0.15, aaKernel);
    float rCoat   = applyGeomAA(0.065, aaKernel);
    float gTerm = 1.0 / max(4.0 * NoL * NoV + 0.06, 0.06);
    vec3 lusterSpec = thinF * ggxNDF(NoH, rLuster * rLuster) * NoL * lightCol * gTerm * 1.4;
    vec3 glazeCoat  = schlickFresnel(VoH, vec3(0.0426)) * ggxNDF(NoH, rCoat * rCoat) * NoL * lightCol * gTerm;

    vec3 glazeBase = (u_mode == 1) ? vec3(0.7758, 0.7379, 0.6584)
                   : (u_mode == 2) ? vec3(0.3813, 0.0343, 0.0194)
                                   : vec3(0.025, 0.024, 0.024);
    float lusStr = (u_mode == 1) ? 0.06 : (u_mode == 2) ? 0.24 : 0.96;
    vec3 glazeDiff = evalEONDiffuseLit(glazeBase, 0.25, N, V, L) * lightCol + glazeBase * ambSH * INV_PI;
    vec3 lusterCol = glazeCoat + (1.0 - 0.0426) * mix(glazeDiff, lusterSpec + thinF * ambSH * 0.55, lusStr);

    vec3 pbrHDR = mix(clayCol, lusterCol, glazeMask);
    pbrHDR = mix(pbrHDR, sootCol * 1.2, pinMask * 0.85 * clayEdge);
    pbrHDR = mix(pbrHDR, sootCol, crackMask * clayEdge);

    // AI Slop: flat light-gray clay + pasted static rainbow albedo
    vec3 slopRain = 0.5 + 0.5 * cos(6.2831 * (v_uv.x * 4.0 + vec3(0.0, 0.33, 0.67)));
    vec3 slopHDR = mix(vec3(0.35), slopRain, clayEdge) * (INV_PI * NoL * lightCol + 0.25);

    outColor = vec4(linearToSrgb(agxToneMap((u_mode == 3) ? slopHDR : pbrHDR, 0.0, 1.10)), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #66 MÀN HÌNH HUỲNH QUANG CHÂN KHÔNG VFD XANH NGỌC (ZnO:Zn 505 nm)
  // --------------------------------------------------------------------------
  const VFD_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_mode; // 0=Futaba 505nm (T=0.55), 1=Studio Peak-Hold, 2=Vintage Low-Glow (T=0.35), 3=AI Slop
  ${SHARED_PRELUDE}

  // Hexagonal stainless control grid (analytically blends to 0.76 open ratio when subpixel!)
  float hexGridMask(vec2 p, float aa) {
    vec2 r = vec2(1.0, 1.7320508);
    vec2 h = r * 0.5;
    vec2 a = mod(p, r) - h;
    vec2 b = mod(p - h, r) - h;
    vec2 g = (dot(a, a) < dot(b, b)) ? a : b;
    vec2 ag = abs(g);
    float edgeDist = 0.5 - max(dot(ag, normalize(r)), ag.x);
    float rawHex = smoothstep(0.065 - aa, 0.065 + aa, edgeDist);
    return mix(rawHex, 0.76, smoothstep(0.08, 0.22, aa));
  }

  float sdBox(vec2 p, vec2 b) {
    vec2 d = abs(p) - b;
    return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0);
  }

  // Dual-channel 14-segment RC peak-hold VU meter + retro clock bars (ZnO:Zn 505nm #00FFC7)
  vec4 sampleVFDAnode(vec2 uv, float aa, vec3 phosHDR, float acTilt, float t) {
    // Two stereo VU rows (L/R) across central panel window
    vec2 u = (uv - vec2(0.07, 0.18)) / vec2(0.86, 0.64);
    float inWin = step(0.0, u.x) * step(u.x, 1.0) * step(0.0, u.y) * step(u.y, 1.0);
    float row = floor(u.y * 2.0);
    float localY = fract(u.y * 2.0) - 0.5;
    float idxF = floor(u.x * 14.0);
    float localX = fract(u.x * 14.0) - 0.5;

    float barShape = 1.0 - smoothstep(-aa, aa, sdBox(vec2(localX, localY), vec2(0.36, 0.27)));
    float mask = barShape * inWin;

    // Animated music spectrum + smooth RC peak-hold envelope (tau_RC ~ 180ms, NOT phosphor lag!)
    float sig = 0.52 + 0.34 * sin(t * (row > 0.5 ? 4.3 : 3.7) + row * 1.4)
              + 0.18 * sin(t * 9.5 + row * 2.7);
    float level = clamp(sig * 14.0, 2.0, 13.8);
    float peakPos = floor(clamp(level + 1.2 + 0.8 * abs(sin(t * 1.7 + row)), 3.0, 13.5));
    float lit = step(idxF, level);
    float isPeak = step(abs(idxF - peakPos), 0.25);
    float act = clamp(lit + isPeak * 0.92, 0.0, 1.0);

    float acGrad = 1.0 + acTilt * (u.x - 0.5);
    vec3 barTint = (idxF >= 11.0) ? vec3(1.0, 0.098, 0.0) * 6.0 : phosHDR;
    return vec4(barTint * act * acGrad * mask, mask);
  }

  void main() {
    // --- UNIFORM CONTROL FLOW ---
    vec3 Ng = vec3(0.0, 0.0, 1.0);
    float aaKernel = geomSpecularAAKernel(Ng, 0.15, 0.10);
    float uvDeriv = length(fwidth(v_uv));

    float sw = u_time * 0.55;
    vec3 V = normalize(vec3(u_ptr.x * 0.95 + 0.38 * sin(sw), u_ptr.y * 0.72 + 0.16 * cos(sw * 0.8), 1.0));
    vec3 Vt = refract(-V, Ng, 1.0 / 1.52);
    vec2 stepPerDepth = Vt.xy / max(abs(Vt.z), 0.25);

    float glassThick = 0.018;
    vec2 uvGrid  = v_uv + stepPerDepth * (glassThick * 1.15);
    vec2 uvAnode = v_uv + stepPerDepth * (glassThick * 2.15);
    vec2 uvGhost = uvAnode + stepPerDepth * (2.0 * glassThick);

    float gridOpen = hexGridMask(uvGrid * vec2(86.0, 32.0), clamp(uvDeriv * 45.0, 0.015, 0.28));

    // Mode presets from Wave 9 Section 6.4
    float T1 = (u_mode == 2) ? 0.35 : 0.55;
    float T2 = T1 * T1;
    vec3 phosHDR = (u_mode == 1) ? vec3(0.0, 1.0, 0.645) * 8.2
                 : (u_mode == 2) ? vec3(0.0395, 1.0, 0.6867) * 2.8
                                 : vec3(0.0, 1.0, 0.5687) * 6.5;
    vec3 filCol  = (u_mode == 1) ? vec3(1.0, 0.042, 0.0) * 0.85
                 : (u_mode == 2) ? vec3(1.0, 0.019, 0.0) * 0.22
                                 : vec3(1.0, 0.029, 0.0) * 0.48;
    float acTilt = (u_mode == 1) ? 0.12 : 0.08;

    // Layer 2: 2 horizontal 1000K tungsten cathode filaments in front of control grid
    float fd1 = abs(uvGrid.y - 0.34);
    float fd2 = abs(uvGrid.y - 0.66);
    float fc1 = 1.0 - smoothstep(0.002, 0.007 + uvDeriv, fd1);
    float fc2 = 1.0 - smoothstep(0.002, 0.007 + uvDeriv, fd2);
    float fHalo = exp(-fd1 * 48.0) * 0.22 + exp(-fd2 * 48.0) * 0.22;
    vec3 filHDR = filCol * (1.0 - 0.14 * abs(uvGrid.x - 0.5)) * (fc1 + fc2 + fHalo);

    // Layer 3: Anode primary + double internal glass bounce ghost + analytical 2D linear HDR bloom halo!
    float aa = max(uvDeriv * 5.0, 0.008);
    vec4 anodeP = sampleVFDAnode(uvAnode, aa, phosHDR, acTilt, u_time);
    vec4 anodeG = sampleVFDAnode(uvGhost, max(uvDeriv * 9.0, 0.022), phosHDR, acTilt, u_time);

    // Compact 8-tap isotropic 2D linear HDR bloom BEFORE AgX (so bright bars roll smoothly to pastel cyan-white!)
    vec3 bloomAcc = vec3(0.0);
    float bR = 0.016;
    for (int k = 0; k < 8; k++) {
      float ang = float(k) * 0.78539816;
      vec2 boff = vec2(cos(ang), sin(ang)) * bR * vec2(u_res.y / max(1.0, u_res.x), 1.0);
      bloomAcc += sampleVFDAnode(uvAnode + boff, 0.055, phosHDR, acTilt, u_time).rgb;
    }
    bloomAcc *= (0.26 / 8.0);

    // Layer 1: Front glass specular reflection (F0=4.26%) + subtle studio diagonal reflection band
    float Fglass = schlickFresnel(clamp(dot(Ng, V), 0.0, 1.0), vec3(0.0426)).x;
    float ghostGain = (1.0 - Fglass) * (1.0 - Fglass) * Fglass * 0.65;
    float envBand = smoothstep(0.25, 0.85, sin((v_uv.x * 3.2 + v_uv.y * 1.8) + V.x * 1.4) * 0.5 + 0.5);
    vec3 envRefl = vec3(0.32, 0.42, 0.44) * (0.18 + 0.55 * envBand) * Fglass * (1.0 - aaKernel);

    vec3 darkChassis = vec3(0.010, 0.014, 0.015);
    vec3 unlitPowder = vec3(0.045, 0.072, 0.064) * anodeP.a;
    vec3 pbrHDR = envRefl
                + T2 * (darkChassis + gridOpen * unlitPowder)
                + T1 * (gridOpen * (anodeP.rgb + anodeG.rgb * ghostGain) + bloomAcc + filHDR);

    // AI Slop: flat 2D neon #00FF00 CSS bars (no glass, no parallax, no grid, no tungsten, no AgX bloom)
    vec4 slopA = sampleVFDAnode(v_uv, 0.006, vec3(0.0, 1.0, 0.0), 0.0, u_time);
    vec3 slopCol = clamp(slopA.rgb, 0.0, 1.0);

    vec3 finalCol = (u_mode == 3) ? slopCol : linearToSrgb(agxToneMap(pbrHDR, 0.0, 1.08));
    outColor = vec4(finalCol, 1.0);
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Wave9 Shader compile error:', gl.getShaderInfoLog(sh));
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
      console.error('Wave9 Program link error:', gl.getProgramInfoLog(prog));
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
    if (id === 'dongho-diep') {
      return `
        <div class="relative h-60 bg-[#F0EAD8] overflow-hidden select-none cursor-crosshair" id="w9-dongho-wrap">
          <canvas id="w9-dongho-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#211E1B]/85 text-[#F0EAD8] border border-[#D9A426]/40 whitespace-nowrap truncate">
              EON r=0.88 · Soi ánh vảy điệp CaCO₃
            </span>
            <button id="w9-dongho-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#F0EAD8]/95 text-[#211E1B] border border-[#211E1B]/50 cursor-pointer whitespace-nowrap shrink-0">
              Điệp Đông Hồ
            </button>
          </div>
        </div>`;
    }
    if (id === 'labradorite') {
      return `
        <div class="relative h-60 bg-[#0D1014] overflow-hidden select-none cursor-move" id="w9-gem-wrap">
          <canvas id="w9-gem-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-black/70 text-[#7EF7E2] border border-[#00FFBC]/35 whitespace-nowrap truncate">
              BØGGILD BRAGG · Nghiêng soi dịch xanh
            </span>
            <button id="w9-gem-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#11242B]/90 text-[#7EF7E2] border border-[#00FFBC]/45 cursor-pointer whitespace-nowrap shrink-0">
              Labradorite 160nm
            </button>
          </div>
        </div>`;
    }
    if (id === 'silk-velvet') {
      return `
        <div class="relative h-60 bg-[#1A080E] overflow-hidden select-none cursor-move" id="w9-fabric-wrap">
          <canvas id="w9-fabric-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-black/65 text-[#F0D098] border border-[#D49B4B]/40 whitespace-nowrap truncate">
              FIBROIN / CHARLIE · Quét đèn nếp vải
            </span>
            <button id="w9-fabric-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#2B0C17]/90 text-[#F0D098] border border-[#D49B4B]/50 cursor-pointer whitespace-nowrap shrink-0">
              Shot Silk Đỏ-Vàng
            </button>
          </div>
        </div>`;
    }
    if (id === 'raku-luster') {
      return `
        <div class="relative h-60 bg-[#141312] overflow-hidden select-none cursor-crosshair" id="w9-raku-wrap">
          <canvas id="w9-raku-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-black/70 text-[#E09A6A] border border-[#C86838]/45 whitespace-nowrap truncate">
              6-TAP AIRY Cu₂O/Cu · Gốm Raku 4 miền
            </span>
            <button id="w9-raku-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#241610]/90 text-[#F2B588] border border-[#C86838]/50 cursor-pointer whitespace-nowrap shrink-0">
              Raku Đồng Khử
            </button>
          </div>
        </div>`;
    }
    if (id === 'vfd-505nm') {
      return `
        <div class="relative h-60 bg-[#070B0C] overflow-hidden select-none cursor-move" id="w9-vfd-wrap">
          <canvas id="w9-vfd-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-black/75 text-[#38FFD8] border border-[#00FFC7]/40 whitespace-nowrap truncate">
              ZnO:Zn 505nm · Nghiêng soi bóng ma kính
            </span>
            <button id="w9-vfd-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[10.5px] font-mono font-bold bg-[#082420]/90 text-[#38FFD8] border border-[#00FFC7]/45 cursor-pointer whitespace-nowrap shrink-0">
              Futaba 505nm
            </button>
          </div>
        </div>`;
    }
    return '';
  }

  const st = {
    dongho: { px: 0, py: 0, mode: 0 },
    gem:    { px: 0, py: 0, mode: 0 },
    fabric: { px: 0, py: 0, mode: 0 },
    raku:   { px: 0, py: 0, mode: 0 },
    vfd:    { px: 0, py: 0, mode: 0 }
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

    registerStd(Pool, 'w9-dongho', 'w9-dongho-canvas', 'w9-dongho-wrap', 'w9-dongho-btn', DONGHO_FRAG, st.dongho,
      ['Điệp Đông Hồ', 'Điệp Tết Dày', 'Giấy Dó Mộc', 'Trắng bệt (AI Slop)'], 'paper');

    registerStd(Pool, 'w9-gem', 'w9-gem-canvas', 'w9-gem-wrap', 'w9-gem-btn', GEM_FRAG, st.gem,
      ['Labradorite 160nm', 'Spectrolite 193nm', 'Đá Mắt Hổ', 'Mắt Diều Hâu', 'Gradient (AI Slop)'], 'glass');

    registerStd(Pool, 'w9-fabric', 'w9-fabric-canvas', 'w9-fabric-wrap', 'w9-fabric-btn', FABRIC_FRAG, st.fabric,
      ['Shot Silk Đỏ-Vàng', 'Lụa Ngà Charmeuse', 'Velvet Burgundy', 'Velvet Ngọc Lục', 'Nhựa Rim (AI Slop)'], 'paper');

    registerStd(Pool, 'w9-raku', 'w9-raku-canvas', 'w9-raku-wrap', 'w9-raku-btn', RAKU_FRAG, st.raku,
      ['Raku Đồng Khử', 'Shiro Raku Trắng', 'Huyết Dụ Cu₂O', 'Cầu vồng (AI Slop)'], 'glass');

    registerStd(Pool, 'w9-vfd', 'w9-vfd-canvas', 'w9-vfd-wrap', 'w9-vfd-btn', VFD_FRAG, st.vfd,
      ['Futaba 505nm', 'Studio Peak-Hold', 'Vintage T=0.35', 'Neon 2D (AI Slop)'], 'mech');
  }

  function getShaderSource(id) {
    const map = {
      'dongho-diep': DONGHO_FRAG,
      'labradorite': GEM_FRAG,
      'silk-velvet': FABRIC_FRAG,
      'raku-luster': RAKU_FRAG,
      'vfd-505nm': VFD_FRAG
    };
    return map[id] ? { vert: QUAD_VERT, frag: map[id] } : null;
  }

  return { getStageMarkup, mountAll, getShaderSource };
})();
