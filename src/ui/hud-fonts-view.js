// ============================================================================
// UI VIEW — Redesigned Game HUD Typography Lab (8 Tactile Game-UI Mockups)
// Features: Authentic diegetic mockups, global live text & scale preview,
// per-card live editable swatches (PaletteBar), live WCAG 2.2 badge & CSS Export.
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.HudFontsView = (() => {
  const { escapeHtml, contrastRatio, wcagGrade, copyText } = window.Vault.Utils;

  let customTitle = '';
  let customSub = '';
  let fontScale = 1.0;

  function buildFontCss(item, pal) {
    const [bg, ink, accent, trim] = pal;
    const importLine = item.googleImport
      ? `@import url('https://fonts.googleapis.com/css2?family=${item.googleImport}&display=swap');\n\n`
      : '';
    return `${importLine}/* Game HUD Typography: ${item.title} */
:root {
  --hud-bg: ${bg};
  --hud-ink: ${ink};
  --hud-accent: ${accent};
  --hud-trim: ${trim};
  --font-display: ${item.displayFont};
  --font-body: ${item.bodyFont};
}

.hud-title {
  font-family: var(--font-display);
  color: var(--hud-ink);
  letter-spacing: ${item.tracking};
  line-height: 1.1;
}

.hud-body {
  font-family: var(--font-body);
  color: var(--hud-ink);
  font-variant-numeric: tabular-nums;
}`;
  }

  function renderMockupMarkup(item, pal, titleText, subText) {
    const [bg, ink, accent, trim] = pal;
    const t = escapeHtml(titleText);
    const sub = escapeHtml(subText);
    const meta = escapeHtml(item.metaTag);
    const titleSize = (base) => `${(base * fontScale).toFixed(1)}px`;
    const subSize = (base) => `${(base * Math.max(0.9, Math.min(1.15, fontScale))).toFixed(1)}px`;

    switch (item.mockup) {
      case 'te-synth':
        return `
          <div class="hud-mockup relative h-56 p-4 flex flex-col justify-between overflow-hidden select-none"
               style="background:${bg}; color:${ink}; border-bottom:1px solid ${trim}; box-shadow: inset 0 1px 0 rgba(255,255,255,0.65);">
            <div class="flex items-center justify-between text-[10px] tracking-widest uppercase opacity-75" style="font-family:${item.bodyFont};">
              <span class="flex items-center gap-2"><span class="hw-screw inline-block"></span>${meta}</span>
              <span class="flex items-center gap-2">
                <span class="w-14 h-2.5 hw-speaker-grille inline-block" style="color:${ink};"></span>
                <span class="hw-screw inline-block"></span>
              </span>
            </div>
            <div class="my-auto py-2 px-3 rounded-lg border" style="border-color:${trim}; background: color-mix(in srgb, ${bg} 80%, ${trim} 20%);">
              <div class="text-[10px] uppercase tracking-widest opacity-65 mb-1" style="font-family:${item.bodyFont};">MOD // DISPLAY OUT</div>
              <div class="font-bold leading-none truncate" style="font-family:${item.displayFont}; font-size:${titleSize(28)}; letter-spacing:${item.tracking};">${t}</div>
              <div class="mt-1.5 opacity-80 truncate" style="font-family:${item.bodyFont}; font-size:${subSize(11)};">${sub}</div>
            </div>
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider text-white shadow-sm" style="background:${accent}; font-family:${item.bodyFont};">REC ●</span>
                <span class="px-2 py-1 rounded text-[10px] uppercase border" style="border-color:${trim}; font-family:${item.bodyFont};">BPM 124.0</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full border-2 flex items-center justify-center" style="border-color:${ink};"><span class="w-0.5 h-2 rounded-full block -translate-y-0.5" style="background:${accent};"></span></span>
                <span class="hw-screw inline-block"></span>
              </div>
            </div>
          </div>`;

      case 'amber-crt':
        return `
          <div class="hud-mockup relative h-56 p-4 flex flex-col justify-between overflow-hidden select-none"
               style="background: radial-gradient(circle at 50% 45%, color-mix(in srgb, ${bg} 82%, ${ink} 18%) 0%, ${bg} 85%); color:${ink}; border-bottom:1px solid ${trim};">
            <div class="absolute inset-0 crt-glass-overlay pointer-events-none"></div>
            <div class="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-wider opacity-85" style="font-family:${item.bodyFont};">
              <span>&gt; TERMINAL_03</span>
              <span style="color:${accent};">● ${meta}</span>
            </div>
            <div class="relative z-10 my-auto space-y-1">
              <div class="leading-none truncate" style="font-family:${item.displayFont}; font-size:${titleSize(38)}; letter-spacing:${item.tracking}; text-shadow: 0 0 12px ${ink}99, 0 0 2px ${ink};">${t}<span class="animate-pulse">_</span></div>
              <div class="opacity-85 truncate" style="font-family:${item.bodyFont}; font-size:${subSize(11)}; text-shadow: 0 0 6px ${ink}66;">&gt; ${sub}</div>
            </div>
            <div class="relative z-10 flex items-center justify-between text-[10px] pt-2 border-t" style="border-color:${trim}; font-family:${item.bodyFont};">
              <span>MEM 640K OK</span>
              <span class="px-1.5 py-0.5 rounded-sm font-bold" style="background:${accent}; color:${bg};">P3 602nm</span>
            </div>
          </div>`;

      case 'herbarium':
        return `
          <div class="hud-mockup paper-grain relative h-56 p-3.5 flex flex-col justify-between overflow-hidden select-none"
               style="background-color:${bg}; color:${ink}; border-bottom:1px solid ${trim};">
            <div class="h-full rounded-sm p-3 flex flex-col justify-between" style="border: 1.5px solid ${trim}; box-shadow: inset 0 0 0 3px ${bg}, inset 0 0 0 4px ${trim};">
              <div class="flex items-center justify-between text-[10px] tracking-widest uppercase opacity-75" style="font-family:${item.monoFont};">
                <span>${meta}</span>
                <span class="px-1.5 py-0.5 border font-semibold" style="border-color:${accent}; color:${accent};">ARCHIVE</span>
              </div>
              <div class="my-auto text-center px-2">
                <div class="italic font-semibold leading-tight truncate" style="font-family:${item.displayFont}; font-size:${titleSize(27)}; letter-spacing:${item.tracking};">${t}</div>
                <div class="w-16 h-px mx-auto my-2 opacity-60" style="background:${accent};"></div>
                <div class="italic opacity-85 truncate" style="font-family:${item.bodyFont}; font-size:${subSize(14)};">${sub}</div>
              </div>
              <div class="flex items-center justify-between text-[10px] opacity-70" style="font-family:${item.monoFont};">
                <span>LAT. 16°04'N</span>
                <span>PRESSED · LINEN TAPE</span>
              </div>
            </div>
          </div>`;

      case 'swiss-poster':
        return `
          <div class="hud-mockup relative h-56 p-4 flex flex-col justify-between overflow-hidden select-none"
               style="background-color:${bg}; color:${ink}; background-image: linear-gradient(to right, ${trim}18 1px, transparent 1px), linear-gradient(to bottom, ${trim}18 1px, transparent 1px); background-size: 24px 24px; border-bottom:1px solid ${trim};">
            <div class="flex items-center justify-between pb-1.5 border-b-2" style="border-color:${trim}; font-family:${item.bodyFont};">
              <span class="text-[10px] font-bold tracking-widest uppercase">${meta}</span>
              <span class="w-4 h-4 rounded-full block" style="background:${accent};"></span>
            </div>
            <div class="grid grid-cols-12 gap-2 items-end my-auto">
              <div class="col-span-9">
                <div class="font-extrabold uppercase leading-[0.95] truncate" style="font-family:${item.displayFont}; font-size:${titleSize(30)}; letter-spacing:${item.tracking};">${t}</div>
              </div>
              <div class="col-span-3 flex flex-col items-end">
                <div class="w-full h-7 flex items-center justify-center text-[10px] font-bold text-white" style="background:${accent}; font-family:${item.bodyFont};">01/26</div>
              </div>
            </div>
            <div class="flex items-center justify-between pt-2 border-t text-xs" style="border-color:${trim}; font-family:${item.bodyFont};">
              <span class="truncate pr-3 opacity-85" style="font-size:${subSize(11.5)};">${sub}</span>
              <span class="font-bold shrink-0" style="color:${accent};">→</span>
            </div>
          </div>`;

      case 'astrolabe-rpg':
        return `
          <div class="hud-mockup relative h-56 p-3.5 flex flex-col justify-between overflow-hidden select-none"
               style="background: radial-gradient(circle at 50% 25%, color-mix(in srgb, ${bg} 80%, ${trim} 20%) 0%, ${bg} 85%); color:${ink}; border-bottom:1px solid ${trim};">
            <div class="h-full p-3.5 flex flex-col justify-between relative" style="border:1px solid ${trim};">
              <span class="absolute -top-1 -left-1 w-2 h-2 rotate-45" style="background:${ink};"></span>
              <span class="absolute -top-1 -right-1 w-2 h-2 rotate-45" style="background:${ink};"></span>
              <span class="absolute -bottom-1 -left-1 w-2 h-2 rotate-45" style="background:${ink};"></span>
              <span class="absolute -bottom-1 -right-1 w-2 h-2 rotate-45" style="background:${ink};"></span>
              <div class="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase opacity-80" style="font-family:${item.displayFont};">
                <span>✦ ${meta}</span>
                <span class="px-1.5 py-0.5 text-[9px] font-bold text-white" style="background:${accent};">RELIC</span>
              </div>
              <div class="my-auto text-center">
                <div class="font-bold uppercase leading-tight truncate" style="font-family:${item.displayFont}; font-size:${titleSize(23)}; letter-spacing:${item.tracking}; text-shadow: 0 2px 10px ${ink}44;">${t}</div>
                <div class="italic mt-1.5 opacity-90 truncate" style="font-family:${item.bodyFont}; font-size:${subSize(14.5)};">${sub}</div>
              </div>
              <div class="flex items-center justify-center gap-3 text-[10px] tracking-widest uppercase opacity-75" style="font-family:${item.displayFont};">
                <span>◆ ANISOTROPIC GGX</span>
                <span>◆ AU 24K</span>
              </div>
            </div>
          </div>`;

      case 'playdate-1bit':
        return `
          <div class="hud-mockup relative h-56 p-4 flex flex-col justify-between overflow-hidden select-none"
               style="background-color:${bg}; color:${ink}; border-bottom:1px solid ${trim};">
            <div class="flex items-center justify-between px-2 py-1 text-[10px] font-bold" style="background:${ink}; color:${bg}; font-family:${item.displayFont};">
              <span>1-BIT OS</span>
              <span>BAT 98%</span>
            </div>
            <div class="my-auto p-3 border-2" style="border-color:${ink}; background:${bg}; box-shadow: 4px 4px 0 ${ink};">
              <div class="font-bold leading-tight truncate" style="font-family:${item.displayFont}; font-size:${titleSize(21)}; letter-spacing:${item.tracking};">${t}</div>
              <div class="mt-1 leading-none truncate opacity-90" style="font-family:${item.bodyFont}; font-size:${subSize(18)};">${sub}</div>
            </div>
            <div class="flex items-center justify-between text-[11px] font-bold" style="font-family:${item.displayFont};">
              <span class="px-2 py-0.5" style="background:${accent}; color:${bg};">${meta}</span>
              <span class="opacity-70">400×240</span>
            </div>
          </div>`;

      case 'liquid-glass':
        return `
          <div class="hud-mockup relative h-56 p-4 flex flex-col justify-between overflow-hidden select-none"
               style="background: radial-gradient(circle at 20% 20%, ${accent}88 0%, transparent 50%), radial-gradient(circle at 82% 78%, #f43f5e66 0%, transparent 48%), linear-gradient(135deg, #0b1325 0%, #1d2f4e 55%, #0f1b30 100%); color:${ink};">
            <div class="flex items-center justify-between text-[10px] font-mono opacity-80" style="font-family:${item.bodyFont};">
              <span>CONTROL LAYER · GLASS</span>
              <span>DEPTH 14px</span>
            </div>
            <div class="my-auto rounded-2xl p-3.5 backdrop-blur-md"
                 style="background: color-mix(in srgb, ${bg} 72%, transparent); border: 1px solid ${trim}66; box-shadow: 0 12px 28px rgba(0,0,0,0.34), inset 1.5px 1.5px 0 ${trim}99;">
              <div class="flex items-center justify-between gap-2">
                <div class="font-extrabold leading-tight truncate" style="font-family:${item.displayFont}; font-size:${titleSize(24)}; letter-spacing:${item.tracking};">${t}</div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0" style="background:${accent}; color:#08121f; font-family:${item.bodyFont};">PLAY</span>
              </div>
              <div class="mt-1.5 opacity-85 truncate" style="font-family:${item.bodyFont}; font-size:${subSize(11)};">${sub}</div>
            </div>
            <div class="flex items-center justify-between text-[10px] opacity-85" style="font-family:${item.bodyFont};">
              <span>${meta}</span>
              <span>REFRACTION READY</span>
            </div>
          </div>`;

      default: // papercraft-cozy
        return `
          <div class="hud-mockup paper-grain relative h-56 p-4 flex flex-col justify-between overflow-hidden select-none"
               style="background-color:${bg}; color:${ink}; border-bottom:1px solid ${trim};">
            <div class="h-full rounded-2xl p-3.5 flex flex-col justify-between relative"
                 style="background: color-mix(in srgb, ${bg} 92%, #ffffff 8%); border: 2px dashed ${trim}; box-shadow: 0 6px 0 color-mix(in srgb, ${trim} 60%, transparent), 0 10px 18px rgba(60,40,20,0.14);">
              <div class="flex items-center justify-between">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold text-white" style="background:${accent}; font-family:${item.bodyFont};">${meta}</span>
                <span class="text-xs opacity-60">✂ 2px edge</span>
              </div>
              <div class="my-auto">
                <div class="font-extrabold leading-tight truncate" style="font-family:${item.displayFont}; font-size:${titleSize(27)}; letter-spacing:${item.tracking};">${t}</div>
                <div class="mt-1 opacity-85 truncate" style="font-family:${item.bodyFont}; font-size:${subSize(12)};">${sub}</div>
              </div>
              <div class="flex items-center justify-between text-[10px] opacity-70" style="font-family:${item.bodyFont};">
                <span>CARDSTOCK 300GSM</span>
                <span>WARM SHADOW</span>
              </div>
            </div>
          </div>`;
    }
  }

  function buildCard(item) {
    const store = window.Vault.Storage.get();
    const isFav = store.fontFavorites.includes(item.id);
    const pal = window.Vault.Storage.getPalette(item.id, item.palette);

    const card = document.createElement('article');
    card.className = 'hud-font-card bg-[var(--v-card)] border border-[var(--v-border)] rounded-2xl overflow-hidden flex flex-col shadow-sm';
    card.dataset.id = item.id;

    const titleText = customTitle.trim() || item.sampleTitle;
    const subText = customSub.trim() || item.sampleSub;

    card.innerHTML = `
      <div class="hud-mockup-host">${renderMockupMarkup(item, pal, titleText, subText)}</div>
      <div class="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
        <div class="space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="text-sm sm:text-base font-bold leading-snug">${item.num}. ${escapeHtml(item.title)}</h3>
              <p class="text-[11px] text-[var(--v-muted)] mt-0.5">${escapeHtml(item.pairedStyle)}</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="wcag-badge px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border"></span>
              <button type="button" class="font-fav-btn px-2 py-1 rounded-lg border border-[var(--v-border)] text-sm leading-none cursor-pointer transition ${isFav ? 'bg-amber-400/20 text-amber-500 border-amber-400/50' : 'opacity-60 hover:opacity-100'}" title="Lưu bộ chữ yêu thích">
                ${isFav ? '★' : '☆'}
              </button>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5 text-[10px] font-mono">
            <span class="px-2 py-0.5 rounded bg-[var(--v-bg)] border border-[var(--v-border)]">Display: <strong>${escapeHtml(item.displayFont.split(',')[0].replace(/"/g, ''))}</strong></span>
            <span class="px-2 py-0.5 rounded bg-[var(--v-bg)] border border-[var(--v-border)]">HUD / Body: <strong>${escapeHtml(item.bodyFont.split(',')[0].replace(/"/g, ''))}</strong></span>
            <span class="px-2 py-0.5 rounded bg-[var(--v-bg)] border border-[var(--v-border)]">Tracking: ${escapeHtml(item.tracking)}</span>
          </div>
          <p class="text-xs text-[var(--v-muted)] leading-relaxed">${escapeHtml(item.note)}</p>
        </div>

        <div class="pt-2.5 border-t border-[var(--v-border)] flex items-center justify-between gap-2 flex-wrap">
          <div class="font-palette-slot"></div>
          <button type="button" class="copy-font-css px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--v-bg)] border border-[var(--v-border)] hover:border-[var(--v-primary)] hover:text-[var(--v-primary)] cursor-pointer transition">
            ⚡ Copy Font CSS
          </button>
        </div>
      </div>
    `;

    function updateWcag(activePal) {
      const ratio = contrastRatio(activePal[0] || '#000000', activePal[1] || '#FFFFFF');
      const grade = wcagGrade(ratio);
      const badge = card.querySelector('.wcag-badge');
      badge.className = `wcag-badge px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${grade.cls}`;
      badge.textContent = `${ratio.toFixed(1)}:1 ${grade.label}`;
      badge.title = `Độ tương phản chữ chính (${activePal[1]}) trên nền (${activePal[0]}) theo WCAG 2.2`;
    }

    updateWcag(pal);

    // Mount live editable color swatch bar — recolors the miniature game mockup in real time!
    window.Vault.UI.PaletteBar.mount(card.querySelector('.font-palette-slot'), {
      id: item.id,
      defaultPalette: item.palette,
      roles: item.roles,
      onChange: (nextPal) => {
        const host = card.querySelector('.hud-mockup-host');
        host.innerHTML = renderMockupMarkup(
          item,
          nextPal,
          customTitle.trim() || item.sampleTitle,
          customSub.trim() || item.sampleSub
        );
        updateWcag(nextPal);
      }
    });

    card.querySelector('.font-fav-btn').addEventListener('click', (e) => {
      const st = window.Vault.Storage.get();
      const idx = st.fontFavorites.indexOf(item.id);
      if (idx >= 0) st.fontFavorites.splice(idx, 1);
      else st.fontFavorites.push(item.id);
      window.Vault.Storage.save();
      const on = st.fontFavorites.includes(item.id);
      e.currentTarget.textContent = on ? '★' : '☆';
      e.currentTarget.className = `font-fav-btn px-2 py-1 rounded-lg border text-sm leading-none cursor-pointer transition ${on ? 'bg-amber-400/20 text-amber-500 border-amber-400/50' : 'border-[var(--v-border)] opacity-60 hover:opacity-100'}`;
      window.Vault.Audio.play('chime');
    });

    card.querySelector('.copy-font-css').addEventListener('click', () => {
      const curPal = window.Vault.Storage.getPalette(item.id, item.palette);
      window.Vault.Audio.play('chime');
      copyText(buildFontCss(item, curPal), `Đã copy Font CSS + bảng màu cho ${item.title}!`);
    });

    return card;
  }

  function refreshMockupsOnly() {
    const grid = document.getElementById('hud-fonts-grid');
    if (!grid) return;
    window.Vault.HudFontsCatalog.forEach((item) => {
      const card = grid.querySelector(`.hud-font-card[data-id="${item.id}"]`);
      if (!card) return;
      const pal = window.Vault.Storage.getPalette(item.id, item.palette);
      card.querySelector('.hud-mockup-host').innerHTML = renderMockupMarkup(
        item,
        pal,
        customTitle.trim() || item.sampleTitle,
        customSub.trim() || item.sampleSub
      );
    });
  }

  function renderAll() {
    const grid = document.getElementById('hud-fonts-grid');
    if (!grid) return;
    grid.innerHTML = '';
    window.Vault.HudFontsCatalog.forEach((item) => grid.appendChild(buildCard(item)));
  }

  function bindControls() {
    document.getElementById('hud-live-title')?.addEventListener('input', (e) => {
      customTitle = e.target.value;
      refreshMockupsOnly();
    });
    document.getElementById('hud-live-sub')?.addEventListener('input', (e) => {
      customSub = e.target.value;
      refreshMockupsOnly();
    });
    document.getElementById('hud-scale-range')?.addEventListener('input', (e) => {
      fontScale = parseFloat(e.target.value) || 1.0;
      const lbl = document.getElementById('hud-scale-val');
      if (lbl) lbl.textContent = `${fontScale.toFixed(2)}×`;
      refreshMockupsOnly();
    });
    document.getElementById('hud-reset-text')?.addEventListener('click', () => {
      customTitle = '';
      customSub = '';
      fontScale = 1.0;
      const tIn = document.getElementById('hud-live-title');
      const sIn = document.getElementById('hud-live-sub');
      const rIn = document.getElementById('hud-scale-range');
      const lbl = document.getElementById('hud-scale-val');
      if (tIn) tIn.value = '';
      if (sIn) sIn.value = '';
      if (rIn) rIn.value = '1';
      if (lbl) lbl.textContent = '1.00×';
      window.Vault.Audio.play('mech');
      refreshMockupsOnly();
    });
  }

  return { renderAll, bindControls };
})();
