// ============================================================================
// RADIOLOGY & INTAGLIO LAB — Dual Wave 8 WebGL2 Forensic Authentication Game
// Bench 1: 60 keV Volumetric Beer-Lambert SDF X-Ray & Fluoroscopy P20 (550nm)
// Bench 2: Isotropic L2 Analytic TAM Copperplate Intaglio & 12-deg Raking Lamp
// ============================================================================
(() => {
  // Anomaly codes:
  // xrayAnomaly: 0 = Authentic hollow cortical relic, 1 = Modern steel bolt inside, 2 = Solid lead plug, 3 = Solid plaster fake (no marrow canal)
  // deedAnomaly: 0 = Authentic platemark + raised oil ink, 1 = Laser flat print (0 relief, moire), 2 = Missing platemark & plate tone
  const CASES = [
    {
      code: 'HỒ SƠ #01 · CỔ VẬT TRIỀU LÊ',
      title: 'HỘP XÁ LỢI NGÀ THẾ KỶ 17',
      desc: 'Cổ vật khai quật kèm chứng thư khắc đồng năm 1688. Kiểm tra lõi ngà qua X-Quang 60 keV và soi rãnh Platemark dưới đèn 12°.',
      xrayAnomaly: 0,
      deedAnomaly: 0,
      seed: 1.1,
      explain: 'NGUYÊN BẢN: Lõi xương/ngà có khoang tủy rỗng đúng chuẩn (viền chữ M sáng), chứng thư có Platemark vát cạnh và mực khắc dầu nổi sheen.'
    },
    {
      code: 'HỒ SƠ #02 · ĐẤU GIÁ HẢI NGOẠI',
      title: 'TƯỢNG NGÀ KHẮC CỔ ĐIỂN',
      desc: 'Người bán cam kết tượng nguyên khối thế kỷ 18. Hãy xoay góc tia X kiểm tra xem có trục kim loại hiện đại gia cố bên trong hay không.',
      xrayAnomaly: 1,
      deedAnomaly: 0,
      seed: 2.3,
      explain: 'GIẢ MẠO (X-QUANG): Phát hiện thanh ốc vít thép hiện đại (μ = 2.6 cm⁻¹) bắt xuyên trục giữa thân ngà dưới tia X 60 keV!'
    },
    {
      code: 'HỒ SƠ #03 · KHO LƯU TRỮ NGÂN KHỐ',
      title: 'TỜ CÔNG TRÁI KHẮC ĐỒNG 1894',
      desc: 'Kèm hộp đựng cổ vật bằng xương chạm. X-Quang sơ bộ trông ổn — hãy chuyển sang Trạm [2] quét đèn 12° kiểm tra sống mực nổi Intaglio!',
      xrayAnomaly: 0,
      deedAnomaly: 1,
      seed: 3.7,
      explain: 'GIẢ MẠO (INTAGLIO): Chứng thư là bản in laser kỹ thuật số phẳng lì 0 µm, hoàn toàn mất độ bóng sheen của mực dầu nổi và xuất hiện nhiễu lưới!'
    },
    {
      code: 'HỒ SƠ #04 · CỔ VẬT TÀU ĐẮM',
      title: 'ỐNG CỐT ĐỒNG & HẢI ĐỒ CỔ',
      desc: 'Cổ vật trục vớt có trọng lượng nặng bất thường. Soi X-Quang 60 keV (hoặc bật P20) để kiểm tra khối cản tia đậm ở phần đáy.',
      xrayAnomaly: 2,
      deedAnomaly: 0,
      seed: 4.5,
      explain: 'GIẢ MẠO (X-QUANG): Khối nút chì đặc (μ = 3.2 cm⁻¹) cản gần như toàn bộ tia X được nhồi bên trong để làm nặng tay như đồ cổ thật!'
    },
    {
      code: 'HỒ SƠ #05 · SƯU TẦM TƯ NHÂN',
      title: 'DI VẬT XƯƠNG CHẠM & BẢN ĐỒ CỔ',
      desc: 'Kiểm tra kỹ độ truyền qua vùng lõi khoang tủy và cạnh lún Platemark của tờ bản đồ kèm theo.',
      xrayAnomaly: 0,
      deedAnomaly: 2,
      seed: 5.2,
      explain: 'GIẢ MẠO (INTAGLIO): Bản in thiếu hoàn toàn rãnh dập lún Platemark của bản đồng 20 tấn và không có lớp Plate Tone chà tay bên trong khung.'
    },
    {
      code: 'HỒ SƠ #06 · PHÒNG GIÁM ĐỊNH ĐẶC BIỆT',
      title: 'CẶP XƯƠNG ĐÔI NGHI LỄ CỔ',
      desc: 'Đồ đúc thạch cao hiện đại thường đặc ruột chứ không có khoang tủy rỗng. Hãy soi kỹ mặt cắt chữ M trên X-Quang!',
      xrayAnomaly: 3,
      deedAnomaly: 0,
      seed: 6.4,
      explain: 'GIẢ MẠO (X-QUANG): Mẫu vật đúc đặc ruột đồng nhất (không có hai thành vỏ chữ M của khoang tủy rỗng tự nhiên) — hàng đúc phục chế!'
    }
  ];

  const VERT = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const XRAY_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_p20;
  uniform int u_anomaly; // 0=Real, 1=Steel Bolt, 2=Lead Plug, 3=Solid Plaster Fake
  uniform float u_seed;

  const float MU_BONE = 0.6044;
  const float MU_SOFT = 0.2171;
  const float MU_MARROW = 0.1950;
  const float MU_AIR = 0.0002;

  float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
  }

  mat2 rot2(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  float sampleMu(vec3 p) {
    float ry = u_ptr.x * 1.45 + 0.22 * sin(u_time * 0.55 + u_seed);
    float rx = u_ptr.y * 0.8;
    p.xz = rot2(ry) * p.xz;
    p.yz = rot2(rx) * p.yz;

    // Outer sealed wooden/resin relic casket (low attenuation envelope)
    float dCase = sdCapsule(p, vec3(0.0, -4.8, 0.0), vec3(0.0, 4.8, 0.0), 3.35);

    // Pair of archaeological bone/ivory shafts
    vec3 p1 = p - vec3(-0.85, 0.0, 0.25);
    p1.xy = rot2(0.14) * p1.xy;
    float dB1Out = min(sdCapsule(p1, vec3(0.0, -4.4, 0.0), vec3(0.0, 4.4, 0.0), 1.18),
                       length(p1 - vec3(0.0, 4.0, 0.0)) - 1.45);
    float dB1Mar = sdCapsule(p1, vec3(0.0, -3.8, 0.0), vec3(0.0, 3.8, 0.0), 0.80);

    vec3 p2 = p - vec3(0.90, 0.0, -0.35);
    p2.xy = rot2(-0.22) * p2.xy;
    float dB2Out = min(sdCapsule(p2, vec3(0.0, -4.3, 0.0), vec3(0.0, 4.3, 0.0), 1.00),
                       length(p2 - vec3(0.0, -3.9, 0.0)) - 1.30);
    float dB2Mar = sdCapsule(p2, vec3(0.0, -3.7, 0.0), vec3(0.0, 3.7, 0.0), 0.66);

    float wCase = 1.0 - smoothstep(-0.08, 0.08, dCase);
    float wO1 = 1.0 - smoothstep(-0.04, 0.04, dB1Out);
    float wO2 = 1.0 - smoothstep(-0.04, 0.04, dB2Out);
    float wM1 = (u_anomaly == 3) ? 0.0 : (1.0 - smoothstep(-0.04, 0.04, dB1Mar));
    float wM2 = (u_anomaly == 3) ? 0.0 : (1.0 - smoothstep(-0.04, 0.04, dB2Mar));

    float wC1 = wO1 * (1.0 - wM1);
    float wC2 = wO2 * (1.0 - wM2);

    float mu = MU_AIR;
    mu = mix(mu, MU_SOFT * 0.85, wCase);
    mu = mix(mu, MU_MARROW, max(wM1, wM2));
    mu += (wC1 + wC2) * (MU_BONE - MU_SOFT * 0.45);

    // FORGERY 1: Modern threaded steel screw inside bone 1
    if (u_anomaly == 1) {
      float threadR = 0.28 + 0.05 * sin(p1.y * 18.0);
      float dScrew = sdCapsule(p1, vec3(0.0, -2.1, 0.0), vec3(0.0, 2.2, 0.0), threadR);
      float dHead = length(p1 - vec3(0.0, 2.35, 0.0)) - 0.56;
      float wMetal = 1.0 - smoothstep(-0.04, 0.04, min(dScrew, dHead));
      mu += wMetal * 2.55;
    }

    // FORGERY 2: Heavy solid lead counterweight plug hidden inside lower relic cavity
    if (u_anomaly == 2) {
      float dLead = length(p - vec3(0.15, -1.65, 0.0)) - 1.15;
      float wLead = 1.0 - smoothstep(-0.05, 0.05, dLead);
      mu += wLead * 3.10;
    }

    return max(mu, MU_AIR);
  }

  float gNoise(vec2 fc, float seed) {
    vec2 p = fc + vec2(seed * 137.3, seed * 293.7);
    float u1 = max(fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453), 1e-5);
    float u2 = fract(sin(dot(p, vec2(39.3468, 11.135))) * 43758.5453);
    return sqrt(-2.0 * log(u1)) * cos(6.2831853 * u2);
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 uv = (v_uv - 0.5) * asp;
    vec3 ro = vec3(uv.x * 11.2, uv.y * 11.2, -6.5);
    vec3 rd = normalize(vec3(uv.x * 0.07, uv.y * 0.07, 1.0));

    const int STEPS = 44;
    float tNear = 1.5, tFar = 11.5;
    float ds = (tFar - tNear) / float(STEPS);
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);

    float tau = 0.0;
    for (int i = 0; i < STEPS; i++) {
      float t = tNear + (float(i) + jitter) * ds;
      tau += sampleMu(ro + rd * t) * ds;
    }
    float trans = exp(-tau);

    float dose = (u_p20 == 1) ? 460.0 : 4000.0;
    float tSeed = (u_p20 == 1) ? floor(u_time * 24.0) : 1.0;
    float noisyT = max(1e-4, trans + sqrt(max(trans, 1e-4) / dose) * gNoise(gl_FragCoord.xy, tSeed));

    float vig = 1.0 - 0.16 * dot(uv * 0.85, uv * 0.85);
    vec3 col;
    if (u_p20 == 0) {
      float logE = log(noisyT) / log(10.0);
      float OD = 0.16 + (2.55 - 0.16) / (1.0 + exp(-2.55 * (logE - (-0.74))));
      float filmT = pow(10.0, -OD);
      col = vec3(0.76, 0.87, 1.00) * filmT * 1.48 * vig;
    } else {
      float mask = 1.0 - smoothstep(0.46, 0.495, length(uv));
      col = vec3(0.357, 1.000, 0.025) * clamp(pow(noisyT, 0.82) * 1.25, 0.0, 1.35) * mask;
    }
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    outColor = vec4(col, 1.0);
  }`;

  const INTAGLIO_FRAG = `#version 300 es
  precision highp float;
  precision highp int;
  in vec2 v_uv;
  out vec4 outColor;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_ptr;
  uniform int u_anomaly; // 0=Real Copperplate, 1=Flat Laser Forgery, 2=Missing Platemark
  uniform float u_seed;

  const float PI = 3.14159265359;

  float analyticHatch(float phase, float width) {
    float w = clamp(width, 0.0, 0.96);
    float fw = max(length(vec2(dFdx(phase), dFdy(phase))), 1e-4);
    float p0 = phase - 0.5 * fw;
    float p1 = phase + 0.5 * fw;
    float i0 = w * floor(p0) + min(fract(p0), w);
    float i1 = w * floor(p1) + min(fract(p1), w);
    return clamp((i1 - i0) / fw, 0.0, 1.0);
  }

  float roughPaper(float NoL, float NoV, float sigma) {
    float A = 1.0 - 0.5 * (sigma * sigma) / (sigma * sigma + 0.33);
    return (NoL / PI) * (A + 0.18 * sigma * (1.0 - NoV));
  }

  void main() {
    vec2 asp = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 p = (v_uv - 0.5) * asp;

    vec2 qPlate = abs(v_uv - 0.5) - vec2(0.41, 0.39);
    float dPlate = length(max(qPlate, 0.0)) + min(max(qPlate.x, qPlate.y), 0.0);
    float insidePlate = (u_anomaly == 2) ? 1.0 : (1.0 - smoothstep(-0.004, 0.004, dPlate));
    float hPlate = (u_anomaly == 2) ? 0.0 : -(1.0 - smoothstep(-0.006, 0.014, dPlate));

    // Medallion + Imperial Seal Rose motif
    vec2 sp = p - vec2(-0.22, 0.0);
    float rSph = length(sp);
    float inSph = 1.0 - smoothstep(0.27, 0.28, rSph);
    vec3 sphN = vec3(sp / 0.28, sqrt(max(0.0, 1.0 - dot(sp / 0.28, sp / 0.28))));
    float sphTone = clamp(dot(sphN, normalize(vec3(-0.45, 0.55, 0.68))) * 0.78 + 0.22, 0.0, 1.0);

    vec2 cp = p - vec2(0.32, 0.0);
    float cr = length(cp);
    float ca = atan(cp.y, cp.x);
    float starR = 0.21 * (0.45 + 0.55 * pow(abs(cos(ca * 4.0 + u_seed)), 0.45));
    float inStar = 1.0 - smoothstep(starR - 0.006, starR + 0.006, cr);
    float starShade = mix(0.22, 0.76, step(0.0, sin(ca * 8.0)));
    float ringLine = 1.0 - smoothstep(0.004, 0.009, abs(cr - 0.24));

    float borderBand = smoothstep(-0.048, -0.025, dPlate) * insidePlate;
    float guilloche = 0.5 + 0.5 * sin((p.x * 26.0 + p.y * 26.0) + 2.0 * sin(p.x * 15.0 - p.y * 15.0));

    float tone = 0.89;
    tone = mix(tone, 0.75, borderBand * guilloche * 0.65);
    tone = mix(tone, sphTone, inSph);
    tone = mix(tone, starShade, inStar);
    tone = mix(tone, 0.12, ringLine);

    float darkness = (1.0 - tone) * insidePlate;
    float freq = 92.0;
    float creep = 0.016 * sin(v_uv.x * 200.0 + sin(v_uv.y * 150.0));
    float h1 = analyticHatch((p.y + inSph * 0.20 * sphN.z) * freq + creep, smoothstep(0.05, 0.85, darkness) * 0.58);
    vec2 p2 = vec2(0.788 * p.x - 0.616 * p.y, 0.616 * p.x + 0.788 * p.y);
    float h2 = analyticHatch(p2.x * freq * 1.04 + creep, smoothstep(0.30, 0.92, darkness) * 0.46);
    vec2 p3 = vec2(0.829 * p.x + 0.559 * p.y, -0.559 * p.x + 0.829 * p.y);
    float h3 = analyticHatch(p3.x * freq * 1.12, smoothstep(0.60, 1.00, darkness) * 0.40);

    float inkCov = clamp(1.0 - (1.0 - h1) * (1.0 - h2) * (1.0 - h3), 0.0, 1.0) * insidePlate;
    float inkRelief = (u_anomaly == 1) ? 0.0 : clamp(h1 * 0.65 + h2 * 0.35 + h3 * 0.25, 0.0, 1.0) * insidePlate;

    // Laser forgery injects flat mechanical dot grid & zero relief
    if (u_anomaly == 1) {
      float dotGrid = step(0.45, fract(p.x * 95.0) * fract(p.y * 95.0) + darkness * 0.7);
      inkCov = clamp(darkness * 0.9 + dotGrid * darkness * 0.35, 0.0, 1.0);
    }

    float cotton = fract(sin(dot(floor(v_uv * 480.0), vec2(127.1, 311.7))) * 43758.5453);
    float totalH = hPlate * 0.0048 + inkRelief * 0.0022 + cotton * 0.00022;
    vec3 N = normalize(vec3(-dFdx(totalH) * 74.0, -dFdy(totalH) * 74.0, 1.0));

    // Draggable 12-degree raking studio lamp!
    vec3 V = normalize(vec3(0.0, 0.0, 1.0));
    vec3 L = normalize(vec3(u_ptr.x * 1.35 + 0.25 * cos(u_time * 0.4), u_ptr.y * 1.15 + 0.2, 0.34));
    vec3 H = normalize(V + L);

    float NoL = max(dot(N, L), 0.0);
    float NoV = max(dot(N, V), 1e-4);
    float NoH = max(dot(N, H), 0.0);

    vec3 paperCol = (u_anomaly == 1) ? vec3(0.92, 0.91, 0.89) : vec3(0.84, 0.76, 0.59);
    vec3 inkCol = vec3(0.020, 0.017, 0.014);
    float ptStr = (u_anomaly == 2 || u_anomaly == 1) ? 0.0 : 0.65;
    vec3 tonedPaper = mix(paperCol, mix(paperCol, inkCol, 0.16 * ptStr), insidePlate);
    vec3 albedo = mix(tonedPaper, inkCol, inkCov);

    float diff = roughPaper(NoL, NoV, mix(0.76, 0.25, inkCov));
    float aInk = 0.24;
    float dDen = NoH * NoH * (aInk * aInk - 1.0) + 1.0;
    float D_ink = (aInk * aInk) / (PI * dDen * dDen + 1e-6);
    float specInk = (u_anomaly == 1) ? 0.0 : (inkCov * 0.075 * D_ink * 0.25 / max(NoV * max(NoL, 0.05), 0.09));

    float plateAO = (u_anomaly == 2) ? 1.0 : (1.0 - 0.20 * (1.0 - smoothstep(0.0, 0.018, abs(hPlate + 0.5))));
    vec3 col = (albedo * (diff * 2.5 + 0.32) + vec3(specInk) * 2.0) * plateAO;
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
    outColor = vec4(col, 1.0);
  }`;

  let caseIdx = 0;
  let endlessMode = false;
  let activeCase = CASES[0];
  let bench = 0; // 0 = X-Ray, 1 = Intaglio
  let p20Mode = 0;
  let ptrX = 0, ptrY = 0;
  let inspectedXray = false;
  let inspectedDeed = false;
  let resolved = false;
  let score = 0;
  let streak = 0;

  function makeEndlessCase(n) {
    const isReal = Math.random() < 0.38;
    let xa = 0, da = 0;
    if (!isReal) {
      if (Math.random() < 0.58) xa = 1 + Math.floor(Math.random() * 3);
      else da = 1 + Math.floor(Math.random() * 2);
    }
    const explains = {
      '0_0': 'NGUYÊN BẢN: Cả ảnh X-Quang 60 keV lẫn chứng thư khắc đồng đều đạt chuẩn lịch sử.',
      '1_0': 'GIẢ MẠO (X-QUANG): Phát hiện trục vít thép hiện đại cản tia mạnh bên trong!',
      '2_0': 'GIẢ MẠO (X-QUANG): Phát hiện khối chì đặc nhồi đáy tăng trọng lượng giả!',
      '3_0': 'GIẢ MẠO (X-QUANG): Mẫu vật đúc đặc ruột thiếu khoang tủy rỗng chữ M!',
      '0_1': 'GIẢ MẠO (INTAGLIO): Chứng thư in laser phẳng 0 µm, mất hoàn toàn ánh sheen mực nổi!',
      '0_2': 'GIẢ MẠO (INTAGLIO): Thiếu khung dập lún Platemark và lớp mực nền Plate Tone!'
    };
    return {
      code: `CA TRỰC VÔ TẬN #${String(n).padStart(2, '0')}`,
      title: `CỔ VẬT KIỂM ĐỊNH KHO #${100 + n}`,
      desc: 'Kiểm định ngẫu nhiên: soi kỹ cả 2 trạm X-Quang 60 keV và Đèn nghiêng Intaglio 12° trước khi ra quyết định.',
      xrayAnomaly: xa,
      deedAnomaly: da,
      seed: n * 1.37,
      explain: explains[`${xa}_${da}`]
    };
  }

  function syncChecks() {
    const cx = document.getElementById('rl-chk-xray');
    const ci = document.getElementById('rl-chk-intaglio');
    if (cx) {
      cx.classList.toggle('done', inspectedXray);
      cx.innerHTML = `<span>${inspectedXray ? '✓' : '○'}</span> Trạm 1: Đã soi X-Quang 60 keV`;
    }
    if (ci) {
      ci.classList.toggle('done', inspectedDeed);
      ci.innerHTML = `<span>${inspectedDeed ? '✓' : '○'}</span> Trạm 2: Đã soi Chứng thư Intaglio`;
    }
  }

  function syncBenchUI() {
    document.querySelectorAll('.bench-btn').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.bench) === bench));
    const subBtn = document.getElementById('rl-submode-btn');
    const hl = document.getElementById('rl-hud-left');
    const hr = document.getElementById('rl-hud-right');
    if (bench === 0) {
      inspectedXray = true;
      if (subBtn) {
        subBtn.style.display = 'inline-flex';
        subBtn.textContent = p20Mode ? 'Chế độ X-Quang: Fluoroscopy P20 550nm [F]' : 'Chế độ X-Quang: Phim Xanh Lam H&D [F]';
      }
      if (hl) hl.textContent = 'X-RAY 60 keV · DI CHUỘT XOAY CỔ VẬT';
      if (hr) hr.textContent = p20Mode ? 'FLUOROSCOPY P20 (550nm)' : 'BLUE-BASE FILM (H&D)';
    } else {
      inspectedDeed = true;
      if (subBtn) subBtn.style.display = 'none';
      if (hl) hl.textContent = 'INTAGLIO L₂ TAM · RÊ ĐÈN 12° SOI MỰC NỔI';
      if (hr) hr.textContent = 'RAKING LAMP 12° · PLATEMARK';
    }
    syncChecks();
  }

  function loadCase(idx) {
    caseIdx = idx;
    activeCase = endlessMode ? makeEndlessCase(idx + 1) : CASES[idx % CASES.length];
    resolved = false;
    inspectedXray = false;
    inspectedDeed = false;
    bench = 0;

    document.getElementById('rl-case-num').textContent = endlessMode ? `#${idx + 1}` : `${idx + 1}/${CASES.length}`;
    document.getElementById('rl-case-code').textContent = activeCase.code;
    document.getElementById('rl-case-title').textContent = activeCase.title;
    document.getElementById('rl-case-desc').textContent = activeCase.desc;
    document.getElementById('rl-result-overlay')?.classList.add('hidden');
    document.getElementById('rl-next-btn').style.display = 'none';
    document.getElementById('rl-auth-btn').disabled = false;
    document.getElementById('rl-fake-btn').disabled = false;
    document.getElementById('rl-msg').textContent = 'Soi Trạm [1] X-Quang 60 keV và Trạm [2] Đèn Intaglio 12° rồi bấm [A] Chứng nhận thật hoặc [D] Tịch thu giả.';
    syncBenchUI();
    window.LabFoley?.xrayPulse();
  }

  function judge(claimAuthentic) {
    if (resolved) return;
    resolved = true;
    const isActuallyAuthentic = activeCase.xrayAnomaly === 0 && activeCase.deedAnomaly === 0;
    const ok = claimAuthentic === isActuallyAuthentic;
    if (ok) {
      streak += 1;
      score += 100 + streak * 25;
    } else {
      streak = 0;
      score = Math.max(0, score - 50);
    }
    document.getElementById('rl-streak').textContent = String(streak);
    document.getElementById('rl-score').textContent = String(score);
    document.getElementById('rl-auth-btn').disabled = true;
    document.getElementById('rl-fake-btn').disabled = true;

    const stamp = document.getElementById('rl-result-stamp');
    stamp.textContent = ok ? 'CHÍNH XÁC' : 'SAI LỆCH';
    stamp.classList.toggle('is-wrong', !ok);
    document.getElementById('rl-result-title').textContent = ok
      ? `CHUẨN PHÁP Y! (+${100 + streak * 25} điểm · Chuỗi ${streak})`
      : 'PHÁN QUYẾT NHẦM LẪN (-50 điểm)';
    document.getElementById('rl-result-detail').textContent = activeCase.explain;
    document.getElementById('rl-result-overlay')?.classList.remove('hidden');

    const nextBtn = document.getElementById('rl-next-btn');
    nextBtn.style.display = 'inline-flex';
    nextBtn.textContent = (!endlessMode && caseIdx >= CASES.length - 1) ? 'CHƠI LẠI TỪ ĐẦU ↻' : 'HỒ SƠ TIẾP →';
    document.getElementById('rl-msg').textContent = activeCase.explain;
    window.LabFoley?.verdict(ok);
  }

  function init() {
    const canvas = document.getElementById('rl-canvas');
    const vp = document.getElementById('rl-viewport');
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error('RadiologyLab shader error:', gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const makeProg = (fragSrc) => {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fragSrc));
      gl.linkProgram(p);
      return p;
    };

    const progX = makeProg(XRAY_FRAG);
    const progI = makeProg(INTAGLIO_FRAG);

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const bindQuad = (p) => {
      const loc = gl.getAttribLocation(p, 'a_pos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    };

    vp.addEventListener('pointermove', (e) => {
      const r = vp.getBoundingClientRect();
      ptrX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 1.7;
      ptrY = -((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 1.5;
    });
    vp.addEventListener('pointerleave', () => { ptrX = 0; ptrY = 0; });

    document.querySelectorAll('.bench-btn').forEach((b) => {
      b.addEventListener('click', () => {
        bench = Number(b.dataset.bench);
        syncBenchUI();
        window.LabFoley?.switchClick(bench === 1);
      });
    });

    document.getElementById('rl-submode-btn')?.addEventListener('click', () => {
      p20Mode = 1 - p20Mode;
      syncBenchUI();
      window.LabFoley?.switchClick(p20Mode === 1);
    });

    document.getElementById('rl-auth-btn')?.addEventListener('click', () => judge(true));
    document.getElementById('rl-fake-btn')?.addEventListener('click', () => judge(false));
    document.getElementById('rl-next-btn')?.addEventListener('click', () => {
      loadCase(endlessMode ? caseIdx + 1 : (caseIdx + 1) % CASES.length);
    });

    document.getElementById('rl-mode-btn')?.addEventListener('click', (e) => {
      endlessMode = !endlessMode;
      e.currentTarget.textContent = endlessMode ? 'CA VÔ TẬN ∞' : 'CA CHUẨN (6)';
      score = 0;
      streak = 0;
      document.getElementById('rl-streak').textContent = '0';
      document.getElementById('rl-score').textContent = '0';
      loadCase(0);
    });

    document.getElementById('rl-mute-btn')?.addEventListener('click', (e) => {
      const on = window.LabFoley?.toggleMute();
      e.currentTarget.textContent = on ? 'SFX: BẬT' : 'SFX: TẮT';
    });

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (k === '1') { bench = 0; syncBenchUI(); window.LabFoley?.switchClick(false); }
      else if (k === '2') { bench = 1; syncBenchUI(); window.LabFoley?.switchClick(true); }
      else if (k === 'f' && bench === 0) { p20Mode = 1 - p20Mode; syncBenchUI(); window.LabFoley?.switchClick(true); }
      else if (k === 'a') judge(true);
      else if (k === 'd') judge(false);
      else if (k === 'enter' && resolved) loadCase(endlessMode ? caseIdx + 1 : (caseIdx + 1) % CASES.length);
    });

    if (window.self !== window.top) {
      const back = document.getElementById('rl-back-vault');
      if (back) back.style.display = 'none';
    }

    loadCase(0);

    const t0 = performance.now();
    function loop(now) {
      const sec = (now - t0) * 0.001;
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (bench === 0) {
        gl.useProgram(progX);
        bindQuad(progX);
        gl.uniform1f(gl.getUniformLocation(progX, 'u_time'), sec);
        gl.uniform2f(gl.getUniformLocation(progX, 'u_res'), canvas.width, canvas.height);
        gl.uniform2f(gl.getUniformLocation(progX, 'u_ptr'), ptrX, ptrY);
        gl.uniform1i(gl.getUniformLocation(progX, 'u_p20'), p20Mode);
        gl.uniform1i(gl.getUniformLocation(progX, 'u_anomaly'), activeCase.xrayAnomaly);
        gl.uniform1f(gl.getUniformLocation(progX, 'u_seed'), activeCase.seed);
      } else {
        gl.useProgram(progI);
        bindQuad(progI);
        gl.uniform1f(gl.getUniformLocation(progI, 'u_time'), sec);
        gl.uniform2f(gl.getUniformLocation(progI, 'u_res'), canvas.width, canvas.height);
        gl.uniform2f(gl.getUniformLocation(progI, 'u_ptr'), ptrX, ptrY);
        gl.uniform1i(gl.getUniformLocation(progI, 'u_anomaly'), activeCase.deedAnomaly);
        gl.uniform1f(gl.getUniformLocation(progI, 'u_seed'), activeCase.seed);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
