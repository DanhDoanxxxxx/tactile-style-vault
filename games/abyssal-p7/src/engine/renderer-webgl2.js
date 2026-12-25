// ============================================================================
// ABYSSAL P7 — Real-Time WebGL2 3-Sensor Optical GPU Renderer (60fps Native)
// Hybrid Physics Pipeline:
//   1. Rasterizes live world into a 960x540 4-channel Physical Sensor Field:
//        R = Acoustic Sonar Reflectivity (Rocks, Relics, Leviathans, Active Ping)
//        G = Thermal LWIR Radiance (380C Vents, Warm Leviathans, 600C Decoy Flares)
//        B = Bioluminescence Emission (478nm Coelenterazine Jellies, 510nm Relics)
//        A = Crisp Diegetic Tactical HUD Overlay (Sub Heading, Compass, Harvest Arc)
//   2. Uploads live texture to WebGL2 Fragment Shader applying true Vault physics:
//        Mode 0: Dual-Layer P7 Phosphor Sonar (45ms #9EE0FF -> 1.737s #C2F047 + 2 Echoes)
//        Mode 1: FLIR LWIR 8-14um (Sakuma-Hattori Ironbow + Drifting Column FPN + NUC Freeze)
//        Mode 2: Biolum Optics (Pope & Fry Beer-Lambert + CoC Marine Snow Bokeh + Glass Cracks)
// Strict GLSL ES 3.00 compliance: precision highp float/int, zero pow(neg), zero reversed smoothstep!
// ============================================================================
window.Abyssal = window.Abyssal || {};

window.Abyssal.Renderer = (() => {
  const TEX_W = 960;
  const TEX_H = 540;

  const VERT_SRC = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const FRAG_SRC = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;

  uniform sampler2D u_scene;
  uniform float u_time;
  uniform vec2 u_res;
  uniform int u_sensor;       // 0 = SONAR P7, 1 = FLIR LWIR, 2 = BIOLUM OPTICS
  uniform float u_sinceNuc;   // Seconds since last NUC shutter (drives FLIR Column FPN drift)
  uniform float u_nucFreeze;  // 150ms shutter freeze indicator [0..1]
  uniform float u_damage;     // 0..2 missing hull rivets -> armored glass cracks & refraction!
  uniform float u_pingFlash;  // Recent active sonar ping shockwave boost
  uniform float u_emp;        // Boss EMP bio-discharge sensor tear & interference [0..1]

  const float PI = 3.14159265;

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Exact 6-stop monotonic FLIR Ironbow colormap (Zero rainbow luminance confusion!)
  vec3 ironbow(float x) {
    float t = clamp(x, 0.0, 1.0) * 5.0;
    vec3 c0 = vec3(0.004, 0.002, 0.032); // #00000A Cold abyss
    vec3 c1 = vec3(0.149, 0.000, 0.529); // #260087
    vec3 c2 = vec3(0.569, 0.000, 0.612); // #91009C
    vec3 c3 = vec3(0.902, 0.275, 0.086); // #E64616 Warm Leviathan
    vec3 c4 = vec3(0.996, 0.706, 0.000); // #FEB400 Hot vent
    vec3 c5 = vec3(1.000, 1.000, 0.965); // #FFFFF6 380C / 600C Flare
    if (t < 1.0) return mix(c0, c1, t);
    if (t < 2.0) return mix(c1, c2, t - 1.0);
    if (t < 3.0) return mix(c2, c3, t - 2.0);
    if (t < 4.0) return mix(c3, c4, t - 3.0);
    return mix(c4, c5, t - 4.0);
  }

  // Sakuma-Hattori LWIR 8-14um normalized radiometric response
  float sakumaHattori(float tempNorm) {
    float T = mix(275.0, 390.0, clamp(tempNorm, 0.0, 1.0));
    float L = 6635.0 / (exp(1438.8 / T) - 1.0);
    float Lmin = 6635.0 / (exp(1438.8 / 275.0) - 1.0);
    float Lmax = 6635.0 / (exp(1438.8 / 390.0) - 1.0);
    return clamp((L - Lmin) / max(1e-4, Lmax - Lmin), 0.0, 1.0);
  }

  // Energy-conserving Circle-of-Confusion Marine Snow Bokeh (Pope & Fry deep-sea optics)
  vec3 marineSnow(vec2 uv, float t) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float scale = 10.0 + fi * 9.0;
      vec2 p = uv * vec2(scale * 1.77, scale) + vec2(sin(t * 0.25 + fi) * 0.4, -t * (0.14 + fi * 0.08));
      vec2 cid = floor(p);
      vec2 cf = fract(p) - 0.5;
      float r1 = hash21(cid + fi * 19.3);
      float r2 = hash21(cid * 1.7 + fi * 7.1);
      float coc = mix(0.04, 0.17, r1);
      float d = length(cf - (vec2(r1, r2) - 0.5) * 0.55);
      float disc = (1.0 - smoothstep(coc * 0.65, coc, d)) * step(0.76, r2);
      // Energy conservation: larger out-of-focus bokeh discs spread light over 1/coc^2!
      float eCons = clamp(0.012 / (coc * coc + 0.012), 0.08, 1.0);
      acc += vec3(0.32, 0.72, 0.92) * disc * eCons * 0.55;
    }
    return acc;
  }

  void main() {
    // Subtle armored CRT / porthole barrel curvature
    vec2 centered = v_uv - 0.5;
    float r2 = dot(centered, centered);
    vec2 uv = v_uv + centered * r2 * 0.085;
    float inBounds = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);

    // Armored glass fracture parallax refraction if hull damaged!
    float crackLine = 0.0;
    if (u_damage > 0.1) {
      vec2 cp = uv - vec2(0.86, 0.16);
      float ang = atan(cp.y, cp.x);
      float rad = length(cp);
      float spokes = abs(sin(ang * 7.0 + sin(rad * 22.0) * 0.6));
      float reach = 0.22 * u_damage;
      crackLine = (1.0 - smoothstep(0.01, 0.055, spokes)) * (1.0 - smoothstep(reach * 0.6, reach, rad));
      uv += vec2(crackLine * 0.014, -crackLine * 0.010);
    }

    // Boss EMP Bio-Discharge horizontal scanline tear & RF static!
    float empNoise = 0.0;
    if (u_emp > 0.02) {
      float tearBand = hash21(vec2(floor(uv.y * 28.0), floor(u_time * 32.0)));
      uv.x += (tearBand - 0.5) * 0.065 * u_emp;
      empNoise = hash21(floor(gl_FragCoord.xy * 0.5) + floor(u_time * 45.0)) * u_emp;
    }

    vec4 field = texture(u_scene, clamp(uv, 0.002, 0.998));
    float acoustic = field.r;
    float thermal  = field.g;
    float biolum   = field.b;

    vec3 col = vec3(0.0);

    if (u_sensor == 0) {
      // ======================================================================
      // MODE 0: DUAL-LAYER P7 PHOSPHOR SONAR (45ms #9EE0FF -> 1.737s #C2F047)
      // ======================================================================
      vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
      vec2 p = (uv - 0.5) * asp;
      float rad = length(p);
      float ang = atan(p.y, p.x);

      // Continuous clockwise P7 radar sweep (0.42 rev/s -> ~2.38s rotation)
      float sweepAng = mod(-u_time * 2.65, 6.2831853) - PI;
      float dAng = mod(sweepAng - ang + 6.2831853, 6.2831853);
      float dtSweep = dAng / 2.65; // Seconds elapsed since sweep beam crossed this pixel!

      // Dual-layer P7 phosphor decay: Layer 1 (45ms blue-white) + Layer 2 (1.737s chartreuse afterglow)
      float fastBlue = exp(-dtSweep / 0.055);
      float slowYellow = exp(-dtSweep / 1.737);
      // Active Sonar Ping temporarily illuminates entire screen via fast P7 flash!
      float excite = clamp(max(fastBlue * 1.35 + slowYellow * 0.85, u_pingFlash * 1.25), 0.14, 1.6);

      // 2 faint underwater multipath echoes slightly shifted radially outward
      vec2 radialDir = normalize(p + vec2(1e-5));
      float echo1 = texture(u_scene, clamp(uv - radialDir * 0.012, 0.002, 0.998)).r * 0.36;
      float echo2 = texture(u_scene, clamp(uv - radialDir * 0.025, 0.002, 0.998)).r * 0.18;
      float totalAcoustic = clamp(acoustic + echo1 + echo2, 0.0, 1.35);

      // Polar range rings & crosshairs
      float rangeRing = (1.0 - smoothstep(0.002, 0.006, abs(fract(rad * 6.5) - 0.5))) * 0.24;
      float crossH = (1.0 - smoothstep(0.0015, 0.004, abs(p.y))) * 0.16;
      float crossV = (1.0 - smoothstep(0.0015, 0.004, abs(p.x))) * 0.16;
      float beamLine = exp(-dtSweep / 0.04) * 0.55;

      vec3 p7Fast = vec3(0.62, 0.88, 1.00);   // #9EE0FF blue-white flash
      vec3 p7Slow = vec3(0.76, 0.94, 0.28);   // #C2F047 chartreuse persistence
      vec3 bg = vec3(0.012, 0.026, 0.018);

      col = bg + p7Fast * (beamLine + totalAcoustic * (fastBlue + u_pingFlash) * 1.15)
               + p7Slow * (totalAcoustic * slowYellow * 1.05 + (rangeRing + crossH + crossV) * (0.45 + 0.55 * slowYellow));
      // Subtle CRT scanlines
      col *= 0.88 + 0.12 * sin(gl_FragCoord.y * 3.14159);
    } else if (u_sensor == 1) {
      // ======================================================================
      // MODE 1: FLIR LWIR 8-14um (SAKUMA-HATTORI IRONBOW + COLUMN FPN + NUC)
      // ======================================================================
      // Microbolometer drifting vertical Column Fixed-Pattern Noise (builds up with u_sinceNuc until user presses N!)
      float drift = clamp(u_sinceNuc * 0.016, 0.0, 0.24);
      float colNoise = (hash21(vec2(floor(gl_FragCoord.x * 0.5), 11.7)) - 0.5) * drift;
      float pixNoise = (hash21(floor(gl_FragCoord.xy) + floor(u_time * 24.0)) - 0.5) * (0.045 + drift * 0.35);

      // Subtle cold background thermal terrain from rocks (very cold) + blazing hot vents/leviathans/flares!
      float rawTemp = clamp(0.08 + thermal * 0.92 + acoustic * 0.07 + colNoise + pixNoise, 0.0, 1.0);
      float radSignal = sakumaHattori(rawTemp);
      col = ironbow(radSignal);

      // 150ms mechanical NUC calibration shutter flag flash
      if (u_nucFreeze > 0.18) {
        col = mix(col, vec3(0.14, 0.13, 0.16), 0.72);
      }
    } else {
      // ======================================================================
      // MODE 2: BIOLUMINESCENT OPTICS (POPE & FRY 1997 + CoC MARINE SNOW BOKEH)
      // ======================================================================
      // Pope & Fry (1997) Beer-Lambert deep ocean transmittance (strong red absorption -> abyssal blue-indigo!)
      vec2 p = uv - 0.5;
      float depthDist = 3.5 + length(p) * 9.0;
      vec3 oceanBg = vec3(0.015, 0.085, 0.165) * exp(-vec3(0.344, 0.056, 0.009) * depthDist);

      // Subtle underwater rock silhouette illuminated only by nearby bioluminescence / sub headlamp
      float headBeam = exp(-length(p) * 3.8);
      vec3 rockTint = vec3(0.04, 0.13, 0.20) * acoustic * (0.28 + 0.85 * headBeam);
      // Faint warm volcanic glow on hydrothermal vents
      vec3 ventGlow = vec3(0.75, 0.20, 0.05) * pow(max(0.0, thermal), 2.4) * 0.55;

      // Coelenterazine 478nm (#00C8FF) + BRET-GFP 510nm (#2EF5AE) emission + soft halo bloom!
      vec2 texel = 2.5 / max(vec2(1.0), u_res);
      float bBlur = (
        texture(u_scene, clamp(uv + vec2(texel.x, 0.0), 0.002, 0.998)).b +
        texture(u_scene, clamp(uv - vec2(texel.x, 0.0), 0.002, 0.998)).b +
        texture(u_scene, clamp(uv + vec2(0.0, texel.y), 0.002, 0.998)).b +
        texture(u_scene, clamp(uv - vec2(0.0, texel.y), 0.002, 0.998)).b
      ) * 0.25;
      vec3 bioCol = mix(vec3(0.0, 0.78, 1.0), vec3(0.18, 0.96, 0.68), smoothstep(0.45, 0.95, biolum));
      vec3 bioEmit = bioCol * (biolum * 1.15 + bBlur * 0.85);

      col = oceanBg + rockTint + ventGlow + bioEmit + marineSnow(uv, u_time);
    }

    // Armored glass fracture glint + Boss EMP static surge + deep vignette
    col += vec3(0.75, 0.92, 1.0) * crackLine * 0.75;
    col += vec3(0.32, 0.85, 1.0) * empNoise * 0.55;
    float vig = 1.0 - smoothstep(0.32, 0.78, length(v_uv - 0.5));
    col *= (0.48 + 0.52 * vig) * inBounds;

    // Gentle filmic tone curve
    col = col / (col + vec3(0.82));
    outColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
  }`;

  let gl = null;
  let prog = null;
  let tex = null;
  let bufCanvas = null;
  let ctx = null;
  let hudCanvas = null;
  let hudCtx = null;
  let locs = {};

  function init(canvas, overlayCanvas) {
    hudCanvas = overlayCanvas || null;
    hudCtx = hudCanvas ? hudCanvas.getContext('2d') : null;
    gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
    if (!gl) return false;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('[Abyssal GLSL]', gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;

    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('[Abyssal Program]', gl.getProgramInfoLog(prog));
      return false;
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    // Offscreen 4-channel physical sensor field buffer
    bufCanvas = document.createElement('canvas');
    bufCanvas.width = TEX_W;
    bufCanvas.height = TEX_H;
    ctx = bufCanvas.getContext('2d', { willReadFrequently: false });

    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TEX_W, TEX_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, bufCanvas);

    locs = {
      u_scene: gl.getUniformLocation(prog, 'u_scene'),
      u_time: gl.getUniformLocation(prog, 'u_time'),
      u_res: gl.getUniformLocation(prog, 'u_res'),
      u_sensor: gl.getUniformLocation(prog, 'u_sensor'),
      u_sinceNuc: gl.getUniformLocation(prog, 'u_sinceNuc'),
      u_nucFreeze: gl.getUniformLocation(prog, 'u_nucFreeze'),
      u_damage: gl.getUniformLocation(prog, 'u_damage'),
      u_pingFlash: gl.getUniformLocation(prog, 'u_pingFlash'),
      u_emp: gl.getUniformLocation(prog, 'u_emp')
    };

    return true;
  }

  // Paint physical channels into the 960x540 opaque-black RGB sensor buffer:
  //   R = Acoustic Echo | G = Thermal LWIR | B = Bioluminescence
  function rasterizeSensorField(W) {
    const st = W.state;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, TEX_W, TEX_H);

    ctx.save();
    const sx = (Math.random() - 0.5) * st.shake;
    const sy = (Math.random() - 0.5) * st.shake;
    const ox = TEX_W * 0.5 - st.cam.x + sx;
    const oy = TEX_H * 0.5 - st.cam.y + sy;
    ctx.translate(ox, oy);
    ctx.globalCompositeOperation = 'lighter';

    // 1. Arena Trench Boundary Wall (strong acoustic echo R)
    ctx.strokeStyle = 'rgba(210, 0, 0, 1)';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, W.ARENA_W - 40, W.ARENA_H - 40);

    // 2. Submerged Rocks (Strong Acoustic Echo R, Cold G=0)
    for (const rk of st.rocks) {
      ctx.save();
      ctx.translate(rk.x, rk.y);
      ctx.rotate(rk.rot);
      ctx.beginPath();
      for (let k = 0; k < rk.pts.length; k++) {
        const a = (k / rk.pts.length) * Math.PI * 2;
        const px = Math.cos(a) * rk.pts[k];
        const py = Math.sin(a) * rk.pts[k];
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(130, 0, 0, 1)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 0, 0, 1)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Hydrothermal Magma Vents (BLAZING Thermal G=255, Faint Acoustic R=30!)
    for (const v of st.vents) {
      const pulse = 0.85 + 0.18 * Math.sin(v.phase);
      const rad = v.r * pulse;
      const g = ctx.createRadialGradient(v.x, v.y, 4, v.x, v.y, rad * 1.45);
      g.addColorStop(0, 'rgba(32, 255, 0, 1)');
      g.addColorStop(0.55, 'rgba(18, 195, 0, 1)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(v.x, v.y, rad * 1.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Bioluminescent Mesoglea Jellyfish (Pure B=220 emission, cool G=22, soft acoustic R=25)
    for (const j of st.jellies) {
      const bell = j.r * (0.88 + 0.16 * Math.sin(j.phase));
      const g = ctx.createRadialGradient(j.x, j.y, 2, j.x, j.y, bell * 1.7);
      g.addColorStop(0, j.isGfp ? 'rgba(20, 20, 255, 1)' : 'rgba(20, 16, 205, 1)');
      g.addColorStop(0.6, 'rgba(10, 10, 110, 1)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(j.x, j.y, bell * 1.7, 0, Math.PI * 2);
      ctx.fill();
      // Trailing glowing tentacles
      ctx.strokeStyle = 'rgba(0, 0, 165, 1)';
      ctx.lineWidth = 1.6;
      for (let t = -1; t <= 1; t++) {
        ctx.beginPath();
        ctx.moveTo(j.x + t * 5, j.y + bell * 0.4);
        ctx.quadraticCurveTo(
          j.x + t * 8 + Math.sin(j.phase + t) * 7,
          j.y + bell * 1.2,
          j.x + t * 4,
          j.y + bell * 2.1
        );
        ctx.stroke();
      }
    }

    // 5. Bioluminescent Relic Cores (High Biolum B=255 + Crisp Sonar Beacon R=225!)
    for (const rel of st.relics) {
      if (rel.collected) continue;
      const p = 1 + 0.15 * Math.sin(rel.pulse);
      const g = ctx.createRadialGradient(rel.x, rel.y, 2, rel.x, rel.y, rel.r * 2.6 * p);
      g.addColorStop(0, 'rgba(240, 45, 255, 1)');
      g.addColorStop(0.45, 'rgba(120, 15, 195, 1)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(rel.x, rel.y, rel.r * 2.6 * p, 0, Math.PI * 2);
      ctx.fill();

      // Diamond crystal core
      ctx.strokeStyle = 'rgba(255, 60, 255, 1)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(rel.x, rel.y - 14);
      ctx.lineTo(rel.x + 12, rel.y);
      ctx.lineTo(rel.x, rel.y + 14);
      ctx.lineTo(rel.x - 12, rel.y);
      ctx.closePath();
      ctx.stroke();
    }

    // 6. Thermal Decoy Flares (BLAZING Thermal G=255 + Sparking Biolum B=210 + Acoustic R=140!)
    for (const fl of st.flares) {
      const flick = 0.85 + 0.25 * Math.sin(st.time * 28);
      const g = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, 64 * flick);
      g.addColorStop(0, 'rgba(180, 255, 220, 1)');
      g.addColorStop(0.5, 'rgba(80, 190, 90, 1)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, 64 * flick, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Blind Abyssal Leviathans + Sector 3 Apex Boss (ABYSSAL QUEEN with 11 segments & EMP charge ring!)
    for (const lev of st.leviathans) {
      ctx.save();
      ctx.translate(lev.x, lev.y);
      ctx.rotate(lev.angle);
      const segs = lev.segments || 6;
      for (let seg = 0; seg < segs; seg++) {
        const step = lev.isBoss ? 17 : 13;
        const sx2 = -seg * step;
        const sy2 = Math.sin(lev.tailPhase - seg * 0.7) * (4 + seg * 2.5);
        const sr = Math.max(8, lev.r * (1.0 - seg * (lev.isBoss ? 0.072 : 0.13)));
        const g = ctx.createRadialGradient(sx2, sy2, 2, sx2, sy2, sr * 1.45);
        if (lev.stunTimer > 0) {
          g.addColorStop(0, 'rgba(130, 120, 255, 1)');
          g.addColorStop(0.65, 'rgba(60, 50, 160, 1)');
        } else if (lev.isBoss) {
          g.addColorStop(0, 'rgba(255, 255, 210, 1)');
          g.addColorStop(0.65, 'rgba(200, 145, 120, 1)');
        } else {
          g.addColorStop(0, lev.state === 'hunt' ? 'rgba(255, 245, 90, 1)' : 'rgba(215, 195, 45, 1)');
          g.addColorStop(0.65, 'rgba(140, 115, 20, 1)');
        }
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx2, sy2, sr * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
      // Boss EMP charging electric biolum halo!
      if (lev.isBoss && lev.empCharge > 0.05) {
        const cr = 34 + lev.empCharge * 65;
        ctx.strokeStyle = 'rgba(220, 140, 255, 1)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, cr, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Glowing predator eyes
      ctx.fillStyle = 'rgba(255, 255, 255, 1)';
      const ex = lev.isBoss ? 18 : 10;
      const ey = lev.isBoss ? 12 : 7;
      ctx.beginPath();
      ctx.arc(ex, -ey, lev.isBoss ? 5.2 : 3.5, 0, Math.PI * 2);
      ctx.arc(ex, ey, lev.isBoss ? 5.2 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Active Sonar Shockwave Rings (Pure Acoustic R=255)
    for (const pg of st.pings) {
      ctx.strokeStyle = `rgba(${Math.floor(255 * pg.life)}, 0, 0, 1)`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(pg.x, pg.y, pg.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 9. Harvest Beam + Submarine Bathyscaphe MK-VII (Crisp Alpha=255 Tactical HUD + Warm Engine G=130)
    const sub = st.sub;
    if (sub.harvestId) {
      const target = st.relics.find((r) => r.id === sub.harvestId);
      if (target) {
        ctx.strokeStyle = 'rgba(180, 120, 255, 1)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sub.x, sub.y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();
      }
    }

    ctx.restore();

    // Draw razor-sharp Diegetic Tactical HUD on transparent overlay canvas!
    if (hudCtx && hudCanvas) {
      hudCtx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
      const scaleX = hudCanvas.width / TEX_W;
      const scaleY = hudCanvas.height / TEX_H;
      const subScreenX = (sub.x + ox) * scaleX;
      const subScreenY = (sub.y + oy) * scaleY;
      const accent = st.sensor === 0 ? '#C2F047' : st.sensor === 1 ? '#FFE499' : '#7CE4FF';

      // Compass arrow orbiting submarine pointing to nearest uncollected Relic Core
      let nearest = null, bestD = Infinity;
      for (const rel of st.relics) {
        if (rel.collected) continue;
        const d = Math.hypot(rel.x - sub.x, rel.y - sub.y);
        if (d < bestD) { bestD = d; nearest = rel; }
      }
      if (nearest && bestD > 95) {
        const ang = Math.atan2(nearest.y - sub.y, nearest.x - sub.x);
        const bx = subScreenX + Math.cos(ang) * 46;
        const by = subScreenY + Math.sin(ang) * 46;
        hudCtx.save();
        hudCtx.translate(bx, by);
        hudCtx.rotate(ang);
        hudCtx.fillStyle = accent;
        hudCtx.beginPath();
        hudCtx.moveTo(10, 0); hudCtx.lineTo(-5, -5.5); hudCtx.lineTo(-5, 5.5); hudCtx.closePath();
        hudCtx.fill();
        hudCtx.restore();
      }

      // Submarine MK-VII silhouette + heading nose
      const blink = sub.invuln > 0 && Math.floor(st.time * 16) % 2 === 0;
      if (!blink) {
        hudCtx.save();
        hudCtx.translate(subScreenX, subScreenY);
        hudCtx.rotate(sub.angle);
        hudCtx.fillStyle = 'rgba(15, 22, 28, 0.85)';
        hudCtx.strokeStyle = accent;
        hudCtx.lineWidth = 2.4;
        hudCtx.beginPath();
        hudCtx.ellipse(0, 0, 18, 11, 0, 0, Math.PI * 2);
        hudCtx.fill();
        hudCtx.stroke();
        // Conning tower & bow beacon
        hudCtx.fillStyle = accent;
        hudCtx.beginPath();
        hudCtx.arc(4, 0, 3.2, 0, Math.PI * 2);
        hudCtx.fill();
        hudCtx.beginPath();
        hudCtx.moveTo(18, 0); hudCtx.lineTo(29, 0);
        hudCtx.stroke();
        hudCtx.restore();
      }

      // Diegetic Harvest Progress Ring around Submarine
      if (sub.harvestProg > 0.01) {
        hudCtx.strokeStyle = '#2EF5AE';
        hudCtx.lineWidth = 3.5;
        hudCtx.beginPath();
        hudCtx.arc(subScreenX, subScreenY, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sub.harvestProg);
        hudCtx.stroke();
      }

      // Faint Diegetic Noise Radius Ring when acoustic noise is high (>0.38)
      if (sub.noise > 0.36 && st.sensor === 0) {
        hudCtx.strokeStyle = `rgba(255, 176, 0, ${(sub.noise - 0.32) * 0.55})`;
        hudCtx.setLineDash([5, 5]);
        hudCtx.lineWidth = 1.2;
        hudCtx.beginPath();
        hudCtx.arc(subScreenX, subScreenY, (150 + sub.noise * 240) * scaleX * 0.45, 0, Math.PI * 2);
        hudCtx.stroke();
        hudCtx.setLineDash([]);
      }
    }
  }

  function render(W) {
    if (!gl || !prog) return;
    rasterizeSensorField(W);

    const st = W.state;
    const pingBoost = st.pings.reduce((acc, p) => Math.max(acc, p.life), 0);

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, bufCanvas);

    gl.uniform1i(locs.u_scene, 0);
    gl.uniform1f(locs.u_time, st.time);
    gl.uniform2f(locs.u_res, gl.canvas.width, gl.canvas.height);
    gl.uniform1i(locs.u_sensor, st.sensor);
    gl.uniform1f(locs.u_sinceNuc, Math.max(0, st.time - st.nucTime));
    gl.uniform1f(locs.u_nucFreeze, st.nucFreeze);
    gl.uniform1f(locs.u_damage, Math.max(0, st.sub.maxHull - st.sub.hull));
    gl.uniform1f(locs.u_pingFlash, pingBoost);
    gl.uniform1f(locs.u_emp, st.empGlitch || 0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  return { init, render };
})();
