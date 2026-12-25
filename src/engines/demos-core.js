// ============================================================================
// TACTILE STYLE VAULT — All 16 Interactive Mini-Games & Upgraded 2026 Engines
// ============================================================================
window.Vault = window.Vault || {}; window.Vault.Engines = window.Vault.Engines || {}; window.Vault.Engines.Core = (() => {
  const playSfx = (type) => window.Vault.Audio && window.Vault.Audio.play(type);

  // Build procedural bevel displacement map for #8 Liquid Glass HUD refraction
  function injectHudLensMap() {
    const imgEl = document.getElementById('hud-disp-map');
    if (!imgEl) return;
    const size = 96;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const d = img.data;
    const half = size / 2;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = (x + 0.5 - half) / half;
        const ny = (y + 0.5 - half) / half;
        const edge = Math.max(Math.abs(nx), Math.abs(ny));
        const rim = Math.max(0, (edge - 0.62) / 0.38);
        const s = rim * rim;
        const len = Math.hypot(nx, ny) || 1;
        const i = (y * size + x) * 4;
        d[i] = Math.round(128 + (nx / len) * s * 115);
        d[i + 1] = Math.round(128 + (ny / len) * s * 115);
        d[i + 2] = 128;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    imgEl.setAttribute('href', c.toDataURL('image/png'));
  }

  // Return HTML markup for each style's interactive stage
  function getStageMarkup(id) {
    switch (id) {
      case 'papercraft':
        return `
          <div class="paper-stage paper-grain relative h-60 overflow-hidden flex items-center justify-center select-none">
            <span class="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full text-xs font-medium bg-[#3E2F23]/85 text-[#FAF5EC]">
              Bấm ô giấy để mở/gập bản lề 3D
            </span>
            <div id="paper-grid" class="paper-board grid grid-cols-3 gap-1.5 p-2.5 rounded-xl bg-[#DFD3C0] border-2 border-[#FFFDF8]"></div>
          </div>`;

      case 'risograph':
        return `
          <div class="relative h-60 bg-[#F4EFE4] overflow-hidden select-none" id="riso-wrap">
            <canvas id="riso-canvas" width="520" height="240" class="w-full h-full block cursor-move"></canvas>
            <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded text-xs font-mono font-bold bg-[#1C1B19] text-[#F4EFE4]">
                48 LPI · Kéo chuột lệch bản mực
              </span>
              <div class="flex items-center gap-1 pointer-events-auto">
                <button id="riso-mode-btn" type="button" class="px-2 py-0.5 rounded text-xs font-mono font-bold bg-[#FAF6ED] text-[#1C1B19] border border-[#1C1B19] cursor-pointer">
                  Overprint
                </button>
                <button id="riso-reset-btn" type="button" class="px-2 py-0.5 rounded text-xs font-mono font-bold bg-[#FF48B0] text-white border border-[#1C1B19] cursor-pointer">
                  Đổi hình
                </button>
              </div>
            </div>
            <div id="riso-telemetry" class="absolute bottom-2 left-2.5 px-2 py-0.5 rounded text-[11px] font-mono bg-[#F4EFE4]/90 text-[#1C1B19] border border-[#1C1B19]/30 pointer-events-none">
              DRIFT: +3.0px, -2.0px · MAX INK: 80%
            </div>
          </div>`;

      case 'hardware':
        return `
          <div class="relative h-60 bg-[#1B1B19] flex items-center justify-center p-3 select-none">
            <div id="hw-chassis" class="hw-shell bone relative w-full max-w-[388px] rounded-2xl p-3 flex flex-col gap-2 border border-white/30">
              <!-- Top silkscreen & screws (4px grid) -->
              <div class="flex items-center justify-between text-[10px] font-mono tracking-wider">
                <div class="flex items-center gap-2">
                  <span class="hw-screw"></span>
                  <span class="font-bold">PLAY-OP // SN 47-Δ</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="opacity-70">CH 01 · 38400 BAUD</span>
                  <button id="hw-chassis-btn" type="button" class="px-1.5 py-0.5 rounded bg-black/15 hover:bg-black/25 font-mono text-[10px] font-bold cursor-pointer">
                    BONE/GRAPH
                  </button>
                  <span class="hw-screw"></span>
                </div>
              </div>
              <!-- Main deck: Sharp 1-bit LCD + Controls + Interactive Crank -->
              <div class="flex items-center gap-3">
                <div class="hw-lcd rounded-lg p-1.5 flex-1">
                  <canvas id="hw-canvas" width="200" height="120" class="pixelated-canvas w-full h-[128px] block rounded-sm"></canvas>
                </div>
                <!-- Tactile Buttons & Speaker -->
                <div class="flex flex-col items-center justify-between h-[136px] py-0.5 shrink-0">
                  <div class="flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-[#FF5A00] shadow-[0_0_6px_#FF5A00]"></span>
                    <div class="hw-speaker-grille w-10 h-4 rounded"></div>
                  </div>
                  <button id="hw-jump-btn" type="button" class="hw-btn-orange w-12 h-12 rounded-full text-white font-mono text-[11px] font-bold flex items-center justify-center cursor-pointer">
                    A
                  </button>
                  <button id="hw-invert-btn" type="button" class="hw-btn-gray px-2 py-0.5 rounded-full text-[#EAE6DE] font-mono text-[10px] cursor-pointer">
                    INV
                  </button>
                </div>
                <!-- Interactive Hall-Effect Rotary Crank -->
                <div class="flex flex-col items-center justify-center gap-1 shrink-0">
                  <canvas id="hw-crank" width="54" height="54" class="cursor-grab active:cursor-grabbing"></canvas>
                  <span id="hw-crank-deg" class="text-[10px] font-mono font-bold opacity-80">CRANK 0°</span>
                </div>
              </div>
            </div>
          </div>`;

      case 'parallax':
        return `
          <div class="relative h-60 overflow-hidden select-none cursor-pointer" id="parallax-wrap">
            <canvas id="parallax-canvas" width="520" height="240" class="w-full h-full block"></canvas>
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium bg-black/35 text-amber-50 backdrop-blur-sm pointer-events-none">
              Nhấn / Giữ chuột để chim bay lượn qua thung lũng
            </span>
          </div>`;

      case 'spritestack':
        return `
          <div class="relative h-60 overflow-hidden select-none cursor-crosshair" id="stack-wrap">
            <canvas id="stack-canvas" width="520" height="240" class="w-full h-full block"></canvas>
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium bg-[#1F2D24]/80 text-[#F4F1DE] pointer-events-none">
              Di chuột trên sân để lái xe Pixel 3D Drift!
            </span>
          </div>`;

      case 'clay':
        return `
          <div class="clay-stage relative h-60 overflow-hidden flex items-center justify-center select-none">
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium bg-[#4A382B]/80 text-[#FFF9F2]">
              Bấm khối đất sét cạnh ô trống để trượt xếp hình
            </span>
            <div id="clay-board" class="relative w-[198px] h-[198px] mt-4 rounded-3xl p-2.5 bg-[#D4C1AD] shadow-[inset_0_4px_10px_rgba(75,52,33,0.28),0_12px_24px_rgba(75,52,33,0.16)] border-2 border-[#EFE5D8]"></div>
          </div>`;

      case 'swiss':
        return `
          <div class="swiss-stage relative h-60 overflow-hidden select-none cursor-pointer">
            <canvas id="swiss-canvas" width="520" height="240" class="w-full h-full block"></canvas>
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <span class="px-2.5 py-1 rounded-md text-xs font-bold bg-[#141413] text-[#F6F4EE]">
                Bấm nối các trạm để tàu chạy!
              </span>
              <button id="swiss-clear" type="button" class="pointer-events-auto px-2.5 py-1 rounded-md text-xs font-bold bg-[#F6F4EE] text-[#141413] border-2 border-[#141413] shadow-[2px_2px_0_#141413] cursor-pointer">
                Xóa tuyến
              </button>
            </div>
          </div>`;

      case 'liquidglass':
        return `
          <div class="relative h-60 overflow-hidden select-none" id="liquid-game-wrap">
            <canvas id="liquid-game-canvas" width="520" height="240" class="w-full h-full block cursor-pointer"></canvas>
            <!-- Top Control Layer HUD -->
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <div class="lg-hud-el game-liquid-hud lg-clear px-3 py-1.5 rounded-full flex items-center gap-2 text-white text-xs font-semibold">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]"></span>
                <span>Năng lượng: <span id="orb-score" class="font-mono">120</span></span>
              </div>
              <!-- iOS 26.1 / 27 Accessibility Mode Switcher -->
              <div class="lg-hud-el game-liquid-hud lg-clear p-0.5 rounded-full flex items-center gap-0.5 pointer-events-auto text-[11px]">
                <button data-lgmode="lg-clear" class="lg-mode-btn px-2 py-1 rounded-full font-semibold bg-white/30 text-white cursor-pointer">Clear</button>
                <button data-lgmode="lg-tinted" class="lg-mode-btn px-2 py-1 rounded-full font-medium text-white/85 cursor-pointer">Tinted</button>
                <button data-lgmode="lg-solid" class="lg-mode-btn px-2 py-1 rounded-full font-medium text-white/85 cursor-pointer">WCAG</button>
              </div>
            </div>
            <!-- Bottom Pill Skill Dock -->
            <div class="lg-hud-el game-liquid-hud lg-clear absolute bottom-3 left-1/2 -translate-x-1/2 p-1.5 rounded-full flex items-center gap-1.5">
              <button data-skill="pulse" class="lg-skill-btn px-3 py-1 rounded-full text-xs font-semibold text-white bg-white/25 border border-white/40 transition active:scale-95 cursor-pointer">Sóng Âm</button>
              <button data-skill="bloom" class="lg-skill-btn px-3 py-1 rounded-full text-xs font-medium text-white/90 hover:bg-white/15 transition active:scale-95 cursor-pointer">Đom Đóm</button>
              <button data-skill="shield" class="lg-skill-btn px-3 py-1 rounded-full text-xs font-medium text-white/90 hover:bg-white/15 transition active:scale-95 cursor-pointer">Khiên Kính</button>
            </div>
          </div>`;

      case 'kintsugi':
        return `
          <div class="lacquer-stage relative h-60 overflow-hidden flex items-center justify-center select-none">
            <span class="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full text-xs font-medium bg-black/50 text-[#F2D58F] border border-[#8E6F34]/60">
              Đặt quân cờ Sứ &amp; Ngọc nối mạch vàng Kintsugi
            </span>
            <div class="lacquer-board relative mt-4 p-3 rounded-2xl">
              <svg id="kintsugi-lines" viewBox="0 0 168 168" class="absolute inset-3 w-[168px] h-[168px] pointer-events-none"></svg>
              <div id="kintsugi-grid" class="relative z-10 grid grid-cols-4 gap-2 w-[168px] h-[168px]"></div>
            </div>
          </div>`;

      case 'crt':
        return `
          <div class="relative h-60 bg-[#0D0A06] overflow-hidden select-none cursor-crosshair">
            <canvas id="crt-canvas" width="420" height="196" class="w-full h-full block transition-transform duration-75"></canvas>
            <div class="crt-glass-overlay absolute inset-0 pointer-events-none"></div>
            <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
              <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#261D0B]/90 text-[#FFB000] border border-[#FFB000]/40">
                P3 AMBER 602nm // BẤM PHÁT XUNG SONAR
              </span>
              <span id="crt-ping-tag" class="px-2 py-0.5 rounded text-[11px] font-mono bg-[#261D0B]/90 text-[#FFE299] border border-[#FFB000]/30">
                7-LAYER CRT
              </span>
            </div>
          </div>`;

      case 'sumie':
        return `
          <div class="paper-grain relative h-60 bg-[#F3ECE0] overflow-hidden select-none cursor-pointer" id="ink-wrap">
            <canvas id="ink-canvas" width="520" height="240" class="w-full h-full block" style="filter: url(#watercolor-bleed);"></canvas>
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium bg-[#1F1E1B]/85 text-[#F3ECE0] pointer-events-none">
              Chạm giấy thả hoa mực Chu Sa dẫn cá Koi
            </span>
            <div class="absolute bottom-3 right-3 w-8 h-8 rounded-sm border-2 border-[#C83E2B] flex items-center justify-center text-[#C83E2B] font-serif text-xs font-bold opacity-85 pointer-events-none">墨</div>
          </div>`;

      case 'voronoi':
        return `
          <div class="relative h-60 bg-[#131118] overflow-hidden select-none cursor-pointer" id="voronoi-wrap">
            <canvas id="voronoi-canvas" width="260" height="120" class="w-full h-full block"></canvas>
            <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
              <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/70 text-amber-200 border border-amber-400/40">
                Bấm thắp sáng mảnh kính
              </span>
              <button id="voronoi-algo-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#D9A441] text-[#18151E] cursor-pointer">
                Chế độ: 2-Pass Chuẩn
              </button>
            </div>
          </div>`;

      case 'cyanotype':
        return `
          <div class="relative h-60 overflow-hidden select-none cursor-pointer" style="background-color:#153759; background-image: linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px); background-size: 16px 16px;">
            <canvas id="gear-canvas" width="520" height="240" class="w-full h-full block"></canvas>
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-sm text-xs font-mono font-semibold bg-[#0E263E]/90 text-[#E6F2FF] border border-white/30 pointer-events-none">
              FIG.13 // BẤM CHỐT TRẮNG ĐỂ LẮP BÁNH RĂNG ĐỒNG
            </span>
          </div>`;

      case 'felt':
        return `
          <div class="felt-stage paper-grain relative h-60 overflow-hidden flex flex-col items-center justify-center p-4 select-none">
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium bg-[#4E3D2E]/85 text-[#FFF9EE]">
              Bấm miếng vải nỉ để khâu chuyển cúc áo!
            </span>
            <div id="felt-row" class="mt-4 flex items-center gap-3"></div>
          </div>`;

      case 'dither':
        return `
          <div class="relative h-60 bg-[#181619] overflow-hidden select-none cursor-grab active:cursor-grabbing" id="dither-wrap">
            <canvas id="dither-canvas" width="160" height="76" class="pixelated-canvas w-full h-full block"></canvas>
            <div class="absolute top-2 left-2 right-2 flex flex-wrap items-center justify-between gap-1 pointer-events-none">
              <span class="px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-[#181619]/90 text-[#EAE3D2] border border-[#EAE3D2]/60">
                Kéo xoay Camera 3D
              </span>
              <div class="flex items-center gap-1 pointer-events-auto">
                <button id="dt-pattern-btn" type="button" class="px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-[#EAE3D2] text-[#181619] cursor-pointer">BlueNoise</button>
                <button id="dt-map-btn" type="button" class="px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-[#EAE3D2] text-[#181619] cursor-pointer">SphereMap</button>
                <button id="dt-res-btn" type="button" class="px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-bold bg-[#181619] text-[#EAE3D2] border border-[#EAE3D2] cursor-pointer">ANALOG 2×</button>
              </div>
            </div>
          </div>`;

      case 'iridescent':
        return `
          <div class="relative h-60 overflow-hidden select-none cursor-pointer" id="bubble-wrap">
            <canvas id="bubble-canvas" width="520" height="240" class="w-full h-full block"></canvas>
            <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 text-white border border-white/30 backdrop-blur-md pointer-events-none">
              Chạm giọt kính quang học để tách đôi &amp; phát hợp âm!
            </span>
          </div>`;

      default:
        return `
          <div class="relative h-60 flex items-center justify-center p-6 text-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-200">
            <div>
              <div class="text-xs uppercase tracking-widest opacity-60">Custom Vault Entry</div>
              <div class="text-sm font-semibold mt-1">Phong cách sưu tầm cá nhân</div>
            </div>
          </div>`;
    }
  }

  let loopStarted = false;

  function mountAll() {
    injectHudLensMap();

    // --- 1. PAPERCRAFT ---
    const paperGrid = document.getElementById('paper-grid');
    if (paperGrid && !paperGrid.dataset.bound) {
      paperGrid.dataset.bound = '1';
      const paperSVGs = [
        `<svg viewBox="0 0 40 48" class="w-10 h-11"><polygon points="20,3 35,24 27,24 37,40 3,40 13,24 5,24" fill="#2F6F4E" stroke="#FFFDF9" stroke-width="2"/><rect x="17" y="40" width="6" height="7" fill="#8C6239"/></svg>`,
        `<svg viewBox="0 0 40 48" class="w-10 h-11"><polygon points="20,5 36,21 4,21" fill="#D95D39" stroke="#FFFDF9" stroke-width="2"/><rect x="8" y="21" width="24" height="24" fill="#FAF5EC" stroke="#FFFDF9" stroke-width="2"/><rect x="16" y="31" width="8" height="14" fill="#8C6239"/></svg>`,
        `<svg viewBox="0 0 40 48" class="w-10 h-11"><circle cx="20" cy="18" r="12" fill="#E6A145" stroke="#FFFDF9" stroke-width="2"/><rect x="16" y="28" width="8" height="17" fill="#FAF5EC" stroke="#FFFDF9" stroke-width="2"/></svg>`
      ];
      for (let i = 0; i < 9; i++) {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'paper-tile w-12 h-12 rounded-lg relative flex items-center justify-center cursor-pointer';
        const poppedInit = [1, 2, 4, 6, 7].includes(i);
        const prop = document.createElement('div');
        prop.className = `paper-prop pointer-events-none ${poppedInit ? 'popped' : 'folded'}`;
        prop.innerHTML = paperSVGs[i % 3];
        tile.appendChild(prop);
        if (poppedInit) tile.style.backgroundColor = '#E7DEC9';
        tile.addEventListener('click', () => {
          const isPop = prop.classList.contains('popped');
          prop.classList.toggle('popped', !isPop);
          prop.classList.toggle('folded', isPop);
          tile.style.backgroundColor = !isPop ? '#E7DEC9' : '#F4EDE0';
          playSfx('paper');
        });
        paperGrid.appendChild(tile);
      }
    }

    // --- 2. UPGRADED RISOGRAPH 48 LPI ENGINE ---
    const risoCanvas = document.getElementById('riso-canvas');
    let risoState = { driftX: 3.5, driftY: -2.0, overprint: true, motif: 0, dragging: false };
    function drawRisograph() {
      if (!risoCanvas) return;
      const ctx = risoCanvas.getContext('2d');
      const w = risoCanvas.width;
      const h = risoCanvas.height;

      // Warm uncoated paper base #F4EFE4 + subtle fiber speckles
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#F4EFE4';
      ctx.fillRect(0, 0, w, h);

      // Helper: draw one angled 48 LPI halftone ink drum (capped at 80% ink coverage)
      function drawInkPlate(color, angleDeg, ox, oy, shapeFn) {
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');

        // Draw shape mask density (0..0.80 cap!)
        shapeFn(octx, w, h);
        const maskData = octx.getImageData(0, 0, w, h).data;

        // Render coarse 48 LPI angled halftone dots onto plate canvas
        const plate = document.createElement('canvas');
        plate.width = w;
        plate.height = h;
        const pctx = plate.getContext('2d');
        pctx.fillStyle = color;

        const pitch = 6.2; // Coarse ~48 LPI dot screen spacing
        const rad = (angleDeg * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const diag = Math.hypot(w, h);

        for (let gy = -diag / 2; gy <= diag / 2; gy += pitch) {
          for (let gx = -diag / 2; gx <= diag / 2; gx += pitch) {
            const sx = Math.round(w / 2 + gx * cos - gy * sin);
            const sy = Math.round(h / 2 + gx * sin + gy * cos);
            if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;
            const alpha = maskData[(sy * w + sx) * 4 + 3] / 255;
            if (alpha < 0.05) continue;

            // Cap max coverage at 80% + realistic +-6% ink roller density variation
            const noise = 1 + (Math.sin(sx * 12.9898 + sy * 78.233) * 43758.5453 % 1) * 0.12 - 0.06;
            const capped = Math.min(0.80, alpha * 0.80 * noise);
            const dotR = Math.sqrt(capped) * (pitch * 0.54);
            pctx.beginPath();
            pctx.arc(sx + ox, sy + oy, dotR, 0, Math.PI * 2);
            pctx.fill();
          }
        }

        // Soy ink semi-transparent optical overprint vs knockout
        ctx.save();
        ctx.globalCompositeOperation = risoState.overprint ? 'multiply' : 'source-over';
        ctx.globalAlpha = risoState.overprint ? 0.90 : 0.96;
        ctx.drawImage(plate, 0, 0);
        ctx.restore();
      }

      const dx = risoState.driftX;
      const dy = risoState.driftY;

      // Plate 1: Sunflower Yellow (0 deg) — slight roller drift 0.4x
      drawInkPlate('#FFD800', 0, -dx * 0.4, -dy * 0.4, (c) => {
        const g = c.createRadialGradient(210, 125, 10, 210, 125, 92);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(0.75, 'rgba(0,0,0,0.75)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.beginPath();
        if (risoState.motif === 0) c.arc(210, 126, 82, 0, Math.PI * 2);
        else c.roundRect(118, 56, 165, 138, 18);
        c.fill();
      });

      // Plate 2: Medium Cobalt Blue (-15.5 deg) — consistent directional drift
      drawInkPlate('#0078BF', -15.5, dx * 0.7, dy * 0.7, (c) => {
        const g = c.createLinearGradient(220, 50, 390, 200);
        g.addColorStop(0, 'rgba(0,0,0,0.95)');
        g.addColorStop(1, 'rgba(0,0,0,0.45)');
        c.fillStyle = g;
        c.beginPath();
        if (risoState.motif === 0) {
          c.moveTo(295, 48);
          c.lineTo(395, 194);
          c.lineTo(195, 194);
          c.closePath();
        } else {
          c.arc(312, 126, 74, 0, Math.PI * 2);
        }
        c.fill();
      });

      // Plate 3: Fluorescent Pink (+15.5 deg) — directional drift 1.2x
      drawInkPlate('#FF48B0', 15.5, dx * 1.2, dy * 1.2, (c) => {
        c.fillStyle = 'rgba(0,0,0,0.88)';
        c.beginPath();
        if (risoState.motif === 0) c.arc(348, 108, 58, 0, Math.PI * 2);
        else {
          c.moveTo(256, 46);
          c.lineTo(335, 126);
          c.lineTo(256, 204);
          c.lineTo(177, 126);
          c.closePath();
        }
        c.fill();
      });

      // Registration crop marks (authentic print proof detail)
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(28, 27, 25, 0.55)';
      ctx.lineWidth = 1;
      [[18, 222], [502, 222]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.moveTo(rx - 6, ry); ctx.lineTo(rx + 6, ry);
        ctx.moveTo(rx, ry - 6); ctx.lineTo(rx, ry + 6);
        ctx.stroke();
      });

      const tel = document.getElementById('riso-telemetry');
      if (tel) {
        tel.textContent = `DRIFT: ${dx >= 0 ? '+' : ''}${dx.toFixed(1)}px, ${dy >= 0 ? '+' : ''}${dy.toFixed(1)}px · 48 LPI · CAP 80%`;
      }
    }

    if (risoCanvas && !risoCanvas.dataset.bound) {
      risoCanvas.dataset.bound = '1';
      drawRisograph();
      risoCanvas.addEventListener('pointerdown', () => { risoState.dragging = true; });
      window.addEventListener('pointerup', () => { risoState.dragging = false; });
      risoCanvas.addEventListener('pointermove', (e) => {
        if (!risoState.dragging) return;
        const r = risoCanvas.getBoundingClientRect();
        risoState.driftX = (((e.clientX - r.left) / r.width) - 0.5) * 18;
        risoState.driftY = (((e.clientY - r.top) / r.height) - 0.5) * 14;
        drawRisograph();
      });
      document.getElementById('riso-mode-btn')?.addEventListener('click', (e) => {
        risoState.overprint = !risoState.overprint;
        e.currentTarget.textContent = risoState.overprint ? 'Overprint' : 'Knockout';
        playSfx('stamp');
        drawRisograph();
      });
      document.getElementById('riso-reset-btn')?.addEventListener('click', () => {
        risoState.motif = (risoState.motif + 1) % 2;
        playSfx('stamp');
        drawRisograph();
      });
    }

    // --- 3. UPGRADED PLAYDATE / TEENAGE ENGINEERING HARDWARE + INTERACTIVE CRANK ---
    const hwCanvas = document.getElementById('hw-canvas');
    const hwCrankCanvas = document.getElementById('hw-crank');
    const hwPlayer = { y: 82, vy: 0, grounded: true, score: 0, invert: false, crankAngle: 0, speedMul: 1 };
    let hwObsX = 200;

    function drawCrank() {
      if (!hwCrankCanvas) return;
      const c = hwCrankCanvas.getContext('2d');
      c.clearRect(0, 0, 54, 54);
      // Recessed well
      c.fillStyle = 'rgba(0,0,0,0.22)';
      c.beginPath(); c.arc(27, 27, 23, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.3)';
      c.lineWidth = 1.5;
      c.stroke();
      // Tick marks
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        c.strokeStyle = 'rgba(255,255,255,0.35)';
        c.beginPath();
        c.moveTo(27 + Math.cos(a) * 18, 27 + Math.sin(a) * 18);
        c.lineTo(27 + Math.cos(a) * 22, 27 + Math.sin(a) * 22);
        c.stroke();
      }
      // Aluminum crank arm + TE Orange grip knob
      const kx = 27 + Math.cos(hwPlayer.crankAngle) * 14;
      const ky = 27 + Math.sin(hwPlayer.crankAngle) * 14;
      c.strokeStyle = '#CFCBC0';
      c.lineWidth = 5;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(27, 27); c.lineTo(kx, ky); c.stroke();
      c.fillStyle = '#FF5A00';
      c.beginPath(); c.arc(kx, ky, 6.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#52524E';
      c.beginPath(); c.arc(27, 27, 4, 0, Math.PI * 2); c.fill();

      const degEl = document.getElementById('hw-crank-deg');
      if (degEl) {
        const deg = Math.round(((hwPlayer.crankAngle * 180) / Math.PI + 360) % 360);
        degEl.textContent = `CRANK ${deg}°`;
      }
    }

    if (hwCanvas && !hwCanvas.dataset.bound) {
      hwCanvas.dataset.bound = '1';
      drawCrank();
      const doJump = () => {
        if (hwPlayer.grounded) {
          hwPlayer.vy = -6.4;
          hwPlayer.grounded = false;
          playSfx('mech');
        }
      };
      document.getElementById('hw-jump-btn')?.addEventListener('pointerdown', doJump);
      hwCanvas.addEventListener('pointerdown', doJump);
      document.getElementById('hw-invert-btn')?.addEventListener('click', () => {
        hwPlayer.invert = !hwPlayer.invert;
        playSfx('mech');
      });
      document.getElementById('hw-chassis-btn')?.addEventListener('click', () => {
        const ch = document.getElementById('hw-chassis');
        if (!ch) return;
        ch.classList.toggle('bone');
        ch.classList.toggle('graphite');
        playSfx('mech');
      });

      let crankDrag = false;
      let lastCrankStep = 0;
      hwCrankCanvas?.addEventListener('pointerdown', (e) => {
        crankDrag = true;
        hwCrankCanvas.setPointerCapture(e.pointerId);
      });
      hwCrankCanvas?.addEventListener('pointermove', (e) => {
        if (!crankDrag) return;
        const r = hwCrankCanvas.getBoundingClientRect();
        const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
        hwPlayer.crankAngle = a;
        // Crank directly modulates Playdate time/speed!
        hwPlayer.speedMul = 0.4 + (((a + Math.PI) / (Math.PI * 2)) * 2.2);
        const step = Math.floor((a + Math.PI) * 3);
        if (step !== lastCrankStep) {
          lastCrankStep = step;
          playSfx('crank');
        }
        drawCrank();
      });
      hwCrankCanvas?.addEventListener('pointerup', () => { crankDrag = false; });
    }

    // --- 4. PARALLAX ---
    const pxCanvas = document.getElementById('parallax-canvas');
    let pxHolding = false;
    const bird = { y: 105, vy: 0, trail: [] };
    const pxWrap = document.getElementById('parallax-wrap');
    if (pxWrap && !pxWrap.dataset.bound) {
      pxWrap.dataset.bound = '1';
      pxWrap.addEventListener('pointerdown', () => { pxHolding = true; playSfx('paper'); });
      window.addEventListener('pointerup', () => { pxHolding = false; });
    }

    // --- 5. SPRITE STACKING ---
    const stCanvas = document.getElementById('stack-canvas');
    const car = { x: 260, y: 125, angle: -0.4, speed: 2.1, targetX: 340, targetY: 120, skids: [] };
    const stWrap = document.getElementById('stack-wrap');
    if (stWrap && !stWrap.dataset.bound) {
      stWrap.dataset.bound = '1';
      stWrap.addEventListener('pointermove', (e) => {
        const r = stCanvas.getBoundingClientRect();
        car.targetX = ((e.clientX - r.left) / r.width) * stCanvas.width;
        car.targetY = ((e.clientY - r.top) / r.height) * stCanvas.height;
      });
      stWrap.addEventListener('pointerdown', () => playSfx('stamp'));
    }

    // --- 6. MATTE CLAY ---
    const clayBoard = document.getElementById('clay-board');
    if (clayBoard && !clayBoard.dataset.bound) {
      clayBoard.dataset.bound = '1';
      const clayColors = [
        { bg: '#E06D53', depth: '#B04A33' }, { bg: '#5B9A8B', depth: '#3E7366' },
        { bg: '#E8B85A', depth: '#BA8B32' }, { bg: '#5D6D9E', depth: '#3F4E7A' },
        { bg: '#D97B93', depth: '#A85269' }, { bg: '#7EA16B', depth: '#597848' },
        { bg: '#E06D53', depth: '#B04A33' }, { bg: '#5B9A8B', depth: '#3E7366' }
      ];
      let clayGrid = [0, 1, 2, 3, null, 4, 6, 7, 5];
      function renderClay() {
        clayBoard.innerHTML = '';
        clayGrid.forEach((val, idx) => {
          if (val === null) return;
          const row = Math.floor(idx / 3), col = idx % 3, c = clayColors[val];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'clay-block absolute w-[54px] h-[54px] flex items-center justify-center text-white font-bold text-sm cursor-pointer';
          btn.style.backgroundColor = c.bg;
          btn.style.setProperty('--clay-depth', c.depth);
          btn.style.left = `${10 + col * 60}px`;
          btn.style.top = `${8 + row * 59}px`;
          btn.textContent = val + 1;
          btn.addEventListener('click', () => {
            const emptyIdx = clayGrid.indexOf(null);
            const er = Math.floor(emptyIdx / 3), ec = emptyIdx % 3;
            if (Math.abs(er - row) + Math.abs(ec - col) === 1) {
              clayGrid[emptyIdx] = val;
              clayGrid[idx] = null;
              playSfx('clay');
              renderClay();
            }
          });
          clayBoard.appendChild(btn);
        });
      }
      renderClay();
    }

    // --- 7. SWISS GRAPHIC ---
    const swCanvas = document.getElementById('swiss-canvas');
    const stations = [
      { x: 90, y: 85, type: 'circle' }, { x: 215, y: 68, type: 'triangle' },
      { x: 355, y: 90, type: 'square' }, { x: 435, y: 168, type: 'circle' },
      { x: 265, y: 182, type: 'square' }, { x: 125, y: 175, type: 'triangle' }
    ];
    let route = [0, 1, 2, 4, 5];
    let trainT = 0;
    if (swCanvas && !swCanvas.dataset.bound) {
      swCanvas.dataset.bound = '1';
      swCanvas.addEventListener('pointerdown', (e) => {
        const r = swCanvas.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width) * swCanvas.width;
        const my = ((e.clientY - r.top) / r.height) * swCanvas.height;
        stations.forEach((s, i) => {
          if (Math.hypot(s.x - mx, s.y - my) < 26 && route[route.length - 1] !== i) {
            const ex = route.indexOf(i);
            if (ex >= 0) route.splice(ex, 1);
            route.push(i);
            playSfx('mech');
          }
        });
      });
      document.getElementById('swiss-clear')?.addEventListener('click', (e) => {
        e.stopPropagation();
        route = [0];
        playSfx('stamp');
      });
    }

    // --- 8. UPGRADED LIQUID GLASS HUD (Clear / Tinted / WCAG Solid) ---
    const lgCanvas = document.getElementById('liquid-game-canvas');
    let orbScore = 120, shieldOn = false;
    const lgOrbs = Array.from({ length: 18 }, (_, i) => ({
      x: 40 + (i * 31) % 450, y: 35 + (i * 53) % 180,
      vx: (Math.random() - 0.5) * 1.1, vy: (Math.random() - 0.5) * 1.1,
      r: 6 + (i % 4) * 3, hue: i % 2 === 0 ? '#2EC4B6' : '#FF9F1C'
    }));
    const lgRipples = [];
    if (lgCanvas && !lgCanvas.dataset.bound) {
      lgCanvas.dataset.bound = '1';
      lgCanvas.addEventListener('pointerdown', (e) => {
        const r = lgCanvas.getBoundingClientRect();
        lgRipples.push({ x: ((e.clientX - r.left) / r.width) * lgCanvas.width, y: ((e.clientY - r.top) / r.height) * lgCanvas.height, r: 4, alpha: 0.9 });
        orbScore += 10;
        const sc = document.getElementById('orb-score');
        if (sc) sc.textContent = orbScore;
        playSfx('glass');
      });
      document.querySelectorAll('.lg-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.lgmode;
          document.querySelectorAll('.lg-mode-btn').forEach(b => {
            b.className = b === btn
              ? 'lg-mode-btn px-2 py-1 rounded-full font-semibold bg-white/30 text-white cursor-pointer'
              : 'lg-mode-btn px-2 py-1 rounded-full font-medium text-white/85 cursor-pointer';
          });
          document.querySelectorAll('.lg-hud-el').forEach(el => {
            el.classList.remove('lg-clear', 'lg-tinted', 'lg-solid');
            el.classList.add(mode);
          });
          playSfx('glass');
        });
      });
      document.querySelectorAll('.lg-skill-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.lg-skill-btn').forEach(b => {
            b.className = b === btn
              ? 'lg-skill-btn px-3 py-1 rounded-full text-xs font-semibold text-white bg-white/25 border border-white/40 transition active:scale-95 cursor-pointer'
              : 'lg-skill-btn px-3 py-1 rounded-full text-xs font-medium text-white/90 hover:bg-white/15 transition active:scale-95 cursor-pointer';
          });
          const sk = btn.dataset.skill;
          if (sk === 'pulse') lgRipples.push({ x: 260, y: 120, r: 8, alpha: 1 });
          if (sk === 'bloom') lgOrbs.forEach(o => { o.vx *= 2.1; o.vy *= 2.1; });
          shieldOn = sk === 'shield';
          playSfx('glass');
        });
      });
    }

    // --- 9. KINTSUGI LACQUER ---
    const kintsugiGrid = document.getElementById('kintsugi-grid');
    const kintsugiSvg = document.getElementById('kintsugi-lines');
    if (kintsugiGrid && !kintsugiGrid.dataset.bound) {
      kintsugiGrid.dataset.bound = '1';
      const stones = [1, 0, 2, 0, 1, 1, 0, 2, 0, 1, 2, 0, 0, 0, 2, 1];
      let nextStone = 1;
      function renderKintsugi() {
        kintsugiGrid.innerHTML = '';
        let linesHtml = '';
        for (let i = 0; i < 4; i++) {
          const pos = 18 + i * 44;
          linesHtml += `<line x1="${pos}" y1="18" x2="${pos}" y2="150" stroke="rgba(212,175,55,0.22)" stroke-width="1"/>`;
          linesHtml += `<line x1="18" y1="${pos}" x2="150" y2="${pos}" stroke="rgba(212,175,55,0.22)" stroke-width="1"/>`;
        }
        for (let i = 0; i < 16; i++) {
          if (!stones[i]) continue;
          const r = Math.floor(i / 4), c = i % 4;
          const x1 = 18 + c * 44, y1 = 18 + r * 44;
          [[0, 1], [1, 0]].forEach(([dr, dc]) => {
            const nr = r + dr, nc = c + dc;
            if (nr < 4 && nc < 4 && stones[nr * 4 + nc] === stones[i]) {
              const x2 = 18 + nc * 44, y2 = 18 + nr * 44;
              const mx = (x1 + x2) / 2 + (dr ? 4 : 0), my = (y1 + y2) / 2 + (dc ? -4 : 0);
              linesHtml += `<path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" stroke="#F5C857" stroke-width="3" fill="none"/>`;
            }
          });
        }
        kintsugiSvg.innerHTML = linesHtml;
        stones.forEach((st, idx) => {
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition transform hover:scale-105';
          if (st === 1) cell.classList.add('porcelain-jade');
          else if (st === 2) cell.classList.add('porcelain-ivory');
          cell.addEventListener('click', () => {
            if (stones[idx] === 0) { stones[idx] = nextStone; nextStone = nextStone === 1 ? 2 : 1; }
            else stones[idx] = 0;
            playSfx('ceramic');
            renderKintsugi();
          });
          kintsugiGrid.appendChild(cell);
        });
      }
      renderKintsugi();
    }

    // --- 10. UPGRADED 7-LAYER AMBER P3 CRT RADAR ---
    const crtCanvas = document.getElementById('crt-canvas');
    let radarAngle = 0;
    let crtBreath = 0; // Raster bloom / CRT-breathing pulse!
    const radarBlips = [
      { x: 158, y: 66, locked: false },
      { x: 268, y: 126, locked: true },
      { x: 230, y: 58, locked: false }
    ];
    if (crtCanvas && !crtCanvas.dataset.bound) {
      crtCanvas.dataset.bound = '1';
      crtCanvas.addEventListener('pointerdown', (e) => {
        const r = crtCanvas.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width) * crtCanvas.width;
        const my = ((e.clientY - r.top) / r.height) * crtCanvas.height;
        let hit = false;
        radarBlips.forEach(b => { if (Math.hypot(b.x - mx, b.y - my) < 24) { b.locked = !b.locked; hit = true; } });
        if (!hit) {
          if (radarBlips.length >= 5) radarBlips.shift();
          radarBlips.push({ x: mx, y: my, locked: true });
        }
        crtBreath = 1.0; // Trigger raster-bloom expansion!
        playSfx('sonar');
      });
    }

    // --- 11. SUMI-E KOI ---
    const inkCanvas = document.getElementById('ink-canvas');
    const inkDrops = [{ x: 360, y: 110, r: 22, maxR: 38, color: 'rgba(200, 62, 43, 0.35)' }];
    const koi = { x: 180, y: 130, angle: 0, targetX: 360, targetY: 110, body: [] };
    for (let i = 0; i < 14; i++) koi.body.push({ x: 180 - i * 6, y: 130 });
    const inkWrap = document.getElementById('ink-wrap');
    if (inkWrap && !inkWrap.dataset.bound) {
      inkWrap.dataset.bound = '1';
      inkWrap.addEventListener('pointerdown', (e) => {
        const r = inkCanvas.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * inkCanvas.width;
        const y = ((e.clientY - r.top) / r.height) * inkCanvas.height;
        koi.targetX = x; koi.targetY = y;
        inkDrops.push({ x, y, r: 4, maxR: 34 + Math.random() * 16, color: inkDrops.length % 2 === 0 ? 'rgba(200, 62, 43, 0.42)' : 'rgba(31, 30, 27, 0.25)' });
        if (inkDrops.length > 8) inkDrops.shift();
        playSfx('water');
      });
    }

    // --- 12. UPGRADED TWO-PASS EXACT VORONOI STAINED GLASS ---
    const vorCanvas = document.getElementById('voronoi-canvas');
    const vorColors = [
      [225, 29, 72], [2, 132, 199], [245, 158, 11],
      [16, 185, 129], [139, 92, 246], [236, 72, 153]
    ];
    let vorTwoPass = true;
    const vorSeeds = Array.from({ length: 18 }, (_, i) => ({
      x: 24 + ((i * 67) % 212),
      y: 18 + ((i * 43) % 86),
      col: vorColors[i % vorColors.length],
      lit: i % 2 === 0
    }));

    function drawVoronoiGlass() {
      if (!vorCanvas) return;
      const ctx = vorCanvas.getContext('2d');
      const w = vorCanvas.width, h = vorCanvas.height;
      const img = ctx.createImageData(w, h);
      const data = img.data;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          // Pass 1: find nearest seed (F1) and second nearest (F2)
          let minD1 = 1e9, minD2 = 1e9;
          let minIdx = 0;
          let minRx = 0, minRy = 0;

          for (let i = 0; i < vorSeeds.length; i++) {
            const rx = vorSeeds[i].x - x;
            const ry = vorSeeds[i].y - y;
            const d = Math.hypot(rx, ry);
            if (d < minD1) {
              minD2 = minD1;
              minD1 = d;
              minIdx = i;
              minRx = rx;
              minRy = ry;
            } else if (d < minD2) {
              minD2 = d;
            }
          }

          let edgeDist;
          if (vorTwoPass) {
            // Pass 2: Exact perpendicular distance to Voronoi bisector (uniform lead thickness!)
            edgeDist = 1e9;
            for (let i = 0; i < vorSeeds.length; i++) {
              if (i === minIdx) continue;
              const rx = vorSeeds[i].x - x;
              const ry = vorSeeds[i].y - y;
              const dx = rx - minRx;
              const dy = ry - minRy;
              const len = Math.hypot(dx, dy);
              if (len < 0.001) continue;
              const mx = 0.5 * (rx + minRx);
              const my = 0.5 * (ry + minRy);
              const dEdge = (mx * dx + my * dy) / len;
              if (dEdge < edgeDist) edgeDist = dEdge;
            }
          } else {
            // Naive F2 - F1 (demonstrates uneven thickness & rounded corners warned in report!)
            edgeDist = (minD2 - minD1) * 0.7;
          }

          const p = (y * w + x) * 4;
          const seed = vorSeeds[minIdx];

          if (edgeDist < 1.8) {
            // Black lead came + warm gold inner bevel
            const goldRim = edgeDist > 1.15 && seed.lit;
            data[p] = goldRim ? 217 : 22;
            data[p + 1] = goldRim ? 164 : 18;
            data[p + 2] = goldRim ? 65 : 28;
            data[p + 3] = 255;
          } else {
            // Radial stained-glass backlighting
            const glow = seed.lit ? Math.max(0.55, 1.25 - minD1 / 38) : 0.24;
            data[p] = Math.min(255, Math.round(seed.col[0] * glow));
            data[p + 1] = Math.min(255, Math.round(seed.col[1] * glow));
            data[p + 2] = Math.min(255, Math.round(seed.col[2] * glow));
            data[p + 3] = 255;
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    if (vorCanvas && !vorCanvas.dataset.bound) {
      vorCanvas.dataset.bound = '1';
      drawVoronoiGlass();
      vorCanvas.addEventListener('pointerdown', (e) => {
        const r = vorCanvas.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width) * vorCanvas.width;
        const my = ((e.clientY - r.top) / r.height) * vorCanvas.height;
        let best = 0, bestD = 1e9;
        vorSeeds.forEach((s, i) => {
          const d = Math.hypot(s.x - mx, s.y - my);
          if (d < bestD) { bestD = d; best = i; }
        });
        vorSeeds[best].lit = !vorSeeds[best].lit;
        playSfx('chime');
        drawVoronoiGlass();
      });
      document.getElementById('voronoi-algo-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        vorTwoPass = !vorTwoPass;
        e.currentTarget.textContent = vorTwoPass ? 'Chế độ: 2-Pass Chuẩn' : 'Chế độ: F2 - F1 (Lỗi góc)';
        playSfx('mech');
        drawVoronoiGlass();
      });
    }

    // --- 13. CYANOTYPE GEARS ---
    const gearCanvas = document.getElementById('gear-canvas');
    const gearSlots = [
      { x: 135, y: 130, r: 36, teeth: 12, active: true, dir: 1, fixed: true },
      { x: 213, y: 130, r: 28, teeth: 9, active: true, dir: -1, fixed: false },
      { x: 283, y: 130, r: 32, teeth: 11, active: false, dir: 1, fixed: false },
      { x: 361, y: 130, r: 36, teeth: 12, active: true, dir: -1, fixed: true }
    ];
    if (gearCanvas && !gearCanvas.dataset.bound) {
      gearCanvas.dataset.bound = '1';
      gearCanvas.addEventListener('pointerdown', (e) => {
        const r = gearCanvas.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width) * gearCanvas.width;
        const my = ((e.clientY - r.top) / r.height) * gearCanvas.height;
        gearSlots.forEach(g => {
          if (!g.fixed && Math.hypot(g.x - mx, g.y - my) < g.r + 12) { g.active = !g.active; playSfx('mech'); }
        });
      });
    }

    // --- 14. FELT PATCHWORK ---
    const feltRow = document.getElementById('felt-row');
    if (feltRow && !feltRow.dataset.bound) {
      feltRow.dataset.bound = '1';
      const feltColors = ['#D65A47', '#4B8F7C', '#E2A43B', '#6C648B'];
      let buttonPos = 1;
      function renderFelt() {
        feltRow.innerHTML = '';
        feltColors.forEach((col, idx) => {
          const patch = document.createElement('button');
          patch.type = 'button';
          patch.className = 'felt-patch w-16 h-16 flex items-center justify-center cursor-pointer';
          patch.style.backgroundColor = col;
          if (idx === buttonPos) {
            patch.innerHTML = `<svg viewBox="0 0 44 44" class="w-10 h-10 drop-shadow"><circle cx="22" cy="22" r="17" fill="#FFF8EC" stroke="#D8CCB8" stroke-width="2.5"/><circle cx="17" cy="17" r="2.2" fill="#4E3D2E"/><circle cx="27" cy="17" r="2.2" fill="#4E3D2E"/><circle cx="17" cy="27" r="2.2" fill="#4E3D2E"/><circle cx="27" cy="27" r="2.2" fill="#4E3D2E"/><line x1="17" y1="17" x2="27" y2="27" stroke="#D65A47" stroke-width="2.2" stroke-linecap="round"/><line x1="27" y1="17" x2="17" y2="27" stroke="#D65A47" stroke-width="2.2" stroke-linecap="round"/></svg>`;
          }
          patch.addEventListener('click', () => { buttonPos = idx; playSfx('paper'); renderFelt(); });
          feltRow.appendChild(patch);
        });
      }
      renderFelt();
    }

    // --- 15. UPGRADED OBRA DINN 1-BIT (BAYER 8x8 / BLUE NOISE + SPHERE MAPPING + DIGITAL 1x / ANALOG 2x) ---
    const dtCanvas = document.getElementById('dither-canvas');
    const BAYER8 = [
      [0, 32, 8, 40, 2, 34, 10, 42],
      [48, 16, 56, 24, 50, 18, 58, 26],
      [12, 44, 4, 36, 14, 46, 6, 38],
      [60, 28, 52, 20, 62, 30, 54, 22],
      [3, 35, 11, 43, 1, 33, 9, 41],
      [51, 19, 59, 27, 49, 17, 57, 25],
      [15, 47, 7, 39, 13, 45, 5, 37],
      [63, 31, 55, 23, 61, 29, 53, 21]
    ];
    // High-frequency interleaved gradient noise approximation for crisp Blue Noise texture
    function sampleBlueNoise(u, v) {
      const fx = Math.floor(u);
      const fy = Math.floor(v);
      return (52.9829189 * ((0.06711056 * fx + 0.00583715 * fy) % 1)) % 1;
    }

    const dtState = {
      yaw: 0,
      pitch: 0,
      useBlueNoise: true,
      sphereMap: true,
      analog2x: true,
      dragging: false,
      lastX: 0,
      lastY: 0
    };

    const dtWrap = document.getElementById('dither-wrap');
    if (dtWrap && !dtWrap.dataset.bound) {
      dtWrap.dataset.bound = '1';
      dtWrap.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        dtState.dragging = true;
        dtState.lastX = e.clientX;
        dtState.lastY = e.clientY;
      });
      window.addEventListener('pointerup', () => { dtState.dragging = false; });
      window.addEventListener('pointermove', (e) => {
        if (!dtState.dragging) return;
        dtState.yaw += (e.clientX - dtState.lastX) * 0.012;
        dtState.pitch = Math.max(-0.45, Math.min(0.45, dtState.pitch + (e.clientY - dtState.lastY) * 0.01));
        dtState.lastX = e.clientX;
        dtState.lastY = e.clientY;
      });
      document.getElementById('dt-pattern-btn')?.addEventListener('click', (e) => {
        dtState.useBlueNoise = !dtState.useBlueNoise;
        e.currentTarget.textContent = dtState.useBlueNoise ? 'BlueNoise' : 'Bayer 8×8';
        playSfx('mech');
      });
      document.getElementById('dt-map-btn')?.addEventListener('click', (e) => {
        dtState.sphereMap = !dtState.sphereMap;
        e.currentTarget.textContent = dtState.sphereMap ? 'SphereMap' : 'ScreenMap';
        playSfx('mech');
      });
      document.getElementById('dt-res-btn')?.addEventListener('click', (e) => {
        dtState.analog2x = !dtState.analog2x;
        e.currentTarget.textContent = dtState.analog2x ? 'ANALOG 2×' : 'DIGITAL 1×';
        playSfx('mech');
      });
    }

    // --- 16. IRIDESCENT BUBBLES ---
    const bbCanvas = document.getElementById('bubble-canvas');
    const bubbles = [
      { x: 185, y: 120, vx: 0.45, vy: -0.3, r: 38, phase: 0 },
      { x: 325, y: 125, vx: -0.4, vy: 0.35, r: 30, phase: 2.1 },
      { x: 260, y: 78, vx: 0.25, vy: 0.4, r: 22, phase: 4.2 }
    ];
    const bbWrap = document.getElementById('bubble-wrap');
    if (bbWrap && !bbWrap.dataset.bound) {
      bbWrap.dataset.bound = '1';
      bbWrap.addEventListener('pointerdown', (e) => {
        const r = bbCanvas.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width) * bbCanvas.width;
        const my = ((e.clientY - r.top) / r.height) * bbCanvas.height;
        let hitIdx = -1;
        bubbles.forEach((b, i) => { if (Math.hypot(b.x - mx, b.y - my) < b.r + 8) hitIdx = i; });
        if (hitIdx >= 0 && bubbles[hitIdx].r > 16 && bubbles.length < 10) {
          const b = bubbles[hitIdx];
          const newR = b.r * 0.72;
          b.r = newR; b.vx = -1.2;
          bubbles.push({ x: b.x + 12, y: b.y, vx: 1.2, vy: -0.8, r: newR, phase: Math.random() * 6 });
        } else {
          if (bubbles.length >= 10) bubbles.shift();
          bubbles.push({ x: mx, y: my, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, r: 26, phase: 0 });
        }
        playSfx('chime');
      });
    }

    // --- UNIFIED ANIMATION LOOP (Starts once) ---
    if (loopStarted) return;
    loopStarted = true;

    let t = 0;
    let dtImgCache = null;

    function tick() {
      if (document.hidden) { requestAnimationFrame(tick); return; }
      t += 1;

      // #3 Playdate LCD (Crank controls speed!)
      const hwC = document.getElementById('hw-canvas');
      if (hwC && hwC.offsetParent) {
        const ctx = hwC.getContext('2d');
        const bg = hwPlayer.invert ? '#1D2419' : '#B7C4A4';
        const fg = hwPlayer.invert ? '#B7C4A4' : '#1D2419';
        ctx.fillStyle = bg; ctx.fillRect(0, 0, 200, 120);
        hwPlayer.vy += 0.42; hwPlayer.y += hwPlayer.vy;
        if (hwPlayer.y >= 82) { hwPlayer.y = 82; hwPlayer.vy = 0; hwPlayer.grounded = true; }
        hwObsX -= 2.0 * hwPlayer.speedMul;
        if (hwObsX < -14) { hwObsX = 206; hwPlayer.score++; }
        if (Math.abs(hwObsX - 32) < 11 && hwPlayer.y > 70) { hwPlayer.score = 0; hwObsX = 206; }

        ctx.fillStyle = fg;
        ctx.fillRect(0, 98, 200, 2);
        for (let gx = 0; gx < 200; gx += 16) ctx.fillRect((gx - (t * 2 * hwPlayer.speedMul) % 16 + 16) % 200, 104, 6, 2);
        const py = Math.round(hwPlayer.y);
        ctx.fillRect(28, py, 14, 16);
        ctx.fillStyle = bg; ctx.fillRect(36, py + 4, 3, 3);
        ctx.fillStyle = fg;
        ctx.fillRect(Math.round(hwObsX), 84, 12, 14);
        ctx.font = 'bold 10px monospace';
        ctx.fillText(`SPD ${hwPlayer.speedMul.toFixed(1)}x  HI ${String(hwPlayer.score).padStart(3, '0')}`, 68, 14);
      }

      // #4 Parallax
      const pxC = document.getElementById('parallax-canvas');
      if (pxC && pxC.offsetParent) {
        const ctx = pxC.getContext('2d'), w = pxC.width, h = pxC.height;
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#E27D60'); grad.addColorStop(0.55, '#F7C58E'); grad.addColorStop(1, '#7D4E6D');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255, 246, 214, 0.88)';
        ctx.beginPath(); ctx.arc(380, 74, 30, 0, Math.PI * 2); ctx.fill();
        [
          { color: '#B56E76', baseY: 138, amp: 24, freq: 0.009, speed: 0.35 },
          { color: '#7D4E6D', baseY: 162, amp: 28, freq: 0.013, speed: 0.75 },
          { color: '#3B2748', baseY: 188, amp: 22, freq: 0.018, speed: 1.4 },
          { color: '#161021', baseY: 214, amp: 16, freq: 0.025, speed: 2.5 }
        ].forEach((L, idx) => {
          ctx.fillStyle = L.color;
          ctx.beginPath(); ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 8) {
            const wx = x + t * L.speed;
            ctx.lineTo(x, L.baseY - Math.sin(wx * L.freq + idx) * L.amp - Math.cos(wx * L.freq * 0.5) * (L.amp * 0.5));
          }
          ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
        });
        bird.vy += pxHolding ? -0.26 : 0.16; bird.vy *= 0.92;
        bird.y = Math.max(36, Math.min(185, bird.y + bird.vy));
        bird.trail.push({ x: 145, y: bird.y });
        if (bird.trail.length > 26) bird.trail.shift();
        ctx.strokeStyle = 'rgba(255, 245, 215, 0.65)'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        bird.trail.forEach((pt, i) => {
          const tx = pt.x - (bird.trail.length - i) * 3.2;
          if (i === 0) ctx.moveTo(tx, pt.y); else ctx.lineTo(tx, pt.y);
        });
        ctx.stroke();
        ctx.fillStyle = '#161021';
        ctx.save(); ctx.translate(145, bird.y); ctx.rotate(bird.vy * 0.12);
        ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-8, -7); ctx.lineTo(-4, 0); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // #5 Sprite Stack
      const stC = document.getElementById('stack-canvas');
      if (stC && stC.offsetParent) {
        const ctx = stC.getContext('2d'), w = stC.width, h = stC.height;
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#6E9867'; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#C9A97E'; ctx.lineWidth = 44;
        ctx.beginPath(); ctx.roundRect(70, 52, w - 140, h - 96, 65); ctx.stroke();
        const dx = car.targetX - car.x, dy = car.targetY - car.y;
        let diff = Math.atan2(dy, dx) - car.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        car.angle += diff * 0.08;
        car.x += Math.cos(car.angle) * car.speed;
        car.y += Math.sin(car.angle) * car.speed;
        if (Math.hypot(dx, dy) < 28) {
          car.targetX = w / 2 + Math.cos(t * 0.03) * 165;
          car.targetY = h / 2 + Math.sin(t * 0.03) * 65;
        }
        if (Math.abs(diff) > 0.25) { car.skids.push({ x: car.x, y: car.y }); if (car.skids.length > 45) car.skids.shift(); }
        ctx.fillStyle = 'rgba(70, 55, 38, 0.28)';
        car.skids.forEach(s => ctx.fillRect(s.x - 2, s.y - 2, 4, 4));
        ctx.save(); ctx.translate(car.x + 6, car.y + 6); ctx.rotate(car.angle);
        ctx.fillStyle = 'rgba(25, 38, 28, 0.32)'; ctx.fillRect(-15, -9, 30, 18); ctx.restore();
        for (let z = 0; z < 11; z++) {
          ctx.save(); ctx.translate(Math.round(car.x), Math.round(car.y - z * 1.7)); ctx.rotate(car.angle);
          if (z < 2) { ctx.fillStyle = '#1E2420'; ctx.fillRect(-12, -10, 7, 20); ctx.fillRect(5, -10, 7, 20); }
          if (z >= 1 && z <= 6) {
            ctx.fillStyle = z === 6 ? '#EF6454' : '#D64535'; ctx.fillRect(-15, -8, 30, 16);
            ctx.fillStyle = '#F4F1DE'; ctx.fillRect(-15, -2, 30, 4);
            if (z === 3 || z === 4) { ctx.fillStyle = '#FFE066'; ctx.fillRect(13, -7, 3, 4); ctx.fillRect(13, 3, 3, 4); }
          } else if (z > 6) {
            ctx.fillStyle = z === 10 ? '#F4F1DE' : '#293845'; ctx.fillRect(-7, -7, 15, 14);
          }
          ctx.restore();
        }
        [[205, 120], [260, 124], [315, 118]].forEach(([tx, ty]) => {
          ctx.fillStyle = 'rgba(25, 38, 28, 0.28)';
          ctx.beginPath(); ctx.arc(tx + 5, ty + 5, 11, 0, Math.PI * 2); ctx.fill();
          for (let z = 0; z < 10; z++) {
            const r = z < 2 ? 4 : Math.max(3, 13 - z * 1.1);
            ctx.fillStyle = z < 2 ? '#7A5438' : (z % 2 === 0 ? '#2D5A3C' : '#3B734D');
            ctx.fillRect(tx - r, ty - z * 2.2 - r, r * 2, r * 2);
          }
        });
      }

      // #7 Swiss
      const swC = document.getElementById('swiss-canvas');
      if (swC && swC.offsetParent) {
        const ctx = swC.getContext('2d');
        ctx.clearRect(0, 0, swC.width, swC.height);
        if (route.length > 1) {
          ctx.strokeStyle = '#E63946'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath();
          route.forEach((idx, i) => { const s = stations[idx]; if (i === 0) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y); });
          ctx.stroke();
          trainT = (trainT + 0.012) % (route.length - 1);
          const seg = Math.floor(trainT), frac = trainT - seg;
          const a = stations[route[seg]], b = stations[route[seg + 1]];
          ctx.save();
          ctx.translate(a.x + (b.x - a.x) * frac, a.y + (b.y - a.y) * frac);
          ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
          ctx.fillStyle = '#141413';
          ctx.beginPath(); ctx.roundRect(-11, -7, 22, 14, 4); ctx.fill();
          ctx.restore();
        }
        stations.forEach((s, idx) => {
          const active = route.includes(idx);
          ctx.save(); ctx.translate(s.x, s.y);
          ctx.fillStyle = '#141413';
          if (s.type === 'circle') {
            ctx.beginPath(); ctx.arc(3, 3, 13, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = active ? '#FFFDF9' : '#EAE6DC';
            ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 3.5; ctx.strokeStyle = '#141413'; ctx.stroke();
          } else if (s.type === 'square') {
            ctx.fillRect(-10, -10, 24, 24);
            ctx.fillStyle = active ? '#2A9D8F' : '#FFFDF9'; ctx.fillRect(-12, -12, 24, 24);
            ctx.lineWidth = 3.5; ctx.strokeStyle = '#141413'; ctx.strokeRect(-12, -12, 24, 24);
          } else {
            ctx.beginPath(); ctx.moveTo(3, -12); ctx.lineTo(17, 13); ctx.lineTo(-11, 13); ctx.closePath(); ctx.fill();
            ctx.fillStyle = active ? '#F4A261' : '#FFFDF9';
            ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(14, 10); ctx.lineTo(-14, 10); ctx.closePath(); ctx.fill();
            ctx.lineWidth = 3.5; ctx.strokeStyle = '#141413'; ctx.stroke();
          }
          ctx.restore();
        });
      }

      // #8 Liquid Glass Spatial Background
      const lgC = document.getElementById('liquid-game-canvas');
      if (lgC && lgC.offsetParent) {
        const ctx = lgC.getContext('2d'), w = lgC.width, h = lgC.height;
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#071A2C'); g.addColorStop(0.5, '#0D4F6C'); g.addColorStop(1, '#132A46');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        // Subtle geometric lines so user clearly sees bezel glass refraction bending straight lines!
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
        for (let gy = 0; gy < h; gy += 32) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
        lgOrbs.forEach(o => {
          o.x = (o.x + o.vx + w) % w; o.y = (o.y + o.vy + h) % h;
          const rg = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, o.r * 3.4);
          rg.addColorStop(0, '#FFFFFF'); rg.addColorStop(0.35, o.hue); rg.addColorStop(1, 'rgba(46, 196, 182, 0)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 3.4, 0, Math.PI * 2); ctx.fill();
        });
        if (shieldOn) {
          ctx.strokeStyle = 'rgba(165, 243, 252, 0.6)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(w / 2, h / 2, 46 + Math.sin(t * 0.08) * 4, 0, Math.PI * 2); ctx.stroke();
        }
        for (let i = lgRipples.length - 1; i >= 0; i--) {
          const rp = lgRipples[i]; rp.r += 2.6; rp.alpha -= 0.02;
          if (rp.alpha <= 0) { lgRipples.splice(i, 1); continue; }
          ctx.strokeStyle = `rgba(153, 246, 228, ${rp.alpha})`; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // #10 Upgraded 7-Layer P3 Amber CRT
      const crtC = document.getElementById('crt-canvas');
      if (crtC && crtC.offsetParent) {
        const ctx = crtC.getContext('2d'), w = crtC.width, h = crtC.height, cx = w / 2, cy = h / 2 + 8;
        // Layer 5: CRT-Breathing (raster bloom slight expansion when high-brightness pulse fires)
        if (crtBreath > 0.01) {
          crtBreath *= 0.88;
          crtC.style.transform = `scale(${(1 + crtBreath * 0.022).toFixed(4)})`;
        } else {
          crtC.style.transform = 'scale(1)';
        }
        // Layer 4: P3 Persistence fade
        ctx.fillStyle = 'rgba(14, 10, 5, 0.11)';
        ctx.fillRect(0, 0, w, h);

        // Brightness-compensated phosphor grid
        ctx.strokeStyle = 'rgba(255, 176, 0, 0.28)';
        ctx.lineWidth = 1;
        [28, 56, 82].forEach(r => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(cx - 94, cy); ctx.lineTo(cx + 94, cy); ctx.moveTo(cx, cy - 86); ctx.lineTo(cx, cy + 86); ctx.stroke();

        // Phosphor bloom glow on sweep beam
        radarAngle = (radarAngle + 0.032) % (Math.PI * 2);
        ctx.save();
        ctx.shadowColor = '#FFB000';
        ctx.shadowBlur = 10 + crtBreath * 14;
        ctx.strokeStyle = '#FFCC00';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(radarAngle) * 82, cy + Math.sin(radarAngle) * 82); ctx.stroke();

        // Expanding sonar ring on click
        if (crtBreath > 0.04) {
          ctx.strokeStyle = `rgba(255, 226, 153, ${crtBreath})`;
          ctx.beginPath(); ctx.arc(cx, cy, (1 - crtBreath) * 90, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();

        radarBlips.forEach((b, idx) => {
          const bAng = (Math.atan2(b.y - cy, b.x - cx) + Math.PI * 2) % (Math.PI * 2);
          if (Math.abs(bAng - radarAngle) < 0.11) {
            ctx.save();
            ctx.shadowColor = '#FFB000'; ctx.shadowBlur = 12;
            ctx.fillStyle = '#FFF0C2';
            ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
          if (b.locked) {
            ctx.strokeStyle = 'rgba(255, 176, 0, 0.9)'; ctx.lineWidth = 1.2;
            ctx.strokeRect(b.x - 9, b.y - 9, 18, 18);
            ctx.font = '9px monospace'; ctx.fillStyle = '#FFB000';
            ctx.fillText(`P3-0${idx + 1}`, b.x + 12, b.y + 3);
          }
        });
      }

      // #11 Sumi-e Koi
      const inkC = document.getElementById('ink-canvas');
      if (inkC && inkC.offsetParent) {
        const ctx = inkC.getContext('2d'), w = inkC.width, h = inkC.height;
        ctx.clearRect(0, 0, w, h);
        [[95, 175, 34], [435, 70, 28]].forEach(([lx, ly, lr]) => {
          ctx.fillStyle = 'rgba(74, 107, 93, 0.32)';
          ctx.beginPath(); ctx.arc(lx, ly, lr, 0.2, Math.PI * 1.95); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill();
        });
        inkDrops.forEach(d => {
          if (d.r < d.maxR) d.r += 0.35;
          ctx.fillStyle = d.color;
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
        });
        const dx = koi.targetX - koi.x, dy = koi.targetY - koi.y;
        let diff = Math.atan2(dy, dx) - koi.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        koi.angle += diff * 0.06;
        koi.x += Math.cos(koi.angle + Math.sin(t * 0.12) * 0.18) * 1.7;
        koi.y += Math.sin(koi.angle + Math.sin(t * 0.12) * 0.18) * 1.7;
        if (Math.hypot(dx, dy) < 24) { koi.targetX = 90 + ((t * 7) % 340); koi.targetY = 60 + ((t * 5) % 130); }
        koi.body.unshift({ x: koi.x, y: koi.y }); koi.body.pop();
        koi.body.forEach((seg, i) => {
          const radius = i < 3 ? 8 + i * 1.4 : Math.max(2, 12 - i * 0.8);
          ctx.fillStyle = (i === 3 || i === 4 || i === 7) ? '#C83E2B' : '#1F1E1B';
          ctx.beginPath(); ctx.arc(seg.x, seg.y, radius, 0, Math.PI * 2); ctx.fill();
        });
      }

      // #13 Cyanotype Brass Gears
      const gC = document.getElementById('gear-canvas');
      if (gC && gC.offsetParent) {
        const ctx = gC.getContext('2d');
        ctx.clearRect(0, 0, gC.width, gC.height);
        ctx.strokeStyle = 'rgba(230, 242, 255, 0.35)';
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(60, 130); ctx.lineTo(460, 130); ctx.stroke();
        ctx.setLineDash([]);
        let chainSpin = true;
        gearSlots.forEach((g, idx) => {
          if (idx > 0 && !gearSlots[idx - 1].active) chainSpin = false;
          const spinning = g.active && (idx === 0 || chainSpin);
          if (!g.active) {
            ctx.strokeStyle = '#E6F2FF'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
            ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = '#E6F2FF'; ctx.beginPath(); ctx.arc(g.x, g.y, 5, 0, Math.PI * 2); ctx.fill();
            return;
          }
          ctx.save(); ctx.translate(g.x, g.y);
          ctx.rotate(spinning ? (t * 0.025 * g.dir * (36 / g.r)) : 0);
          const bg = ctx.createLinearGradient(-g.r, -g.r, g.r, g.r);
          bg.addColorStop(0, '#F3D08A'); bg.addColorStop(0.5, '#C99342'); bg.addColorStop(1, '#7D561C');
          ctx.fillStyle = bg; ctx.strokeStyle = '#4E340E'; ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let i = 0; i < g.teeth; i++) {
            const a = (i / g.teeth) * Math.PI * 2, step = (Math.PI * 2) / g.teeth;
            ctx.lineTo(Math.cos(a) * (g.r - 4), Math.sin(a) * (g.r - 4));
            ctx.lineTo(Math.cos(a + step * 0.2) * (g.r + 4), Math.sin(a + step * 0.2) * (g.r + 4));
            ctx.lineTo(Math.cos(a + step * 0.55) * (g.r + 4), Math.sin(a + step * 0.55) * (g.r + 4));
            ctx.lineTo(Math.cos(a + step * 0.75) * (g.r - 4), Math.sin(a + step * 0.75) * (g.r - 4));
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#153759'; ctx.beginPath(); ctx.arc(0, 0, g.r * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        });
      }

      // #15 Upgraded Obra Dinn 1-Bit (Bayer 8x8 / Blue Noise + World-Space Sphere Mapping + 1x/2x)
      const dtC = document.getElementById('dither-canvas');
      if (dtC && dtC.offsetParent) {
        const ctx = dtC.getContext('2d'), w = dtC.width, h = dtC.height;
        if (!dtImgCache || dtImgCache.width !== w) dtImgCache = ctx.createImageData(w, h);
        const data = dtImgCache.data;

        // Gentle auto-sway when user isn't dragging so Sphere Mapping stability is immediately visible!
        const yaw = dtState.yaw + (dtState.dragging ? 0 : Math.sin(t * 0.018) * 0.28);
        const pitch = dtState.pitch;
        const sphereX = w * 0.5 - yaw * 70;
        const sphereY = h * 0.54 - pitch * 50;
        const sr = 23;
        const lightX = w * 0.32, lightY = h * 0.25;

        function evalBit(sx, sy) {
          // Scene luminance: 3D lit sphere + nautical deck planks
          const dx = sx - sphereX, dy = sy - sphereY;
          const dist = Math.hypot(dx, dy);
          let lum;
          if (dist < sr) {
            const nz = Math.sqrt(Math.max(0, sr * sr - dist * dist)) / sr;
            const nx = dx / sr, ny = dy / sr;
            const lx = lightX - sx, ly = lightY - sy, lz = 30;
            const ll = Math.hypot(lx, ly, lz) || 1;
            lum = Math.max(0.05, (nx * lx + ny * ly + nz * lz) / ll);
          } else {
            // Deck horizon + wooden hull ribs shifting with yaw/pitch
            const wx = sx + yaw * 70;
            const wy = sy + pitch * 50;
            const plank = Math.abs(Math.sin(wy * 0.35)) < 0.14 ? 0.14 : 0.42;
            const lamp = Math.max(0, 1 - Math.hypot(sx - lightX, sy - lightY) / 115);
            lum = plank * (0.35 + lamp * 0.95);
          }

          // Dither coordinates: World-Space Sphere Mapping vs Screen-Space
          let du = sx, dv = sy;
          if (dtState.sphereMap) {
            // Project pixel ray onto world-locked virtual sphere around camera
            const rx = (sx - w * 0.5) / 90;
            const ry = (sy - h * 0.5) / 90;
            const az = Math.atan2(rx, 1) + yaw;
            const el = Math.atan2(ry, 1) + pitch;
            du = az * 92 + 500;
            dv = el * 92 + 500;
          }

          const threshold = dtState.useBlueNoise
            ? sampleBlueNoise(du, dv)
            : (BAYER8[Math.floor(dv) & 7][Math.floor(du) & 7] + 0.5) / 64;
          return lum > threshold ? 1 : 0;
        }

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            let shade;
            if (dtState.analog2x) {
              // ANALOG 2x supersampling + box downsample (smooth anti-moiré)
              shade = (evalBit(x, y) + evalBit(x + 0.5, y) + evalBit(x, y + 0.5) + evalBit(x + 0.5, y + 0.5)) * 0.25;
            } else {
              // DIGITAL 1x pure hard 1-bit
              shade = evalBit(x, y);
            }
            const p = (y * w + x) * 4;
            data[p] = Math.round(24 + shade * (234 - 24));
            data[p + 1] = Math.round(22 + shade * (227 - 22));
            data[p + 2] = Math.round(25 + shade * (210 - 25));
            data[p + 3] = 255;
          }
        }
        ctx.putImageData(dtImgCache, 0, 0);
      }

      // #16 Iridescent Bubbles
      const bbC = document.getElementById('bubble-canvas');
      if (bbC && bbC.offsetParent) {
        const ctx = bbC.getContext('2d'), w = bbC.width, h = bbC.height;
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#090D1E'); bg.addColorStop(0.5, '#161B3A'); bg.addColorStop(1, '#0F172A');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
        bubbles.forEach(b => {
          b.x += b.vx; b.y += b.vy;
          if (b.x - b.r < 10 || b.x + b.r > w - 10) b.vx *= -1;
          if (b.y - b.r < 28 || b.y + b.r > h - 10) b.vy *= -1;
          ctx.save(); ctx.translate(b.x, b.y);
          const wx = 1 + Math.sin(t * 0.08 + b.phase) * 0.045;
          ctx.scale(wx, 2 - wx);
          const rg = ctx.createRadialGradient(-b.r * 0.25, -b.r * 0.25, b.r * 0.1, 0, 0, b.r);
          rg.addColorStop(0, 'rgba(255,255,255,0.22)'); rg.addColorStop(0.65, 'rgba(255,255,255,0.02)');
          rg.addColorStop(0.86, 'rgba(125,211,252,0.48)'); rg.addColorStop(0.95, 'rgba(244,114,182,0.72)'); rg.addColorStop(1, 'rgba(253,224,71,0.85)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath(); ctx.ellipse(-b.r * 0.36, -b.r * 0.36, b.r * 0.18, b.r * 0.09, -0.7, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
      }

      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  return { getStageMarkup, mountAll };
})();

