// ============================================================================
// XƯỞNG TRANH ĐÔNG HỒ — Real-Time WebGL2 Folk Woodblock Printmaking Game
// Powered by Wave 9 #62 physics: EON r=0.88 + live Pine-Brush Diep Map +
// CaCO3 Micro-Flake Glint (F0=5.05%) + 5-Block Manual Registration Press!
// ============================================================================
(() => {
  const ARTS = [
    {
      code: 'MẪU KHẮC GỖ I · LÀNG HỒ',
      title: 'LIÊN HOA KIM TIỀN',
      desc: 'Đài sen sỏi son, nhị hoa hòe và cặp đồng tiền cổ trên giấy Dó phủ điệp. Quét chổi lá thông đều tay rồi căn ép 5 bản khắc gỗ thật chuẩn cữ!'
    },
    {
      code: 'MẪU KHẮC GỖ II · LÀNG HỒ',
      title: 'SONG NGƯ VỌNG NHẬT',
      desc: 'Đôi cá chép uốn vòng đón mặt trời vàng hoa hòe giữa sóng nước chàm cổ. Chú ý căn khớp bản nét than lá tre [5] để viền ôm khít mảng màu.'
    },
    {
      code: 'MẪU KHẮC GỖ III · LÀNG HỒ',
      title: 'ĐÈN HỘI & HOA CHANH',
      desc: 'Đèn lồng hội xuân đỏ sỏi son và chuỗi hoa chanh bốn góc mang đậm tinh thần tranh Tết Đông Hồ. Ép đủ 5 bản để nghiệm thu tranh!'
    }
  ];

  const MAP_W = 192;
  const MAP_H = 120;
  // R = diep density painted by pine brush (0..255)
  const diepMap = new Uint8Array(MAP_W * MAP_H * 4);

  let artIdx = 0;
  let step = 0; // 0=Pine brush diep, 1..5=Woodblocks (Son, Hoe, Cham, Mit, Than)
  let pressed = [false, false, false, false, false];
  let offsets = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
  let liveOff = [0.06, -0.04]; // Draggable alignment preview for current woodblock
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

  uniform sampler2D u_diepTex;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_light;
  uniform int u_art;
  uniform int u_step;
  uniform float u_pressed[5];
  uniform vec2 u_off[5];
  uniform vec2 u_liveOff;

  const float PI = 3.14159265359;
  const float INV_PI = 0.31830988618;
  const float EON_C1 = 0.2877934;
  const float EON_GF_AVG = 0.0724883;

  vec3 safePow3(vec3 x, vec3 e) { return pow(max(x, vec3(1e-6)), e); }

  vec3 schlickFresnel(float cosT, vec3 f0) {
    float t = 1.0 - clamp(cosT, 0.0, 1.0);
    float t2 = t * t;
    return f0 + (vec3(1.0) - f0) * (t2 * t2 * t);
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
    vec3 x2 = x * x, x4 = x2 * x2;
    return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
  }

  vec3 agxToneMap(vec3 hdr) {
    const mat3 agxIn = mat3(vec3(0.842479, 0.042328, 0.042376), vec3(0.078434, 0.878469, 0.078434), vec3(0.079224, 0.079166, 0.879143));
    const mat3 agxOut = mat3(vec3(1.196879, -0.052897, -0.052972), vec3(-0.098021, 1.151903, -0.098043), vec3(-0.099029, -0.098961, 1.151074));
    vec3 c = agxIn * max(hdr, vec3(0.0));
    c = (clamp(log2(max(c, vec3(1e-6))), -12.47393, 4.026069) + 12.47393) / 16.5;
    c = clamp(agxContrastPoly(c), 0.0, 1.0);
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = safePow3(max(vec3(l) + 1.12 * (c - vec3(l)), vec3(0.0)), vec3(1.05));
    return clamp(safePow3(max(agxOut * c, vec3(0.0)), vec3(2.2)), 0.0, 1.0);
  }

  vec3 linearToSrgb(vec3 c) {
    vec3 cl = clamp(c, 0.0, 1.0);
    return mix(1.055 * safePow3(cl, vec3(1.0 / 2.4)) - 0.055, cl * 12.92, vec3(lessThanEqual(cl, vec3(0.0031308))));
  }

  float hash21(vec2 p) {
    vec2 q = fract(p * vec2(123.34, 456.21));
    q += dot(q, q + 45.32);
    return fract(q.x * q.y);
  }

  // Evaluate single woodblock layer (b = 0..4) for artId = 0..2
  float evalBlock(vec2 p, int artId, int b) {
    vec2 bBox = abs(p) - vec2(0.66, 0.38);
    float dBox = length(max(bBox, 0.0)) + min(max(bBox.x, bBox.y), 0.0);

    if (artId == 0) {
      // I. Lien Hoa Kim Tien
      float r = length(p), a = atan(p.y, p.x);
      float petal = 0.24 + 0.06 * cos(a * 8.0);
      if (b == 0) return (1.0 - smoothstep(petal - 0.007, petal + 0.007, r)) * smoothstep(0.095, 0.11, r);
      if (b == 1) {
        float c0 = 1.0 - smoothstep(0.105, 0.12, r);
        float c1 = 1.0 - smoothstep(0.13, 0.145, length(p - vec2(-0.44, 0.0)));
        float c2 = 1.0 - smoothstep(0.13, 0.145, length(p - vec2(0.44, 0.0)));
        return clamp(c0 + c1 + c2, 0.0, 1.0);
      }
      if (b == 2) {
        float l1 = 1.0 - smoothstep(0.0, 0.012, length((p - vec2(-0.27, -0.22)) * vec2(0.75, 1.45)) - 0.105);
        float l2 = 1.0 - smoothstep(0.0, 0.012, length((p - vec2(0.27, 0.22)) * vec2(0.75, 1.45)) - 0.105);
        return max(l1, l2);
      }
      if (b == 3) return 1.0 - smoothstep(0.014, 0.022, abs(dBox));
      // Key black woodblock outline
      float oP = 1.0 - smoothstep(0.007, 0.014, abs(r - petal));
      float oC = 1.0 - smoothstep(0.007, 0.013, abs(r - 0.108));
      float oL = 1.0 - smoothstep(0.007, 0.013, abs(length(p - vec2(-0.44, 0.0)) - 0.138));
      float oR = 1.0 - smoothstep(0.007, 0.013, abs(length(p - vec2(0.44, 0.0)) - 0.138));
      float hL = 1.0 - smoothstep(0.032, 0.04, max(abs(p.x + 0.44), abs(p.y)));
      float hR = 1.0 - smoothstep(0.032, 0.04, max(abs(p.x - 0.44), abs(p.y)));
      float oF = 1.0 - smoothstep(0.006, 0.012, abs(dBox + 0.022));
      return clamp(oP + oC + oL + oR + hL + hR + oF, 0.0, 1.0);
    }

    if (artId == 1) {
      // II. Song Ngu Vong Nhat (Twin Carp + Sun + Waves)
      float r = length(p), a = atan(p.y, p.x);
      float koiBand = (1.0 - smoothstep(0.0, 0.012, abs(r - 0.27) - (0.068 * (0.45 + 0.55 * cos(a * 2.0)))));
      if (b == 0) return koiBand * step(0.0, sin(a * 2.0 + 0.4));
      if (b == 1) return 1.0 - smoothstep(0.115, 0.13, r);
      if (b == 2) {
        float wv = (1.0 - smoothstep(0.014, 0.024, abs(p.y + 0.27 + 0.035 * sin(p.x * 16.0))))
                 * (1.0 - smoothstep(0.56, 0.62, abs(p.x)));
        return max(wv, koiBand * step(0.0, -sin(a * 2.0 + 0.4)) * 0.85);
      }
      if (b == 3) return 1.0 - smoothstep(0.014, 0.022, abs(dBox));
      float oK = 1.0 - smoothstep(0.006, 0.013, abs(abs(r - 0.27) - (0.068 * (0.45 + 0.55 * cos(a * 2.0)))));
      float oS = 1.0 - smoothstep(0.007, 0.013, abs(r - 0.122));
      float oF = 1.0 - smoothstep(0.006, 0.012, abs(dBox + 0.022));
      return clamp(oK + oS + oF, 0.0, 1.0);
    }

    // III. Den Hoi & Hoa Chanh (Festival Lantern & Corner Blossoms)
    vec2 lp = p * vec2(1.18, 0.86);
    float rl = length(lp);
    vec2 cor = abs(p) - vec2(0.46, 0.23);
    float rc = length(cor);
    float ac = atan(cor.y, cor.x);
    float fl = 0.095 + 0.03 * cos(ac * 4.0);
    if (b == 0) return 1.0 - smoothstep(0.24, 0.255, rl);
    if (b == 1) return 1.0 - smoothstep(fl - 0.007, fl + 0.007, rc);
    if (b == 2) return (1.0 - smoothstep(0.035, 0.045, abs(p.x))) * smoothstep(0.22, 0.24, abs(p.y)) * (1.0 - smoothstep(0.32, 0.34, abs(p.y)));
    if (b == 3) return 1.0 - smoothstep(0.014, 0.022, abs(dBox));
    float oL = 1.0 - smoothstep(0.007, 0.014, abs(rl - 0.248));
    float rib = (1.0 - smoothstep(0.006, 0.012, abs(abs(p.x) - 0.095))) * (1.0 - smoothstep(0.24, 0.25, rl));
    float oFl = 1.0 - smoothstep(0.006, 0.012, abs(rc - fl));
    float oF = 1.0 - smoothstep(0.006, 0.012, abs(dBox + 0.022));
    return clamp(oL + rib + oFl + oF, 0.0, 1.0);
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    // Uniform-flow derivatives
    vec2 duvX = dFdx(v_uv), duvY = dFdy(v_uv);
    float uvArea = abs(duvX.x * duvY.y - duvX.y * duvY.x);

    float paintedDiep = texture(u_diepTex, vec2(v_uv.x, 1.0 - v_uv.y)).r;
    float ridge1 = sin(v_uv.y * 230.0 + sin(v_uv.x * 16.0) * 1.3);
    float ridge2 = sin(v_uv.y * 540.0 + hash21(floor(v_uv * vec2(14.0, 220.0))) * 6.2831);
    float brushH = 0.65 * ridge1 + 0.35 * ridge2;
    float fiberJ = hash21(floor(v_uv * vec2(180.0, 32.0))) - 0.5;
    float diepMask = clamp(paintedDiep * (0.55 + 0.45 * smoothstep(-0.3, 0.7, brushH)), 0.0, 1.0);

    vec3 Ng = vec3(0.0, 0.0, 1.0);
    vec3 T = vec3(1.0, 0.0, 0.0);
    vec3 B = vec3(0.0, 1.0, 0.0);
    vec3 N = normalize(Ng + (0.35 * paintedDiep * 0.16 * brushH) * B + (0.04 * fiberJ) * T);

    // Base Do Paper transitions from raw warm bark (#E8DFC8) -> luminous Diep coated (#F0EAD8)
    vec3 paperAlb = mix(vec3(0.8070, 0.7379, 0.5776), vec3(0.8714, 0.8228, 0.6867), diepMask);
    vec3 cols[5];
    cols[0] = vec3(0.3813, 0.0343, 0.0194); // Soi Son
    cols[1] = vec3(0.6939, 0.3712, 0.0194); // Hoa Hoe
    cols[2] = vec3(0.0252, 0.1470, 0.0953); // Cham
    cols[3] = vec3(0.5776, 0.1441, 0.0212); // Go Mit
    cols[4] = vec3(0.0152, 0.0130, 0.0110); // Than La Tre

    float pressTex = 0.78 + 0.22 * smoothstep(-0.6, 0.6, brushH + 0.4 * fiberJ);
    vec3 albedo = paperAlb;
    float blackMask = 0.0;
    float inkTotal = 0.0;

    for (int i = 0; i < 5; i++) {
      if (u_pressed[i] > 0.5) {
        float m = evalBlock(p - u_off[i], u_art, i);
        float w = m * (i == 4 ? (0.86 + 0.14 * pressTex) : pressTex);
        albedo = mix(albedo, cols[i], w);
        inkTotal = max(inkTotal, m);
        if (i == 4) blackMask = m;
      }
    }

    // Live translucent wooden-block alignment ghost when hovering step 1..5!
    if (u_step >= 1 && u_step <= 5) {
      int bi = u_step - 1;
      float ghostM = evalBlock(p - u_liveOff, u_art, bi);
      albedo = mix(albedo, cols[bi], ghostM * 0.45);
      // Registration corner crosshairs (reference pins at true 0,0)
      vec2 pin = abs(p) - vec2(0.71, 0.42);
      float pinMark = (1.0 - smoothstep(0.004, 0.008, length(pin))) * 0.85;
      albedo = mix(albedo, vec3(0.65, 0.12, 0.08), pinMark);
    }

    vec3 V = normalize(vec3(-p * 0.28, 1.0));
    vec3 L = normalize(vec3(u_light.x, u_light.y, 0.68));
    vec3 H = normalize(V + L);
    float NoL = clamp(dot(N, L), 0.0, 1.0);
    float NoV = clamp(dot(N, V), 0.0, 1.0);

    vec3 lightCol = vec3(2.35, 2.26, 2.12);
    vec3 ambSH = vec3(0.58, 0.56, 0.52);
    vec3 diff = evalEONDiffuseLit(albedo, mix(0.90, 0.74, inkTotal), N, V, L) * lightCol + albedo * ambSH * INV_PI;

    // Stochastic CaCO3 Scallop Micro-Flake Glint (only where pine brush painted Diep, suppressed 85% by black ink!)
    float cScale = 190.0;
    vec2 cID = floor(v_uv * cScale);
    float rx = hash21(cID), ry = hash21(cID + vec2(19.19, 37.71));
    float hasF = step(1.0 - diepMask * 0.76, rx);
    vec3 nF = normalize(N + (rx - 0.5) * 0.44 * T + (ry - 0.5) * 0.44 * B);
    float HoNf = clamp(dot(H, nF), 0.0, 1.0);
    float dGlint = hasF * exp(-(1.0 - HoNf * HoNf) / (2.0 * 0.088 * 0.088)) * 1.25;
    float wFar = smoothstep(0.4, 3.0, uvArea * cScale * cScale);
    vec3 fDiep = schlickFresnel(clamp(dot(V, H), 0.0, 1.0), vec3(0.0505));
    vec3 spec = fDiep * vec3(0.9647, 0.9301, 0.8550) * mix(dGlint, 0.35, wFar)
              * diepMask * (1.0 - 0.85 * blackMask) * NoL * lightCol / max(4.0 * NoL * NoV + 0.08, 0.08);

    outColor = vec4(linearToSrgb(agxToneMap(diff + spec)), 1.0);
  }`;

  function computeDiepPct() {
    let sum = 0;
    for (let i = 0; i < MAP_W * MAP_H; i++) sum += diepMap[i * 4];
    return Math.min(100, Math.round((sum / (MAP_W * MAP_H * 230)) * 100));
  }

  function computeRegAccuracy() {
    let cnt = 0, errSum = 0;
    for (let i = 0; i < 5; i++) {
      if (pressed[i]) {
        cnt += 1;
        errSum += Math.hypot(offsets[i][0], offsets[i][1]);
      }
    }
    if (!cnt) return null;
    const avgErr = errSum / cnt; // 0 = perfect, 0.06 = ~6mm off
    return Math.max(0, Math.min(100, Math.round(100 - avgErr * 950)));
  }

  function syncUI() {
    const dp = computeDiepPct();
    const doneCnt = pressed.filter(Boolean).length;
    const acc = computeRegAccuracy();
    document.getElementById('dh-diep-pct').textContent = `${dp}%`;
    document.getElementById('dh-blocks-done').textContent = `${doneCnt}/5`;
    document.getElementById('dh-reg-acc').textContent = acc === null ? '—' : `${acc}%`;

    document.querySelectorAll('.step-btn').forEach((b) => {
      const s = Number(b.dataset.step);
      b.classList.toggle('is-on', s === step);
      b.classList.toggle('is-done', (s === 0 && dp >= 65) || (s >= 1 && pressed[s - 1]));
    });

    const pBtn = document.getElementById('dh-press-btn');
    const hl = document.getElementById('dh-hud-left');
    const hr = document.getElementById('dh-hud-right');
    if (step === 0) {
      if (pBtn) pBtn.textContent = 'QUÉT XONG → CHUYỂN BẢN [1]';
      if (hl) hl.textContent = `BƯỚC 0: KÉO CHỔI LÁ THÔNG QUÉT ĐIỆP (${dp}%)`;
      if (hr) hr.textContent = 'CHỔI LÁ THÔNG · CaCO₃';
    } else {
      const names = ['Đỏ Sỏi Son', 'Vàng Hoa Hòe', 'Xanh Chàm', 'Cam Gỗ Mít', 'Nét Than Lá Tre'];
      const errMm = (Math.hypot(liveOff[0], liveOff[1]) * 100).toFixed(1);
      if (pBtn) pBtn.textContent = `ÉP BẢN [${step}] ${names[step - 1].toUpperCase()} [SPACE]`;
      if (hl) hl.textContent = `BẢN [${step}/5]: RÊ KHỚP CỮ RỒI BẤM [SPACE] ÉP GỖ`;
      if (hr) hr.textContent = `LỆCH CỮ: ${errMm} mm`;
    }
  }

  function paintDiep(ux, uy, speed) {
    const cx = ux * MAP_W, cy = uy * MAP_H;
    const rx = 24, ry = 13; // Wide flat pine-needle brush!
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(MAP_W - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(MAP_H - 1, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const streak = 0.72 + 0.28 * Math.sin(y * 1.9);
        const idx = (y * MAP_W + x) * 4;
        diepMap[idx] = Math.min(255, Math.round(diepMap[idx] + (1 - d2) * 58 * streak));
      }
    }
    mapDirty = true;
    window.DongHoFoley?.brush(speed);
    syncUI();
  }

  function pressCurrentBlock() {
    if (step === 0) {
      step = 1;
      liveOff = [(Math.random() - 0.5) * 0.10, (Math.random() - 0.5) * 0.08];
      syncUI();
      return;
    }
    const bi = step - 1;
    pressed[bi] = true;
    offsets[bi] = [liveOff[0], liveOff[1]];
    window.DongHoFoley?.stampWood();

    if (step < 5) {
      step += 1;
      liveOff = [(Math.random() - 0.5) * 0.11, (Math.random() - 0.5) * 0.08];
      document.getElementById('dh-msg').textContent = `Đã ép xong bản [${bi + 1}]! Di chuột căn khớp bản [${step}] rồi bấm [SPACE] hoặc click chuột để ép.`;
    } else {
      // Completed all 5 blocks — grade the folk print!
      const dp = computeDiepPct();
      const acc = computeRegAccuracy() || 0;
      const total = Math.round(acc * 0.72 + Math.min(100, dp * 1.25) * 0.28);
      let seal = 'B', title = 'THỢ IN KHÉO TAY', sub = `Độ khớp bản gỗ ${acc}%, độ phủ điệp ${dp}%.`;
      if (total >= 88) { seal = 'S+'; title = 'NGHỆ NHÂN LÀNG HỒ'; sub = `Tuyệt tác! Độ khớp bản ${acc}%, ánh điệp ${dp}% rực rỡ dưới đèn nghiêng.`; }
      else if (total >= 74) { seal = 'A'; title = 'BẬC THẦY KHẮC GỖ'; sub = `Rất đẹp (${total} điểm). Độ lệch đăng ký tinh tế đúng chất in tay truyền thống.`; }
      document.getElementById('dh-rank-seal').textContent = seal;
      document.getElementById('dh-rank-title').textContent = title;
      document.getElementById('dh-rank-sub').textContent = sub;
      document.getElementById('dh-rank-banner')?.classList.remove('hidden');
      document.getElementById('dh-next-btn').style.display = 'inline-flex';
      document.getElementById('dh-msg').textContent = `${title} (${total}/100) — Bạn có thể Lưu PNG bản in Đông Hồ này hoặc chuyển sang mẫu tiếp theo!`;
      window.DongHoFoley?.chime();
    }
    syncUI();
  }

  function resetSheet() {
    for (let i = 0; i < MAP_W * MAP_H; i++) {
      diepMap[i * 4] = 24;
      diepMap[i * 4 + 1] = 0;
      diepMap[i * 4 + 2] = 0;
      diepMap[i * 4 + 3] = 255;
    }
    mapDirty = true;
    step = 0;
    pressed = [false, false, false, false, false];
    offsets = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
    liveOff = [0.05, -0.04];
    document.getElementById('dh-rank-banner')?.classList.add('hidden');
    document.getElementById('dh-next-btn').style.display = 'none';
    document.getElementById('dh-msg').textContent = 'Kéo chổi lá thông ngang tờ Giấy Dó để quét hồ điệp CaCO₃, rồi chuyển sang căn ép 5 bản khắc gỗ!';
    syncUI();
  }

  function selectArt(idx) {
    artIdx = idx % ARTS.length;
    const a = ARTS[artIdx];
    document.getElementById('dh-art-num').textContent = `${artIdx + 1}/${ARTS.length}`;
    document.getElementById('dh-art-code').textContent = a.code;
    document.getElementById('dh-art-title').textContent = a.title;
    document.getElementById('dh-art-desc').textContent = a.desc;
    document.querySelectorAll('.art-tab').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.art) === artIdx));
    resetSheet();
  }

  function init() {
    const canvas = document.getElementById('dh-canvas');
    const frame = document.getElementById('dh-stage-frame');
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('DongHo Atelier shader error:', gl.getShaderInfoLog(s));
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
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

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
      const p = getUV(e);
      if (step === 0) {
        dragging = true;
        lastPt = p;
        paintDiep(p.ux, p.uy, 10);
      } else {
        pressCurrentBlock();
      }
    });
    frame.addEventListener('pointermove', (e) => {
      const p = getUV(e);
      ptrX = (p.ux - 0.5) * 1.6;
      ptrY = -(p.uy - 0.5) * 1.4;
      if (step === 0 && dragging) {
        const dist = lastPt ? Math.hypot(p.px - lastPt.px, p.py - lastPt.py) : 4;
        const steps = Math.max(1, Math.ceil(dist / 8));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          paintDiep(lastPt ? lastPt.ux + (p.ux - lastPt.ux) * t : p.ux, lastPt ? lastPt.uy + (p.uy - lastPt.uy) * t : p.uy, dist);
        }
        lastPt = p;
      } else if (step >= 1) {
        // Centering the pointer aligns the wooden block onto the registration pins (0, 0)!
        liveOff = [(p.ux - 0.5) * 0.22, -(p.uy - 0.5) * 0.18];
        syncUI();
      }
    });
    window.addEventListener('pointerup', () => { dragging = false; lastPt = null; });

    document.querySelectorAll('.art-tab').forEach((b) => b.addEventListener('click', () => selectArt(Number(b.dataset.art))));
    document.querySelectorAll('.step-btn').forEach((b) => b.addEventListener('click', () => {
      step = Number(b.dataset.step);
      syncUI();
    }));
    document.getElementById('dh-press-btn')?.addEventListener('click', pressCurrentBlock);
    document.getElementById('dh-reset-btn')?.addEventListener('click', resetSheet);
    document.getElementById('dh-next-btn')?.addEventListener('click', () => selectArt(artIdx + 1));
    document.getElementById('dh-save-btn')?.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `tranh-dong-ho-${artIdx + 1}.png`;
      a.click();
    });
    document.getElementById('dh-mute-btn')?.addEventListener('click', (e) => {
      const on = window.DongHoFoley?.toggleMute();
      e.currentTarget.textContent = on ? 'SFX: BẬT' : 'SFX: TẮT';
    });

    window.addEventListener('keydown', (e) => {
      if (e.key >= '0' && e.key <= '5') { step = Number(e.key); syncUI(); }
      else if (e.key === ' ') { e.preventDefault(); pressCurrentBlock(); }
      else if (e.key === 'r' || e.key === 'R') resetSheet();
    });

    if (window.self !== window.top) {
      const back = document.getElementById('dh-back-vault');
      if (back) back.style.display = 'none';
    }

    selectArt(0);

    const t0 = performance.now();
    function loop(now) {
      const sec = (now - t0) * 0.001;
      if (mapDirty) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MAP_W, MAP_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, diepMap);
        mapDirty = false;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.uniform1i(gl.getUniformLocation(prog, 'u_diepTex'), 0);
      gl.uniform1f(gl.getUniformLocation(prog, 'u_time'), sec);
      gl.uniform2f(gl.getUniformLocation(prog, 'u_res'), canvas.width, canvas.height);
      gl.uniform2f(gl.getUniformLocation(prog, 'u_light'), 0.58 * Math.cos(sec * 0.55) + ptrX * 0.5, 0.42 * Math.sin(sec * 0.45) + ptrY * 0.4);
      gl.uniform1i(gl.getUniformLocation(prog, 'u_art'), artIdx);
      gl.uniform1i(gl.getUniformLocation(prog, 'u_step'), step);
      gl.uniform1fv(gl.getUniformLocation(prog, 'u_pressed'), new Float32Array(pressed.map((v) => (v ? 1.0 : 0.0))));
      gl.uniform2fv(gl.getUniformLocation(prog, 'u_off'), new Float32Array(offsets.flat()));
      gl.uniform2f(gl.getUniformLocation(prog, 'u_liveOff'), liveOff[0], liveOff[1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
