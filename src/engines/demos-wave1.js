// ============================================================================
// TACTILE STYLE VAULT — Extra 4 New Playable Styles (#21 Woodblock, #22 Nixie,
// #23 Azulejo/Terrazzo Tilecraft, #24 E-Ink Editorial Newspaper)
// ============================================================================
window.Vault = window.Vault || {}; window.Vault.Engines = window.Vault.Engines || {}; window.Vault.Engines.Wave1 = (() => {
  const playSfx = (t) => window.Vault.Audio && window.Vault.Audio.play(t);

  function getStageMarkup(id) {
    if (id === 'woodblock') {
      return `
        <div class="relative h-60 bg-[#EFE7D6] overflow-hidden select-none cursor-pointer" id="wood-wrap">
          <canvas id="wood-canvas" width="520" height="240" class="w-full h-full block"></canvas>
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
            <span class="px-2 py-0.5 rounded-sm text-[11px] font-serif font-bold bg-[#1D3557]/90 text-[#EFE7D6]">
              Bấm tạo sóng khắc gỗ Ukiyo-e
            </span>
            <button id="wood-mode-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-[#C84B31] text-[#EFE7D6] cursor-pointer">
              Bokashi: Ban ngày
            </button>
          </div>
        </div>`;
    }
    if (id === 'nixie') {
      return `
        <div class="relative h-60 bg-[#1A120E] overflow-hidden flex flex-col items-center justify-center p-3 select-none">
          <div class="w-full max-w-[360px] rounded-2xl p-3.5 border-2 border-[#4A3224] bg-gradient-to-b from-[#2B1D15] to-[#170F0B] shadow-[inset_0_2px_4px_rgba(255,210,160,0.12),0_12px_24px_rgba(0,0,0,0.55)] space-y-3">
            <div class="flex items-center justify-between text-[10px] font-mono text-[#BFA58E] tracking-widest">
              <span>IN-14 NIXIE COUNTER</span>
              <span>170V DC · NEON</span>
            </div>
            <div id="nixie-tubes" class="grid grid-cols-4 gap-2.5"></div>
            <div class="flex items-center justify-between pt-1">
              <button id="nixie-step-btn" type="button" class="px-3 py-1 rounded-md text-xs font-mono font-bold bg-[#3E2B20] text-[#FFD199] border border-[#6E4D39] shadow-[0_3px_0_#120B08] active:translate-y-0.5 cursor-pointer">
                +1 PULSE
              </button>
              <button id="nixie-roll-btn" type="button" class="px-3 py-1 rounded-md text-xs font-mono font-bold bg-[#FF6B1A] text-[#1A120E] shadow-[0_3px_0_#993600] active:translate-y-0.5 cursor-pointer">
                SCRAMBLE
              </button>
            </div>
          </div>
        </div>`;
    }
    if (id === 'azulejo') {
      return `
        <div class="relative h-60 bg-[#D7CFC1] overflow-hidden flex items-center justify-center select-none">
          <div class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none z-10">
            <span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#1B4B9C]/90 text-white">
              Bấm từng viên gạch xoay nối hoa văn
            </span>
            <button id="tile-theme-btn" type="button" class="pointer-events-auto px-2 py-0.5 rounded text-[11px] font-bold bg-[#F7F4ED] text-[#1B4B9C] border border-[#1B4B9C]/40 cursor-pointer">
              Men Azulejo
            </button>
          </div>
          <div id="azulejo-grid" class="mt-5 grid grid-cols-3 gap-1 p-1.5 rounded-lg bg-[#9F9687] shadow-lg"></div>
        </div>`;
    }
    if (id === 'eink') {
      return `
        <div id="eink-panel" class="relative h-60 bg-[#EBE8DF] text-[#181816] overflow-hidden p-4 flex flex-col justify-between select-none" style="font-family: Georgia, 'Times New Roman', serif;">
          <div class="border-b-2 border-[#181816] pb-1.5 flex items-baseline justify-between">
            <span class="text-sm font-bold tracking-tight uppercase">THE DAILY CIPHER</span>
            <span class="text-[10px] font-mono">EDITION 2026 · E-INK</span>
          </div>
          <div class="grid grid-cols-3 gap-2 my-auto py-1" id="eink-clues"></div>
          <div class="border-t border-[#181816]/40 pt-1.5 flex items-center justify-between text-[11px]">
            <span id="eink-status" class="italic">Bấm ô chữ để xem nhịp chớp làm tươi E-Ink</span>
            <button id="eink-refresh-btn" type="button" class="font-mono text-[10px] font-bold px-2 py-0.5 border border-[#181816] hover:bg-[#181816] hover:text-[#EBE8DF] cursor-pointer">
              FULL REFRESH
            </button>
          </div>
        </div>`;
    }
    return '';
  }

  let loopStarted = false;
  const woodState = { night: false, surge: 0 };

  function mountAll() {
    // --- #21 WOODBLOCK UKIYO-E ---
    const woodWrap = document.getElementById('wood-wrap');
    if (woodWrap && !woodWrap.dataset.bound) {
      woodWrap.dataset.bound = '1';
      woodWrap.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        woodState.surge = 1.0;
        playSfx('water');
      });
      document.getElementById('wood-mode-btn')?.addEventListener('click', (e) => {
        woodState.night = !woodState.night;
        e.currentTarget.textContent = woodState.night ? 'Bokashi: Đêm trăng' : 'Bokashi: Ban ngày';
        playSfx('paper');
      });
    }

    // --- #22 NIXIE TUBE COUNTER ---
    const nixieWrap = document.getElementById('nixie-tubes');
    if (nixieWrap && !nixieWrap.dataset.bound) {
      nixieWrap.dataset.bound = '1';
      let count = 2026;

      function renderNixie() {
        const str = String(count % 10000).padStart(4, '0');
        nixieWrap.innerHTML = '';
        for (let i = 0; i < 4; i++) {
          const digit = str[i];
          const ghost = String((Number(digit) + 3) % 10);
          const tube = document.createElement('div');
          tube.className = 'relative h-24 rounded-t-full rounded-b-lg bg-[#0D0907] border border-[#5B4333] overflow-hidden flex items-center justify-center shadow-[inset_0_6px_12px_rgba(255,150,70,0.08),inset_0_-6px_12px_rgba(0,0,0,0.9)]';
          tube.innerHTML = `
            <!-- Unlit stacked metal cathodes behind -->
            <span class="absolute font-mono text-4xl font-light text-[#594437]/30 select-none translate-x-[2px] -translate-y-[1px]">${ghost}</span>
            <!-- Active glowing neon plasma digit -->
            <span class="relative z-10 font-mono text-4xl font-light text-[#FFD8A8]" style="text-shadow: 0 0 6px #FF8A2B, 0 0 16px #FF5E00, 0 0 28px #E63E00;">${digit}</span>
            <!-- Fine cathode hex mesh overlay -->
            <div class="absolute inset-0 pointer-events-none opacity-25" style="background-image: radial-gradient(circle, transparent 1.5px, #000 2px); background-size: 5px 5px;"></div>
            <!-- Curved glass tube specular highlight -->
            <div class="absolute inset-y-1 left-1.5 w-2 rounded-full bg-gradient-to-b from-white/25 via-white/5 to-transparent pointer-events-none"></div>
          `;
          nixieWrap.appendChild(tube);
        }
      }
      renderNixie();

      document.getElementById('nixie-step-btn')?.addEventListener('click', () => {
        count++;
        playSfx('mech');
        renderNixie();
      });
      document.getElementById('nixie-roll-btn')?.addEventListener('click', () => {
        let ticks = 0;
        const iv = setInterval(() => {
          count = Math.floor(Math.random() * 9999);
          renderNixie();
          playSfx('crank');
          if (++ticks >= 8) clearInterval(iv);
        }, 55);
      });
    }

    // --- #23 AZULEJO / TERRAZZO ROTATIONAL TILECRAFT ---
    const azGrid = document.getElementById('azulejo-grid');
    if (azGrid && !azGrid.dataset.bound) {
      azGrid.dataset.bound = '1';
      let isTerrazzo = false;
      const rots = [0, 90, 180, 270, 0, 90, 90, 180, 270];

      function renderAzulejo() {
        azGrid.innerHTML = '';
        rots.forEach((deg, idx) => {
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.className = 'w-14 h-14 rounded-sm overflow-hidden cursor-pointer transition-transform duration-300';
          tile.style.transform = `rotate(${deg}deg)`;
          tile.style.boxShadow = 'inset 1.5px 1.5px 0 rgba(255,255,255,0.9), inset -1.5px -1.5px 2px rgba(27,75,156,0.22)';

          if (!isTerrazzo) {
            // Portuguese Cobalt Blue Azulejo hand-painted ceramic motif
            tile.innerHTML = `
              <svg viewBox="0 0 60 60" class="w-full h-full block bg-[#F7F4ED]">
                <path d="M0,30 A30,30 0 0,1 30,0" fill="none" stroke="#1B4B9C" stroke-width="6"/>
                <path d="M60,30 A30,30 0 0,1 30,60" fill="none" stroke="#1B4B9C" stroke-width="6"/>
                <circle cx="0" cy="0" r="14" fill="#4B79C7" opacity="0.4"/>
                <circle cx="60" cy="60" r="14" fill="#4B79C7" opacity="0.4"/>
                <path d="M12,12 L20,20 M48,48 L40,40" stroke="#1B4B9C" stroke-width="2" stroke-linecap="round"/>
                <circle cx="30" cy="30" r="4" fill="#1B4B9C"/>
              </svg>`;
          } else {
            // Italian Terrazzo marble aggregate + brass inlay arc
            tile.innerHTML = `
              <svg viewBox="0 0 60 60" class="w-full h-full block bg-[#EFEAE0]">
                <polygon points="8,12 18,8 16,20" fill="#C96A50"/>
                <polygon points="40,10 52,16 44,24" fill="#3B6E6C"/>
                <polygon points="14,42 26,38 22,52" fill="#D9A84E"/>
                <polygon points="38,44 50,40 48,54" fill="#3B4252"/>
                <path d="M0,30 A30,30 0 0,1 30,0" fill="none" stroke="#B68B3A" stroke-width="4.5"/>
                <path d="M60,30 A30,30 0 0,1 30,60" fill="none" stroke="#B68B3A" stroke-width="4.5"/>
              </svg>`;
          }
          tile.addEventListener('click', () => {
            rots[idx] += 90;
            playSfx('ceramic');
            renderAzulejo();
          });
          azGrid.appendChild(tile);
        });
      }
      renderAzulejo();

      document.getElementById('tile-theme-btn')?.addEventListener('click', (e) => {
        isTerrazzo = !isTerrazzo;
        e.currentTarget.textContent = isTerrazzo ? 'Đá mài Terrazzo' : 'Men Azulejo';
        playSfx('ceramic');
        renderAzulejo();
      });
    }

    // --- #24 E-INK EDITORIAL NEWSPAPER ---
    const einkClues = document.getElementById('eink-clues');
    if (einkClues && !einkClues.dataset.bound) {
      einkClues.dataset.bound = '1';
      const panel = document.getElementById('eink-panel');
      const cards = [
        { k: 'I.', front: 'LƯỚI', back: 'SWISS 4PX', flipped: false },
        { k: 'II.', front: 'MỰC', back: '48 LPI RISO', flipped: false },
        { k: 'III.', front: 'KÍNH', back: 'IOR 1.52', flipped: false }
      ];

      function triggerEinkFlash(cb) {
        if (!panel) return cb();
        panel.style.filter = 'invert(1) contrast(1.4)';
        setTimeout(() => {
          panel.style.filter = 'none';
          cb();
        }, 85);
      }

      function renderEink() {
        einkClues.innerHTML = '';
        cards.forEach((c) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `p-2.5 text-left border border-[#181816] cursor-pointer ${c.flipped ? 'bg-[#181816] text-[#EBE8DF]' : 'bg-[#F3F0E8] text-[#181816]'}`;
          btn.innerHTML = `
            <div class="text-[10px] font-mono opacity-75">${c.k}</div>
            <div class="text-xs font-bold mt-1 tracking-wide">${c.flipped ? c.back : c.front}</div>
          `;
          btn.addEventListener('click', () => {
            playSfx('paper');
            triggerEinkFlash(() => {
              c.flipped = !c.flipped;
              renderEink();
            });
          });
          einkClues.appendChild(btn);
        });
      }
      renderEink();

      document.getElementById('eink-refresh-btn')?.addEventListener('click', () => {
        playSfx('paper');
        triggerEinkFlash(() => {
          cards.forEach(c => { c.flipped = false; });
          renderEink();
        });
      });
    }

    const wc = document.getElementById('wood-canvas');
    if (wc) {
      window.Vault.Scheduler.register('wave1-woodblock', wc, (_sec, t) => {
        const ctx = wc.getContext('2d'), w = wc.width, h = wc.height;
        woodState.surge *= 0.94;

        // Hand-rubbed Bokashi indigo sky gradient
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        if (woodState.night) {
          sky.addColorStop(0, '#101D32'); sky.addColorStop(0.55, '#27446B'); sky.addColorStop(1, '#D9CFC0');
        } else {
          sky.addColorStop(0, '#2C507A'); sky.addColorStop(0.45, '#7298B5'); sky.addColorStop(1, '#EFE7D6');
        }
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = woodState.night ? '#F3E9CE' : '#C84B31';
        ctx.beginPath(); ctx.arc(415, 62, 24, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#1D3557';
        ctx.beginPath(); ctx.moveTo(220, 178); ctx.quadraticCurveTo(285, 130, 305, 86); ctx.lineTo(327, 86); ctx.quadraticCurveTo(347, 130, 412, 178); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#EFE7D6';
        ctx.beginPath(); ctx.moveTo(293, 114); ctx.lineTo(305, 86); ctx.lineTo(327, 86); ctx.lineTo(339, 114); ctx.lineTo(326, 108); ctx.lineTo(316, 118); ctx.lineTo(305, 108); ctx.closePath(); ctx.fill();

        const waveLayers = [
          { y: 158, amp: 14, col: '#457B9D', spd: 0.025 },
          { y: 184, amp: 18, col: '#1D3557', spd: 0.036 },
          { y: 212, amp: 14, col: '#13253E', spd: 0.048 }
        ];
        waveLayers.forEach((L, idx) => {
          const boost = 1 + woodState.surge * 0.9;
          ctx.fillStyle = L.col; ctx.strokeStyle = '#1D1B1A'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 10) ctx.lineTo(x, L.y - Math.sin(x * 0.022 + t * L.spd + idx * 1.4) * L.amp * boost);
          ctx.lineTo(w, h); ctx.closePath(); ctx.fill(); ctx.stroke();

          ctx.strokeStyle = '#EFE7D6'; ctx.lineWidth = 2;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 10) {
            const y = L.y - Math.sin(x * 0.022 + t * L.spd + idx * 1.4) * L.amp * boost + 3;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });

        ctx.fillStyle = 'rgba(29, 27, 26, 0.05)';
        for (let gy = 0; gy < h; gy += 4) ctx.fillRect(0, gy, w, 1);

        ctx.fillStyle = '#C84B31'; ctx.fillRect(14, 198, 22, 26);
        ctx.strokeStyle = '#EFE7D6'; ctx.lineWidth = 1.5; ctx.strokeRect(17, 201, 16, 20);
      });
    }
  }

  return { getStageMarkup, mountAll };
})();

