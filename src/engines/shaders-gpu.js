// ============================================================================
// TACTILE STYLE VAULT — Hardware-Accelerated WebGL2 / WebGPU-Ready 3D Shaders
// Zero external CDN dependencies — runs 60fps everywhere + detects WebGPU!
// ============================================================================
window.Vault = window.Vault || {}; window.Vault.Engines = window.Vault.Engines || {}; window.Vault.Engines.ShadersGPU = (() => {
  const playSfx = (t) => window.Vault.Audio && window.Vault.Audio.play(t);

  const VERT_SRC = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #17 REAL-TIME 3D OPTICAL CAUSTICS & CHROMATIC DISPERSION
  // --------------------------------------------------------------------------
  const CAUSTICS_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_rot;
  uniform float u_ior;

  mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  // Refractive glass torus hovering above sunlit studio floor
  float sdTorus(vec3 p, vec2 t) {
    vec2 q = vec2(length(p.xz) - t.x, p.y);
    return length(q) - t.y;
  }

  float mapGlass(vec3 p) {
    vec3 q = p - vec3(0.0, 0.22 + sin(u_time * 1.4) * 0.06, 0.0);
    q.xz *= rot2(u_rot.x + u_time * 0.45);
    q.yz *= rot2(u_rot.y + 0.65);
    float d1 = sdTorus(q, vec2(0.56, 0.21));
    // Subtle organic liquid ripples on crystal surface
    float wave = sin(q.x * 7.0 + u_time * 2.0) * sin(q.z * 7.0 - u_time * 1.6) * 0.014;
    return d1 + wave;
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.002, 0.0);
    return normalize(vec3(
      mapGlass(p + e.xyy) - mapGlass(p - e.xyy),
      mapGlass(p + e.yxy) - mapGlass(p - e.yxy),
      mapGlass(p + e.yyx) - mapGlass(p - e.yyx)
    ));
  }

  // Analytical caustic convergence approximation from refractive torus normals
  vec3 floorCaustics(vec2 fp, vec3 lightDir) {
    // Pool ceramic tiles
    vec2 tile = fract(fp * 2.2);
    float grout = smoothstep(0.03, 0.06, min(tile.x, tile.y)) * smoothstep(0.03, 0.06, min(1.0 - tile.x, 1.0 - tile.y));
    vec3 baseFloor = mix(vec3(0.05, 0.16, 0.24), vec3(0.11, 0.34, 0.46), grout);

    // Distance to projected crystal footprint
    vec2 cPos = fp - lightDir.xz * 0.35;
    float r = length(cPos);
    float ang = atan(cPos.y, cPos.x) - u_rot.x - u_time * 0.45;

    // Chromatic dispersion shifts caustic ring radius per R / G / B channel!
    float disp = (u_ior - 1.0) * 0.085;
    vec3 caust = vec3(0.0);
    for (int ch = 0; ch < 3; ch++) {
      float shift = (float(ch) - 1.0) * disp;
      float ringR = 0.56 + sin(ang * 3.0 + u_time * 1.7) * 0.07 + shift;
      float focus1 = exp(-pow(abs(r - ringR) * 14.0, 1.6));
      float focus2 = exp(-pow(abs(r - (0.14 + shift * 0.8)) * 11.0, 1.5)) * (0.7 + 0.3 * cos(ang * 4.0));
      float ribbon = 0.55 + 0.45 * sin(ang * 6.0 + r * 18.0 - u_time * 2.6 + shift * 20.0);
      float val = (focus1 * ribbon + focus2 * 0.85) * 1.45;
      if (ch == 0) caust.r = val;
      else if (ch == 1) caust.g = val;
      else caust.b = val;
    }

    // Soft shadow inside glass footprint except where caustics concentrate
    float shadow = 1.0 - 0.55 * exp(-pow(max(0.0, r - 0.52) * 3.2, 2.0));
    return baseFloor * shadow + caust * vec3(1.05, 0.98, 0.88);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    vec3 ro = vec3(0.0, 1.15, 2.35);
    vec3 ta = vec3(0.0, -0.02, 0.0);
    vec3 fw = normalize(ta - ro);
    vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(rt, fw);
    vec3 rd = normalize(fw * 1.55 + rt * uv.x + up * uv.y);

    vec3 lightDir = normalize(vec3(0.45, 0.95, 0.35));

    // Intersect floor y = -0.58
    float tFloor = (-0.58 - ro.y) / rd.y;
    vec3 bgCol = mix(vec3(0.04, 0.11, 0.19), vec3(0.09, 0.24, 0.35), clamp(uv.y + 0.5, 0.0, 1.0));
    if (tFloor > 0.0 && tFloor < 16.0) {
      vec3 fp = ro + rd * tFloor;
      float fog = exp(-0.08 * tFloor * tFloor);
      bgCol = mix(bgCol, floorCaustics(fp.xz, lightDir), fog);
    }

    // Raymarch 3D refractive glass crystal
    float t = 0.0;
    bool hit = false;
    for (int i = 0; i < 64; i++) {
      vec3 p = ro + rd * t;
      float d = mapGlass(p);
      if (d < 0.0025) { hit = true; break; }
      t += d;
      if (t > 6.0) break;
    }

    vec3 col = bgCol;
    if (hit) {
      vec3 p = ro + rd * t;
      vec3 n = calcNormal(p);
      float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 3.6);

      // RGB Spectral Refraction hitting floor behind crystal
      vec3 refrCol = vec3(0.0);
      for (int ch = 0; ch < 3; ch++) {
        float iorCh = u_ior + (float(ch) - 1.0) * 0.07;
        vec3 rDir = refract(rd, n, 1.0 / iorCh);
        float tf = (-0.58 - p.y) / min(-0.05, rDir.y);
        vec3 sampleFloor = floorCaustics((p + rDir * clamp(tf, 0.1, 8.0)).xz, lightDir);
        if (ch == 0) refrCol.r = sampleFloor.r;
        else if (ch == 1) refrCol.g = sampleFloor.g;
        else refrCol.b = sampleFloor.b;
      }

      // Specular highlights + internal crystal tint
      vec3 hVec = normalize(lightDir - rd);
      float spec = pow(max(dot(n, hVec), 0.0), 96.0);
      vec3 envRefl = mix(vec3(0.35, 0.78, 0.95), vec3(1.0, 0.95, 0.85), max(0.0, reflect(rd, n).y));
      col = mix(refrCol * vec3(0.92, 1.0, 1.04), envRefl, fresnel * 0.82) + vec3(1.0, 0.98, 0.92) * spec * 1.4;
    }

    col = pow(clamp(col, 0.0, 1.0), vec3(0.92));
    outColor = vec4(col, 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #18 3D THIN-FILM IRIDESCENCE (2 * n * d * cos(theta) = m * lambda)
  // --------------------------------------------------------------------------
  const IRID_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_rot;
  uniform float u_thick; // film thickness in nm (220..680)

  mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  float mapObj(vec3 p) {
    p.xz *= rot2(u_rot.x + u_time * 0.4);
    p.xy *= rot2(u_rot.y * 0.7);
    float r = length(p);
    float disp = sin(p.x * 4.2 + u_time) * cos(p.y * 4.2 - u_time * 0.8) * sin(p.z * 4.2) * 0.11;
    return r - 0.78 + disp;
  }

  vec3 calcN(vec3 p) {
    vec2 e = vec2(0.0025, 0.0);
    return normalize(vec3(
      mapObj(p + e.xyy) - mapObj(p - e.xyy),
      mapObj(p + e.yxy) - mapObj(p - e.yxy),
      mapObj(p + e.yyx) - mapObj(p - e.yyx)
    ));
  }

  // Exact spectral interference: 2 * n * d * cos(theta) -> RGB via phase-shifted wavelengths
  vec3 thinFilmSpectral(float cosTheta, float dNm) {
    float nFilm = 1.38;
    float opd = 2.0 * nFilm * dNm * cosTheta; // optical path difference (nm)
    // Primary RGB wavelengths: 630nm (R), 532nm (G), 465nm (B)
    vec3 lambda = vec3(630.0, 532.0, 465.0);
    vec3 phase = 6.2831853 * opd / lambda;
    return 0.5 + 0.5 * cos(phase);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    vec3 ro = vec3(0.0, 0.0, 2.35);
    vec3 rd = normalize(vec3(uv, -1.55));

    // Studio dark backdrop with subtle bokeh
    vec3 col = mix(vec3(0.05, 0.06, 0.11), vec3(0.11, 0.13, 0.21), clamp(uv.y + 0.6, 0.0, 1.0));

    float t = 0.0;
    bool hit = false;
    for (int i = 0; i < 64; i++) {
      float d = mapObj(ro + rd * t);
      if (d < 0.002) { hit = true; break; }
      t += d * 0.8;
      if (t > 5.0) break;
    }

    if (hit) {
      vec3 p = ro + rd * t;
      vec3 n = calcN(p);
      float ndotv = clamp(dot(n, -rd), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 2.4);

      // Modulate thickness slightly across curvature like real soap/oil film
      float localD = u_thick + sin(p.y * 5.0 + u_time * 1.1) * 55.0;
      vec3 irid = thinFilmSpectral(ndotv, localD);

      vec3 l1 = normalize(vec3(0.7, 0.8, 0.6));
      vec3 l2 = normalize(vec3(-0.8, -0.3, 0.5));
      float spec1 = pow(max(dot(n, normalize(l1 - rd)), 0.0), 64.0);
      float spec2 = pow(max(dot(n, normalize(l2 - rd)), 0.0), 24.0);

      vec3 darkCore = vec3(0.07, 0.09, 0.14);
      col = mix(darkCore + irid * 0.42, irid * 1.15, fresnel) + vec3(1.0) * spec1 * 1.2 + irid * spec2 * 0.55;
    }

    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #19 STYLIZED 3D NPR (CEL-SHADING + HSV SHADOW SHIFT + INK RIM + GOOCH)
  // --------------------------------------------------------------------------
  const NPR_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_rot;
  uniform int u_mode; // 0 = Cel+Ink, 1 = Gooch Warm-Cool, 2 = Stylized PBR

  mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * k * 0.25;
  }

  float mapScene(vec3 p) {
    vec3 q = p;
    q.xz *= rot2(u_rot.x + u_time * 0.35);
    // Stylized totemic sculpture (head + floating ring + pedestal)
    float body = length(q - vec3(0.0, -0.08, 0.0)) - 0.58;
    float ears = min(length(q - vec3(-0.42, 0.38, 0.0)) - 0.22, length(q - vec3(0.42, 0.38, 0.0)) - 0.22);
    vec3 rq = q - vec3(0.0, 0.68 + sin(u_time * 2.0) * 0.05, 0.0);
    rq.xy *= rot2(0.25);
    float halo = length(vec2(length(rq.xz) - 0.34, rq.y)) - 0.075;
    return min(smin(body, ears, 0.18), halo);
  }

  vec3 calcN(vec3 p) {
    vec2 e = vec2(0.0025, 0.0);
    return normalize(vec3(
      mapScene(p + e.xyy) - mapScene(p - e.xyy),
      mapScene(p + e.yxy) - mapScene(p - e.yxy),
      mapScene(p + e.yyx) - mapScene(p - e.yyx)
    ));
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    vec3 ro = vec3(0.0, 0.18, 2.45);
    vec3 rd = normalize(vec3(uv, -1.65));

    // Warm paper-toned studio backdrop + subtle halftone dots
    vec3 col = mix(vec3(0.95, 0.92, 0.86), vec3(0.87, 0.83, 0.75), length(uv) * 0.8);
    float dots = smoothstep(0.28, 0.32, length(fract(gl_FragCoord.xy / 9.0) - 0.5));
    col = mix(col * 0.94, col, dots);

    float t = 0.0;
    bool hit = false;
    for (int i = 0; i < 64; i++) {
      float d = mapScene(ro + rd * t);
      if (d < 0.002) { hit = true; break; }
      t += d;
      if (t > 6.0) break;
    }

    if (hit) {
      vec3 p = ro + rd * t;
      vec3 n = calcN(p);
      vec3 lDir = normalize(vec3(cos(u_rot.x * 1.4) * 0.8 + 0.4, 0.85 + u_rot.y, 0.7));
      float ndl = dot(n, lDir);
      float ndv = max(dot(n, -rd), 0.0);

      if (u_mode == 0) {
        // 3-Band Quantized Cel-Shading with HSV Shadow Hue-Shift (warm terracotta -> cool indigo shadow)
        vec3 hiCol = vec3(0.96, 0.56, 0.36);
        vec3 midCol = vec3(0.84, 0.35, 0.25);
        vec3 shdCol = vec3(0.24, 0.21, 0.42);
        vec3 base = ndl > 0.52 ? hiCol : (ndl > 0.05 ? midCol : shdCol);
        // Specular cel patch
        float spec = pow(max(dot(n, normalize(lDir - rd)), 0.0), 32.0);
        if (spec > 0.55) base = vec3(0.99, 0.96, 0.88);
        // Crisp ink silhouette outline
        float outline = smoothstep(0.22, 0.28, ndv);
        col = mix(vec3(0.10, 0.09, 0.13), base, outline);
      } else if (u_mode == 1) {
        // Gooch Technical Illustration (2001): Cool Blue -> Warm Gold
        float k = 0.5 + 0.5 * ndl;
        vec3 cool = vec3(0.18, 0.36, 0.68);
        vec3 warm = vec3(0.96, 0.72, 0.32);
        vec3 base = mix(cool, warm, k);
        float rim = smoothstep(0.18, 0.24, ndv);
        col = mix(vec3(0.11, 0.13, 0.18), base, rim);
      } else {
        // Stylized PBR (compressed roughness + warm bounce + bold silhouette)
        float diff = max(ndl, 0.0);
        float spec = pow(max(dot(n, normalize(lDir - rd)), 0.0), 18.0) * 0.38;
        float rim = pow(1.0 - ndv, 3.0) * 0.35;
        col = vec3(0.84, 0.36, 0.26) * (0.28 + diff * 0.72) + vec3(0.22, 0.34, 0.52) * (1.0 - diff) * 0.25 + vec3(1.0, 0.94, 0.82) * (spec + rim);
      }
    }

    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #20 KUBELKA-MUNK OPTICAL WATERCOLOR MIXING + EDGE DARKENING + GRANULATION
  // --------------------------------------------------------------------------
  const KM_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_mouse;
  uniform int u_useKM; // 1 = Kubelka-Munk optical mix (Blue+Yellow=Emerald!), 0 = Naive RGB alpha (Muddy gray!)

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; }
    return v;
  }

  // Kubelka-Munk reflectance R -> K/S ratio and inverse
  vec3 rgbToKS(vec3 r) {
    r = clamp(r, 0.02, 0.99);
    return (1.0 - r) * (1.0 - r) / (2.0 * r);
  }
  vec3 ksToRgb(vec3 ks) {
    return 1.0 + ks - sqrt(max(vec3(0.0), ks * ks + 2.0 * ks));
  }

  // Watercolor wash blob with Curtis (1997) edge-darkening & paper granulation
  float pigmentMask(vec2 p, vec2 center, float radius, float grain) {
    float wobble = (fbm(p * 4.5 + center * 3.0) - 0.5) * 0.16;
    float d = length(p - center) + wobble;
    float inside = smoothstep(radius + 0.03, radius - 0.03, d);
    // Edge darkening (pigment pools along drying wet boundary!)
    float edgePool = exp(-pow(abs(d - (radius - 0.025)) * 22.0, 2.0)) * 0.55;
    return clamp(inside * (0.68 + edgePool + (grain - 0.5) * 0.35), 0.0, 1.0);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    // Cold-press watercolor paper tooth
    float grain = fbm(uv * 34.0);
    vec3 paper = vec3(0.955, 0.935, 0.89) * (0.96 + grain * 0.06);

    vec2 cBlue = vec2(-0.34 + sin(u_time * 0.6) * 0.08, 0.02);
    vec2 cYellow = u_mouse; // Interactive movable Yellow pigment wash!
    vec2 cCrimson = vec2(0.42, -0.08 + cos(u_time * 0.5) * 0.07);

    float mB = pigmentMask(uv, cBlue, 0.36, grain);
    float mY = pigmentMask(uv, cYellow, 0.34, grain);
    float mR = pigmentMask(uv, cCrimson, 0.28, grain);

    vec3 colBlue = vec3(0.06, 0.32, 0.74);   // Cobalt Blue
    vec3 colYellow = vec3(0.98, 0.84, 0.08); // Cadmium Yellow
    vec3 colRed = vec3(0.84, 0.18, 0.24);    // Alizarin Crimson

    vec3 outCol = paper;
    if (u_useKM == 1) {
      // Optical Kubelka-Munk K/S additive absorption-scattering mix -> Luminous Emerald Green!
      vec3 ks = rgbToKS(paper)
              + rgbToKS(colBlue) * mB * 0.65
              + rgbToKS(colYellow) * mY * 0.72
              + rgbToKS(colRed) * mR * 0.55;
      outCol = ksToRgb(ks);
    } else {
      // Naive linear RGB alpha-blending -> Produces dull muddy gray-olive where Blue+Yellow overlap!
      outCol = mix(outCol, colBlue, mB * 0.72);
      outCol = mix(outCol, colYellow, mY * 0.72);
      outCol = mix(outCol, colRed, mR * 0.65);
    }

    outColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #25 THERMAL INFRARED CAMERA (FLIR IRONBOW / BLACK-HOT GPU SHADER)
  // --------------------------------------------------------------------------
  const THERMAL_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_mouse;
  uniform int u_palette; // 0 = FLIR Ironbow, 1 = Black-Hot

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  // Authentic FLIR Ironbow scientific thermal palette
  vec3 ironbow(float t) {
    t = clamp(t, 0.0, 1.0);
    vec3 c0 = vec3(0.02, 0.01, 0.08);
    vec3 c1 = vec3(0.28, 0.04, 0.48);
    vec3 c2 = vec3(0.76, 0.14, 0.42);
    vec3 c3 = vec3(0.96, 0.50, 0.08);
    vec3 c4 = vec3(1.00, 0.92, 0.35);
    vec3 c5 = vec3(1.00, 1.00, 0.98);
    if (t < 0.2) return mix(c0, c1, t / 0.2);
    if (t < 0.45) return mix(c1, c2, (t - 0.2) / 0.25);
    if (t < 0.7) return mix(c2, c3, (t - 0.45) / 0.25);
    if (t < 0.9) return mix(c3, c4, (t - 0.7) / 0.2);
    return mix(c4, c5, (t - 0.9) / 0.1);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    // Ambient architectural thermal gradient + sensor micro-grain
    float ambient = 0.16 + 0.06 * sin(uv.x * 3.0) * cos(uv.y * 2.5);
    float n = noise(uv * 16.0 + vec2(u_time * 0.4, -u_time * 0.3));

    // Moving thermal engine core + pulsing heat vents
    vec2 p1 = vec2(sin(u_time * 0.7) * 0.42, cos(u_time * 0.5) * 0.18);
    vec2 p2 = vec2(-0.48, -0.10 + sin(u_time * 1.1) * 0.14);
    float h1 = exp(-length(uv - p1) * 4.2) * (0.78 + 0.12 * sin(u_time * 3.0));
    float h2 = exp(-length(uv - p2) * 5.0) * 0.65;
    // Interactive warm hand/cursor heat signature!
    float hMouse = exp(-length(uv - u_mouse) * 4.8) * 0.95;

    float temp = clamp(ambient + h1 + h2 + hMouse + (n - 0.5) * 0.08, 0.0, 1.0);
    // Subtle quantized isotherm contours
    float iso = (1.0 - smoothstep(0.0, 0.03, abs(fract(temp * 7.0) - 0.5))) * 0.08;
    vec3 col = (u_palette == 0) ? ironbow(temp) : vec3(1.0 - temp);
    col += iso;

    // Fine sensor noise + reticle cross at cursor
    float grain = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.04;
    vec2 dc = abs(uv - u_mouse);
    float crossHair = ((dc.x < 0.004 && dc.y < 0.055 && dc.y > 0.014) || (dc.y < 0.004 && dc.x < 0.055 && dc.x > 0.014)) ? 1.0 : 0.0;
    col = mix(col + grain, vec3(1.0), crossHair * 0.85);

    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #26 HOLOGRAPHIC DIFFRACTION FOIL CARD (ANISOTROPIC GLITTER + TILT PARALLAX)
  // --------------------------------------------------------------------------
  const HOLO_FRAG = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_tilt; // (-1..1) pointer tilt
  uniform int u_foil;  // 0 = Polychrome Prism, 1 = Gold Brushed Foil

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  vec3 spectral(float x) {
    return 0.55 + 0.45 * cos(6.28318 * (x + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    // Perspective skew by pointer tilt
    vec2 cardUv = uv + u_tilt * 0.03 * (1.0 - length(uv));

    // Rounded trading card SDF
    vec2 halfSize = vec2(0.30, 0.42);
    vec2 q = abs(cardUv) - halfSize + 0.04;
    float dCard = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.04;

    // Dark felt tabletop backdrop
    vec3 bg = mix(vec3(0.08, 0.11, 0.14), vec3(0.04, 0.06, 0.08), length(uv));
    // Drop shadow shifted opposite to tilt
    vec2 shQ = abs(cardUv - vec2(0.03, -0.04) - u_tilt * 0.025) - halfSize + 0.04;
    float dSh = length(max(shQ, 0.0)) + min(max(shQ.x, shQ.y), 0.0) - 0.04;
    bg *= mix(0.35, 1.0, smoothstep(-0.02, 0.08, dSh));

    vec3 col = bg;
    if (dCard < 0.0) {
      // Card base & ornate inner frame
      float border = smoothstep(-0.024, -0.020, dCard);
      float innerFrame = (1.0 - smoothstep(0.0, 0.004, abs(dCard + 0.045)));

      // Emblem diamond + concentric circles in center
      float diamond = abs(cardUv.x) + abs(cardUv.y) - 0.16;
      float emblem = (1.0 - smoothstep(0.0, 0.008, abs(diamond))) + (1.0 - smoothstep(0.0, 0.008, abs(length(cardUv) - 0.11)));

      // Anisotropic diffraction grating phase driven by pointer tilt!
      float grating = dot(cardUv, normalize(vec2(0.8, 0.55) + u_tilt * 0.9)) * 3.8 + dot(u_tilt, vec2(1.9, -1.5));
      vec3 holoCol = (u_foil == 0)
        ? spectral(grating + sin(cardUv.y * 18.0) * 0.08)
        : mix(vec3(0.82, 0.62, 0.24), vec3(1.0, 0.92, 0.66), 0.5 + 0.5 * sin(grating * 5.0));

      // Micro-glitter Voronoi flake sparkles reacting to angle
      vec2 gCell = floor(cardUv * 72.0);
      float flakeId = hash21(gCell);
      float sparkle = pow(max(0.0, cos((flakeId * 6.283 + u_tilt.x * 7.0 + u_tilt.y * 5.0 + u_time * 0.7))), 24.0);
      sparkle *= step(0.68, flakeId);

      // Sweeping studio glare bar
      float glarePos = dot(cardUv, vec2(0.7, 0.7)) - (u_tilt.x * 0.45 - u_tilt.y * 0.35);
      float glare = exp(-pow(glarePos * 7.5, 2.0)) * 0.52;

      vec3 cardBase = mix(vec3(0.11, 0.13, 0.22), holoCol * 0.65, 0.55);
      cardBase = mix(cardBase, vec3(0.95, 0.93, 0.88), border * 0.85);
      cardBase += holoCol * (innerFrame * 0.9 + emblem * 0.85);
      cardBase += (holoCol + 0.4) * sparkle * 1.15 + vec3(1.0, 0.98, 0.94) * glare;

      // Anti-aliased card edge
      col = mix(cardBase, bg, smoothstep(-0.004, 0.0, dCard));
    }

    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  function compileProgram(gl, fragSrc) {
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('Shader compile error:', gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    return prog;
  }

  function createQuadShader(canvas, fragSrc, prevRunner) {
    // Release any previous WebGL2 context cleanly to avoid hitting browser GPU context limit
    if (prevRunner && prevRunner.gl) {
      try {
        prevRunner.gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch (_) {}
    }
    const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
    if (!gl) {
      const ctx2d = canvas.getContext('2d');
      if (ctx2d) {
        ctx2d.fillStyle = '#0F172A';
        ctx2d.fillRect(0, 0, canvas.width, canvas.height);
        ctx2d.fillStyle = '#94A3B8';
        ctx2d.font = '12px monospace';
        ctx2d.fillText('WebGL2 không khả dụng trên trình duyệt này.', 18, canvas.height / 2);
      }
      return null;
    }
    const prog = compileProgram(gl, fragSrc);
    if (!prog) return null;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(prog);
    return { gl, prog };
  }

  // Track active shader runners
  const runners = {};
  let loopOn = false;

  const states = {
    caustics: { rotX: 0.3, rotY: 0.2, ior: 1.52, iorIdx: 1, drag: false, lx: 0, ly: 0 },
    irid3d: { rotX: 0, rotY: 0, thick: 420, drag: false, lx: 0, ly: 0 },
    npr3d: { rotX: 0, rotY: 0, mode: 0, drag: false, lx: 0, ly: 0 },
    km: { mx: 0.05, my: 0.02, useKM: 1, drag: false },
    thermal: { mx: 0.12, my: 0.04, palette: 0 },
    holo: { tx: 0.28, ty: -0.18, foil: 0 }
  };

  function getStageMarkup(id) {
    const gpuTag = navigator.gpu ? 'WebGPU Ready · GLSL' : 'WebGL2 GPU Shader';
    if (id === 'caustics3d') {
      return `
        <div class="relative h-60 bg-[#071828] overflow-hidden select-none cursor-grab active:cursor-grabbing" id="caustics-wrap">
          <canvas id="caustics-canvas" width="480" height="224" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/60 text-cyan-200 border border-cyan-400/40">
              ${gpuTag} · Kéo xoay khối kính
            </span>
            <button id="caustics-ior-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-cyan-300 text-slate-950 cursor-pointer">
              IOR: 1.52 (Kính)
            </button>
          </div>
        </div>`;
    }
    if (id === 'irid3d') {
      return `
        <div class="relative h-60 bg-[#0B0E1A] overflow-hidden select-none cursor-grab active:cursor-grabbing" id="irid3d-wrap">
          <canvas id="irid3d-canvas" width="480" height="224" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/60 text-pink-200 border border-pink-400/40">
              2nd cos(θ) = mλ · Kéo xoay 3D
            </span>
            <button id="irid3d-thick-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-pink-300 text-slate-950 cursor-pointer">
              Màng d = 420nm
            </button>
          </div>
        </div>`;
    }
    if (id === 'npr3d') {
      return `
        <div class="relative h-60 bg-[#EFE9DC] overflow-hidden select-none cursor-grab active:cursor-grabbing" id="npr3d-wrap">
          <canvas id="npr3d-canvas" width="480" height="224" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#1C1B19]/85 text-[#FAF6ED]">
              NPR 3D · Kéo xoay hướng sáng
            </span>
            <button id="npr3d-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#E03E2D] text-white cursor-pointer">
              Cel + Ink Rim
            </button>
          </div>
        </div>`;
    }
    if (id === 'kubelka') {
      return `
        <div class="relative h-60 bg-[#F3EFE6] overflow-hidden select-none cursor-move" id="km-wrap">
          <canvas id="km-canvas" width="480" height="224" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#1C1B19]/85 text-[#FAF6ED]">
              Kéo mảng Vàng chồng lên Xanh Cobalt!
            </span>
            <button id="km-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#2F6F4E] text-white cursor-pointer">
              Kubelka–Munk (Chuẩn)
            </button>
          </div>
        </div>`;
    }
    if (id === 'thermal') {
      return `
        <div class="relative h-60 bg-[#050314] overflow-hidden select-none cursor-crosshair" id="thermal-wrap">
          <canvas id="thermal-canvas" width="480" height="224" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span id="thermal-readout" class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/65 text-amber-300 border border-amber-400/40">
              FLIR · 36.8°C // Di chuột đo nhiệt
            </span>
            <button id="thermal-pal-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-fuchsia-600 text-white cursor-pointer">
              Ironbow
            </button>
          </div>
        </div>`;
    }
    if (id === 'holofoil') {
      return `
        <div class="relative h-60 bg-[#0C1117] overflow-hidden select-none cursor-move" id="holo-wrap">
          <canvas id="holo-canvas" width="480" height="224" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/65 text-sky-200 border border-sky-400/40">
              Di chuột nghiêng thẻ Hologram 3D
            </span>
            <button id="holo-foil-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-300 text-slate-950 cursor-pointer">
              Polychrome
            </button>
          </div>
        </div>`;
    }
    return '';
  }

  function mountAll() {
    // Lazy-mount all 6 WebGL2 GPU shaders via Full-Quality PC GpuPool (100% native res, 60fps!)
    const Pool = window.Vault.GpuPool;

    const c1 = document.getElementById('caustics-canvas');
    if (c1 && !c1.dataset.bound) {
      c1.dataset.bound = '1';
      Pool.register('gpu-caustics', c1, {
        mount: (cv) => createQuadShader(cv, CAUSTICS_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_rot'), states.caustics.rotX, states.caustics.rotY);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_ior'), states.caustics.ior);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const wrap = document.getElementById('caustics-wrap');
      wrap.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        states.caustics.drag = true; states.caustics.lx = e.clientX; states.caustics.ly = e.clientY;
      });
      const iors = [
        { val: 1.33, label: 'IOR: 1.33 (Nước)' },
        { val: 1.52, label: 'IOR: 1.52 (Kính)' },
        { val: 2.42, label: 'IOR: 2.42 (Kim cương)' }
      ];
      document.getElementById('caustics-ior-btn')?.addEventListener('click', (e) => {
        states.caustics.iorIdx = (states.caustics.iorIdx + 1) % iors.length;
        states.caustics.ior = iors[states.caustics.iorIdx].val;
        e.currentTarget.textContent = iors[states.caustics.iorIdx].label;
        playSfx('glass');
      });
    }

    const c2 = document.getElementById('irid3d-canvas');
    if (c2 && !c2.dataset.bound) {
      c2.dataset.bound = '1';
      Pool.register('gpu-irid3d', c2, {
        mount: (cv) => createQuadShader(cv, IRID_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_rot'), states.irid3d.rotX, states.irid3d.rotY);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_thick'), states.irid3d.thick);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const wrap = document.getElementById('irid3d-wrap');
      wrap.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        states.irid3d.drag = true; states.irid3d.lx = e.clientX; states.irid3d.ly = e.clientY;
      });
      const thicks = [260, 420, 560, 680];
      let ti = 1;
      document.getElementById('irid3d-thick-btn')?.addEventListener('click', (e) => {
        ti = (ti + 1) % thicks.length;
        states.irid3d.thick = thicks[ti];
        e.currentTarget.textContent = `Màng d = ${thicks[ti]}nm`;
        playSfx('chime');
      });
    }

    const c3 = document.getElementById('npr3d-canvas');
    if (c3 && !c3.dataset.bound) {
      c3.dataset.bound = '1';
      Pool.register('gpu-npr3d', c3, {
        mount: (cv) => createQuadShader(cv, NPR_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_rot'), states.npr3d.rotX, states.npr3d.rotY);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), states.npr3d.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const wrap = document.getElementById('npr3d-wrap');
      wrap.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        states.npr3d.drag = true; states.npr3d.lx = e.clientX; states.npr3d.ly = e.clientY;
      });
      const modes = ['Cel + Ink Rim', 'Gooch Warm-Cool', 'Stylized PBR'];
      document.getElementById('npr3d-mode-btn')?.addEventListener('click', (e) => {
        states.npr3d.mode = (states.npr3d.mode + 1) % 3;
        e.currentTarget.textContent = modes[states.npr3d.mode];
        playSfx('stamp');
      });
    }

    const c4 = document.getElementById('km-canvas');
    if (c4 && !c4.dataset.bound) {
      c4.dataset.bound = '1';
      Pool.register('gpu-km', c4, {
        mount: (cv) => createQuadShader(cv, KM_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_mouse'), states.km.mx, states.km.my);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_useKM'), states.km.useKM);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const wrap = document.getElementById('km-wrap');
      const updateMouse = (e) => {
        const r = wrap.getBoundingClientRect();
        const aspect = r.width / Math.max(1, r.height);
        states.km.mx = (((e.clientX - r.left) / r.width) - 0.5) * aspect;
        states.km.my = -(((e.clientY - r.top) / r.height) - 0.5);
      };
      wrap.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        states.km.drag = true; updateMouse(e); playSfx('water');
      });
      wrap.addEventListener('pointermove', (e) => { if (states.km.drag) updateMouse(e); });
      document.getElementById('km-mode-btn')?.addEventListener('click', (e) => {
        states.km.useKM = states.km.useKM ? 0 : 1;
        e.currentTarget.textContent = states.km.useKM ? 'Kubelka–Munk (Chuẩn)' : 'RGB Alpha (Xỉn màu)';
        e.currentTarget.style.backgroundColor = states.km.useKM ? '#2F6F4E' : '#78716C';
        playSfx('water');
      });
    }

    const c5 = document.getElementById('thermal-canvas');
    if (c5 && !c5.dataset.bound) {
      c5.dataset.bound = '1';
      Pool.register('gpu-thermal', c5, {
        mount: (cv) => createQuadShader(cv, THERMAL_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_mouse'), states.thermal.mx, states.thermal.my);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_palette'), states.thermal.palette);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const wrap = document.getElementById('thermal-wrap');
      const moveHeat = (e) => {
        const r = wrap.getBoundingClientRect();
        const aspect = r.width / Math.max(1, r.height);
        states.thermal.mx = (((e.clientX - r.left) / r.width) - 0.5) * aspect;
        states.thermal.my = -(((e.clientY - r.top) / r.height) - 0.5);
        const ro = document.getElementById('thermal-readout');
        if (ro) {
          const tempC = (26 + (1 - Math.min(1, Math.hypot(states.thermal.mx, states.thermal.my))) * 15.2).toFixed(1);
          ro.textContent = `FLIR · ${tempC}°C // SENSOR ACTIVE`;
        }
      };
      wrap.addEventListener('pointermove', moveHeat);
      wrap.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { moveHeat(e); playSfx('sonar'); } });
      document.getElementById('thermal-pal-btn')?.addEventListener('click', (e) => {
        states.thermal.palette = states.thermal.palette ? 0 : 1;
        e.currentTarget.textContent = states.thermal.palette ? 'Black-Hot' : 'Ironbow';
        playSfx('mech');
      });
    }

    const c6 = document.getElementById('holo-canvas');
    if (c6 && !c6.dataset.bound) {
      c6.dataset.bound = '1';
      Pool.register('gpu-holo', c6, {
        mount: (cv) => createQuadShader(cv, HOLO_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_tilt'), states.holo.tx, states.holo.ty);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_foil'), states.holo.foil);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const wrap = document.getElementById('holo-wrap');
      wrap.addEventListener('pointermove', (e) => {
        const r = wrap.getBoundingClientRect();
        states.holo.tx = (((e.clientX - r.left) / r.width) - 0.5) * 2.0;
        states.holo.ty = (((e.clientY - r.top) / r.height) - 0.5) * 2.0;
      });
      document.getElementById('holo-foil-btn')?.addEventListener('click', (e) => {
        states.holo.foil = states.holo.foil ? 0 : 1;
        e.currentTarget.textContent = states.holo.foil ? 'Gold Foil' : 'Polychrome';
        playSfx('chime');
      });
    }

    if (loopOn) return;
    loopOn = true;

    window.addEventListener('pointerup', () => {
      states.caustics.drag = false;
      states.irid3d.drag = false;
      states.npr3d.drag = false;
      states.km.drag = false;
    });

    window.addEventListener('pointermove', (e) => {
      if (states.caustics.drag) {
        states.caustics.rotX += (e.clientX - states.caustics.lx) * 0.012;
        states.caustics.rotY += (e.clientY - states.caustics.ly) * 0.012;
        states.caustics.lx = e.clientX; states.caustics.ly = e.clientY;
      }
      if (states.irid3d.drag) {
        states.irid3d.rotX += (e.clientX - states.irid3d.lx) * 0.012;
        states.irid3d.rotY += (e.clientY - states.irid3d.ly) * 0.012;
        states.irid3d.lx = e.clientX; states.irid3d.ly = e.clientY;
      }
      if (states.npr3d.drag) {
        states.npr3d.rotX += (e.clientX - states.npr3d.lx) * 0.014;
        states.npr3d.rotY = Math.max(-0.8, Math.min(0.8, states.npr3d.rotY - (e.clientY - states.npr3d.ly) * 0.01));
        states.npr3d.lx = e.clientX; states.npr3d.ly = e.clientY;
      }
    });
  }

  function getShaderSource(id) {
    const map = {
      caustics3d: CAUSTICS_FRAG,
      irid3d: IRID_FRAG,
      npr3d: NPR_FRAG,
      kubelka: KM_FRAG,
      thermal: THERMAL_FRAG,
      holofoil: HOLO_FRAG
    };
    return map[id] ? { vert: VERT_SRC, frag: map[id] } : null;
  }

  return { getStageMarkup, mountAll, getShaderSource };
})();

