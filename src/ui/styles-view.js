// ============================================================================
// UI VIEW — Styles Vault (32 Interactive Styles + Editable Swatches + Safe XSS)
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.StylesView = (() => {
  const { escapeHtml, copyText, showToast } = window.Vault.Utils;

  let activeFilter = 'all';
  let searchQuery = '';

  function getStageMarkup(id) {
    const E = window.Vault.Engines;
    return (
      (E.ShadersWave6 && E.ShadersWave6.getStageMarkup(id)) ||
      (E.ShadersWave5 && E.ShadersWave5.getStageMarkup(id)) ||
      (E.ShadersWave4 && E.ShadersWave4.getStageMarkup(id)) ||
      E.ShadersWave3.getStageMarkup(id) ||
      E.ShadersGPU.getStageMarkup(id) ||
      E.Wave2.getStageMarkup(id) ||
      E.Wave1.getStageMarkup(id) ||
      E.Core.getStageMarkup(id)
    );
  }

  let expandedCard = null;
  let lookDevOpen = false;
  const SPEED_STEPS = [1.0, 0.25, 2.0];
  let speedIdx = 0;

  function applyLookDevToExpanded() {
    if (!expandedCard) return;
    const stage = expandedCard.firstElementChild;
    if (!stage) return;
    const css = window.Vault.GpuPool?.getLookDevFilterCss?.() || '';
    stage.style.filter = css;
  }

  function syncLookDevInputs() {
    const ld = window.Vault.GpuPool?.getLookDev?.();
    if (!ld) return;
    const setPair = (inId, valId, val, fmt) => {
      const inp = document.getElementById(inId);
      const lbl = document.getElementById(valId);
      if (inp) inp.value = String(val);
      if (lbl) lbl.textContent = fmt(val);
    };
    setPair('ld-speed', 'ld-speed-val', ld.speed, (v) => `${v.toFixed(2)}×`);
    setPair('ld-exp', 'ld-exp-val', ld.exposure, (v) => `${v.toFixed(2)}×`);
    setPair('ld-con', 'ld-con-val', ld.contrast, (v) => `${v.toFixed(2)}×`);
    setPair('ld-sat', 'ld-sat-val', ld.saturation, (v) => `${v.toFixed(2)}×`);
    setPair('ld-hue', 'ld-hue-val', ld.hue, (v) => `${Math.round(v)}°`);
    const drawer = document.getElementById('inspector-lookdev');
    if (drawer) {
      const show = Boolean(expandedCard && lookDevOpen);
      drawer.classList.toggle('hidden', !show);
      drawer.classList.toggle('grid', show);
    }
    const ldBtn = document.getElementById('insp-lookdev-btn');
    if (ldBtn) {
      const mod = window.Vault.GpuPool?.isLookDevModified?.();
      ldBtn.textContent = mod ? '🎛️ Look-Dev ●' : '🎛️ Look-Dev';
    }
    const speedBtn = document.getElementById('insp-speed-btn');
    if (speedBtn) speedBtn.textContent = `⚡ ${ld.speed.toFixed(ld.speed % 1 === 0 ? 0 : 2)}×`;
    applyLookDevToExpanded();
  }

  function getVisibleCards() {
    return Array.from(document.querySelectorAll('.style-card')).filter((c) => c.style.display !== 'none');
  }

  function syncInspectorBar() {
    const bar = document.getElementById('inspector-bar');
    if (!bar) return;
    if (!expandedCard) {
      bar.classList.add('hidden');
      bar.classList.remove('flex');
      const drawer = document.getElementById('inspector-lookdev');
      drawer?.classList.add('hidden');
      drawer?.classList.remove('grid');
      return;
    }
    bar.classList.remove('hidden');
    bar.classList.add('flex');
    const visible = getVisibleCards();
    const idx = visible.indexOf(expandedCard);
    const titleEl = expandedCard.querySelector('h2');
    const lbl = document.getElementById('insp-label');
    if (lbl) lbl.textContent = `${idx >= 0 ? `[${idx + 1}/${visible.length}] ` : ''}${titleEl ? titleEl.textContent : ''}`;
    const snapBtn = document.getElementById('insp-snap-btn');
    if (snapBtn) snapBtn.disabled = !expandedCard.querySelector('canvas');
    const pauseBtn = document.getElementById('insp-pause-btn');
    if (pauseBtn) {
      const p = window.Vault.GpuPool?.isPaused();
      pauseBtn.textContent = p ? '▶ Chạy tiếp' : '⏸ Đóng băng';
    }
    syncLookDevInputs();
  }

  function stepExpandedCard(delta) {
    if (!expandedCard) return;
    const visible = getVisibleCards();
    if (visible.length < 2) return;
    const idx = visible.indexOf(expandedCard);
    const next = visible[(idx + delta + visible.length) % visible.length];
    if (next) setExpandedCard(next);
  }

  function captureExpandedSnapshot() {
    if (!expandedCard) return;
    const cv = expandedCard.querySelector('canvas');
    if (!cv) {
      showToast('Phong cách này dùng thuần CSS/SVG — hãy dùng ⚡ Export để lấy mã nguồn!');
      return;
    }
    const dataUrl = window.Vault.GpuPool?.snapshotCanvas(cv);
    if (!dataUrl) {
      showToast('Không thể chụp khung hình canvas này.');
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `tactile-vault-${expandedCard.dataset.id || 'snapshot'}.png`;
    a.click();
    window.Vault.Audio.play('stamp');
    showToast(`Đã chụp ảnh PNG sắc nét (${a.download})!`);
  }

  function setExpandedCard(card) {
    const backdrop = document.getElementById('inspector-backdrop');
    if (expandedCard && expandedCard !== card) {
      if (expandedCard.firstElementChild) expandedCard.firstElementChild.style.filter = '';
      expandedCard.classList.remove('card-expanded');
      const prevBtn = expandedCard.querySelector('.expand-btn');
      if (prevBtn) prevBtn.textContent = '⛶';
    }
    if (!card || expandedCard === card) {
      if (expandedCard) {
        if (expandedCard.firstElementChild) expandedCard.firstElementChild.style.filter = '';
        expandedCard.classList.remove('card-expanded');
        const prevBtn = expandedCard.querySelector('.expand-btn');
        if (prevBtn) prevBtn.textContent = '⛶';
      }
      expandedCard = null;
      lookDevOpen = false;
      backdrop?.classList.add('hidden');
      document.body.style.overflow = '';
      syncInspectorBar();
      return;
    }
    expandedCard = card;
    card.classList.add('card-expanded');
    const btn = card.querySelector('.expand-btn');
    if (btn) btn.textContent = '✕ Thu nhỏ';
    backdrop?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    syncInspectorBar();
    window.Vault.Audio.play('chime');
  }

  function buildCard(s) {
    const store = window.Vault.Storage.get();
    const isFav = store.favorites.includes(s.id);
    const noteText = store.notes[s.id] || '';
    const pal = window.Vault.Storage.getPalette(s.id, s.palette);

    const card = document.createElement('article');
    card.className = 'style-card bg-[var(--v-card)] border border-[var(--v-border)] rounded-2xl overflow-hidden flex flex-col shadow-sm';
    card.dataset.id = s.id;
    card.dataset.cat = s.cat;
    card.dataset.upgraded = s.upgraded ? '1' : '0';
    card.dataset.search = `${s.title} ${s.genre || ''} ${(s.keywords || []).join(' ')} ${s.desc || ''}`.toLowerCase();

    const stageHtml = s.isCustom
      ? `<div class="custom-stage h-44 p-5 flex flex-col justify-between transition-all" style="background: linear-gradient(135deg, ${escapeHtml(pal[0] || '#1B365D')}, ${escapeHtml(pal[1] || '#D95D39')})">
           <span class="self-start px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-black/45 text-white">CUSTOM STYLE</span>
           <div class="text-white/90 text-xs font-medium">Bấm 🎨 Đổi màu bên dưới để phối lại gradient trực tiếp</div>
         </div>`
      : getStageMarkup(s.id);

    const upgradeBanner = s.upgraded && s.upgradeNote
      ? `<div class="px-2.5 py-1.5 rounded-lg text-[11px] bg-amber-500/12 border border-amber-500/30 font-medium">✨ ${escapeHtml(s.upgradeNote)}</div>`
      : '';

    const pitfallBox = s.pitfall
      ? `<div class="text-[11px] text-[var(--v-muted)] bg-[var(--v-bg)] px-2.5 py-1.5 rounded-lg border-l-2 border-[var(--v-accent)]"><strong class="text-[var(--v-fg)]">Bẫy kỹ thuật:</strong> ${escapeHtml(s.pitfall)}</div>`
      : '';

    card.innerHTML = `
      ${stageHtml}
      <div class="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
        <div class="space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div>
              <h2 class="text-sm sm:text-base font-bold leading-snug">${s.num ? s.num + '. ' : ''}${escapeHtml(s.title)}</h2>
              <span class="inline-block mt-1 text-[11px] px-2 py-0.5 rounded bg-[var(--v-bg)] border border-[var(--v-border)] text-[var(--v-muted)]">${escapeHtml(s.genre || 'Custom')}</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" class="expand-btn px-2 py-1 rounded-lg border border-[var(--v-border)] text-xs leading-none cursor-pointer opacity-75 hover:opacity-100 hover:border-[var(--v-primary)] transition" title="Phóng to Cinema Inspector">
                ⛶
              </button>
              <button type="button" class="fav-btn px-2 py-1 rounded-lg border border-[var(--v-border)] text-sm leading-none cursor-pointer transition ${isFav ? 'bg-amber-400/20 text-amber-500 border-amber-400/50' : 'opacity-60 hover:opacity-100'}" title="Lưu vào Yêu thích">
                ${isFav ? '★' : '☆'}
              </button>
            </div>
          </div>
          ${upgradeBanner}
          <p class="text-xs text-[var(--v-muted)] leading-relaxed">${escapeHtml(s.desc)}</p>
          ${pitfallBox}
          <div class="flex flex-wrap gap-1 pt-0.5">
            ${(s.keywords || []).map((kw) => `<button type="button" class="kw-pill px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--v-bg)] border border-[var(--v-border)] text-[var(--v-muted)] hover:text-[var(--v-fg)] cursor-pointer" title="Bấm để copy từ khóa nghiên cứu">${escapeHtml(kw)}</button>`).join('')}
          </div>
        </div>

        <div class="space-y-2 pt-2.5 border-t border-[var(--v-border)]">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="style-palette-slot"></div>
            <div class="flex items-center gap-2.5 text-xs font-medium">
              <button type="button" class="export-pack-btn px-2 py-0.5 rounded-md bg-[var(--v-bg)] border border-[var(--v-border)] text-[var(--v-primary)] font-semibold hover:border-[var(--v-primary)] cursor-pointer transition" title="Xuất CSS Tokens, GLSL/TSL & Art Direction Prompt">⚡ Export</button>
              ${s.recipe ? `<button type="button" class="recipe-toggle text-[var(--v-primary)] hover:underline cursor-pointer">Công thức</button>` : ''}
              <button type="button" class="note-toggle text-[var(--v-muted)] hover:text-[var(--v-fg)] cursor-pointer">${noteText ? '📝 Đã ghi chú' : '+ Ghi chú'}</button>
              ${s.isCustom ? `<button type="button" class="del-custom-btn text-rose-500 hover:underline cursor-pointer">Xóa</button>` : ''}
            </div>
          </div>
          ${s.recipe ? `<pre class="recipe-box hidden p-2.5 rounded-xl text-[11px] font-mono bg-[var(--v-code-bg)] text-[var(--v-code-fg)] overflow-x-auto m-0">${escapeHtml(s.recipe)}</pre>` : ''}
          <div class="note-box hidden space-y-1.5">
            <textarea class="note-input w-full p-2 rounded-lg text-xs bg-[var(--v-bg)] border border-[var(--v-border)]" rows="2" placeholder="Ghi lại ý tưởng game, link Are.na/Cosmos hoặc thông số...">${escapeHtml(noteText)}</textarea>
          </div>
        </div>
      </div>
    `;

    // Mount live editable swatch bar on every style card!
    window.Vault.UI.PaletteBar.mount(card.querySelector('.style-palette-slot'), {
      id: s.id,
      defaultPalette: s.palette || ['#1B365D', '#D95D39'],
      onChange: (updatedPalette) => {
        // For custom style cards, live-update their hero gradient!
        const customStage = card.querySelector('.custom-stage');
        if (customStage) {
          customStage.style.background = `linear-gradient(135deg, ${updatedPalette[0] || '#1B365D'}, ${updatedPalette[1] || '#D95D39'})`;
        }
      }
    });

    card.querySelector('.expand-btn')?.addEventListener('click', () => {
      setExpandedCard(card);
    });

    card.querySelector('.fav-btn').addEventListener('click', (e) => {
      const st = window.Vault.Storage.get();
      const idx = st.favorites.indexOf(s.id);
      if (idx >= 0) st.favorites.splice(idx, 1);
      else st.favorites.push(s.id);
      window.Vault.Storage.save();
      const nowFav = st.favorites.includes(s.id);
      e.currentTarget.textContent = nowFav ? '★' : '☆';
      e.currentTarget.className = `fav-btn px-2 py-1 rounded-lg border text-sm leading-none cursor-pointer transition ${nowFav ? 'bg-amber-400/20 text-amber-500 border-amber-400/50' : 'border-[var(--v-border)] opacity-60 hover:opacity-100'}`;
      updateFavCounter();
      window.Vault.Audio.play('chime');
      applyFilters();
    });

    card.querySelectorAll('.kw-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.Vault.Audio.play('mech');
        copyText(btn.textContent, `Đã copy từ khóa: ${btn.textContent}`);
      });
    });

    card.querySelector('.export-pack-btn')?.addEventListener('click', () => {
      window.Vault.UI.Exporter?.open(s);
    });

    card.querySelector('.recipe-toggle')?.addEventListener('click', () => {
      card.querySelector('.recipe-box').classList.toggle('hidden');
    });

    card.querySelector('.note-toggle')?.addEventListener('click', () => {
      card.querySelector('.note-box').classList.toggle('hidden');
    });

    card.querySelector('.note-input')?.addEventListener('input', (e) => {
      const st = window.Vault.Storage.get();
      st.notes[s.id] = e.target.value;
      window.Vault.Storage.save();
      card.querySelector('.note-toggle').textContent = e.target.value.trim() ? '📝 Đã ghi chú' : '+ Ghi chú';
    });

    card.querySelector('.del-custom-btn')?.addEventListener('click', () => {
      const st = window.Vault.Storage.get();
      st.customStyles = st.customStyles.filter((c) => c.id !== s.id);
      window.Vault.Storage.save();
      // Non-destructive DOM removal (keeps all 32 built-in GPU/2D engines intact!)
      card.remove();
      updateFavCounter();
      showToast('Đã xóa style tùy chỉnh');
    });

    return card;
  }

  function updateFavCounter() {
    const el = document.getElementById('fav-count');
    if (el) el.textContent = window.Vault.Storage.get().favorites.length;
  }

  function renderAll() {
    const grid = document.getElementById('style-grid');
    if (!grid) return;
    window.Vault.Scheduler.clearAll();
    window.Vault.GpuPool?.clearAll();
    grid.innerHTML = '';

    const all = [...window.Vault.Storage.get().customStyles, ...window.Vault.StylesCatalog];
    all.forEach((s) => grid.appendChild(buildCard(s)));

    // Mount all 8 engines cleanly once
    const E = window.Vault.Engines;
    E.Core.mountAll();
    E.Wave1.mountAll();
    E.Wave2.mountAll();
    E.ShadersGPU.mountAll();
    E.ShadersWave3.mountAll();
    if (E.ShadersWave4) E.ShadersWave4.mountAll();
    if (E.ShadersWave5) E.ShadersWave5.mountAll();
    if (E.ShadersWave6) E.ShadersWave6.mountAll();

    updateFavCounter();
    applyFilters();
  }

  // Incremental prepend so adding a custom style NEVER tears down WebGL2 contexts!
  function prependCustomStyle(item) {
    const grid = document.getElementById('style-grid');
    if (!grid) return;
    const card = buildCard(item);
    grid.prepend(card);
    updateFavCounter();
    applyFilters();
  }

  function applyFilters() {
    const q = searchQuery.trim().toLowerCase();
    const favs = window.Vault.Storage.get().favorites;
    document.querySelectorAll('.style-card').forEach((card) => {
      const id = card.dataset.id;
      const catMatch =
        activeFilter === 'all' ||
        (activeFilter === 'upgraded' && card.dataset.upgraded === '1') ||
        (activeFilter === 'favorites' && favs.includes(id)) ||
        card.dataset.cat === activeFilter;
      const textMatch = !q || card.dataset.search.includes(q);
      card.style.display = catMatch && textMatch ? 'flex' : 'none';
    });
  }

  function bindToolbar() {
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        document.querySelectorAll('.filter-btn').forEach((b) => {
          const active = b === btn;
          b.className = active
            ? 'filter-btn px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--v-primary)] text-[var(--v-primary-fg)] shrink-0 cursor-pointer'
            : 'filter-btn px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--v-card)] border border-[var(--v-border)] shrink-0 cursor-pointer';
        });
        applyFilters();
      });
    });

    document.getElementById('search-input')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      applyFilters();
    });

    document.getElementById('inspector-backdrop')?.addEventListener('click', () => setExpandedCard(null));
    document.getElementById('insp-prev-btn')?.addEventListener('click', () => stepExpandedCard(-1));
    document.getElementById('insp-next-btn')?.addEventListener('click', () => stepExpandedCard(1));
    document.getElementById('insp-close-btn')?.addEventListener('click', () => setExpandedCard(null));
    document.getElementById('insp-snap-btn')?.addEventListener('click', captureExpandedSnapshot);
    document.getElementById('insp-pause-btn')?.addEventListener('click', () => {
      const next = !window.Vault.GpuPool?.isPaused();
      window.Vault.GpuPool?.setPaused(next);
      syncInspectorBar();
      window.Vault.Audio.play('mech');
    });
    document.getElementById('insp-speed-btn')?.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEED_STEPS.length;
      window.Vault.GpuPool?.setSpeed(SPEED_STEPS[speedIdx]);
      syncInspectorBar();
      window.Vault.Audio.play('mech');
    });
    document.getElementById('insp-lookdev-btn')?.addEventListener('click', () => {
      lookDevOpen = !lookDevOpen;
      syncLookDevInputs();
      window.Vault.Audio.play('mech');
    });

    // Live Look-Dev Sliders inside Cinema Inspector Pro
    document.getElementById('ld-speed')?.addEventListener('input', (e) => {
      window.Vault.GpuPool?.setSpeed(parseFloat(e.target.value));
      syncLookDevInputs();
    });
    document.getElementById('ld-exp')?.addEventListener('input', (e) => {
      window.Vault.GpuPool?.setLookDev({ exposure: parseFloat(e.target.value) });
      syncLookDevInputs();
    });
    document.getElementById('ld-con')?.addEventListener('input', (e) => {
      window.Vault.GpuPool?.setLookDev({ contrast: parseFloat(e.target.value) });
      syncLookDevInputs();
    });
    document.getElementById('ld-sat')?.addEventListener('input', (e) => {
      window.Vault.GpuPool?.setLookDev({ saturation: parseFloat(e.target.value) });
      syncLookDevInputs();
    });
    document.getElementById('ld-hue')?.addEventListener('input', (e) => {
      window.Vault.GpuPool?.setLookDev({ hue: parseFloat(e.target.value) });
      syncLookDevInputs();
    });
    document.getElementById('ld-gray-btn')?.addEventListener('click', () => {
      const cur = window.Vault.GpuPool?.getLookDev?.().saturation ?? 1.0;
      window.Vault.GpuPool?.setLookDev({ saturation: cur < 0.05 ? 1.0 : 0.0 });
      syncLookDevInputs();
      window.Vault.Audio.play('mech');
    });
    document.getElementById('ld-reset-btn')?.addEventListener('click', () => {
      window.Vault.GpuPool?.resetLookDev?.();
      speedIdx = 0;
      syncLookDevInputs();
      window.Vault.Audio.play('mech');
    });
    document.getElementById('ld-export-btn')?.addEventListener('click', () => {
      if (!expandedCard) return;
      const id = expandedCard.dataset.id;
      const all = [...(window.Vault.Storage?.get().customStyles || []), ...(window.Vault.StylesCatalog || [])];
      const s = all.find((x) => x.id === id);
      if (s) window.Vault.UI.Exporter?.open(s);
    });

    window.addEventListener('keydown', (e) => {
      if (!expandedCard) return;
      if (e.key === 'Escape') setExpandedCard(null);
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepExpandedCard(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepExpandedCard(-1); }
      else if (e.key === ' ') {
        const tag = document.activeElement?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          window.Vault.GpuPool?.setPaused(!window.Vault.GpuPool?.isPaused());
          syncInspectorBar();
        }
      }
    });
  }

  return { renderAll, prependCustomStyle, bindToolbar, applyFilters };
})();
