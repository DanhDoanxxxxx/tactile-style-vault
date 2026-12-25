// ============================================================================
// ABYSSAL P7 v2.0 — Submarine Simulation, Roguelite Upgrades, Boss EMP & Codex
//   • 3 Escalating Hadal Trench Sectors (1,450m -> 2,680m -> 3,920m)
//   • Between-Sector Upgrade Bay: Stealth Prop / Optical Extractor / Titan Armor
//   • Sector 3 Apex Boss (ABYSSAL QUEEN): EMP Bio-Discharge scrambles sensors;
//     bait her with a Thermal Flare [F] into a 380C Hydrothermal Vent to STUN!
//   • Diegetic Mini-Map Echo Memory + Unlockable Deep-Sea Expedition Codex Logs
// ============================================================================
window.Abyssal = window.Abyssal || {};

window.Abyssal.World = (() => {
  const ARENA_W = 1920;
  const ARENA_H = 1200;

  const SECTORS = [
    { num: 1, name: 'BATHYPELAGIC SHELF', depthM: 1450, relics: 4, leviathans: 2, vents: 5, rocks: 14, hasBoss: false },
    { num: 2, name: 'ABYSSAL RIFT',       depthM: 2680, relics: 5, leviathans: 3, vents: 8, rocks: 18, hasBoss: false },
    { num: 3, name: 'HADAL TRENCH CORE',  depthM: 3920, relics: 6, leviathans: 2, vents: 10, rocks: 20, hasBoss: true }
  ];

  const UPGRADES = [
    {
      id: 'stealth',
      code: 'STEALTH',
      icon: '🔇',
      title: 'Chân Vịt Tàng Hình',
      desc: 'Giảm -42% tiếng ồn động cơ, tăng +18% tốc độ lặn & vá +1 giáp.'
    },
    {
      id: 'extractor',
      code: 'EXTRACT+',
      icon: '⚡',
      title: 'Tia Trích Xuất Quang Học',
      desc: 'Trích xuất Lõi nhanh +60%, tầm hút +35%, hồi Ping nhanh & vá +1 giáp.'
    },
    {
      id: 'armor',
      code: 'TITAN',
      icon: '🛡️',
      title: 'Giáp Titan & Kho Pháo',
      desc: 'Tăng giáp tối đa lên 4/4 (vá đầy!), thêm +3 Pháo Nhiệt cháy lâu +40%.'
    }
  ];

  const CODEX_LOGS = [
    'LOG #01 [1450m]: Tín hiệu 478nm từ trầm tích cổ — cấu trúc tinh thể còn sống.',
    'LOG #02 [1450m]: Ghi nhận sóng phản hồi Sonar đa đường quanh rặng bazan.',
    'LOG #03 [1450m]: Sinh vật săn mồi tầng này mù hoàn toàn nhưng cực nhạy tiếng ồn.',
    'LOG #04 [1450m]: Đủ mẫu tầng 1! Mở khóa khoang nâng cấp tàu MK-VII.',
    'LOG #05 [2680m]: Nhiệt độ khe nứt đạt 380°C — vô hình trước Sonar, chỉ hiện trên FLIR.',
    'LOG #06 [2680m]: Pháo nhiệt 600°C đánh lừa hoàn toàn cơ quan cảm nhiệt của Leviathan.',
    'LOG #07 [2680m]: Nồng độ Coelenterazine tăng gấp 4 lần gần miệng thủy nhiệt.',
    'LOG #08 [2680m]: Cảm biến ghi nhận tiếng gầm tần số hạ âm vọng lên từ vực 3.900m.',
    'LOG #09 [2680m]: Đủ mẫu tầng 2! Chuẩn bị chạm đáy Hadal Trench Core.',
    'LOG #10 [3920m]: CẢNH BÁO — Cá thể đầu đàn ABYSSAL QUEEN xuất hiện trên radar!',
    'LOG #11 [3920m]: Con đầu đàn phát xung EMP sinh học làm nhiễu toàn bộ ống kính!',
    'LOG #12 [3920m]: Mẹo sinh tồn: Dụ Queen vào miệng núi lửa 380°C bằng Pháo Nhiệt để làm CHOÁNG!',
    'LOG #13 [3920m]: Màn trập NUC [N] giúp khử nhanh nhiễu sau mỗi đợt xung EMP.',
    'LOG #14 [3920m]: Chỉ còn 1 lõi cuối cùng để hoàn tất hồ sơ đáy đại dương!',
    'LOG #15 [3920m]: TOÀN BỘ MẪU VẬT VỰC HADAL ĐÃ ĐƯỢC THU THẬP AN TOÀN!'
  ];

  const state = {
    phase: 'title',       // 'title' | 'playing' | 'sector_clear' | 'victory' | 'gameover'
    sensor: 0,            // 0 = SONAR P7, 1 = FLIR LWIR, 2 = BIOLUM OPTICS
    sectorIdx: 0,
    score: 0,
    bestScore: 0,
    time: 0,
    hitStop: 0,
    shake: 0,
    nucTime: 0,
    nucFreeze: 0,
    empGlitch: 0,         // 0..1 Boss EMP distortion on WebGL2 viewport!
    pingMemory: 0,        // 0..1 Mini-map radar persistence after Active Ping
    alertMsg: '',
    alertTimer: 0,
    codexIndex: 0,
    latestLog: 'CHỜ TÍN HIỆU TỪ LÕI PHÁT QUANG ĐẦU TIÊN...',
    upgrades: { stealth: false, extractor: false, armor: false },

    sub: {
      x: ARENA_W * 0.5,
      y: ARENA_H * 0.5,
      vx: 0,
      vy: 0,
      angle: 0,
      r: 18,
      hull: 3,
      maxHull: 3,
      invuln: 0,
      noise: 0.08,
      pingCd: 0,
      flareCd: 0,
      flaresLeft: 3,
      harvestId: null,
      harvestProg: 0
    },

    cam: { x: ARENA_W * 0.5, y: ARENA_H * 0.5, vx: 0, vy: 0 },

    rocks: [],
    vents: [],
    relics: [],
    leviathans: [],
    jellies: [],
    flares: [],
    pings: []
  };

  function loadBest() {
    try {
      const n = Number(localStorage.getItem('abyssal_p7_best_v2') || localStorage.getItem('abyssal_p7_best_v1') || '0');
      state.bestScore = Number.isFinite(n) ? n : 0;
    } catch (_) {}
  }

  function saveBest() {
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      try { localStorage.setItem('abyssal_p7_best_v2', String(state.bestScore)); } catch (_) {}
    }
  }

  function notify(msg, duration = 2.6) {
    state.alertMsg = msg;
    state.alertTimer = duration;
  }

  function randRange(a, b) { return a + Math.random() * (b - a); }
  function farFromCenter(x, y, minDist) { return Math.hypot(x - ARENA_W * 0.5, y - ARENA_H * 0.5) > minDist; }

  function generateSector(idx) {
    const cfg = SECTORS[Math.min(idx, SECTORS.length - 1)];
    state.sectorIdx = idx;
    state.sub.x = ARENA_W * 0.5;
    state.sub.y = ARENA_H * 0.5;
    state.sub.vx = 0;
    state.sub.vy = 0;
    state.sub.invuln = 1.6;
    state.sub.noise = 0.06;
    state.sub.flaresLeft = Math.max(state.sub.flaresLeft, 3 + idx + (state.upgrades.armor ? 2 : 0));
    state.sub.harvestId = null;
    state.sub.harvestProg = 0;
    state.cam.x = state.sub.x;
    state.cam.y = state.sub.y;
    state.cam.vx = 0;
    state.cam.vy = 0;
    state.empGlitch = 0;
    state.pingMemory = 1.0;
    state.flares = [];
    state.pings = [];

    // 1. Basalt trench rocks
    state.rocks = [];
    for (let i = 0; i < cfg.rocks; i++) {
      let x = 0, y = 0, r = 0, tries = 0;
      do {
        x = randRange(120, ARENA_W - 120);
        y = randRange(120, ARENA_H - 120);
        r = randRange(36, 74);
        tries++;
      } while (!farFromCenter(x, y, 220) && tries < 30);
      const pts = [];
      for (let k = 0; k < 8; k++) pts.push(r * randRange(0.76, 1.15));
      state.rocks.push({ x, y, r, pts, rot: Math.random() * Math.PI * 2 });
    }

    // 2. 380C Hydrothermal Vents
    state.vents = [];
    for (let i = 0; i < cfg.vents; i++) {
      let x = 0, y = 0, tries = 0;
      do {
        x = randRange(150, ARENA_W - 150);
        y = randRange(150, ARENA_H - 150);
        tries++;
      } while (!farFromCenter(x, y, 235) && tries < 30);
      state.vents.push({ x, y, r: randRange(46, 66), phase: Math.random() * Math.PI * 2, pulseSpeed: randRange(1.2, 2.2) });
    }

    // 3. Bioluminescent Relic Cores
    state.relics = [];
    for (let i = 0; i < cfg.relics; i++) {
      let x = 0, y = 0, tries = 0;
      do {
        const ang = (i / cfg.relics) * Math.PI * 2 + randRange(-0.35, 0.35);
        const dist = randRange(320, 680);
        x = Math.max(140, Math.min(ARENA_W - 140, ARENA_W * 0.5 + Math.cos(ang) * dist));
        y = Math.max(130, Math.min(ARENA_H - 130, ARENA_H * 0.5 + Math.sin(ang) * dist * 0.68));
        tries++;
      } while (
        tries < 25 &&
        (state.rocks.some((rk) => Math.hypot(rk.x - x, rk.y - y) < rk.r + 50) ||
         state.vents.some((v) => Math.hypot(v.x - x, v.y - y) < v.r + 45))
      );
      state.relics.push({ id: 'rel_' + idx + '_' + i, x, y, r: 18, collected: false, pulse: Math.random() * Math.PI * 2 });
    }

    // 4. Leviathans + Sector 3 Apex Boss (ABYSSAL QUEEN!)
    state.leviathans = [];
    for (let i = 0; i < cfg.leviathans; i++) {
      const ang = (i / cfg.leviathans) * Math.PI * 2 + 0.7;
      const x = Math.max(140, Math.min(ARENA_W - 140, ARENA_W * 0.5 + Math.cos(ang) * 560));
      const y = Math.max(140, Math.min(ARENA_H - 140, ARENA_H * 0.5 + Math.sin(ang) * 380));
      state.leviathans.push({
        isBoss: false,
        x, y, vx: 0, vy: 0,
        angle: Math.random() * Math.PI * 2,
        r: 26,
        segments: 6,
        state: 'patrol',
        targetX: x, targetY: y,
        alertTimer: 0,
        stunTimer: 0,
        empCd: 99,
        empCharge: 0,
        tailPhase: Math.random() * Math.PI * 2,
        patrolTimer: randRange(1.5, 4.0)
      });
    }

    if (cfg.hasBoss) {
      state.leviathans.push({
        isBoss: true,
        x: ARENA_W * 0.5 + 540,
        y: ARENA_H * 0.5 - 240,
        vx: 0, vy: 0,
        angle: Math.PI,
        r: 40,
        segments: 11,
        state: 'patrol',
        targetX: ARENA_W * 0.5,
        targetY: ARENA_H * 0.5,
        alertTimer: 0,
        stunTimer: 0,
        empCd: 6.5,
        empCharge: 0,
        tailPhase: 0,
        patrolTimer: 2.0
      });
    }

    // 5. Bioluminescent Jellyfish swarm
    state.jellies = [];
    for (let i = 0; i < 18; i++) {
      state.jellies.push({
        x: randRange(80, ARENA_W - 80),
        y: randRange(80, ARENA_H - 80),
        r: randRange(12, 22),
        phase: Math.random() * Math.PI * 2,
        vx: randRange(-10, 10),
        vy: randRange(-14, -4),
        isGfp: Math.random() > 0.55
      });
    }

    notify(
      cfg.hasBoss
        ? `⚠ TẦNG 3: HADAL CORE (${cfg.depthM}m) — BOSS ABYSSAL QUEEN XUẤT HIỆN! Dụ vào núi lửa bằng Pháo [F]!`
        : `TẦNG ${cfg.num}: ${cfg.name} · ĐỘ SÂU ${cfg.depthM}m · THU THẬP ${cfg.relics} LÕI PHÁT QUANG`,
      4.0
    );
  }

  function startNewGame() {
    loadBest();
    state.score = 0;
    state.codexIndex = 0;
    state.latestLog = 'KHỞI ĐỘNG HỆ THỐNG GHI ÂM VỰC THẲM...';
    state.upgrades = { stealth: false, extractor: false, armor: false };
    state.sub.maxHull = 3;
    state.sub.hull = 3;
    state.sub.flaresLeft = 3;
    state.sensor = 0;
    state.nucTime = state.time;
    state.nucFreeze = 0;
    state.empGlitch = 0;
    state.phase = 'playing';
    generateSector(0);
    window.Abyssal.Audio?.startAmbience();
    window.Abyssal.Audio?.playSonarPing();
    triggerActivePing(true);
  }

  function applyUpgradeAndDescend(upgradeId) {
    if (upgradeId === 'stealth') {
      state.upgrades.stealth = true;
      state.sub.hull = Math.min(state.sub.maxHull, state.sub.hull + 1);
    } else if (upgradeId === 'extractor') {
      state.upgrades.extractor = true;
      state.sub.hull = Math.min(state.sub.maxHull, state.sub.hull + 1);
    } else if (upgradeId === 'armor') {
      state.upgrades.armor = true;
      state.sub.maxHull = 4;
      state.sub.hull = 4;
      state.sub.flaresLeft += 3;
    }
    window.Abyssal.Audio?.playUpgradeInstall();
    nextSector();
  }

  function nextSector() {
    if (state.sectorIdx + 1 >= SECTORS.length) {
      state.phase = 'victory';
      saveBest();
      return;
    }
    state.phase = 'playing';
    generateSector(state.sectorIdx + 1);
    window.Abyssal.Audio?.playSonarPing();
    triggerActivePing(true);
  }

  function setSensor(mode) {
    if (state.sensor === mode) return;
    state.sensor = mode;
    window.Abyssal.Audio?.playSwitch(0.92 + mode * 0.14);
    const names = [
      'CHẾ ĐỘ [1] SONAR P7 — Quét đá ngầm & Lõi (SPACE để Ping toàn bản đồ)',
      'CHẾ ĐỘ [2] FLIR LWIR 8–14µm — Hiện miệng núi lửa 380°C & Boss nóng',
      'CHẾ ĐỘ [3] BIOLUM OPTICS — Trích xuất Lõi phát quang nhanh ×2'
    ];
    notify(names[mode], 2.4);
  }

  function triggerActivePing(silentStart = false) {
    if (state.phase !== 'playing') return;
    if (!silentStart && state.sub.pingCd > 0) return;
    state.sub.pingCd = state.upgrades.extractor ? 1.65 : 2.6;
    state.pingMemory = 1.0;
    state.pings.push({ x: state.sub.x, y: state.sub.y, r: 22, maxR: 780, life: 1.0 });
    if (!silentStart) {
      const noiseAdd = state.upgrades.stealth ? 0.36 : 0.65;
      state.sub.noise = Math.min(1.0, state.sub.noise + noiseAdd);
      window.Abyssal.Audio?.playSonarPing();
      let alerted = false;
      state.leviathans.forEach((lev) => {
        if (lev.stunTimer > 0 || lev.state === 'lured') return;
        const range = state.upgrades.stealth ? 450 : 640;
        if (Math.hypot(lev.x - state.sub.x, lev.y - state.sub.y) < range) {
          lev.state = 'hunt';
          lev.targetX = state.sub.x;
          lev.targetY = state.sub.y;
          lev.alertTimer = 5.5;
          alerted = true;
        }
      });
      if (alerted) {
        window.Abyssal.Audio?.playLeviathanAlert();
        notify('⚠ SÓNG SONAR ĐÃ THU HÚT QUÁI BIỂN! (Bấm F thả Pháo Nhiệt)', 2.8);
      }
    }
  }

  function launchThermalFlare() {
    if (state.phase !== 'playing') return;
    if (state.sub.flareCd > 0 || state.sub.flaresLeft <= 0) {
      notify(state.sub.flaresLeft <= 0 ? 'HẾT PHÁO NHIỆT MỒI NHỬ!' : 'ĐANG NẠP ỐNG PHÓNG PHÁO NHIỆT...', 1.4);
      return;
    }
    state.sub.flareCd = 2.0;
    state.sub.flaresLeft -= 1;
    const ejectAngle = state.sub.angle + Math.PI;
    state.flares.push({
      x: state.sub.x + Math.cos(ejectAngle) * 20,
      y: state.sub.y + Math.sin(ejectAngle) * 20,
      vx: Math.cos(ejectAngle) * 145,
      vy: Math.sin(ejectAngle) * 145,
      life: state.upgrades.armor ? 10.5 : 7.5
    });
    window.Abyssal.Audio?.playFlareLaunch();
    notify(`🔥 ĐÃ THẢ PHÁO NHIỆT (Còn ${state.sub.flaresLeft}) — Dụ quái / Boss vào núi lửa 380°C!`, 2.4);
  }

  function triggerNucCalibration() {
    state.nucTime = state.time;
    state.nucFreeze = 1.0;
    // NUC Shutter also scrubs Boss EMP interference quickly!
    state.empGlitch = Math.max(0, state.empGlitch * 0.25);
    window.Abyssal.Audio?.playNucShutter();
    notify('📷 NUC SHUTTER 150ms — Đã xóa sạch nhiễu FLIR & phục hồi cảm biến!', 1.9);
  }

  function damageSub(reason) {
    if (state.sub.invuln > 0 || state.phase !== 'playing') return;
    state.sub.hull -= 1;
    state.sub.invuln = 1.8;
    state.hitStop = 0.065;
    state.shake = 16;
    window.Abyssal.Audio?.playHullHit();
    notify(`💥 ${reason} — VỎ TÀU CÒN ${state.sub.hull}/${state.sub.maxHull}!`, 2.8);
    if (state.sub.hull <= 0) {
      state.phase = 'gameover';
      saveBest();
    }
  }

  function update(dt, input) {
    state.time += dt;
    state.nucFreeze = Math.max(0, state.nucFreeze - dt * 6.5);
    state.empGlitch = Math.max(0, state.empGlitch - dt * 0.42);
    state.pingMemory = Math.max(0, state.pingMemory - dt * 0.26);
    if (state.alertTimer > 0) state.alertTimer = Math.max(0, state.alertTimer - dt);
    if (state.hitStop > 0) {
      state.hitStop = Math.max(0, state.hitStop - dt);
      return;
    }
    state.shake = Math.max(0, state.shake - dt * 34);

    for (const j of state.jellies) {
      j.phase += dt * 2.2;
      j.x += (j.vx + Math.sin(j.phase) * 8) * dt;
      j.y += (j.vy - Math.abs(Math.sin(j.phase)) * 6) * dt;
      if (j.y < 30) j.y = ARENA_H - 30;
      if (j.x < 30) j.x = ARENA_W - 30;
      if (j.x > ARENA_W - 30) j.x = 30;
    }

    if (state.phase !== 'playing') return;

    const sub = state.sub;
    sub.invuln = Math.max(0, sub.invuln - dt);
    sub.pingCd = Math.max(0, sub.pingCd - dt);
    sub.flareCd = Math.max(0, sub.flareCd - dt);

    // 1. Submarine Hydrodynamics
    let ax = input.mx, ay = input.my;
    const mag = Math.hypot(ax, ay);
    if (mag > 1) { ax /= mag; ay /= mag; }

    const thrust = state.upgrades.stealth ? 495 : 420;
    sub.vx += ax * thrust * dt;
    sub.vy += ay * thrust * dt;
    const drag = Math.exp(-dt * 2.35);
    sub.vx *= drag;
    sub.vy *= drag;
    sub.x = Math.max(42, Math.min(ARENA_W - 42, sub.x + sub.vx * dt));
    sub.y = Math.max(42, Math.min(ARENA_H - 42, sub.y + sub.vy * dt));

    const spd = Math.hypot(sub.vx, sub.vy);
    if (spd > 8) {
      const targetAng = Math.atan2(sub.vy, sub.vx);
      let diff = targetAng - sub.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      sub.angle += diff * Math.min(1, dt * 8.5);
    }

    const noiseScale = state.upgrades.stealth ? 0.58 : 1.0;
    const targetNoise = Math.min(1.0, 0.05 + (spd / 210) * 0.52 * noiseScale);
    sub.noise += (targetNoise - sub.noise) * Math.min(1, dt * (targetNoise > sub.noise ? 3.5 : 1.2));

    // 2. Rock Collisions
    for (const rk of state.rocks) {
      const dx = sub.x - rk.x, dy = sub.y - rk.y;
      const dist = Math.hypot(dx, dy) || 1;
      const minD = sub.r + rk.r * 0.88;
      if (dist < minD) {
        const nx = dx / dist, ny = dy / dist;
        sub.x = rk.x + nx * minD;
        sub.y = rk.y + ny * minD;
        if (spd > 140) damageSub('VA CHẠM ĐÁ NGẦM');
        sub.vx = nx * 70;
        sub.vy = ny * 70;
      }
    }

    // 3. Hydrothermal Vents
    for (const v of state.vents) {
      v.phase += dt * v.pulseSpeed;
      const effR = v.r * (0.85 + 0.18 * Math.sin(v.phase));
      if (Math.hypot(sub.x - v.x, sub.y - v.y) < effR) {
        damageSub('BỎNG NHIỆT MIỆNG NÚI LỬA 380°C (Dùng FLIR [2]!)');
      }
    }

    // 4. Active Pings
    for (let i = state.pings.length - 1; i >= 0; i--) {
      const pg = state.pings[i];
      pg.r += 490 * dt;
      pg.life = Math.max(0, 1 - pg.r / pg.maxR);
      if (pg.life <= 0) state.pings.splice(i, 1);
    }

    // 5. Thermal Flares
    for (let i = state.flares.length - 1; i >= 0; i--) {
      const fl = state.flares[i];
      fl.x = Math.max(40, Math.min(ARENA_W - 40, fl.x + fl.vx * dt));
      fl.y = Math.max(40, Math.min(ARENA_H - 40, fl.y + fl.vy * dt));
      fl.vx *= Math.exp(-dt * 1.8);
      fl.vy *= Math.exp(-dt * 1.8);
      fl.life -= dt;
      if (fl.life <= 0) state.flares.splice(i, 1);
    }

    // 6. Bioluminescent Relic Harvesting
    const harvestRange = state.upgrades.extractor ? 120 : 88;
    let activeRel = null;
    for (const rel of state.relics) {
      rel.pulse += dt * 3.0;
      if (rel.collected) continue;
      if (Math.hypot(sub.x - rel.x, sub.y - rel.y) < harvestRange) {
        activeRel = rel;
        break;
      }
    }
    if (activeRel) {
      if (sub.harvestId !== activeRel.id) {
        sub.harvestId = activeRel.id;
        sub.harvestProg = 0;
      }
      const baseRate = state.sensor === 2 ? 0.92 : 0.48;
      const rate = baseRate * (state.upgrades.extractor ? 1.6 : 1.0);
      sub.harvestProg += dt * rate;
      if (sub.harvestProg >= 1.0) {
        activeRel.collected = true;
        sub.harvestId = null;
        sub.harvestProg = 0;
        const pts = 250 * (state.sectorIdx + 1) + (state.sensor === 2 ? 100 : 0);
        state.score += pts;
        saveBest();
        state.hitStop = 0.04;
        state.shake = 5;
        window.Abyssal.Audio?.playRelicHarvest();

        // Unlock next Deep-Sea Expedition Codex Log!
        state.latestLog = CODEX_LOGS[Math.min(state.codexIndex, CODEX_LOGS.length - 1)];
        state.codexIndex += 1;

        const rem = state.relics.filter((r) => !r.collected).length;
        if (rem === 0) {
          state.score += 500 * (state.sectorIdx + 1);
          saveBest();
          state.phase = (state.sectorIdx + 1 >= SECTORS.length) ? 'victory' : 'sector_clear';
        } else {
          notify(`✨ TRÍCH XUẤT THÀNH CÔNG (+${pts}) · Còn ${rem} Lõi!`, 2.2);
        }
      }
    } else {
      sub.harvestId = null;
      sub.harvestProg = Math.max(0, sub.harvestProg - dt * 0.9);
    }

    // 7. Leviathan + Sector 3 Apex Boss (ABYSSAL QUEEN) AI
    for (const lev of state.leviathans) {
      if (lev.stunTimer > 0) {
        lev.stunTimer = Math.max(0, lev.stunTimer - dt);
        lev.vx *= Math.exp(-dt * 4.0);
        lev.vy *= Math.exp(-dt * 4.0);
        lev.tailPhase += dt * 1.2;
        continue;
      }

      lev.tailPhase += dt * (lev.state === 'hunt' ? 7.8 : 3.8);

      // Priority 1: Blazing Thermal Decoy Flare lures Leviathan/Boss!
      let lureFlare = null;
      for (const fl of state.flares) {
        if (Math.hypot(fl.x - lev.x, fl.y - lev.y) < (lev.isBoss ? 520 : 420)) {
          lureFlare = fl;
          break;
        }
      }
      if (lureFlare) {
        lev.state = 'lured';
        lev.targetX = lureFlare.x;
        lev.targetY = lureFlare.y;
      } else {
        const distSub = Math.hypot(sub.x - lev.x, sub.y - lev.y);
        const hearRadius = (lev.isBoss ? 240 : 150) + sub.noise * (lev.isBoss ? 440 : 360);
        if (distSub < hearRadius) {
          if (lev.state !== 'hunt') window.Abyssal.Audio?.playLeviathanAlert();
          lev.state = 'hunt';
          lev.targetX = sub.x;
          lev.targetY = sub.y;
          lev.alertTimer = 4.6;
        } else if (lev.alertTimer > 0) {
          lev.alertTimer -= dt;
        } else {
          lev.state = 'patrol';
          lev.patrolTimer -= dt;
          if (lev.patrolTimer <= 0 || Math.hypot(lev.targetX - lev.x, lev.targetY - lev.y) < 50) {
            lev.targetX = randRange(120, ARENA_W - 120);
            lev.targetY = randRange(120, ARENA_H - 120);
            lev.patrolTimer = randRange(3.0, 5.5);
          }
        }
      }

      // Boss Signature Mechanic: EMP Bio-Discharge + Vent Stun Counterplay!
      if (lev.isBoss) {
        lev.empCd = Math.max(0, lev.empCd - dt);
        const dSub = Math.hypot(sub.x - lev.x, sub.y - lev.y);
        if (lev.empCd <= 0 && dSub < 480 && lev.state === 'hunt') {
          lev.empCharge += dt;
          if (lev.empCharge >= 1.4) {
            lev.empCharge = 0;
            lev.empCd = 9.5;
            state.empGlitch = 1.0;
            state.shake = Math.max(state.shake, 11);
            window.Abyssal.Audio?.playEmpBlast();
            notify('⚡ XUNG EMP TỪ ABYSSAL QUEEN! Bấm [N] NUC để khử nhiễu cảm biến ngay!', 3.2);
          }
        } else {
          lev.empCharge = Math.max(0, lev.empCharge - dt * 0.8);
        }

        // Check if Boss was baited into a 380C Hydrothermal Vent -> STUNNED for 5.5s (+600 pts)!
        if (lev.state === 'lured') {
          for (const v of state.vents) {
            if (Math.hypot(lev.x - v.x, lev.y - v.y) < v.r + 22) {
              lev.stunTimer = 5.5;
              lev.empCharge = 0;
              lev.state = 'patrol';
              state.score += 600;
              saveBest();
              state.hitStop = 0.055;
              state.shake = 12;
              window.Abyssal.Audio?.playQueenStun();
              notify('🔥 TUYỆT ĐỈNH! ABYSSAL QUEEN BỊ BỎNG NÚI LỬA & CHOÁNG 5.5s (+600 ĐIỂM)!', 3.4);
              break;
            }
          }
        }
      }

      const dx = lev.targetX - lev.x, dy = lev.targetY - lev.y;
      const d = Math.hypot(dx, dy) || 1;
      const baseSpd = lev.isBoss ? 142 : (122 + state.sectorIdx * 15);
      const desiredSpd = lev.state === 'hunt' ? baseSpd : (lev.state === 'lured' ? 120 : 58);
      lev.vx += ((dx / d) * desiredSpd - lev.vx) * Math.min(1, dt * 3.0);
      lev.vy += ((dy / d) * desiredSpd - lev.vy) * Math.min(1, dt * 3.0);
      lev.x = Math.max(55, Math.min(ARENA_W - 55, lev.x + lev.vx * dt));
      lev.y = Math.max(55, Math.min(ARENA_H - 55, lev.y + lev.vy * dt));
      lev.angle = Math.atan2(lev.vy, lev.vx);

      if (Math.hypot(lev.x - sub.x, lev.y - sub.y) < lev.r + sub.r - 4) {
        damageSub(lev.isBoss ? 'BỊ BOSS ABYSSAL QUEEN TẤN CÔNG' : 'BỊ LEVIATHAN TẤN CÔNG');
        const kx = (lev.x - sub.x) / Math.max(1, Math.hypot(lev.x - sub.x, lev.y - sub.y));
        const ky = (lev.y - sub.y) / Math.max(1, Math.hypot(lev.x - sub.x, lev.y - sub.y));
        lev.vx = kx * 190;
        lev.vy = ky * 190;
      }
    }

    // 8. Second-Order Spring Camera
    const targetCamX = sub.x + sub.vx * 0.22;
    const targetCamY = sub.y + sub.vy * 0.22;
    const k = 18.0, damp = 7.2;
    state.cam.vx += ((targetCamX - state.cam.x) * k - state.cam.vx * damp) * dt;
    state.cam.vy += ((targetCamY - state.cam.y) * k - state.cam.vy * damp) * dt;
    state.cam.x += state.cam.vx * dt;
    state.cam.y += state.cam.vy * dt;
  }

  loadBest();
  generateSector(0);

  return {
    ARENA_W,
    ARENA_H,
    SECTORS,
    UPGRADES,
    state,
    startNewGame,
    applyUpgradeAndDescend,
    nextSector,
    setSensor,
    triggerActivePing,
    launchThermalFlare,
    triggerNucCalibration,
    update
  };
})();
