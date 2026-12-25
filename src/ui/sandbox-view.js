// ============================================================================
// UI VIEW — Tab 3: TACTILE GAME FEEL SANDBOX (6 Live Hot-Swappable Vault Skins)
// Demonstrates Fagerholt-Lorentzon Diegetic UI + GMTK 3-Phase Game Feel
// (Hit-Stop 45ms, Spring Squash, Directional Screenshake, Material Foley SFX)
// Skins: #1 Papercraft | #3 Playdate 1-Bit | #10 Amber CRT | #37 Astrolabe
//        #41 FLIR LWIR Ironbow | #42 Deep-Sea Bioluminescence
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.SandboxView = (() => {
  const SKINS = [
    {
      id: 'papercraft',
      num: '#1',
      name: 'Papercraft Diorama',
      font: '"Fraunces", Georgia, serif',
      mono: '"Plus Jakarta Sans", sans-serif',
      bg: '#F4EDE0',
      bg2: '#E7DAC6',
      grid: 'rgba(130, 96, 62, 0.10)',
      player: '#2F6F4E',
      playerTrim: '#FFFDF8',
      relic: '#D95D39',
      relicTrim: '#FFFDF8',
      hazard: '#3B2C22',
      ink: '#2A2118',
      shadow: 'rgba(95, 68, 42, 0.28)',
      pulse: '#D95D39',
      desc: 'Bìa giấy 300gsm cắt mép trắng 2px, bóng đổ nhuốm màu nâu ấm, nảy bản lề mềm mại.'
    },
    {
      id: 'playdate',
      num: '#3',
      name: 'Playdate 1-Bit LCD',
      font: '"Silkscreen", ui-monospace, monospace',
      mono: '"JetBrains Mono", ui-monospace, monospace',
      bg: '#C4CEAE',
      bg2: '#B7C4A4',
      grid: 'rgba(24, 27, 20, 0.12)',
      player: '#181B14',
      playerTrim: '#C4CEAE',
      relic: '#181B14',
      relicTrim: '#C4CEAE',
      hazard: '#181B14',
      ink: '#181B14',
      shadow: 'rgba(24, 27, 20, 0.35)',
      pulse: '#181B14',
      desc: 'Màn Sharp Memory LCD 1-bit tương phản tuyệt đối, bóng cứng không nhòe, viền pixel sắc.'
    },
    {
      id: 'ambercrt',
      num: '#10',
      name: 'Amber Phosphor CRT',
      font: '"VT323", ui-monospace, monospace',
      mono: '"IBM Plex Mono", ui-monospace, monospace',
      bg: '#120C05',
      bg2: '#1C1207',
      grid: 'rgba(255, 176, 0, 0.10)',
      player: '#FFB000',
      playerTrim: '#FFE6A0',
      relic: '#FFCC33',
      relicTrim: '#FFF4CC',
      hazard: '#FF4E1A',
      ink: '#FFB000',
      shadow: 'rgba(255, 176, 0, 0.35)',
      pulse: '#FFB000',
      desc: 'Ống tia âm cực P3 602nm có vệt lưu ảnh phốt-pho, dòng quét ngang và hào quang ấm.'
    },
    {
      id: 'astrolabe',
      num: '#37',
      name: 'Brass Astrolabe',
      font: '"Cinzel", Georgia, serif',
      mono: '"EB Garamond", Georgia, serif',
      bg: '#101216',
      bg2: '#1A1814',
      grid: 'rgba(212, 163, 89, 0.14)',
      player: '#E8C06B',
      playerTrim: '#FFF1C2',
      relic: '#F5D37E',
      relicTrim: '#FFFFFF',
      hazard: '#A63A2B',
      ink: '#F2D283',
      shadow: 'rgba(0, 0, 0, 0.55)',
      pulse: '#D4A359',
      desc: 'Thiên cầu đồng thau khắc vòng kinh tuyến, lá vàng dát nổi và điểm nhấn đất đỏ Armenian Bole.'
    },
    {
      id: 'flir',
      num: '#41',
      name: 'FLIR Ironbow LWIR',
      font: '"Space Grotesk", sans-serif',
      mono: '"JetBrains Mono", ui-monospace, monospace',
      bg: '#050016',
      bg2: '#180045',
      grid: 'rgba(254, 180, 0, 0.11)',
      player: '#FFFFF0',
      playerTrim: '#FEB400',
      relic: '#FEB400',
      relicTrim: '#FFFFF6',
      hazard: '#E64616',
      ink: '#FEB400',
      shadow: 'rgba(145, 0, 156, 0.45)',
      pulse: '#FFFFF6',
      desc: 'Ảnh nhiệt hồng ngoại 8–14 µm bảng màu Ironbow đơn điệu độ chói kèm vệt tản nhiệt dư.'
    },
    {
      id: 'biolum',
      num: '#42',
      name: 'Deep-Sea Biolum',
      font: '"Plus Jakarta Sans", sans-serif',
      mono: '"JetBrains Mono", ui-monospace, monospace',
      bg: '#020812',
      bg2: '#061A30',
      grid: 'rgba(0, 200, 255, 0.08)',
      player: '#00C8FF',
      playerTrim: '#B8F3FF',
      relic: '#2EF5AE',
      relicTrim: '#D2FFEE',
      hazard: '#B55CFF',
      ink: '#8BE7FF',
      shadow: 'rgba(0, 200, 255, 0.35)',
      pulse: '#00C8FF',
      desc: 'Đáy biển hấp thụ Beer–Lambert, bụi tuyết biển marine snow và phát quang Coelenterazine 478nm.'
    },
    {
      id: 'ukiyoe',
      num: '#46',
      name: 'Ukiyo-e Washi',
      font: '"Cormorant Garamond", Georgia, serif',
      mono: '"IBM Plex Mono", ui-monospace, monospace',
      bg: '#EFE4CE',
      bg2: '#F6EFE0',
      grid: 'rgba(27, 59, 111, 0.14)',
      player: '#1B3B6F',
      playerTrim: '#F6EFE0',
      relic: '#C83E2B',
      relicTrim: '#F6EFE0',
      hazard: '#1A1817',
      ink: '#1A1817',
      shadow: 'rgba(26, 24, 23, 0.24)',
      pulse: '#C83E2B',
      desc: 'Khắc gỗ Nhật Bản trên giấy dâu tằm Kozo Washi, sóng xanh Phổ, dấu son Vermilion và phách gỗ Mokuhanga.'
    },
    {
      id: 'glacialice',
      num: '#47',
      name: 'Deep Glacial Ice',
      font: '"Space Grotesk", sans-serif',
      mono: '"JetBrains Mono", ui-monospace, monospace',
      bg: '#041526',
      bg2: '#0A3B63',
      grid: 'rgba(141, 215, 247, 0.14)',
      player: '#E6F7FF',
      playerTrim: '#29A8DF',
      relic: '#7CE4FF',
      relicTrim: '#FFFFFF',
      hazard: '#1D6FA5',
      ink: '#DDF5FF',
      shadow: 'rgba(2, 18, 36, 0.55)',
      pulse: '#8DD7F7',
      desc: 'Băng sông băng IOR 1.31 hấp thụ phổ đỏ, mặt nứt nội bộ phản quang và âm chuông tinh thể lạnh.'
    },
    {
      id: 'cloisonne',
      num: '#50',
      name: 'Pháp Lam Cloisonné',
      font: '"Cinzel", Georgia, serif',
      mono: '"IBM Plex Mono", ui-monospace, monospace',
      bg: '#081A38',
      bg2: '#134A9E',
      grid: 'rgba(245, 204, 92, 0.22)',
      player: '#1ED1BD',
      playerTrim: '#F5CC5C',
      relic: '#F5CC5C',
      relicTrim: '#FFF8D6',
      hazard: '#D6220E',
      ink: '#F5E6B8',
      shadow: 'rgba(4, 14, 34, 0.55)',
      pulse: '#F5CC5C',
      desc: 'Men thủy tinh Cô-ban & Ngọc lam ngăn dây vàng nổi khối (meniscus 23.6°) cùng âm chuông gốm vàng.'
    },
    {
      id: 'eink',
      num: '#51',
      name: 'E-Ink Carta 4-Bit',
      font: '"EB Garamond", Georgia, serif',
      mono: '"JetBrains Mono", ui-monospace, monospace',
      bg: '#E6E2D8',
      bg2: '#DCD8CE',
      grid: 'rgba(35, 37, 40, 0.11)',
      player: '#232528',
      playerTrim: '#E6E2D8',
      relic: '#575757',
      relicTrim: '#232528',
      hazard: '#232528',
      ink: '#232528',
      shadow: 'rgba(35, 37, 40, 0.18)',
      pulse: '#575757',
      desc: 'Mực điện tử Carta phản xạ lì ~42% (#E6E2D8 / #232528), vệt bóng ma làm tươi DU và tiếng lật trang khô.'
    }
  ];

  const state = {
    skinIdx: 0,
    running: false,
    over: false,
    score: 0,
    best: 0,
    combo: 1,
    comboTimer: 0,
    hp: 3,
    hitStop: 0,
    shake: 0,
    time: 0,
    spawnRelicT: 0,
    spawnHazardT: 1.2,
    pulseCooldown: 0,
    pulseMaxCd: 3.2,
    juice: {
      hitStop: true,
      shake: true,
      particles: true,
      sfx: true
    },
    player: { x: 420, y: 210, tx: 420, ty: 210, vx: 0, vy: 0, r: 17, invuln: 0, squash: 0 },
    relics: [],
    hazards: [],
    particles: [],
    rings: [],
    popups: [],
    trails: [],
    snow: Array.from({ length: 28 }, () => ({
      x: Math.random() * 840,
      y: Math.random() * 420,
      r: 1.2 + Math.random() * 2.6,
      sp: 10 + Math.random() * 22
    }))
  };

  let canvas = null;
  let ctx = null;
  let lastNow = 0;
  let rafId = null;

  function loadBest() {
    try {
      const n = Number(localStorage.getItem('tactile_sandbox_best_v1') || '0');
      state.best = Number.isFinite(n) ? n : 0;
    } catch (_) {}
  }

  function saveBest() {
    if (state.score > state.best) {
      state.best = state.score;
      try { localStorage.setItem('tactile_sandbox_best_v1', String(state.best)); } catch (_) {}
    }
  }

  function sfx(type, pitchMul = 1) {
    if (!state.juice.sfx) return;
    if (window.Vault.Audio && type === 'hit') { window.Vault.Audio.play('stamp'); return; }
    try {
      if (!sfx._ctx) sfx._ctx = new (window.AudioContext || window.webkitAudioContext)();
      const ac = sfx._ctx;
      if (ac.state === 'suspended') ac.resume();
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.connect(g);
      g.connect(ac.destination);
      const skin = SKINS[state.skinIdx].id;
      if (type === 'pickup') {
        osc.type = skin === 'playdate' || skin === 'ambercrt' ? 'square' : (skin === 'papercraft' || skin === 'ukiyoe' || skin === 'eink' ? 'triangle' : 'sine');
        const base = (skin === 'astrolabe' || skin === 'cloisonne' ? 540 : skin === 'glacialice' ? 680 : skin === 'ukiyoe' || skin === 'eink' ? 350 : 420) * Math.min(2.1, pitchMul);
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * (skin === 'ukiyoe' || skin === 'eink' ? 1.2 : 1.48), now + 0.085);
        g.gain.setValueAtTime(0.065, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.start(now); osc.stop(now + 0.15);
      } else if (type === 'pulse') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.16);
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        osc.start(now); osc.stop(now + 0.25);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 0.18);
        g.gain.setValueAtTime(0.08, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        osc.start(now); osc.stop(now + 0.21);
      }
    } catch (_) {}
  }

  function resetGame(startNow = true) {
    state.running = startNow;
    state.over = false;
    state.score = 0;
    state.combo = 1;
    state.comboTimer = 0;
    state.hp = 3;
    state.hitStop = 0;
    state.shake = 0;
    state.spawnRelicT = 0.25;
    state.spawnHazardT = 1.4;
    state.pulseCooldown = 0;
    state.player = { x: 420, y: 210, tx: 420, ty: 210, vx: 0, vy: 0, r: 17, invuln: 0, squash: 0 };
    state.relics = [];
    state.hazards = [];
    state.particles = [];
    state.rings = [];
    state.popups = [];
    state.trails = [];
    for (let i = 0; i < 3; i++) spawnRelic();
    updateHudDom();
  }

  function spawnRelic() {
    const pad = 55;
    const x = pad + Math.random() * (840 - pad * 2);
    const y = pad + Math.random() * (420 - pad * 2);
    const ang = Math.random() * Math.PI * 2;
    const spd = 28 + Math.random() * 34;
    state.relics.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: 11,
      born: state.time,
      rot: Math.random() * Math.PI * 2
    });
  }

  function spawnHazard() {
    const side = Math.floor(Math.random() * 4);
    let x = 0, y = 0;
    if (side === 0) { x = -18; y = Math.random() * 420; }
    else if (side === 1) { x = 858; y = Math.random() * 420; }
    else if (side === 2) { x = Math.random() * 840; y = -18; }
    else { x = Math.random() * 840; y = 438; }

    const dx = state.player.x - x + (Math.random() - 0.5) * 140;
    const dy = state.player.y - y + (Math.random() - 0.5) * 140;
    const len = Math.hypot(dx, dy) || 1;
    const spd = 95 + Math.min(115, state.score * 0.12) + Math.random() * 45;
    state.hazards.push({
      x, y,
      vx: (dx / len) * spd,
      vy: (dy / len) * spd,
      r: 12,
      rot: 0
    });
  }

  function emitBurst(x, y, color, count = 14, speed = 150) {
    if (!state.juice.particles) return;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const sp = speed * (0.45 + Math.random() * 0.85);
      state.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        size: 3 + Math.random() * 4,
        color
      });
    }
  }

  function triggerPulse() {
    if (!state.running || state.over) {
      resetGame(true);
      return;
    }
    if (state.pulseCooldown > 0) return;
    const skin = SKINS[state.skinIdx];
    state.pulseCooldown = state.pulseMaxCd;
    state.player.squash = 0.42;
    if (state.juice.shake) state.shake = Math.max(state.shake, 7);
    state.rings.push({ x: state.player.x, y: state.player.y, r: 16, maxR: 185, life: 0.42, color: skin.pulse });
    sfx('pulse');

    // Shatter nearby hazards into bonus points & magnetically pull relics inward!
    let shattered = 0;
    state.hazards = state.hazards.filter((h) => {
      const d = Math.hypot(h.x - state.player.x, h.y - state.player.y);
      if (d < 185) {
        shattered++;
        state.score += 25 * state.combo;
        emitBurst(h.x, h.y, skin.hazard, 12, 190);
        state.popups.push({ x: h.x, y: h.y - 8, text: `+${25 * state.combo}`, life: 0.65, color: skin.relic });
        return false;
      }
      return true;
    });
    if (shattered > 0 && state.juice.hitStop) state.hitStop = 0.05;

    state.relics.forEach((rel) => {
      const dx = state.player.x - rel.x;
      const dy = state.player.y - rel.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 260) {
        rel.vx = (dx / d) * 230;
        rel.vy = (dy / d) * 230;
      }
    });
    saveBest();
    updateHudDom();
  }

  function update(dt) {
    state.time += dt;
    if (state.hitStop > 0) {
      state.hitStop = Math.max(0, state.hitStop - dt);
      return;
    }

    const skin = SKINS[state.skinIdx];
    state.shake = Math.max(0, state.shake - dt * 28);
    state.pulseCooldown = Math.max(0, state.pulseCooldown - dt);

    // Marine snow ambient drift
    for (const s of state.snow) {
      s.y -= s.sp * dt;
      s.x += Math.sin(state.time + s.r) * 8 * dt;
      if (s.y < -10) { s.y = 430; s.x = Math.random() * 840; }
    }

    // Update particles / rings / popups even after game over for polish
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= 0.93; pt.vy *= 0.93;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.rings.length - 1; i >= 0; i--) {
      const rg = state.rings[i];
      rg.life -= dt;
      rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 11);
      if (rg.life <= 0) state.rings.splice(i, 1);
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pp = state.popups[i];
      pp.y -= 36 * dt; pp.life -= dt;
      if (pp.life <= 0) state.popups.splice(i, 1);
    }

    if (!state.running || state.over) return;

    // Spring-damped player follow
    const p = state.player;
    const prevX = p.x, prevY = p.y;
    const ease = 1 - Math.exp(-dt * 14);
    p.x += (p.tx - p.x) * ease;
    p.y += (p.ty - p.y) * ease;
    p.vx = (p.x - prevX) / Math.max(dt, 0.001);
    p.vy = (p.y - prevY) / Math.max(dt, 0.001);
    p.invuln = Math.max(0, p.invuln - dt);
    p.squash = Math.max(0, p.squash - dt * 3.4);

    if (state.juice.particles) {
      state.trails.push({ x: p.x, y: p.y, life: 0.28 });
      for (let i = state.trails.length - 1; i >= 0; i--) {
        state.trails[i].life -= dt;
        if (state.trails[i].life <= 0) state.trails.splice(i, 1);
      }
    } else {
      state.trails.length = 0;
    }

    // Combo decay timer
    if (state.combo > 1) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 1;
        updateHudDom();
      }
    }

    // Spawners
    state.spawnRelicT -= dt;
    if (state.spawnRelicT <= 0 && state.relics.length < 6) {
      spawnRelic();
      state.spawnRelicT = 1.05;
    }
    state.spawnHazardT -= dt;
    if (state.spawnHazardT <= 0 && state.hazards.length < 10) {
      spawnHazard();
      state.spawnHazardT = Math.max(0.45, 1.35 - state.score * 0.0008);
    }

    // Update relics & collection
    for (let i = state.relics.length - 1; i >= 0; i--) {
      const r = state.relics[i];
      r.x += r.vx * dt; r.y += r.vy * dt; r.rot += dt * 1.9;
      if (r.x < 24 || r.x > 816) r.vx *= -1;
      if (r.y < 24 || r.y > 396) r.vy *= -1;

      if (Math.hypot(r.x - p.x, r.y - p.y) < p.r + r.r + 5) {
        const pts = 10 * state.combo;
        state.score += pts;
        state.combo = Math.min(12, state.combo + 1);
        state.comboTimer = 2.8;
        p.squash = 0.35;
        if (state.juice.hitStop) state.hitStop = 0.038;
        if (state.juice.shake) state.shake = Math.max(state.shake, 4.2);
        emitBurst(r.x, r.y, skin.relic, 14, 155);
        state.rings.push({ x: r.x, y: r.y, r: 8, maxR: 52, life: 0.28, color: skin.relic });
        state.popups.push({ x: r.x, y: r.y - 10, text: `+${pts}`, life: 0.6, color: skin.ink });
        sfx('pickup', 0.9 + state.combo * 0.09);
        state.relics.splice(i, 1);
        saveBest();
        updateHudDom();
      }
    }

    // Update hazards & damage
    for (let i = state.hazards.length - 1; i >= 0; i--) {
      const h = state.hazards[i];
      h.x += h.vx * dt; h.y += h.vy * dt; h.rot += dt * 4.5;
      if (h.x < -50 || h.x > 890 || h.y < -50 || h.y > 470) {
        state.hazards.splice(i, 1);
        continue;
      }
      if (p.invuln <= 0 && Math.hypot(h.x - p.x, h.y - p.y) < p.r + h.r - 3) {
        state.hp -= 1;
        state.combo = 1;
        p.invuln = 1.25;
        p.squash = 0.5;
        if (state.juice.hitStop) state.hitStop = 0.075;
        if (state.juice.shake) state.shake = 12;
        emitBurst(p.x, p.y, skin.hazard, 22, 220);
        state.rings.push({ x: p.x, y: p.y, r: 10, maxR: 95, life: 0.35, color: skin.hazard });
        sfx('damage');
        state.hazards.splice(i, 1);
        if (state.hp <= 0) {
          state.over = true;
          state.running = false;
          saveBest();
        }
        updateHudDom();
      }
    }
  }

  function draw() {
    if (!ctx || !canvas) return;
    const W = canvas.width, H = canvas.height;
    const skin = SKINS[state.skinIdx];

    ctx.save();
    if (state.shake > 0.1 && state.juice.shake) {
      ctx.translate((Math.random() - 0.5) * state.shake * 2, (Math.random() - 0.5) * state.shake * 2);
    }

    // 1. Material Backdrop
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.45, 30, W * 0.5, H * 0.5, W * 0.68);
    grad.addColorStop(0, skin.bg2);
    grad.addColorStop(1, skin.bg);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Style-specific architectural backdrop lines
    ctx.strokeStyle = skin.grid;
    ctx.lineWidth = 1;
    if (skin.id === 'astrolabe') {
      // Stereographic astrolabe almucantars & meridian rings
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5 + i * 14, i * 62, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(W * 0.5, H * 0.5);
      ctx.rotate(state.time * 0.12);
      ctx.beginPath();
      ctx.arc(0, -34, 130, 0, Math.PI * 2);
      ctx.moveTo(-240, 0); ctx.lineTo(240, 0);
      ctx.stroke();
      ctx.restore();
    } else if (skin.id === 'biolum') {
      // Deep-sea marine snow bokeh
      for (const s of state.snow) {
        ctx.fillStyle = 'rgba(136, 201, 232, 0.22)';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin.id === 'ukiyoe') {
      // Seigaiha traditional Japanese woodblock concentric wave arcs
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 10; col++) {
          const cx = col * 96 + (row % 2) * 48;
          const cy = row * 72 + 24;
          for (let k = 1; k <= 3; k++) {
            ctx.beginPath();
            ctx.arc(cx, cy, k * 14, Math.PI, 0);
            ctx.stroke();
          }
        }
      }
    } else if (skin.id === 'glacialice') {
      // Multi-depth crystalline glacial fracture lines + rising trapped bubbles
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const x1 = (i * 97 + 40) % W;
        const y1 = (i * 61 + 20) % H;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + 110 * Math.cos(i * 1.3), y1 + 85 * Math.sin(i * 1.3));
      }
      ctx.stroke();
      for (const s of state.snow) {
        ctx.fillStyle = 'rgba(220, 245, 255, 0.24)';
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.r * 0.7, s.r * 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (skin.id === 'cloisonne') {
      // Imperial Cloisonne gold wire lotus rosettes
      ctx.lineWidth = 1.6;
      for (let r = 48; r <= 240; r += 48) {
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(W * 0.5 + Math.cos(a) * 48, H * 0.5 + Math.sin(a) * 48);
        ctx.lineTo(W * 0.5 + Math.cos(a) * 240, H * 0.5 + Math.sin(a) * 240);
        ctx.stroke();
      }
    } else if (skin.id === 'eink') {
      // Fine electrophoretic dossier ledger ruling
      ctx.beginPath();
      for (let y = 28; y < H; y += 28) { ctx.moveTo(24, y); ctx.lineTo(W - 24, y); }
      ctx.stroke();
    } else {
      const step = skin.id === 'playdate' ? 20 : 32;
      ctx.beginPath();
      for (let x = 0; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let y = 0; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
    }

    // 2. Motion Trails (Phosphor / Thermal Persistence / Paper Echo)
    for (const tr of state.trails) {
      const a = Math.max(0, tr.life / 0.28);
      ctx.globalAlpha = a * (skin.id === 'flir' ? 0.45 : 0.28);
      ctx.fillStyle = skin.id === 'flir' ? '#91009C' : skin.player;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, state.player.r * (0.45 + 0.45 * a), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. Expanding Shockwave Rings
    for (const rg of state.rings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, rg.life * 2.2);
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = skin.id === 'playdate' ? 3 : 2.5;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Relics (Styled per Art Direction!)
    for (const r of state.relics) {
      const pop = Math.min(1, (state.time - r.born) * 5);
      const scale = pop * (1 + Math.sin(state.time * 6 + r.rot) * 0.08);
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.rot);
      ctx.scale(scale, scale);

      // Offset warm/hard shadow
      ctx.fillStyle = skin.shadow;
      ctx.beginPath();
      ctx.rect(-8 + (skin.id === 'papercraft' ? -4 : 3), -8 + 4, 16, 16);
      ctx.fill();

      if (skin.id === 'biolum' || skin.id === 'ambercrt' || skin.id === 'flir') {
        ctx.shadowColor = skin.relic;
        ctx.shadowBlur = 14;
      }
      ctx.fillStyle = skin.relic;
      ctx.strokeStyle = skin.relicTrim;
      ctx.lineWidth = skin.id === 'papercraft' ? 2.5 : 2;
      ctx.beginPath();
      ctx.moveTo(0, -12); ctx.lineTo(11, 0); ctx.lineTo(0, 12); ctx.lineTo(-11, 0); ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 5. Hazards (Spiky tactile shards)
    for (const h of state.hazards) {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(h.rot);
      if (skin.id === 'ambercrt' || skin.id === 'flir' || skin.id === 'biolum') {
        ctx.shadowColor = skin.hazard;
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = skin.hazard;
      ctx.strokeStyle = skin.playerTrim;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        const rad = k % 2 === 0 ? 14 : 6;
        if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 6. Player Core + Fagerholt-Lorentzon DIEGETIC HUD (Pulse Ring + Orbiting Shield Pips!)
    const p = state.player;
    const blinkHide = p.invuln > 0 && Math.floor(state.time * 18) % 2 === 0;
    if (!blinkHide) {
      ctx.save();
      ctx.translate(p.x, p.y);

      // Diegetic Pulse Cooldown Ring around player
      const cdRatio = 1 - state.pulseCooldown / state.pulseMaxCd;
      ctx.strokeStyle = skin.pulse;
      ctx.globalAlpha = cdRatio >= 0.99 ? 0.85 : 0.35;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cdRatio);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Diegetic Shield Pips orbiting player (HP = 1..3)
      for (let s = 0; s < state.hp; s++) {
        const a = state.time * 2.4 + (s * Math.PI * 2) / Math.max(1, state.hp);
        ctx.fillStyle = skin.relic;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (p.r + 15), Math.sin(a) * (p.r + 15), 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spring Squash & Stretch aligned to velocity vector
      const spd = Math.hypot(p.vx, p.vy);
      const stretch = state.juice.shake ? Math.min(0.22, spd * 0.00045) + p.squash : 0;
      const moveAng = Math.atan2(p.vy, p.vx);
      ctx.rotate(moveAng);
      ctx.scale(1 + stretch, 1 - stretch * 0.55);

      // Material drop shadow
      ctx.fillStyle = skin.shadow;
      ctx.beginPath();
      ctx.arc(skin.id === 'papercraft' ? -4 : 3, 5, p.r, 0, Math.PI * 2);
      ctx.fill();

      if (skin.id === 'biolum' || skin.id === 'ambercrt' || skin.id === 'flir') {
        ctx.shadowColor = skin.player;
        ctx.shadowBlur = 18;
      }
      ctx.fillStyle = skin.player;
      ctx.strokeStyle = skin.playerTrim;
      ctx.lineWidth = skin.id === 'papercraft' ? 3 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner translucent highlight for Biolum / Astrolabe core
      ctx.fillStyle = skin.playerTrim;
      ctx.globalAlpha = skin.id === 'biolum' ? 0.45 : 0.75;
      ctx.beginPath();
      ctx.arc(4, -3, p.r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Particles & Score Popups
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      if (skin.id === 'playdate' || skin.id === 'papercraft') {
        ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    ctx.font = `700 13px ${skin.mono}`;
    ctx.textAlign = 'center';
    for (const pp of state.popups) {
      ctx.globalAlpha = Math.max(0, pp.life * 1.6);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;

    // 8. Skin-Specific Optical Post-Overlay (Scanlines / Vignette)
    if (skin.id === 'ambercrt' || skin.id === 'flir') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
    }

    // 9. Start / Game Over Overlay inside canvas
    if (!state.running) {
      ctx.fillStyle = skin.id === 'papercraft' || skin.id === 'playdate' ? 'rgba(244, 237, 224, 0.84)' : 'rgba(6, 10, 18, 0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = skin.ink;
      ctx.textAlign = 'center';
      ctx.font = `800 28px ${skin.font}`;
      ctx.fillText(state.over ? 'KẾT THÚC LƯỢT CHƠI' : 'TACTILE ORBIT SANDBOX', W / 2, H / 2 - 24);
      ctx.font = `600 13px ${skin.mono}`;
      ctx.fillText(
        state.over
          ? `ĐIỂM: ${state.score} · KỶ LỤC: ${state.best} — BẤM CHUỘT HOẶC SPACE ĐỂ CHƠI LẠI`
          : 'DI CHUỘT THU THẬP TINH THỂ · BẤM CHUỘT / SPACE ĐỂ TUNG XUNG PHÁ MẢNH',
        W / 2, H / 2 + 12
      );
      ctx.fillStyle = skin.relic;
      ctx.fillRect(W / 2 - 84, H / 2 + 30, 168, 34);
      ctx.fillStyle = skin.id === 'playdate' ? '#C4CEAE' : '#FFFFFF';
      ctx.font = `700 13px ${skin.mono}`;
      ctx.fillText(state.over ? '▶ CHƠI LẠI' : '▶ BẮT ĐẦU CHƠI', W / 2, H / 2 + 52);
    }

    ctx.restore();
  }

  function updateHudDom() {
    const sc = document.getElementById('sb-score');
    const cb = document.getElementById('sb-combo');
    const bs = document.getElementById('sb-best');
    const ds = document.getElementById('sb-skin-desc');
    if (sc) sc.textContent = String(state.score);
    if (cb) cb.textContent = `×${state.combo}`;
    if (bs) bs.textContent = String(state.best);
    if (ds) ds.textContent = SKINS[state.skinIdx].desc;
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - (lastNow || now)) * 0.001));
    lastNow = now;
    const view = document.getElementById('view-sandbox');
    if (view && !view.classList.contains('hidden') && !document.hidden) {
      update(dt);
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  function renderSkinButtons() {
    const bar = document.getElementById('sb-skins-bar');
    if (!bar) return;
    bar.innerHTML = '';
    SKINS.forEach((sk, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const active = idx === state.skinIdx;
      btn.className = active
        ? 'px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--v-primary)] text-[var(--v-primary-fg)] shadow-sm cursor-pointer transition flex items-center gap-1.5'
        : 'px-3 py-1.5 rounded-xl text-xs font-medium bg-[var(--v-bg)] border border-[var(--v-border)] text-[var(--v-muted)] hover:text-[var(--v-fg)] cursor-pointer transition flex items-center gap-1.5';
      btn.innerHTML = `<span class="w-2.5 h-2.5 rounded-full border border-black/25" style="background:${sk.relic}"></span><span>${sk.num} ${sk.name}</span>`;
      btn.addEventListener('click', () => {
        state.skinIdx = idx;
        renderSkinButtons();
        updateHudDom();
        window.Vault.Audio.play('chime');
      });
      bar.appendChild(btn);
    });
  }

  function init() {
    canvas = document.getElementById('sandbox-canvas');
    if (!canvas || canvas.dataset.bound) return;
    canvas.dataset.bound = '1';
    ctx = canvas.getContext('2d');
    loadBest();
    renderSkinButtons();
    resetGame(false);

    const setTarget = (e) => {
      const r = canvas.getBoundingClientRect();
      state.player.tx = Math.max(20, Math.min(820, ((e.clientX - r.left) / r.width) * canvas.width));
      state.player.ty = Math.max(20, Math.min(400, ((e.clientY - r.top) / r.height) * canvas.height));
    };

    canvas.addEventListener('pointermove', setTarget);
    canvas.addEventListener('pointerdown', (e) => {
      setTarget(e);
      triggerPulse();
    });

    window.addEventListener('keydown', (e) => {
      const view = document.getElementById('view-sandbox');
      if (!view || view.classList.contains('hidden')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        triggerPulse();
      }
    });

    // 4 Game Juice live toggles (GMTK 3-Phase Game Feel lab)
    document.querySelectorAll('[data-juice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.juice;
        state.juice[key] = !state.juice[key];
        const on = state.juice[key];
        btn.className = on
          ? 'px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/40 cursor-pointer'
          : 'px-2.5 py-1 rounded-lg text-[11px] font-mono bg-[var(--v-bg)] text-[var(--v-muted)] border border-[var(--v-border)] line-through cursor-pointer';
        window.Vault.Audio.play('mech');
      });
    });

    document.getElementById('sb-restart-btn')?.addEventListener('click', () => {
      resetGame(true);
      window.Vault.Audio.play('chime');
    });

    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  return { init };
})();
