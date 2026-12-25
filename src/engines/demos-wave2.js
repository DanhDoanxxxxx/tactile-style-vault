// ============================================================================
// TACTILE STYLE VAULT — Wave 2 Playable Styles (#27 - #32)
// Chalkboard, Cross-Stitch Aida, Cardboard Labo, Flip-Dot Display,
// Botanical Herbarium Loupe, and Copperplate Variable-Width Engraving
// ============================================================================
window.Vault = window.Vault || {}; window.Vault.Engines = window.Vault.Engines || {}; window.Vault.Engines.Wave2 = (() => {
  const playSfx = (t) => window.Vault.Audio && window.Vault.Audio.play(t);

  function getStageMarkup(id) {
    if (id === 'chalkboard') {
      return `
        <div class="relative h-60 bg-[#1B2B25] overflow-hidden select-none cursor-crosshair" id="chalk-wrap">
          <canvas id="chalk-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono bg-black/45 text-[#F3F0E6]">
              Vẽ trực tiếp bằng phấn bụi trên bảng đá
            </span>
            <div class="flex items-center gap-1.5 pointer-events-auto">
              <button data-chalk="#F5F3EA" class="chalk-col w-4 h-4 rounded-full bg-[#F5F3EA] border-2 border-white cursor-pointer" title="Phấn trắng"></button>
              <button data-chalk="#F2C57C" class="chalk-col w-4 h-4 rounded-full bg-[#F2C57C] border border-white/50 cursor-pointer" title="Phấn vàng"></button>
              <button data-chalk="#9AC6C5" class="chalk-col w-4 h-4 rounded-full bg-[#9AC6C5] border border-white/50 cursor-pointer" title="Phấn xanh"></button>
              <button data-chalk="#E88D8D" class="chalk-col w-4 h-4 rounded-full bg-[#E88D8D] border border-white/50 cursor-pointer" title="Phấn hồng"></button>
              <button id="chalk-wipe-btn" type="button" class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#3E4F47] text-[#F5F3EA] cursor-pointer">
                Lau bảng
              </button>
            </div>
          </div>
          <!-- Wooden chalk ledge -->
          <div class="absolute bottom-0 inset-x-0 h-2.5 bg-gradient-to-b from-[#8A5F3D] to-[#5B3D24] border-t border-[#B0835D]/50 pointer-events-none"></div>
        </div>`;
    }

    if (id === 'crossstitch') {
      return `
        <div class="relative h-60 bg-[#ECE5D5] overflow-hidden flex flex-col items-center justify-center p-3 select-none">
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#3E3228]/85 text-[#FAF5EC]">
              Bấm ô vải Aida để thêu mũi chữ thập (×)
            </span>
            <div class="flex items-center gap-1.5 pointer-events-auto">
              <button data-floss="#C83E37" class="floss-btn w-4 h-4 rounded-full bg-[#C83E37] border-2 border-[#1C1B19] cursor-pointer"></button>
              <button data-floss="#235789" class="floss-btn w-4 h-4 rounded-full bg-[#235789] border border-black/30 cursor-pointer"></button>
              <button data-floss="#2E6F4E" class="floss-btn w-4 h-4 rounded-full bg-[#2E6F4E] border border-black/30 cursor-pointer"></button>
              <button data-floss="#D99B26" class="floss-btn w-4 h-4 rounded-full bg-[#D99B26] border border-black/30 cursor-pointer"></button>
              <button id="stitch-clear-btn" type="button" class="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FAF5EC] text-[#3E3228] border border-[#3E3228]/40 cursor-pointer">
                Mẫu mới
              </button>
            </div>
          </div>
          <canvas id="stitch-canvas" width="264" height="168" class="mt-6 rounded-lg shadow-inner border border-[#C7B99E] cursor-pointer"></canvas>
        </div>`;
    }

    if (id === 'cardboard') {
      return `
        <div class="paper-grain relative h-60 bg-[#D7B489] overflow-hidden flex items-center justify-center p-4 select-none" id="cardboard-stage">
          <!-- Torn masking tape strips in corners -->
          <div class="absolute -top-1 left-8 w-20 h-6 bg-[#F3E9C9]/80 rotate-[-7deg] shadow-sm border-x border-dashed border-[#C7B68C] pointer-events-none"></div>
          <div class="absolute -bottom-1 right-10 w-24 h-6 bg-[#F3E9C9]/80 rotate-[5deg] shadow-sm border-x border-dashed border-[#C7B68C] pointer-events-none"></div>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
            <span class="px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-[#2B2118] text-[#F3E9C9]">
              LABO / FLIP-SIDE // BẤM LẬT NẮP CARTON
            </span>
            <span class="text-[10px] font-mono font-bold text-[#3D2B1A] border border-[#3D2B1A] px-1.5 py-0.5">FRAGILE ↑↑</span>
          </div>
          <!-- Corrugated interactive box -->
          <div class="mt-4 w-full max-w-[330px] rounded-lg bg-[#C49A6C] border-2 border-[#9B7247] p-3 shadow-[0_8px_0_#855E37,0_14px_22px_rgba(45,28,12,0.3)] space-y-2.5">
            <!-- Corrugated flute wave cross-section strip -->
            <div class="h-2.5 rounded-sm bg-[#78522E] opacity-85" style="background-image: repeating-linear-gradient(90deg, #9C7146 0px, #9C7146 3px, #593B1F 3px, #593B1F 6px);"></div>
            <div id="cardboard-flaps" class="grid grid-cols-3 gap-2"></div>
          </div>
        </div>`;
    }

    if (id === 'flipdot') {
      return `
        <div class="relative h-60 bg-[#141517] overflow-hidden flex flex-col items-center justify-center p-3 select-none">
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none z-10">
            <span class="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-black/70 text-[#F5D300] border border-[#F5D300]/35">
              FLIP-DOT MATRIX · Kéo lật đĩa cơ khí
            </span>
            <button id="flipdot-wave-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-[#F5D300] text-[#141517] cursor-pointer">
              Chạy sóng cơ
            </button>
          </div>
          <canvas id="flipdot-canvas" width="380" height="168" class="mt-5 rounded-xl bg-[#0B0C0E] border-2 border-[#2B2E33] shadow-inner cursor-pointer"></canvas>
        </div>`;
    }

    if (id === 'herbarium') {
      return `
        <div class="paper-grain relative h-60 bg-[#EFE7D5] overflow-hidden select-none cursor-none" id="herb-wrap">
          <canvas id="herb-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <span class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-sm text-[11px] font-serif italic bg-[#2A2621]/85 text-[#EFE7D5] pointer-events-none">
            Di kính lúp soi gân lá tiêu bản thế kỷ 19
          </span>
          <div class="absolute bottom-2.5 right-2.5 px-2 py-1 bg-[#FAF5EA] border border-[#3E372D] text-[#2A2621] text-[10px] font-serif leading-tight pointer-events-none shadow-sm">
            <div class="font-bold tracking-wider">HERBARIUM NO. 042</div>
            <div class="italic">Dryopteris filix-mas</div>
          </div>
        </div>`;
    }

    if (id === 'engraving') {
      return `
        <div class="paper-grain relative h-60 bg-[#F4EFE6] overflow-hidden select-none cursor-move" id="eng-wrap">
          <canvas id="eng-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
            <span class="px-2 py-0.5 rounded-sm text-[11px] font-serif font-bold bg-[#1B1917] text-[#F4EFE6]">
              Di đèn soi để nét khắc đồng dày/mảnh theo khối 3D
            </span>
            <button id="eng-style-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-[#FAF6ED] text-[#1B1917] border border-[#1B1917] cursor-pointer">
              Contour Hatch
            </button>
          </div>
        </div>`;
    }
    return '';
  }

  let loopOn = false;

  function mountAll() {
    // --- #27 CHALKBOARD ---
    const chalkC = document.getElementById('chalk-canvas');
    if (chalkC && !chalkC.dataset.bound) {
      chalkC.dataset.bound = '1';
      const ctx = chalkC.getContext('2d');
      let chalkColor = '#F5F3EA';
      let drawing = false;
      let lastPt = null;

      function resetBoard(withSketch) {
        // Matte green-slate chalkboard + faint erased chalk haze
        const g = ctx.createRadialGradient(260, 120, 20, 260, 120, 310);
        g.addColorStop(0, '#243830');
        g.addColorStop(1, '#16241F');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, chalkC.width, chalkC.height);
        // Subtle chalk dust smudge streaks
        for (let i = 0; i < 45; i++) {
          ctx.fillStyle = `rgba(245, 243, 234, ${(Math.random() * 0.025).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(Math.random() * 520, Math.random() * 240, 20 + Math.random() * 55, 6 + Math.random() * 14, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        if (withSketch) {
          // Draw a charming chalk physics trajectory diagram
          const pts = [];
          for (let x = 75; x <= 435; x += 6) {
            const u = (x - 75) / 360;
            const y = 185 - Math.sin(u * Math.PI) * 110;
            pts.push([x, y]);
          }
          for (let i = 1; i < pts.length; i++) {
            if (i % 3 !== 0) drawChalkSeg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#F2C57C');
          }
          drawChalkSeg(65, 190, 455, 190, '#F5F3EA');
          ctx.fillStyle = 'rgba(245, 243, 234, 0.8)';
          ctx.font = 'italic 15px Georgia, serif';
          ctx.fillText('v₀ · sin(θ) − ½gt²', 210, 68);
        }
      }

      function drawChalkSeg(x0, y0, x1, y1, col) {
        const dist = Math.hypot(x1 - x0, y1 - y0);
        const steps = Math.max(1, Math.ceil(dist / 2));
        ctx.fillStyle = col;
        for (let s = 0; s <= steps; s++) {
          const x = x0 + ((x1 - x0) * s) / steps;
          const y = y0 + ((y1 - y0) * s) / steps;
          // Powdery scatter micro-grains simulating porous chalk on slate
          for (let k = 0; k < 14; k++) {
            const ox = (Math.random() - 0.5) * 6.5;
            const oy = (Math.random() - 0.5) * 6.5;
            ctx.globalAlpha = 0.14 + Math.random() * 0.42;
            ctx.fillRect(x + ox, y + oy, 1.4, 1.4);
          }
        }
        ctx.globalAlpha = 1;
      }

      resetBoard(true);

      const getPt = (e) => {
        const r = chalkC.getBoundingClientRect();
        return [((e.clientX - r.left) / r.width) * chalkC.width, ((e.clientY - r.top) / r.height) * chalkC.height];
      };
      chalkC.addEventListener('pointerdown', (e) => { drawing = true; lastPt = getPt(e); drawChalkSeg(lastPt[0], lastPt[1], lastPt[0] + 1, lastPt[1], chalkColor); playSfx('paper'); });
      chalkC.addEventListener('pointermove', (e) => { if (!drawing) return; const pt = getPt(e); drawChalkSeg(lastPt[0], lastPt[1], pt[0], pt[1], chalkColor); lastPt = pt; });
      window.addEventListener('pointerup', () => { drawing = false; });

      document.querySelectorAll('.chalk-col').forEach(b => {
        b.addEventListener('click', () => {
          chalkColor = b.dataset.chalk;
          document.querySelectorAll('.chalk-col').forEach(x => x.style.outline = x === b ? '2px solid #fff' : 'none');
          playSfx('mech');
        });
      });
      document.getElementById('chalk-wipe-btn')?.addEventListener('click', () => { resetBoard(false); playSfx('paper'); });
    }

    // --- #28 CROSS-STITCH EMBROIDERY ON AIDA CLOTH ---
    const stC = document.getElementById('stitch-canvas');
    if (stC && !stC.dataset.bound) {
      stC.dataset.bound = '1';
      const ctx = stC.getContext('2d');
      const COLS = 11, ROWS = 7, CELL = 24;
      let activeFloss = '#C83E37';
      let presetIdx = 0;

      // Preset classic pixel-art embroidery motifs (Heart & Star)
      const motifs = [
        [
          '00000000000',
          '00110001100',
          '01111011110',
          '01111111110',
          '00111111100',
          '00011111000',
          '00000100000'
        ],
        [
          '00000200000',
          '00002220000',
          '02222422220',
          '00024442000',
          '00222422200',
          '00200000200',
          '00000000000'
        ]
      ];
      const paletteMap = { '1': '#C83E37', '2': '#235789', '3': '#2E6F4E', '4': '#D99B26' };
      const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

      function loadMotif(idx) {
        const m = motifs[idx % motifs.length];
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const ch = m[r][c];
            grid[r][c] = paletteMap[ch] || null;
          }
        }
      }

      function renderAida() {
        // Woven Aida cloth base
        ctx.fillStyle = '#F2EBDC';
        ctx.fillRect(0, 0, stC.width, stC.height);
        for (let r = 0; r <= ROWS; r++) {
          for (let c = 0; c <= COLS; c++) {
            const x = c * CELL, y = r * CELL;
            // Subtle woven warp/weft thread shading
            ctx.strokeStyle = 'rgba(155, 138, 112, 0.22)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 2, y + 2, CELL - 4, CELL - 4);
            // Tiny punched Aida needle holes at corners
            ctx.fillStyle = '#B8A990';
            ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
          }
        }
        // Render 3D two-layer cotton X-stitches
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const col = grid[r][c];
            if (!col) continue;
            const x = c * CELL + 3, y = r * CELL + 3, s = CELL - 6;
            // Under-stitch (/) with soft drop shadow
            ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(40, 28, 18, 0.22)';
            ctx.lineWidth = 5.2;
            ctx.beginPath(); ctx.moveTo(x + 1, y + s + 1); ctx.lineTo(x + s + 1, y + 1); ctx.stroke();
            ctx.strokeStyle = col;
            ctx.lineWidth = 4.6;
            ctx.beginPath(); ctx.moveTo(x, y + s); ctx.lineTo(x + s, y); ctx.stroke();
            // Over-stitch (\) casting subtle shadow across under-stitch
            ctx.strokeStyle = 'rgba(30, 20, 12, 0.25)';
            ctx.lineWidth = 5.2;
            ctx.beginPath(); ctx.moveTo(x + 1, y + 1); ctx.lineTo(x + s + 1, y + s + 1); ctx.stroke();
            ctx.strokeStyle = col;
            ctx.lineWidth = 4.6;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y + s); ctx.stroke();
            // Cotton fiber specular sheen highlight along top thread
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(x + 2, y + 1); ctx.lineTo(x + s - 1, y + s - 2); ctx.stroke();
          }
        }
      }

      loadMotif(0);
      renderAida();

      stC.addEventListener('pointerdown', (e) => {
        const r = stC.getBoundingClientRect();
        const col = Math.floor((((e.clientX - r.left) / r.width) * stC.width) / CELL);
        const row = Math.floor((((e.clientY - r.top) / r.height) * stC.height) / CELL);
        if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
          grid[row][col] = grid[row][col] === activeFloss ? null : activeFloss;
          playSfx('paper');
          renderAida();
        }
      });

      document.querySelectorAll('.floss-btn').forEach(b => {
        b.addEventListener('click', () => {
          activeFloss = b.dataset.floss;
          document.querySelectorAll('.floss-btn').forEach(x => x.style.outline = x === b ? '2px solid #1C1B19' : 'none');
          playSfx('mech');
        });
      });
      document.getElementById('stitch-clear-btn')?.addEventListener('click', () => {
        presetIdx++;
        loadMotif(presetIdx);
        playSfx('paper');
        renderAida();
      });
    }

    // --- #29 CORRUGATED CARDBOARD & MASKING TAPE (FLIP-SIDE) ---
    const cbFlaps = document.getElementById('cardboard-flaps');
    if (cbFlaps && !cbFlaps.dataset.bound) {
      cbFlaps.dataset.bound = '1';
      const flaps = [
        { front: 'BOX A', back: 'TAPE #01', flipped: false },
        { front: 'SIDE B', back: '★ SECRET', flipped: true },
        { front: 'TAB C', back: 'GLUE 4mm', flipped: false }
      ];
      function renderFlaps() {
        cbFlaps.innerHTML = '';
        flaps.forEach((f) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'relative h-20 rounded-md border-2 border-dashed border-[#6D4D2D] flex flex-col items-center justify-center p-2 cursor-pointer transition-transform duration-300';
          b.style.backgroundColor = f.flipped ? '#A77D52' : '#D5AE82';
          b.style.boxShadow = f.flipped
            ? 'inset 0 3px 6px rgba(45,28,12,0.35)'
            : '0 4px 0 #8E653D, inset 1px 1px 0 rgba(255,245,225,0.45)';
          b.innerHTML = `
            <span class="text-[10px] font-mono font-bold tracking-wider ${f.flipped ? 'text-[#FFF4DE]' : 'text-[#3D2B1A]'}">${f.flipped ? 'FLIP-SIDE' : 'FRONT'}</span>
            <span class="text-xs font-mono font-extrabold mt-1 ${f.flipped ? 'text-[#FFE28A]' : 'text-[#2B2118]'}">${f.flipped ? f.back : f.front}</span>
          `;
          b.addEventListener('click', () => {
            f.flipped = !f.flipped;
            playSfx('paper');
            renderFlaps();
          });
          cbFlaps.appendChild(b);
        });
      }
      renderFlaps();
    }

    // --- #30 FLIP-DOT MECHANICAL DISPLAY ---
    const fdC = document.getElementById('flipdot-canvas');
    const fdCols = 19, fdRows = 8;
    const fdGrid = Array.from({ length: fdRows }, () => Array.from({ length: fdCols }, () => ({ target: 0, angle: 0 })));
    let fdWaveT = 0;

    function triggerFlipWave() {
      fdWaveT = 1;
      for (let r = 0; r < fdRows; r++) {
        for (let c = 0; c < fdCols; c++) {
          const val = ((r + c) % 4 === 0 || (r === 3 || r === 4) && c > 2 && c < 16) ? 1 : 0;
          setTimeout(() => {
            fdGrid[r][c].target = val;
            if (r === 0 && c % 3 === 0) playSfx('crank');
          }, c * 28 + r * 14);
        }
      }
    }

    if (fdC && !fdC.dataset.bound) {
      fdC.dataset.bound = '1';
      // Initial crisp "2026" or wave motif
      triggerFlipWave();
      let fdDrag = false;
      const flipAt = (e) => {
        const rect = fdC.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * fdC.width;
        const y = ((e.clientY - rect.top) / rect.height) * fdC.height;
        const c = Math.floor((x - 10) / 19);
        const r = Math.floor((y - 10) / 19);
        if (r >= 0 && r < fdRows && c >= 0 && c < fdCols) {
          fdGrid[r][c].target = fdGrid[r][c].target ? 0 : 1;
          playSfx('crank');
        }
      };
      fdC.addEventListener('pointerdown', (e) => { fdDrag = true; flipAt(e); });
      fdC.addEventListener('pointermove', (e) => { if (fdDrag) flipAt(e); });
      window.addEventListener('pointerup', () => { fdDrag = false; });
      document.getElementById('flipdot-wave-btn')?.addEventListener('click', triggerFlipWave);
    }

    // --- #31 BOTANICAL HERBARIUM + MAGNIFYING LOUPE ---
    const herbC = document.getElementById('herb-canvas');
    const loupe = { x: 265, y: 118 };
    const herbWrap = document.getElementById('herb-wrap');
    if (herbWrap && !herbWrap.dataset.bound) {
      herbWrap.dataset.bound = '1';
      herbWrap.addEventListener('pointermove', (e) => {
        const r = herbC.getBoundingClientRect();
        loupe.x = ((e.clientX - r.left) / r.width) * herbC.width;
        loupe.y = ((e.clientY - r.top) / r.height) * herbC.height;
      });
    }

    // --- #32 COPPERPLATE VARIABLE-WIDTH CONTOUR ENGRAVING ---
    const engC = document.getElementById('eng-canvas');
    const engState = { lx: 185, ly: 82, cross: false };
    const engWrap = document.getElementById('eng-wrap');
    if (engWrap && !engWrap.dataset.bound) {
      engWrap.dataset.bound = '1';
      engWrap.addEventListener('pointermove', (e) => {
        const r = engC.getBoundingClientRect();
        engState.lx = ((e.clientX - r.left) / r.width) * engC.width;
        engState.ly = ((e.clientY - r.top) / r.height) * engC.height;
      });
      document.getElementById('eng-style-btn')?.addEventListener('click', (e) => {
        engState.cross = !engState.cross;
        e.currentTarget.textContent = engState.cross ? 'Cross-Hatch' : 'Contour Hatch';
        playSfx('paper');
      });
    }

    // --- REGISTER WAVE 2 ANIMATED CANVASES WITH SCHEDULER ---
    function drawBotanical(ctx, w, h) {
      ctx.fillStyle = '#EFE7D5';
      ctx.fillRect(0, 0, w, h);
      // Double museum border
      ctx.strokeStyle = 'rgba(62, 55, 45, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, w - 20, h - 20);

      // Pressed fern stem & delicate paired fronds
      ctx.strokeStyle = '#3B4D36';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(110, 195);
      ctx.quadraticCurveTo(255, 130, 415, 58);
      ctx.stroke();

      for (let i = 0; i < 11; i++) {
        const u = 0.14 + i * 0.078;
        const px = (1 - u) * (1 - u) * 110 + 2 * (1 - u) * u * 255 + u * u * 415;
        const py = (1 - u) * (1 - u) * 195 + 2 * (1 - u) * u * 130 + u * u * 58;
        const len = (1 - Math.abs(u - 0.5)) * 58;
        [-1, 1].forEach((side) => {
          const ang = -0.45 + side * 1.05;
          const ex = px + Math.cos(ang) * len;
          const ey = py + Math.sin(ang) * len;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(68, 92, 61, 0.78)' : 'rgba(92, 112, 74, 0.72)';
          ctx.beginPath();
          ctx.ellipse((px + ex) / 2, (py + ey) / 2, len * 0.5, 7.5, ang, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#2B3826';
          ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ex, ey); ctx.stroke();
        });
      }

      // Linen mounting tape strips pinning the stem
      ctx.save();
      ctx.translate(185, 158); ctx.rotate(0.65);
      ctx.fillStyle = 'rgba(248, 243, 228, 0.85)';
      ctx.fillRect(-18, -5, 36, 10);
      ctx.strokeStyle = 'rgba(130, 118, 95, 0.4)';
      ctx.strokeRect(-18, -5, 36, 10);
      ctx.restore();
    }

    // Register Wave 2 animated canvases with visibility-aware Scheduler
    const Sched = window.Vault.Scheduler;

    const fdc = document.getElementById('flipdot-canvas');
    if (fdc) {
      Sched.register('wave2-flipdot', fdc, () => {
        const ctx = fdc.getContext('2d');
        ctx.fillStyle = '#0D0E10';
        ctx.fillRect(0, 0, fdc.width, fdc.height);
        for (let r = 0; r < fdRows; r++) {
          for (let c = 0; c < fdCols; c++) {
            const cell = fdGrid[r][c];
            cell.angle += (cell.target - cell.angle) * 0.24;
            const cx = 19 + c * 19, cy = 17 + r * 19;
            ctx.fillStyle = '#181A1E';
            ctx.beginPath(); ctx.arc(cx, cy, 7.8, 0, Math.PI * 2); ctx.fill();
            const flipScale = Math.abs(Math.cos(cell.angle * Math.PI));
            const isYellow = cell.angle > 0.5;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(-0.7);
            ctx.scale(Math.max(0.12, flipScale), 1);
            ctx.fillStyle = isYellow ? '#F5D300' : '#25272C';
            ctx.beginPath(); ctx.arc(0, 0, 6.8, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        }
      });
    }

    const hc = document.getElementById('herb-canvas');
    if (hc) {
      Sched.register('wave2-herbarium', hc, () => {
        const ctx = hc.getContext('2d'), w = hc.width, h = hc.height;
        drawBotanical(ctx, w, h);
        const lr = 44;
        ctx.save();
        ctx.beginPath(); ctx.arc(loupe.x, loupe.y, lr, 0, Math.PI * 2); ctx.clip();
        ctx.translate(loupe.x, loupe.y);
        ctx.scale(1.65, 1.65);
        ctx.translate(-loupe.x, -loupe.y);
        drawBotanical(ctx, w, h);
        ctx.restore();
        ctx.strokeStyle = '#9E783B'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(loupe.x, loupe.y, lr, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(loupe.x, loupe.y, lr - 6, -2.5, -1.5); ctx.stroke();
      });
    }

    const ec = document.getElementById('eng-canvas');
    if (ec) {
      Sched.register('wave2-engraving', ec, () => {
        const ctx = ec.getContext('2d'), w = ec.width, h = ec.height;
        ctx.fillStyle = '#F4EFE6';
        ctx.fillRect(0, 0, w, h);
        const cx = w * 0.5, cy = h * 0.54, R = 74;
        ctx.strokeStyle = '#1B1917';
        ctx.lineCap = 'round';
        for (let row = -R + 4; row < R; row += 5.5) {
          const halfW = Math.sqrt(Math.max(0, R * R - row * row));
          for (let dx = -halfW; dx < halfW; dx += 5) {
            const x = cx + dx;
            const y = cy + row + Math.sin((dx / (halfW + 1)) * 1.4) * (row * 0.16);
            const nz = Math.sqrt(Math.max(0, R * R - dx * dx - row * row)) / R;
            const nx = dx / R, ny = row / R;
            const lx = engState.lx - x, ly = engState.ly - y, lz = 95;
            const ll = Math.hypot(lx, ly, lz) || 1;
            const light = Math.max(0, (nx * lx + ny * ly + nz * lz) / ll);
            const darkness = 1 - light;
            if (darkness < 0.12) continue;
            ctx.lineWidth = Math.min(3.8, darkness * 3.8);
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4.8, y); ctx.stroke();
            if (engState.cross && darkness > 0.48) {
              ctx.lineWidth = (darkness - 0.45) * 3.2;
              ctx.beginPath(); ctx.moveTo(x, y - 2.5); ctx.lineTo(x + 3.5, y + 2.5); ctx.stroke();
            }
          }
        }
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#C84B31';
        ctx.beginPath(); ctx.arc(engState.lx, engState.ly, 4, 0, Math.PI * 2); ctx.fill();
      });
    }
  }

  return { getStageMarkup, mountAll };
})();

