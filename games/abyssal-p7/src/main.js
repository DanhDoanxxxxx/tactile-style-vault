// ============================================================================
// ABYSSAL P7 v2.0 — Main 60fps Game Loop, Mini-Map Scope, Upgrade Bay & Input
// ============================================================================
(() => {
  const W = window.Abyssal.World;
  const R = window.Abyssal.Renderer;
  const A = window.Abyssal.Audio;

  const keys = new Set();
  const pointer = { down: false, mx: 0, my: 0 };
  let lastPhase = '';
  let lastHullMax = 0;

  function getMoveInput() {
    let mx = 0, my = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
    if (mx === 0 && my === 0 && pointer.down) {
      mx = pointer.mx;
      my = pointer.my;
    }
    return { mx, my };
  }

  function renderMiniMap() {
    const cv = document.getElementById('minimap-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const S = cv.width, cx = S * 0.5, cy = S * 0.5, rad = S * 0.46;
    const st = W.state;

    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = st.sensor === 1 ? '#0c051a' : (st.sensor === 2 ? '#03111c' : '#050c07');
    ctx.beginPath(); ctx.arc(cx, cy, rad + 2, 0, Math.PI * 2); ctx.fill();

    // Subtle concentric range rings + radar sweep hand
    ctx.strokeStyle = st.sensor === 1 ? 'rgba(254,180,0,0.22)' : (st.sensor === 2 ? 'rgba(0,200,255,0.22)' : 'rgba(194,240,71,0.22)');
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, rad * 0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - rad, cy); ctx.lineTo(cx + rad, cy); ctx.moveTo(cx, cy - rad); ctx.lineTo(cx, cy + rad); ctx.stroke();

    const sweepA = st.time * 2.65;
    ctx.strokeStyle = 'rgba(158, 224, 255, 0.45)';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sweepA) * rad, cy + Math.sin(sweepA) * rad); ctx.stroke();

    const scale = rad / 820; // Relative to submarine center!

    // Hydrothermal vents visible on Mini-Map in FLIR [2]!
    if (st.sensor === 1) {
      for (const v of st.vents) {
        const dx = (v.x - st.sub.x) * scale, dy = (v.y - st.sub.y) * scale;
        if (Math.hypot(dx, dy) > rad - 3) continue;
        ctx.fillStyle = 'rgba(254, 180, 0, 0.78)';
        ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Uncollected Relic Cores (pulsing cyan/chartreuse beacons)
    for (const rel of st.relics) {
      if (rel.collected) continue;
      let dx = (rel.x - st.sub.x) * scale, dy = (rel.y - st.sub.y) * scale;
      const dist = Math.hypot(dx, dy);
      if (dist > rad - 4) { dx = (dx / dist) * (rad - 4); dy = (dy / dist) * (rad - 4); }
      ctx.fillStyle = '#2EF5AE';
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 3.0, 0, Math.PI * 2); ctx.fill();
    }

    // Leviathans & Boss show up when close OR lit up by Active Ping Memory!
    for (const lev of st.leviathans) {
      const worldD = Math.hypot(lev.x - st.sub.x, lev.y - st.sub.y);
      const vis = Math.max(worldD < 360 ? 0.9 : 0, st.pingMemory);
      if (vis < 0.08) continue;
      let dx = (lev.x - st.sub.x) * scale, dy = (lev.y - st.sub.y) * scale;
      const d = Math.hypot(dx, dy);
      if (d > rad - 4) { dx = (dx / d) * (rad - 4); dy = (dy / d) * (rad - 4); }
      ctx.fillStyle = lev.isBoss
        ? `rgba(255, 66, 40, ${vis.toFixed(2)})`
        : `rgba(255, 176, 0, ${vis.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, lev.isBoss ? 4.4 : 2.8, 0, Math.PI * 2); ctx.fill();
    }

    // Submarine center dot + heading nose
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(st.sub.angle) * 8, cy + Math.sin(st.sub.angle) * 8);
    ctx.stroke();
  }

  function renderUpgradeBay() {
    const bay = document.getElementById('upgrade-bay');
    if (!bay) return;
    bay.innerHTML = '';
    W.UPGRADES.forEach((u) => {
      const owned = Boolean(W.state.upgrades[u.id]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upg-card';
      btn.disabled = owned;
      btn.innerHTML = `<div style="font-size:18px;">${u.icon}</div><b>${u.title}</b><span>${owned ? '✓ ĐÃ LẮP ĐẶT' : u.desc}</span>`;
      btn.addEventListener('click', () => {
        if (!owned) {
          W.applyUpgradeAndDescend(u.id);
          syncDom();
        }
      });
      bay.appendChild(btn);
    });
  }

  function syncDom() {
    const st = W.state;
    const secCfg = W.SECTORS[Math.min(st.sectorIdx, W.SECTORS.length - 1)];
    const collected = st.relics.filter((r) => r.collected).length;

    document.getElementById('hud-sector').textContent = `${secCfg.num}/${W.SECTORS.length}`;
    document.getElementById('hud-depth').textContent = `${secCfg.depthM}m`;
    document.getElementById('hud-relics').textContent = `${collected}/${st.relics.length}`;
    document.getElementById('hud-score').textContent = String(st.score);
    document.getElementById('hud-best').textContent = String(st.bestScore);
    document.getElementById('vp-sector-name').textContent = secCfg.hasBoss ? `${secCfg.name} · ⚠ BOSS` : secCfg.name;
    document.getElementById('flare-count').textContent = String(st.sub.flaresLeft);

    const sensorTags = [
      'CHẾ ĐỘ [1] SONAR P7 · 45ms → 1.737s',
      'CHẾ ĐỘ [2] FLIR LWIR 8–14µm · IRONBOW',
      'CHẾ ĐỘ [3] BIOLUM OPTICS · POPE & FRY'
    ];
    document.getElementById('vp-sensor-tag').textContent = sensorTags[st.sensor];

    const classes = ['active-sonar', 'active-flir', 'active-biolum'];
    for (let i = 0; i < 3; i++) {
      const b = document.getElementById(`btn-sensor-${i}`);
      if (!b) continue;
      b.classList.remove('active-sonar', 'active-flir', 'active-biolum');
      if (st.sensor === i) b.classList.add(classes[i]);
    }

    // Dynamic Hull Integrity Rivets (3 or 4 if TITAN upgrade installed!)
    if (lastHullMax !== st.sub.maxHull) {
      lastHullMax = st.sub.maxHull;
      const host = document.getElementById('hull-pips');
      if (host) host.innerHTML = Array.from({ length: st.sub.maxHull }, () => '<span class="hull-pip"></span>').join('');
    }
    document.getElementById('hull-txt').textContent = `${st.sub.hull} / ${st.sub.maxHull}`;
    document.querySelectorAll('#hull-pips .hull-pip').forEach((p, i) => p.classList.toggle('lost', i >= st.sub.hull));

    // Installed upgrade badges
    const modsEl = document.getElementById('installed-mods');
    if (modsEl) {
      const activeBadges = W.UPGRADES.filter((u) => st.upgrades[u.id]).map((u) => `<span class="mod-badge">${u.icon} ${u.code}</span>`).join('');
      if (modsEl.innerHTML !== activeBadges) modsEl.innerHTML = activeBadges;
    }

    // Codex log
    document.getElementById('codex-cnt').textContent = `${st.codexIndex}/15`;
    document.getElementById('codex-log').textContent = st.latestLog;

    // Noise & Harvest Bars
    const nPct = Math.round(st.sub.noise * 100);
    document.getElementById('noise-val').textContent = `${nPct}%`;
    document.getElementById('noise-bar').style.width = `${nPct}%`;
    const hPct = Math.round(st.sub.harvestProg * 100);
    document.getElementById('harvest-val').textContent = `${hPct}%`;
    document.getElementById('harvest-bar').style.width = `${hPct}%`;

    const alertEl = document.getElementById('vp-alert');
    if (alertEl) {
      alertEl.textContent = st.alertMsg;
      alertEl.classList.toggle('show', st.alertTimer > 0 && st.phase === 'playing');
    }

    // Phase Overlay updates only on phase transition!
    if (lastPhase !== st.phase) {
      lastPhase = st.phase;
      const ov = document.getElementById('vp-overlay');
      const bay = document.getElementById('upgrade-bay');
      const kicker = document.getElementById('ov-kicker');
      const title = document.getElementById('ov-title');
      const desc = document.getElementById('ov-desc');
      const legend = document.getElementById('ov-legend');
      const btn = document.getElementById('ov-action-btn');

      if (st.phase === 'playing') {
        ov.classList.add('hidden');
        bay.classList.remove('show');
      } else {
        ov.classList.remove('hidden');
        if (st.phase === 'sector_clear') {
          kicker.textContent = `HOÀN TẤT TẦNG ${secCfg.num} · TRẠM NÂNG CẤP TÀU MK-VII`;
          title.textContent = 'CHỌN 1 MÔ-ĐUN NÂNG CẤP';
          desc.innerHTML = `Điểm: <strong>${st.score}</strong> · Chọn 1 mô-đun phần cứng bên dưới để lắp vĩnh viễn và lặn tiếp xuống <strong>Tầng ${secCfg.num + 1} (${W.SECTORS[secCfg.num].depthM}m)</strong>!`;
          legend.style.display = 'none';
          renderUpgradeBay();
          bay.classList.add('show');
          btn.style.display = 'none';
        } else if (st.phase === 'victory') {
          kicker.textContent = 'HOÀN THÀNH CHIẾN DỊCH VỰC HADAL 3.920m';
          title.textContent = 'CHINH PHỤC ĐÁY BIỂN SÂU!';
          desc.innerHTML = `Xuất sắc! Bạn đã sống sót qua Boss <strong>ABYSSAL QUEEN</strong> và thu thập đủ 15/15 Lõi Phát Quang với tổng điểm <strong>${st.score}</strong> (Kỷ lục: <strong>${st.bestScore}</strong>).`;
          legend.style.display = 'none';
          bay.classList.remove('show');
          btn.style.display = 'inline-block';
          btn.textContent = '↺ LẶN LẠI CHIẾN DỊCH MỚI';
        } else if (st.phase === 'gameover') {
          kicker.textContent = `VỠ VỎ ÁP SUẤT TẠI ĐỘ SÂU ${secCfg.depthM}m`;
          title.textContent = 'TÀU LẶN MẤT TÍN HIỆU';
          desc.innerHTML = `Điểm đạt được: <strong>${st.score}</strong> · Mẹo: Chuyển sang <strong>[2] FLIR</strong> để né núi lửa 380°C, bấm <strong>[F]</strong> thả Pháo Nhiệt dụ Leviathan/Boss vào núi lửa làm CHOÁNG!`;
          legend.style.display = 'none';
          bay.classList.remove('show');
          btn.style.display = 'inline-block';
          btn.textContent = '↺ KHỞI ĐỘNG LẠI TÀU MK-VII';
        } else {
          legend.style.display = 'grid';
          bay.classList.remove('show');
          btn.style.display = 'inline-block';
        }
      }
    }
  }

  function boot() {
    const glCanvas = document.getElementById('gl-viewport');
    const hudCanvas = document.getElementById('hud-overlay');
    if (!R.init(glCanvas, hudCanvas)) {
      document.getElementById('ov-desc').textContent = 'Trình duyệt hiện tại không hỗ trợ WebGL2.';
      return;
    }

    document.getElementById('ov-action-btn').addEventListener('click', () => {
      if (W.state.phase === 'sector_clear') W.nextSector();
      else W.startNewGame();
      syncDom();
    });

    [0, 1, 2].forEach((m) => {
      document.getElementById(`btn-sensor-${m}`)?.addEventListener('click', () => {
        W.setSensor(m);
        syncDom();
      });
    });
    document.getElementById('btn-ping')?.addEventListener('click', () => W.triggerActivePing(false));
    document.getElementById('btn-flare')?.addEventListener('click', () => W.launchThermalFlare());
    document.getElementById('btn-nuc')?.addEventListener('click', () => W.triggerNucCalibration());
    document.getElementById('mute-btn')?.addEventListener('click', (e) => {
      const on = A.toggleMute();
      e.currentTarget.textContent = on ? '🔊 SFX' : '🔇 MUTE';
    });

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keys.add(e.code);
      if (e.code === 'Digit1') W.setSensor(0);
      else if (e.code === 'Digit2') W.setSensor(1);
      else if (e.code === 'Digit3') W.setSensor(2);
      else if (e.code === 'Space') {
        if (W.state.phase === 'playing') W.triggerActivePing(false);
        else if (W.state.phase === 'title' || W.state.phase === 'gameover' || W.state.phase === 'victory') W.startNewGame();
      } else if (e.code === 'KeyF') W.launchThermalFlare();
      else if (e.code === 'KeyN') W.triggerNucCalibration();
    });
    window.addEventListener('keyup', (e) => keys.delete(e.code));

    const stage = document.getElementById('vp-stage');
    const updatePtr = (e) => {
      const r = stage.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2.4;
      const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2.4;
      pointer.mx = Math.max(-1, Math.min(1, nx));
      pointer.my = Math.max(-1, Math.min(1, ny));
    };
    stage?.addEventListener('pointerdown', (e) => {
      if (W.state.phase !== 'playing') return;
      pointer.down = true;
      updatePtr(e);
    });
    stage?.addEventListener('pointermove', (e) => { if (pointer.down) updatePtr(e); });
    window.addEventListener('pointerup', () => { pointer.down = false; });

    let lastMs = performance.now();
    function tick(now) {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastMs) * 0.001));
      lastMs = now;
      W.update(dt, getMoveInput());
      R.render(W);
      renderMiniMap();
      syncDom();
      requestAnimationFrame(tick);
    }
    syncDom();
    requestAnimationFrame(tick);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (window.self !== window.top) {
      const backEl = document.getElementById('back-vault-link');
      if (backEl) backEl.style.display = 'none';
    }
    boot();
  });
})();
