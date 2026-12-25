// ============================================================================
// TACTILE STYLE VAULT — Wave 4 Research-Authentic GPU Shaders (#38-#42)
// Upgraded directly from "5 Phong Cách Shader 2026" Deep Research Report:
//   #38 Ferrofluid & Liquid Mercury (Hexagonal Rosensweig + tau=0.28s + Complex IOR Fresnel + Specular AA)
//   #39 Cross-Stitch 3D & Knit Wool (Over-Under X + 3-Ply RNM + Charlie/Neubelt Sheen + DMC Palette)
//   #40 Azulejo & Song Celadon Ceramic (Snell IOR 1.52 Parallax + 2-Tier Voronoi Bevel + KHR Clearcoat)
//   #41 FLIR LWIR 8-14um & Sonar P7 (Sakuma-Hattori + Emissivity Glass/Al Mirror + NUC Freeze + Dual P7)
//   #42 Deep-Sea Bioluminescence (Mesoglea n=1.344 + Barre-Brisebois SSS + Pope & Fry 1997 + CoC Bokeh)
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.Engines = window.Vault.Engines || {};

window.Vault.Engines.ShadersWave4 = (() => {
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
  // #38 MAGNETIC FERROFLUID & LIQUID MERCURY (HEX ROSENSWEIG + COMPLEX IOR)
  // --------------------------------------------------------------------------
  const FERRO_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_mag;   // Viscous inertia-filtered magnet position (tau = 0.28s)
  uniform int u_mode;   // 0 = Ferrofluid Oil (n=1.48), 1 = Liquid Mercury Hg (n=1.744, k=4.921), 2 = Stiff Fake

  float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / max(k, 1e-5);
    return min(a, b) - 0.25 * h * h * k;
  }

  // Exact Cowley & Rosensweig hexagonal lattice (ratio 1 : sqrt(3))
  vec2 hexLocal(vec2 p, float spacing) {
    vec2 r = vec2(1.0, 1.7320508) * spacing;
    vec2 h = r * 0.5;
    vec2 a = mod(p, r) - h;
    vec2 b = mod(p - h, r) - h;
    return dot(a, a) < dot(b, b) ? a : b;
  }

  float mapFerro(vec3 p) {
    vec2 magXZ = u_mag * vec2(0.85, 0.55);
    float distM = length(p.xz - magXZ);
    float B = 1.25 / (1.0 + 2.8 * distM * distM);
    float excess = smoothstep(0.32, 1.05, B); // Subcritical Rosensweig threshold Bc

    // Ferrohydrostatic lift mound beneath magnetic pole
    float lift = 0.24 * B * exp(-1.8 * distM * distM);
    float dPool = p.y + 0.28 - lift;
    float dOrb = length(p - vec3(magXZ.x * 0.45, -0.35 + lift * 0.6, magXZ.y * 0.45)) - 0.72;
    float dBase = smin(dPool, dOrb, 0.22);

    // Periodic hexagonal Rosensweig spikes
    vec2 q = hexLocal(p.xz - magXZ * 0.14, 0.20);
    float rSpike = length(q);
    float hSpike = excess * (0.34 + 0.025 * sin(u_time * 3.0 + distM * 7.5));
    float coneDist = (rSpike * 0.92 + (p.y + 0.08 - lift) * 0.48) - hSpike * 0.46;
    float dSpikes = max(coneDist, -(p.y + 0.45));

    if (u_mode == 2) {
      // AI Slop: Hard min() cones without meniscus surface tension!
      return min(dBase, dSpikes);
    }
    float kMeniscus = (u_mode == 1) ? 0.095 : 0.065; // Hg has higher surface tension than carrier oil
    return smin(dBase, dSpikes, kMeniscus);
  }

  // 4-point tetrahedron normal (fast & exact)
  vec3 calcNormal(vec3 p) {
    const float h = 0.0035;
    const vec2 k = vec2(1.0, -1.0);
    return normalize(
      k.xyy * mapFerro(p + k.xyy * h) +
      k.yyx * mapFerro(p + k.yyx * h) +
      k.yxy * mapFerro(p + k.yxy * h) +
      k.xxx * mapFerro(p + k.xxx * h)
    );
  }

  // Exact Unpolarized Conductor Fresnel (Complex IOR n + ik, 587.6nm data)
  vec3 fresnelConductor(float cosTheta, vec3 n, vec3 k) {
    float cos2 = cosTheta * cosTheta;
    float sin2 = max(0.0, 1.0 - cos2);
    vec3 n2 = n * n, k2 = k * k;
    vec3 t0 = n2 - k2 - vec3(sin2);
    vec3 a2b2 = sqrt(max(vec3(1e-6), t0 * t0 + 4.0 * n2 * k2));
    vec3 a = sqrt(0.5 * (a2b2 + t0));
    vec3 twoACos = 2.0 * a * cosTheta;
    vec3 Rs = (a2b2 - twoACos + cos2) / (a2b2 + twoACos + cos2);
    vec3 Rp = Rs * (a2b2 * cos2 + sin2 * sin2 - twoACos * sin2) / (a2b2 * cos2 + sin2 * sin2 + twoACos * sin2);
    return 0.5 * (Rs + Rp);
  }

  // Geometric Specular AA (Filament / Tokuyoshi & Kaplanyan)
  float specAA(vec3 N, float rough) {
    vec3 du = dFdx(N), dv = dFdy(N);
    float kernel = min(0.30 * (dot(du, du) + dot(dv, dv)), 0.14);
    float a = rough * rough;
    return sqrt(sqrt(clamp(a * a + kernel, 0.0, 1.0)));
  }

  // High-contrast studio HDRI softbox reflections
  vec3 sampleStudioHDRI(vec3 r, float rough) {
    float s = mix(0.95, 0.65, rough);
    vec3 env = mix(vec3(0.025, 0.032, 0.045), vec3(0.18, 0.25, 0.34), smoothstep(-0.15, 0.8, r.y));
    float box1 = smoothstep(s - 0.12, s + 0.03, dot(r, normalize(vec3(0.55, 0.72, 0.42))));
    float box2 = smoothstep(s - 0.16, s + 0.02, dot(r, normalize(vec3(-0.68, 0.58, 0.44))));
    float rim  = smoothstep(0.72, 0.96, dot(r, normalize(vec3(0.0, 0.25, -0.96))));
    env += vec3(2.2, 2.15, 2.05) * box1 * (1.0 - rough * 0.5);
    env += vec3(0.85, 1.25, 1.75) * box2 * (1.0 - rough * 0.4);
    env += vec3(0.95, 0.55, 0.35) * rim * 0.55;
    return env;
  }

  // ACES Filmic Tone Map (linear HDR -> LDR)
  vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    vec3 ro = vec3(0.0, 0.72, 2.15);
    vec3 ta = vec3(0.0, -0.08, 0.0);
    vec3 ww = normalize(ta - ro);
    vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
    vec3 vv = cross(uu, ww);
    vec3 rd = normalize(p.x * uu + p.y * vv + 1.55 * ww);

    vec3 col = mix(vec3(0.03, 0.04, 0.06), vec3(0.10, 0.13, 0.18), clamp(v_uv.y, 0.0, 1.0));
    float t = 0.0; bool hit = false;
    for (int i = 0; i < 48; i++) {
      float d = mapFerro(ro + rd * t);
      if (d < 0.0018 * max(1.0, t)) { hit = true; break; }
      if (t > 4.8) break;
      t += d * 0.65;
    }

    if (hit) {
      vec3 pos = ro + rd * t;
      vec3 N = calcNormal(pos);
      vec3 V = -rd;
      float ndotv = clamp(dot(N, V), 0.001, 1.0);
      vec3 R = reflect(-V, N);
      float rough = specAA(N, u_mode == 1 ? 0.025 : 0.06);
      vec3 env = sampleStudioHDRI(R, rough);

      if (u_mode == 0) {
        // Authentic Ferrofluid: Dielectric oil film n=1.48 (F0=3.75%) over absorbing Fe3O4 core #090B0E!
        vec3 F = fresnelConductor(ndotv, vec3(1.48), vec3(0.0));
        vec3 core = vec3(0.008, 0.010, 0.014);
        col = mix(core, env, F);
      } else if (u_mode == 1) {
        // Authentic Liquid Mercury Hg (Inagaki 1981: n=1.744, k=4.921, F0=78.02%, Brewster dip ~79deg!)
        vec3 F = fresnelConductor(ndotv, vec3(1.744, 1.73, 1.71), vec3(4.921, 4.90, 4.86));
        col = env * F * vec3(0.95, 0.98, 1.02);
      } else {
        // Fake matte gray plastic cones (single point light, no HDRI, no meniscus)
        float diff = max(dot(N, normalize(vec3(0.5, 0.8, 0.6))), 0.0);
        col = vec3(0.14) + vec3(0.45) * diff + vec3(0.35) * pow(max(dot(R, normalize(vec3(0.5, 0.8, 0.6))), 0.0), 16.0);
      }
      float valleyAO = smoothstep(-0.35, 0.15, pos.y);
      col *= mix(0.42, 1.0, valleyAO);
    }
    outColor = vec4(aces(col), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #39 CROSS-STITCH 3D & KNIT WOOL (RNM + CHARLIE/NEUBELT + DMC PALETTE)
  // --------------------------------------------------------------------------
  const STITCH_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_light;
  uniform int u_mode; // 0 = 3D Over-Under X + RNM + Charlie/Neubelt, 1 = Flat Print Slop

  const float PI = 3.14159265359;

  // Reoriented Normal Mapping (RNM): combines Macro stitch arch + Meso 3-ply S-twist yarn!
  vec3 blendRNM(vec3 n1, vec3 n2) {
    vec3 t = n1 + vec3(0.0, 0.0, 1.0);
    vec3 u = n2 * vec3(-1.0, -1.0, 1.0);
    return normalize(t * dot(t, u) / max(t.z, 1e-4) - u);
  }

  // Exact glTF KHR_materials_sheen: Charlie Distribution & Neubelt Visibility (Estevez & Kulla 2017)
  float D_Charlie(float sheenRough, float NdotH) {
    float alpha = max(sheenRough * sheenRough, 0.0049);
    float invA = 1.0 / alpha;
    float sin2h = max(1.0 - NdotH * NdotH, 0.0078125);
    return (2.0 + invA) * pow(sin2h, invA * 0.5) / (2.0 * PI);
  }
  float V_Neubelt(float NdotL, float NdotV) {
    return clamp(1.0 / max(4.0 * (NdotL + NdotV - NdotL * NdotV), 1e-4), 0.0, 1.0);
  }

  // Authentic DMC Cotton Floss Chart motif on Aida 14-count Ecru (#EFE6D5)
  int motifDMC(ivec2 g) {
    ivec2 c = g - ivec2(13, 6);
    int ax = abs(c.x);
    if ((abs(c.y) == 5 && ax <= 9) || (ax == 9 && abs(c.y) <= 5)) return 2; // DMC 322 Classic Blue border
    if ((abs(c.x + 6) <= 1 || abs(c.x - 6) <= 1) && c.y <= 1 && c.y >= -3) return 3; // DMC 327 Deep Violet
    if ((c.x == -6 || c.x == 6) && c.y == 2) return 3;
    float fx = float(c.x) * 0.32, fy = float(c.y) * 0.34 - 0.1;
    float h0 = fx * fx + fy * fy - 0.68; if (h0 * h0 * h0 - fx * fx * fy * fy * fy < 0.0) {
      return (ax <= 1 && c.y == 0) ? 4 : 1; // DMC 321 Red + DMC 760 Coral highlight
    }
    if (ax == 7 && abs(c.y) == 3) return 4;
    return 0;
  }

  void dmcColors(int idx, out vec3 baseCol, out vec3 sheenTint) {
    if (idx == 1) { baseCol = vec3(0.780, 0.169, 0.231); sheenTint = vec3(0.941, 0.541, 0.580); return; } // DMC 321 #C72B3B
    if (idx == 2) { baseCol = vec3(0.353, 0.561, 0.722); sheenTint = vec3(0.659, 0.796, 0.894); return; } // DMC 322 #5A8FB8
    if (idx == 3) { baseCol = vec3(0.388, 0.212, 0.400); sheenTint = vec3(0.659, 0.541, 0.671); return; } // DMC 327 #633666
    if (idx == 4) { baseCol = vec3(0.961, 0.678, 0.678); sheenTint = vec3(1.000, 0.886, 0.886); return; } // DMC 760 #F5ADAD
    baseCol = vec3(0.937, 0.902, 0.835); sheenTint = vec3(0.98, 0.95, 0.90);                             // Aida Ecru #EFE6D5
  }

  vec4 evalStitchLeg(vec2 p, float dirSign, float zBoost, out float mask) {
    float u = (p.x + dirSign * p.y) * 0.70710678;
    float v = (-dirSign * p.x + p.y) * 0.70710678;
    float halfW = 0.23 * (1.0 - smoothstep(0.42, 0.68, abs(u)));
    float dEdge = abs(v) / max(halfW, 1e-3);
    mask = 1.0 - smoothstep(0.84, 1.02, dEdge);

    float archU = cos(clamp(u * 2.55, -1.5, 1.5));
    float cylV  = sqrt(max(0.0, 1.0 - min(dEdge * dEdge, 1.0)));
    float h = (0.35 + 0.65 * archU) * cylV + zBoost * mask;

    vec3 nMacro = normalize(vec3(-dirSign * (-sin(clamp(u * 2.55, -1.5, 1.5)) * 0.55), (v / max(halfW, 1e-3)) * 0.85, max(0.25, cylV)));
    vec3 nMacroTS = normalize(vec3((nMacro.x - dirSign * nMacro.y) * 0.7071, (dirSign * nMacro.x + nMacro.y) * 0.7071, nMacro.z));
    // Meso 3-ply twisted cotton floss helixes blended via RNM!
    float twistPhase = (u * 18.0 + v * 7.5) * PI;
    vec3 nPly = normalize(vec3(sin(twistPhase) * 0.30, cos(twistPhase) * 0.24, 1.0));
    return vec4(blendRNM(nMacroTS, nPly), h * mask);
  }

  void main() {
    vec2 p = v_uv * vec2(26.0, 12.5);
    int cid = motifDMC(ivec2(floor(p)));
    vec2 cell = fract(p) - 0.5;

    vec3 L = normalize(vec3(u_light - (v_uv - 0.5), 0.48)); // Raking side light reveals over-under X!
    vec3 V = normalize(vec3(-(v_uv - 0.5) * 0.35, 1.0));
    vec3 H = normalize(L + V);

    // Woven Aida 14-ct linen with recessed matte corner needle holes (holeAO = 0.22)
    vec2 cornerDist = abs(cell) - 0.5;
    float holeMask = 1.0 - smoothstep(0.06, 0.145, length(cornerDist));
    float weave = 0.5 + 0.5 * (sin(cell.x * 25.13) * sin(cell.y * 25.13));
    float holeAO = mix(1.0, 0.22, holeMask);
    vec3 cloth = vec3(0.937, 0.902, 0.835) * (0.91 + 0.09 * weave) * holeAO * (0.76 + 0.28 * max(dot(vec3(0,0,1), L), 0.0));

    if (cid == 0) { outColor = vec4(cloth, 1.0); return; }

    vec3 yarnCol, sheenTint;
    dmcColors(cid, yarnCol, sheenTint);

    if (u_mode == 1) {
      // AI Slop: Flat printed 2D X mask (no Z height separation, no contact shadow, no Charlie sheen!)
      float flatX = (1.0 - smoothstep(0.15, 0.22, min(abs(cell.x - cell.y), abs(cell.x + cell.y))));
      outColor = vec4(mix(cloth, yarnCol, flatX), 1.0);
      return;
    }

    float mUnder, mOver;
    vec4 legUnder = evalStitchLeg(cell,  1.0, 0.00, mUnder); // Under leg '/'
    vec4 legOver  = evalStitchLeg(cell, -1.0, 0.28, mOver);  // Over leg '\' raised +0.28 Z!

    float overWins = smoothstep(0.15, 0.85, mOver);
    float isThread = max(mUnder, mOver);
    vec3 N = mix(legUnder.xyz, legOver.xyz, overWins);

    // Contact micro-AO where top leg crosses over bottom leg + crevice around Aida hole
    float crossShadow = 1.0 - 0.45 * exp(-dot(cell, cell) * 18.0) * (1.0 - overWins) * mUnder;
    float edgeCreviceAO = 1.0 - 0.30 * (1.0 - isThread) * exp(-dot(cell, cell) * 6.0);

    float ndotl = max(dot(N, L), 0.0);
    float ndotv = max(dot(N, V), 0.001);
    float ndoth = max(dot(N, H), 0.0);

    // Diffuse + KHR_materials_sheen (Charlie * Neubelt grazing microfiber glow)
    float sheenBRDF = D_Charlie(0.42, ndoth) * V_Neubelt(ndotl, ndotv) * ndotl * 0.65;
    vec3 threadLit = yarnCol * (0.34 + 0.72 * ndotl) * crossShadow + sheenTint * sheenBRDF * 0.75;

    vec3 col = mix(cloth * edgeCreviceAO, threadLit, isThread);
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #40 AZULEJO CRAQUELURE & SONG CELADON (SNELL IOR 1.52 + 2-TIER VORONOI + CLEARCOAT)
  // --------------------------------------------------------------------------
  const AZULEJO_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_light;
  uniform int u_mode; // 0 = Portuguese Azulejo (Snell + Clearcoat), 1 = Song Longquan Celadon, 2 = Flat Matte Slop

  vec2 hash22(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453123);
  }

  // Exact Inigo Quilez Voronoi Edge Distance + Perpendicular Edge Normal
  vec3 voronoiCrackEdge(vec2 x, float jitter) {
    vec2 n = floor(x), f = fract(x), mg, mr;
    float md = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 r = g + hash22(n + g) * jitter - f;
      float d = dot(r, r);
      if (d < md) { md = d; mr = r; mg = g; }
    }
    float edgeDist = 8.0;
    vec2 edgeNormal = vec2(0.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 r = g + hash22(n + g) * jitter - f;
      if (dot(mr - r, mr - r) > 1e-5) {
        vec2 dir = normalize(r - mr);
        float d = dot(0.5 * (mr + r), dir);
        if (d < edgeDist) { edgeDist = d; edgeNormal = dir; }
      }
    }
    return vec3(edgeDist, edgeNormal);
  }

  // Exact 1-step Snell's Law Refraction Parallax beneath glass glaze (IOR 1.52)
  vec2 snellUnderglazeUV(vec2 uv, vec3 viewDirTS, float thickness, float ior) {
    vec3 refr = refract(-normalize(viewDirTS), vec3(0.0, 0.0, 1.0), 1.0 / ior);
    return uv + (refr.xy / max(-refr.z, 0.25)) * thickness;
  }

  // Portuguese Azulejo Cobalt Blue (#5081B6 / #2C4057) on Tin-Glaze White (#F2EFE9)
  vec3 evalAzulejoMotif(vec2 tf) {
    vec2 q = abs(tf - 0.5);
    float r = length(q), ang = atan(q.y, q.x);
    float ink = clamp(
      (1.0 - smoothstep(0.014, 0.024, abs(r - (0.20 + 0.075 * cos(ang * 8.0))))) +
      (1.0 - smoothstep(0.060, 0.082, r)) * (1.0 - (1.0 - smoothstep(0.025, 0.036, r))) +
      (1.0 - smoothstep(0.155, 0.185, length(q - vec2(0.5)))) * smoothstep(0.08, 0.10, length(q - vec2(0.5))) +
      (1.0 - smoothstep(0.012, 0.022, abs(max(q.x, q.y) - 0.435))) * 0.85,
      0.0, 1.0
    );
    vec3 tinWhite = vec3(0.949, 0.937, 0.914); // #F2EFE9
    vec3 cobalt = mix(vec3(0.173, 0.251, 0.341), vec3(0.314, 0.506, 0.714), 0.35 + 0.32 * sin(r * 26.0)); // #2C4057 -> #5081B6
    return mix(tinWhite, cobalt, ink);
  }

  // Song Longquan Celadon carved lotus relief depth (thicker glaze pools darker jade #5F9EA0!)
  vec3 evalCeladonUnder(vec2 uv, out float carveDepth) {
    vec2 c = uv - 0.5;
    float r = length(c), a = atan(c.y, c.x);
    float petal = (1.0 - smoothstep(0.0, 0.035, abs(r - (0.24 + 0.09 * sin(a * 6.0)))))
                + (1.0 - smoothstep(0.0, 0.03, abs(r - 0.11)));
    carveDepth = clamp(petal, 0.0, 1.0);
    // Opalescent micro-bubbles + pooled jade darkening inside carved grooves
    float bubbles = fract(sin(dot(floor(uv * 180.0), vec2(12.9898, 78.233))) * 43758.5453);
    vec3 thinGlaze = vec3(0.780, 0.839, 0.765); // #C7D6C3
    vec3 bodyJade  = vec3(0.612, 0.706, 0.561); // #9CB48F Longquan Celadon
    vec3 deepPool  = vec3(0.373, 0.620, 0.627); // #5F9EA0 pooled jade
    vec3 col = mix(bodyJade, deepPool, carveDepth * 0.78);
    col = mix(col, thinGlaze, smoothstep(0.38, 0.49, r) * 0.55);
    return col + vec3(0.04) * step(0.92, bubbles);
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    vec3 V = normalize(vec3(-p * 0.65, 1.0));
    vec3 L = normalize(vec3(u_light - p, 0.58));
    vec3 H = normalize(L + V);

    bool isCeladon = (u_mode == 1);
    vec2 tileUv = isCeladon ? (p * 1.15 + vec2(0.5)) : (p * 2.10 + vec2(1.0, 0.5));
    vec2 tf = fract(tileUv);
    float ed = min(min(tf.x, 1.0 - tf.x), min(tf.y, 1.0 - tf.y));
    float groutMask = isCeladon ? 0.0 : (1.0 - smoothstep(0.020, 0.034, ed));

    if (u_mode == 2) {
      // AI Slop: Flat matte tile with 2D crack lines painted onto albedo (no clearcoat break, no Snell parallax)
      vec3 c1 = voronoiCrackEdge(tileUv * 6.5, 0.85);
      float line = 1.0 - smoothstep(0.008, 0.024, c1.x);
      vec3 col = mix(evalAzulejoMotif(tf), vec3(0.45, 0.40, 0.35), line * 0.45);
      col = mix(col, vec3(0.60, 0.58, 0.54), groutMask);
      outColor = vec4(col * (0.78 + 0.22 * max(dot(vec3(0,0,1), L), 0.0)), 1.0);
      return;
    }

    // 1. Hierarchical 2-tier Voronoi craquelure & clearcoat bevel normal!
    vec3 c1 = voronoiCrackEdge(tileUv * (isCeladon ? 5.2 : 6.5), 0.85);
    vec3 c2 = voronoiCrackEdge(tileUv * (isCeladon ? 12.5 : 15.5) + vec2(3.7, 1.9), 0.80);
    float line1 = 1.0 - smoothstep(0.008, 0.025, c1.x);
    float line2 = 1.0 - smoothstep(0.005, 0.015, c2.x);
    float crackStain = clamp(line1 + 0.55 * line2, 0.0, 1.0);

    float bevel1 = (1.0 - smoothstep(0.012, 0.06, c1.x)) * smoothstep(0.0, 0.012, c1.x);
    float bevel2 = (1.0 - smoothstep(0.008, 0.035, c2.x)) * smoothstep(0.0, 0.008, c2.x);
    vec2 pillow = isCeladon ? (p * 0.28) : ((tf - 0.5) * pow(max(abs(tf.x - 0.5), abs(tf.y - 0.5)) * 2.0, 3.0) * 0.38);
    vec3 N_coat = normalize(vec3(pillow + c1.yz * bevel1 * 0.45 + c2.yz * bevel2 * 0.24, 1.0));

    // 2. Snell's Law Underglaze Parallax (IOR = 1.52)
    float thickness = isCeladon ? 0.026 : 0.014;
    vec2 underUV = snellUnderglazeUV(tf, V, thickness, 1.52);

    vec3 underCol;
    float carveDepth = 0.0;
    if (isCeladon) {
      underCol = evalCeladonUnder(clamp(underUV, 0.0, 1.0), carveDepth);
      // Secondary mid-glaze bubble/crack depth layer at 0.5 * thickness
      vec2 midUV = snellUnderglazeUV(tileUv, V, thickness * 0.5, 1.52);
      float deepCrack = 1.0 - smoothstep(0.006, 0.020, voronoiCrackEdge(midUV * 5.2, 0.85).x);
      underCol = mix(underCol, vec3(0.290, 0.247, 0.208), deepCrack * 0.28); // #4A3F35 ancient tea stain
    } else {
      underCol = evalAzulejoMotif(clamp(underUV, 0.02, 0.98));
    }
    underCol = mix(underCol, isCeladon ? vec3(0.290, 0.247, 0.208) : vec3(0.482, 0.435, 0.373), crackStain * 0.38);

    // 3. KHR_materials_clearcoat Dual-Lobe PBR + Geometric Specular AA + Energy Conservation (F0=0.0426)
    float NdotV_c = clamp(dot(N_coat, V), 0.0, 1.0);
    float Fc = 0.0426 + (1.0 - 0.0426) * pow(1.0 - NdotV_c, 5.0);
    float effectiveCoat = 1.0 - groutMask;

    vec3 du = dFdx(N_coat), dv = dFdy(N_coat);
    float specPow = mix(isCeladon ? 72.0 : 128.0, 22.0, clamp(dot(du, du) + dot(dv, dv) + crackStain * 0.45, 0.0, 1.0));
    float coatSpec = pow(max(dot(N_coat, H), 0.0), specPow) * (isCeladon ? 1.35 : 1.75);
    float crackGlint = pow(max(dot(N_coat, H), 0.0), 26.0) * (bevel1 + bevel2) * 0.95;

    vec3 baseLit = underCol * (0.58 + 0.46 * max(dot(normalize(vec3(pillow * 0.5, 1.0)), L), 0.0));
    vec3 ceramic = baseLit * (1.0 - effectiveCoat * Fc) + vec3(1.0, 0.98, 0.95) * (coatSpec + crackGlint + Fc * 0.45) * effectiveCoat;

    // Recessed matte lime grout mortar (clearcoat = 0, roughness 0.95, strong AO)
    float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) * 0.08;
    vec3 grout = (vec3(0.604, 0.584, 0.549) + grain) * (0.48 + 0.35 * max(dot(vec3(0,0,1), L), 0.0));

    outColor = vec4(clamp(mix(ceramic, grout, groutMask), 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #41 FLIR LWIR 8-14um RADIOMETRY (SAKUMA-HATTORI + GLASS/AL EMISSIVITY) & SONAR P7
  // --------------------------------------------------------------------------
  const FLIR_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform float u_sinceNuc; // Seconds since last NUC click -> drives real Column FPN thermal drift!
  uniform float u_nucFreeze; // 1.0 during ~150ms mechanical shutter freeze!
  uniform int u_mode;       // 0 = FLIR Ironbow LWIR, 1 = Diegetic Sonar P7, 2 = Fake Rainbow Slop

  const float TWO_PI = 6.28318530718;
  float hash11(float p) { return fract(sin(p * 127.1) * 43758.5453); }
  float hash12(vec2 p)  { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  // Exact Sakuma-Hattori Planckian Approximation (8-14 um LWIR, <2.5% error over 0-60C!)
  float lwirRadiance(float tempK) {
    return 6635.0 / max(exp(1438.8 / max(tempK, 150.0)) - 1.0, 1e-4);
  }

  // Exact 6-stop FLIR Ironbow LUT from research report
  vec3 ironbowPalette(float t) {
    t = clamp(t, 0.0, 1.0);
    const vec3 c0 = vec3(0.000, 0.000, 0.039); // #00000A
    const vec3 c1 = vec3(0.149, 0.000, 0.529); // #260087
    const vec3 c2 = vec3(0.569, 0.000, 0.612); // #91009C
    const vec3 c3 = vec3(0.902, 0.275, 0.086); // #E64616
    const vec3 c4 = vec3(0.996, 0.706, 0.000); // #FEB400
    const vec3 c5 = vec3(1.000, 1.000, 0.965); // #FFFFF6
    float x = t * 5.0;
    if (x < 1.0) return mix(c0, c1, x);
    if (x < 2.0) return mix(c1, c2, x - 1.0);
    if (x < 3.0) return mix(c2, c3, x - 2.0);
    if (x < 4.0) return mix(c3, c4, x - 3.0);
    return mix(c4, c5, x - 4.0);
  }

  vec3 fakeRainbow(float t) { return clamp(0.5 + 0.5 * cos(TWO_PI * (t + vec3(0.0, 0.33, 0.67))), 0.0, 1.0); }

  // Dual-layer P7 Phosphor: 45ms fast blue-white flash (#9EE0FF) -> 1.737s yellow-green tail (#C2F047)
  vec3 evalP7Phosphor(float dt, float energy) {
    float fastFlash = exp(-dt / 0.045);
    float slowGlow  = exp(-dt / 1.737);
    return energy * (vec3(0.62, 0.88, 1.00) * fastFlash * 1.45 + vec3(0.76, 0.94, 0.28) * slowGlow * 0.95);
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;

    if (u_mode == 1) {
      // === MODE B: DIEGETIC SONAR PPI (P7 DUAL-LAYER PHOSPHOR + 2 MULTIPATH ECHOES) ===
      float r = length(p);
      float theta = atan(p.y, p.x);
      float omega = 1.45;
      float beamTheta = mod(-u_time * omega, TWO_PI) - 3.14159265;
      float dtBeam = mod(beamTheta - theta + TWO_PI, TWO_PI) / omega;

      vec3 col = vec3(0.027, 0.067, 0.043); // #07110B CRT glass tube base
      if (r < 0.46) {
        // Etched glass graticule rings & azimuth lines (#1E3D2A)
        float rings = (1.0 - smoothstep(0.001, 0.005, abs(fract(r * 6.5) - 0.5) / 6.5));
        float axes  = (1.0 - smoothstep(0.001, 0.004, abs(p.x))) + (1.0 - smoothstep(0.001, 0.004, abs(p.y)));
        col += vec3(0.118, 0.239, 0.165) * clamp(rings + axes * 0.7, 0.0, 1.0);

        // Live beam sweep + P7 dual-exponential persistence!
        col += evalP7Phosphor(dtBeam, 0.22);

        // 3 targets with direct echo + 2 multipath secondary echoes + seafloor reverb
        vec2 tPolar[3];
        tPolar[0] = vec2(0.24, u_time * 0.25 + 0.6);
        tPolar[1] = vec2(0.31, -1.8 + sin(u_time * 0.3) * 0.25);
        vec2 cp = clamp(u_ptr * 0.85, vec2(-0.36), vec2(0.36));
        tPolar[2] = vec2(max(0.06, length(cp)), atan(cp.y, cp.x));

        for (int i = 0; i < 3; i++) {
          float angDiff = abs(atan(sin(theta - tPolar[i].y), cos(theta - tPolar[i].y)));
          float direct = exp(-pow(abs(r - tPolar[i].x) / 0.015, 2.0) - pow(angDiff / 0.065, 2.0));
          float mp1 = 0.42 * exp(-pow(abs(r - (tPolar[i].x + 0.042)) / 0.026, 2.0) - pow(angDiff / 0.095, 2.0));
          float mp2 = 0.18 * exp(-pow(abs(r - (tPolar[i].x + 0.088)) / 0.038, 2.0) - pow(angDiff / 0.130, 2.0));
          float dtT = mod(beamTheta - tPolar[i].y + TWO_PI, TWO_PI) / omega;
          col += evalP7Phosphor(dtT, direct + mp1 + mp2);
        }
        // Subtle seafloor acoustic reverberation speckles
        float rev = 0.08 * hash12(floor(vec2(r * 130.0, theta * 75.0))) * (1.0 - smoothstep(0.06, 0.46, r));
        col += evalP7Phosphor(dtBeam, rev);
      }
      // Curved CRT glass bezel + scanline texture
      float bezel = (1.0 - smoothstep(0.456, 0.472, r)) * smoothstep(0.440, 0.456, r);
      col += vec3(0.22, 0.42, 0.28) * bezel;
      col *= 0.92 + 0.08 * sin(gl_FragCoord.y * 2.2);
      outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      return;
    }

    // === MODE A / C: FLIR LWIR 8-14um RADIOMETRY + EMISSIVITY REALITY CHECK ===
    // Quantize to realistic 320x160 microbolometer sensor grid
    vec2 sensorRes = vec2(320.0, 160.0);
    vec2 px = floor(v_uv * sensorRes);
    vec2 sp = ((px + 0.5) / sensorRes - 0.5) * vec2(u_res.x / u_res.y, 1.0);

    // Ambient night scene (~285 K = 12C)
    float tempObjK = 284.0 + 4.0 * sin(sp.x * 4.5) * cos(sp.y * 3.5);
    float emissivity = 0.94;
    float tempReflK = 282.0;

    // Moving 37C (310 K) warm figure + thermal persistence footprint trail!
    vec2 walkPos = vec2(sin(u_time * 0.65) * 0.44, -0.02);
    for (int k = 0; k < 5; k++) {
      float tLag = u_time - float(k) * 0.18;
      vec2 tp = vec2(sin(tLag * 0.65) * 0.44, -0.02);
      float w = exp(-float(k) * 0.65);
      float body = exp(-length((sp - tp) * vec2(1.4, 0.9)) * (9.5 + float(k) * 1.4));
      tempObjK = max(tempObjK, mix(284.0, 311.5, body * w));
    }

    // Interactive warm cursor target (316 K = 43C engine/hand)
    float dPtr = length(sp - u_ptr);
    tempObjK = max(tempObjK, mix(284.0, 318.0, exp(-dPtr * 8.5)));

    // REAL EMISSIVITY TEST 1: Left Glass Window (epsilon = 0.94, OPAQUE to 8-14um LWIR!)
    // Blocks the warm walker behind it in authentic mode (u_mode == 0), while AI Slop (u_mode == 2) sees through!
    bool inGlass = (sp.x > -0.62 && sp.x < -0.22 && abs(sp.y + 0.02) < 0.24);
    if (inGlass && u_mode == 0) {
      tempObjK = 289.0 + 1.5 * sp.y; // Only shows glass surface temperature (~16C), blocks human heat behind!
      emissivity = 0.94;
    }

    // REAL EMISSIVITY TEST 2: Right Polished Aluminum Panel (epsilon = 0.05 -> IR MIRROR!)
    // Reflects the warm target/walker's thermal radiation (L_refl) instead of emitting its own!
    bool inAlum = (sp.x > 0.28 && sp.x < 0.68 && abs(sp.y + 0.02) < 0.24);
    if (inAlum) {
      emissivity = 0.05;
      tempObjK = 285.0; // Cold metal itself
      vec2 mirroredPtr = vec2(0.48 - (u_ptr.x - 0.48) * 0.45, u_ptr.y);
      vec2 mirroredWalk = vec2(0.48 - (walkPos.x - 0.48) * 0.35, walkPos.y);
      float reflHeat = max(exp(-length(sp - mirroredPtr) * 7.5), exp(-length(sp - mirroredWalk) * 7.5));
      tempReflK = mix(282.0, 315.0, reflHeat);
    }

    // Radiative transfer equation through atmosphere
    float tauAtm = exp(-0.0045 * 22.0);
    float L_cam = tauAtm * (emissivity * lwirRadiance(tempObjK) + (1.0 - emissivity) * lwirRadiance(tempReflK))
                + (1.0 - tauAtm) * lwirRadiance(285.0);

    // Microbolometer Column FPN + Pixel FPN drifting over time until NUC shutter click resets it!
    float driftGain = clamp(u_sinceNuc / 18.0, 0.06, 1.0);
    float colFPN = (hash11(px.x) - 0.5) * 0.042 * driftGain;
    float pixFPN = (hash12(px)   - 0.5) * 0.020 * driftGain;
    float tNoise = (hash12(px + fract(u_time * 24.0)) - 0.5) * 0.015;

    float agc = clamp((L_cam - 38.0) / (74.0 - 38.0) + colFPN + pixFPN + tNoise, 0.0, 1.0);
    agc *= mix(1.0, 0.90, u_nucFreeze);

    vec3 col = (u_mode == 0) ? ironbowPalette(agc) : fakeRainbow(agc);

    // Thin technical frame outlines for the Glass & Aluminum emissivity test panels
    if (inGlass && (abs(sp.x + 0.62) < 0.008 || abs(sp.x + 0.22) < 0.008 || abs(abs(sp.y + 0.02) - 0.24) < 0.008))
      col = mix(col, vec3(0.85, 0.92, 1.0), 0.55);
    if (inAlum && (abs(sp.x - 0.28) < 0.008 || abs(sp.x - 0.68) < 0.008 || abs(abs(sp.y + 0.02) - 0.24) < 0.008))
      col = mix(col, vec3(0.95, 0.90, 0.65), 0.55);

    // Center reticle & right-edge temperature legend bar
    float ret = ((1.0 - smoothstep(0.001, 0.004, abs(p.x))) * step(0.025, abs(p.y)) * step(abs(p.y), 0.08))
              + ((1.0 - smoothstep(0.001, 0.004, abs(p.y))) * step(0.025, abs(p.x)) * step(abs(p.x), 0.08));
    col = mix(col, vec3(1.0), clamp(ret, 0.0, 1.0) * 0.72);
    if (v_uv.x > 0.94 && v_uv.x < 0.97 && v_uv.y > 0.16 && v_uv.y < 0.84) {
      float bt = (v_uv.y - 0.16) / 0.68;
      col = (u_mode == 0) ? ironbowPalette(bt) : fakeRainbow(bt);
    }
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // #42 DEEP-SEA BIOLUMINESCENCE (MESOGLEA n=1.344 + BARRE-BRISEBOIS SSS + POPE & FRY 1997)
  // --------------------------------------------------------------------------
  const BIO_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform float u_pulse;
  uniform int u_mode; // 0 = Translucent Mesoglea SSS + Beer-Lambert, 1 = Opaque Solid Neon Slop

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  // Exact Pope & Fry (1997) pure water Beer-Lambert RGB absorption coefficients a(lambda) in m^-1!
  vec3 underwaterBeerLambert(vec3 rad, float distM, float turbidity) {
    vec3 sigma = vec3(0.344, 0.056, 0.009) + vec3(0.035, 0.028, 0.022) * turbidity;
    vec3 trans = exp(-sigma * distM);
    vec3 inScatter = vec3(0.004, 0.026, 0.052);
    return rad * trans + inScatter * (1.0 - trans);
  }

  vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

  void main() {
    vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
    vec3 col = vec3(0.006, 0.022, 0.052) * (0.75 + 0.45 * (0.5 + p.y));

    // Energy-conserving Thin-Lens CoC Marine Snow Bokeh (2 Z depth layers: near out-of-focus vs mid-focus)
    for (int layer = 0; layer < 2; layer++) {
      float zDepth = (layer == 0) ? 2.6 : 11.5;
      float coc = clamp(abs(zDepth - 6.0) * 0.048, 0.04, 0.24);
      float energyConserv = clamp(0.025 / (coc * coc + 0.025), 0.08, 1.0); // Prevents white-blob blowout!
      float sc = (layer == 0) ? 4.8 : 11.5;
      vec2 sp = p * sc + vec2(sin(u_time * 0.22 + float(layer)) * 0.35, u_time * (0.14 + float(layer) * 0.10));
      vec2 gid = floor(sp), gf = fract(sp) - 0.5;
      vec2 off = vec2(hash(gid + 1.3), hash(gid + 7.9)) - 0.5;
      float r = length(gf - off * 0.55) / max(coc * 1.4, 0.05);
      float disc = (1.0 - smoothstep(0.68, 1.0, r)) * (1.0 + 0.25 * smoothstep(0.55, 0.88, r));
      float exists = step(0.68, hash(gid + 19.1));
      vec3 snowRad = underwaterBeerLambert(vec3(0.65, 0.88, 1.0), zDepth, 0.45);
      col += snowRad * disc * exists * energyConserv * (u_mode == 1 ? 1.8 : 0.65);
    }

    // Background undulating tentacles passing BEHIND the translucent mesoglea bell (Transparency A/B test!)
    vec2 jc = u_ptr * 0.35 + vec2(0.0, 0.06 + sin(u_time * 1.8) * 0.04);
    vec2 jp = p - jc;
    float breathe = 1.0 + 0.10 * sin(u_time * 1.8 - jp.y * 4.2);
    vec2 bellP = vec2(jp.x / breathe, jp.y * 1.24);
    float rBell = length(bellP);

    float tentGlow = 0.0;
    for (int i = -2; i <= 2; i++) {
      float fi = float(i);
      float sway = sin(jp.y * 10.5 + u_time * 2.3 + fi * 1.35) * (0.042 * clamp((0.12 - jp.y) * 2.5, 0.0, 1.3));
      float dT = abs(jp.x - (fi * 0.052 + sway));
      float yMask = smoothstep(-0.46, -0.18, jp.y) * (1.0 - smoothstep(0.02, 0.16, jp.y));
      tentGlow += (1.0 - smoothstep(0.002, 0.016, dT)) * yMask * (0.65 + 0.35 * sin(jp.y * 26.0 - u_time * 4.5 + fi));
    }
    vec3 tentCol = underwaterBeerLambert(vec3(0.48, 0.24, 0.96) * 1.15 + vec3(0.02, 0.78, 1.0) * 0.55, 5.5, 0.5);
    col += tentCol * tentGlow * 0.75;

    // Jellyfish dome bell (95% water mesoglea, n=1.344 vs seawater 1.339 -> delta_n = 0.005!)
    float scallop = 0.016 * sin(atan(bellP.y, bellP.x) * 14.0 + u_time * 1.9);
    float inBell = (1.0 - smoothstep(0.215 + scallop, 0.24 + scallop, rBell)) * smoothstep(-0.04, 0.03, bellP.y);
    float bioWave = 1.0 + u_pulse * 1.45 * exp(-abs(rBell - (1.0 - u_pulse) * 0.42) * 13.0);

    if (inBell > 0.001) {
      if (u_mode == 1) {
        // AI Slop: Opaque solid neon dome (hides background tentacles & marine snow!)
        col = mix(col, vec3(0.05, 0.90, 1.05), inBell * 0.96);
      } else {
        // Reconstruct hemisphere normal for Barré-Brisebois & Bouchard (GDC 2011) Thin-Walled SSS
        float nz = sqrt(max(0.02, 1.0 - min((rBell * rBell) / (0.24 * 0.24), 0.98)));
        vec3 N = normalize(vec3(bellP / 0.24, nz));
        vec3 V = vec3(0.0, 0.0, 1.0);
        vec3 L = normalize(vec3(0.35, 0.65, -0.55)); // Back-lit underwater abyssal light
        float NdotV = clamp(dot(N, V), 0.0, 1.0);
        float fresnelRim = pow(1.0 - NdotV, 3.2);

        // Barré-Brisebois Thin-Walled SSS
        vec3 vLT = L + N * 0.45;
        float sss = (pow(clamp(dot(V, -vLT), 0.0, 1.0), 3.0) * 1.15 + 0.12) * (1.0 - 0.65 * nz);

        // 8 radial canals with Coelenterazine 478nm (#00C8FF) & BRET-GFP 510nm (#2EF5AE) pulses!
        float radialCanals = pow(0.5 + 0.5 * cos(atan(bellP.y, bellP.x) * 8.0), 6.0);
        float pulseRun = pow(0.5 + 0.5 * sin(rBell * 28.0 - u_time * 3.2), 3.0);
        float bioMask = (0.22 + 0.78 * radialCanals) * pulseRun;
        float internalGonads = exp(-length(bellP - vec2(0.0, 0.065)) * 12.5);

        vec3 colMesoglea = vec3(0.078, 0.361, 0.522); // #145C85
        vec3 colBioCyan  = vec3(0.000, 0.784, 1.000); // #00C8FF Coelenterazine 478nm
        vec3 colCoreGFP  = vec3(0.180, 0.961, 0.682); // #2EF5AE BRET-GFP 510nm
        vec3 colOrgans   = vec3(0.482, 0.173, 0.749); // #7B2CBF internal organs

        vec3 hdrBell = colMesoglea * (sss + fresnelRim * 0.85)
                     + colBioCyan * (fresnelRim * 1.45 + bioMask * 1.65) * bioWave
                     + colCoreGFP * (radialCanals * pulseRun * 0.85) * bioWave
                     + colOrgans * internalGonads * 1.25;
        hdrBell = underwaterBeerLambert(hdrBell, 4.2, 0.5);

        // Ultra-clear mesoglea center (alpha ~0.10!) lets background tentacles & snow show straight through!
        float alpha = clamp(0.10 + 0.64 * fresnelRim + 0.32 * internalGonads + 0.22 * bioMask, 0.08, 0.90) * inBell;
        col = col * (1.0 - alpha * 0.45) + hdrBell * alpha;
      }
    }

    outColor = vec4(aces(col), 1.0);
  }`;

  // --------------------------------------------------------------------------
  // HELPER: WebGL2 Quad Compilation with Context Cleanup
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
        console.warn('[Wave4 Shader]', gl.getShaderInfoLog(sh));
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
      console.warn('[Wave4 Link]', gl.getProgramInfoLog(p));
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

  const runners = {};
  const st = {
    // Ferrofluid uses true 1st-order viscous inertia lag (tau = 0.28s for oil, 0.11s for Hg)!
    ferro: { tx: 0.22, ty: 0.20, mx: 0.22, my: 0.20, mode: 0, lastSec: 0 },
    stitch: { lx: 0.35, ly: 0.35, mode: 0 },
    azulejo: { lx: 0.25, ly: 0.28, mode: 0 },
    flir: { px: 0.10, py: 0.05, nucTime: 0, freeze: 0, mode: 0 },
    bio: { px: 0.0, py: 0.0, pulse: 0.0, mode: 0 }
  };

  function getStageMarkup(id) {
    if (id === 'ferrofluid') {
      return `
        <div class="relative h-60 bg-[#090B0E] overflow-hidden select-none cursor-move" id="ferro-wrap">
          <canvas id="ferro-canvas" width="440" height="210" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/75 text-sky-200 border border-sky-400/40">
              Rê nam châm (τ=0.28s) · Mạng lục giác
            </span>
            <button id="ferro-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-sky-400 text-slate-950 cursor-pointer">
              Ferrofluid (n=1.48)
            </button>
          </div>
        </div>`;
    }
    if (id === 'crossstitch3d') {
      return `
        <div class="relative h-60 bg-[#EFE6D5] overflow-hidden select-none cursor-move" id="stitch3d-wrap">
          <canvas id="stitch3d-canvas" width="440" height="210" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/70 text-amber-100 border border-amber-300/40">
              Quét đèn góc thấp · RNM + Charlie/Neubelt
            </span>
            <button id="stitch3d-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#C72B3B] text-white cursor-pointer">
              Thêu 3D (DMC)
            </button>
          </div>
        </div>`;
    }
    if (id === 'azulejo3d') {
      return `
        <div class="relative h-60 bg-[#2C4057] overflow-hidden select-none cursor-move" id="azu-wrap">
          <canvas id="azu-canvas" width="440" height="210" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/70 text-blue-100 border border-blue-300/40">
              Di đèn · Khúc xạ Snell IOR 1.52 + Rạn 2 tầng
            </span>
            <button id="azu-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#5081B6] text-white cursor-pointer">
              Azulejo Bồ Đào Nha
            </button>
          </div>
        </div>`;
    }
    if (id === 'flirsonar') {
      return `
        <div class="relative h-60 bg-[#00000A] overflow-hidden select-none cursor-crosshair" id="flir-wrap">
          <canvas id="flir-canvas" width="440" height="210" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-black/75 text-orange-300 border border-orange-400/40">
              Trái: Kính chặn nhiệt · Phải: Nhôm phản xạ · Bấm NUC
            </span>
            <button id="flir-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-[#FEB400] text-slate-950 cursor-pointer">
              FLIR Ironbow
            </button>
          </div>
        </div>`;
    }
    if (id === 'biolum') {
      return `
        <div class="relative h-60 bg-[#020812] overflow-hidden select-none cursor-pointer" id="bio-wrap">
          <canvas id="bio-canvas" width="440" height="210" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/65 text-cyan-200 border border-cyan-400/40">
              Mesoglea n=1.344 · Xúc tu xuyên tâm · Bấm xung CTZ
            </span>
            <button id="bio-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#00C8FF] text-slate-950 cursor-pointer">
              SSS Bán trong suốt
            </button>
          </div>
        </div>`;
    }
    return '';
  }

  function mountAll() {
    const Pool = window.Vault.GpuPool;

    // #38 Ferrofluid & Liquid Mercury (exact 1st-order inertia tau = 0.28s oil / 0.11s Hg!)
    const cFerro = document.getElementById('ferro-canvas');
    if (cFerro && !cFerro.dataset.bound) {
      cFerro.dataset.bound = '1';
      Pool.register('w4-ferro', cFerro, {
        mount: (cv) => createQuadRunner(cv, FERRO_FRAG),
        render: ({ gl, prog }, sec) => {
          const dt = Math.min(0.05, Math.max(0.001, sec - (st.ferro.lastSec || sec)));
          st.ferro.lastSec = sec;
          const tau = st.ferro.mode === 0 ? 0.28 : (st.ferro.mode === 1 ? 0.11 : 0.01);
          const alpha = 1.0 - Math.exp(-dt / tau);
          st.ferro.mx += (st.ferro.tx - st.ferro.mx) * alpha;
          st.ferro.my += (st.ferro.ty - st.ferro.my) * alpha;

          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_mag'), st.ferro.mx, st.ferro.my);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.ferro.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const ferroWrap = document.getElementById('ferro-wrap');
      ferroWrap?.addEventListener('pointermove', (e) => {
        const r = ferroWrap.getBoundingClientRect();
        st.ferro.tx = (((e.clientX - r.left) / r.width) - 0.5) * 2.0;
        st.ferro.ty = -(((e.clientY - r.top) / r.height) - 0.5) * 2.0;
      });
      const ferroLabels = ['Ferrofluid (n=1.48)', 'Thủy ngân Hg (F0=78%)', 'Gai cứng (AI Slop)'];
      document.getElementById('ferro-mode-btn')?.addEventListener('click', (e) => {
        st.ferro.mode = (st.ferro.mode + 1) % 3;
        e.currentTarget.textContent = ferroLabels[st.ferro.mode];
        playSfx('mech');
      });
    }

    // #39 Cross-Stitch 3D (DMC + RNM + Charlie/Neubelt)
    const cStitch = document.getElementById('stitch3d-canvas');
    if (cStitch && !cStitch.dataset.bound) {
      cStitch.dataset.bound = '1';
      Pool.register('w4-stitch', cStitch, {
        mount: (cv) => createQuadRunner(cv, STITCH_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_light'), st.stitch.lx, st.stitch.ly);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.stitch.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const stitchWrap = document.getElementById('stitch3d-wrap');
      stitchWrap?.addEventListener('pointermove', (e) => {
        const r = stitchWrap.getBoundingClientRect();
        st.stitch.lx = ((e.clientX - r.left) / r.width) - 0.5;
        st.stitch.ly = -(((e.clientY - r.top) / r.height) - 0.5);
      });
      document.getElementById('stitch3d-mode-btn')?.addEventListener('click', (e) => {
        st.stitch.mode = st.stitch.mode ? 0 : 1;
        e.currentTarget.textContent = st.stitch.mode ? 'In phẳng (AI Slop)' : 'Thêu 3D (DMC)';
        playSfx('mech');
      });
    }

    // #40 Azulejo & Song Celadon
    const cAzu = document.getElementById('azu-canvas');
    if (cAzu && !cAzu.dataset.bound) {
      cAzu.dataset.bound = '1';
      Pool.register('w4-azulejo', cAzu, {
        mount: (cv) => createQuadRunner(cv, AZULEJO_FRAG),
        render: ({ gl, prog }, sec) => {
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_light'), st.azulejo.lx, st.azulejo.ly);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.azulejo.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const azuWrap = document.getElementById('azu-wrap');
      azuWrap?.addEventListener('pointermove', (e) => {
        const r = azuWrap.getBoundingClientRect();
        st.azulejo.lx = (((e.clientX - r.left) / r.width) - 0.5) * (r.width / Math.max(1, r.height));
        st.azulejo.ly = -(((e.clientY - r.top) / r.height) - 0.5);
      });
      const azuLabels = ['Azulejo Bồ Đào Nha', 'Gốm men ngọc Celadon', 'Gạch phẳng (AI Slop)'];
      document.getElementById('azu-mode-btn')?.addEventListener('click', (e) => {
        st.azulejo.mode = (st.azulejo.mode + 1) % 3;
        e.currentTarget.textContent = azuLabels[st.azulejo.mode];
        playSfx('chime');
      });
    }

    // #41 FLIR LWIR & Sonar P7
    const cFlir = document.getElementById('flir-canvas');
    if (cFlir && !cFlir.dataset.bound) {
      cFlir.dataset.bound = '1';
      Pool.register('w4-flir', cFlir, {
        mount: (cv) => createQuadRunner(cv, FLIR_FRAG),
        render: ({ gl, prog }, sec) => {
          st.flir.freeze = Math.max(0.0, st.flir.freeze - 0.09);
          const sinceNuc = Math.max(0.0, sec - st.flir.nucTime);
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), st.flir.freeze > 0.2 ? st.flir.nucTime : sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.flir.px, st.flir.py);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_sinceNuc'), sinceNuc);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_nucFreeze'), st.flir.freeze);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.flir.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const flirWrap = document.getElementById('flir-wrap');
      flirWrap?.addEventListener('pointermove', (e) => {
        const r = flirWrap.getBoundingClientRect();
        st.flir.px = (((e.clientX - r.left) / r.width) - 0.5) * (r.width / Math.max(1, r.height));
        st.flir.py = -(((e.clientY - r.top) / r.height) - 0.5);
      });
      flirWrap?.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        st.flir.nucTime = performance.now() * 0.001;
        st.flir.freeze = 1.0;
        playSfx('stamp');
      });
      const flirLabels = ['FLIR Ironbow', 'Sonar P7 (2 tầng)', 'Cầu vồng (AI Slop)'];
      document.getElementById('flir-mode-btn')?.addEventListener('click', (e) => {
        st.flir.mode = (st.flir.mode + 1) % 3;
        e.currentTarget.textContent = flirLabels[st.flir.mode];
        playSfx('mech');
      });
    }

    // #42 Deep-Sea Bioluminescence
    const cBio = document.getElementById('bio-canvas');
    if (cBio && !cBio.dataset.bound) {
      cBio.dataset.bound = '1';
      Pool.register('w4-bio', cBio, {
        mount: (cv) => createQuadRunner(cv, BIO_FRAG),
        render: ({ gl, prog }, sec) => {
          st.bio.pulse = Math.max(0.0, st.bio.pulse * 0.94);
          gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
          gl.useProgram(prog);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), gl.canvas.width, gl.canvas.height);
          gl.uniform2f(gl.getUniformLocation(prog, 'u_ptr'), st.bio.px, st.bio.py);
          gl.uniform1f(gl.getUniformLocation(prog, 'u_pulse'), st.bio.pulse);
          gl.uniform1i(gl.getUniformLocation(prog, 'u_mode'), st.bio.mode);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      });
      const bioWrap = document.getElementById('bio-wrap');
      bioWrap?.addEventListener('pointermove', (e) => {
        const r = bioWrap.getBoundingClientRect();
        st.bio.px = (((e.clientX - r.left) / r.width) - 0.5) * (r.width / Math.max(1, r.height));
        st.bio.py = -(((e.clientY - r.top) / r.height) - 0.5);
      });
      bioWrap?.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        st.bio.pulse = 1.0;
        playSfx('chime');
      });
      document.getElementById('bio-mode-btn')?.addEventListener('click', (e) => {
        st.bio.mode = st.bio.mode ? 0 : 1;
        e.currentTarget.textContent = st.bio.mode ? 'Neon đặc (AI Slop)' : 'SSS Bán trong suốt';
        playSfx('mech');
      });
    }
  }

  function getShaderSource(id) {
    const map = {
      ferrofluid: FERRO_FRAG,
      crossstitch3d: STITCH_FRAG,
      azulejo3d: AZULEJO_FRAG,
      flirsonar: FLIR_FRAG,
      biolum: BIO_FRAG
    };
    return map[id] ? { vert: QUAD_VERT, frag: map[id] } : null;
  }

  return { getStageMarkup, mountAll, getShaderSource };
})();
