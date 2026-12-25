// ============================================================================
// UI VIEW — Styles Vault (52 Clean Archival Specimen Sheets + Cinema Inspector)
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
      ldBtn.textContent = mod ? 'Look-Dev •' : 'Look-Dev';
    }
    const speedBtn = document.getElementById('insp-speed-btn');
    if (speedBtn) speedBtn.textContent = `${ld.speed.toFixed(ld.speed % 1 === 0 ? 0 : 2)}×`;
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
    if (lbl) lbl.textContent = `${idx >= 0 ? `${idx + 1}/${visible.length} · ` : ''}${titleEl ? titleEl.textContent : ''}`;
    const snapBtn = document.getElementById('insp-snap-btn');
    if (snapBtn) snapBtn.disabled = !expandedCard.querySelector('canvas');
    const pauseBtn = document.getElementById('insp-pause-btn');
    if (pauseBtn) {
      const p = window.Vault.GpuPool?.isPaused();
      pauseBtn.textContent = p ? 'Chạy tiếp' : 'Đóng băng';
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
      showToast('Mẫu này dựng bằng CSS/SVG — hãy dùng Export để lấy mã nguồn.');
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
    showToast(`Đã lưu ảnh PNG (${a.download})`);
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
    if (btn) btn.textContent = 'Thu nhỏ';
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
    card.className = 'style-card';
    card.dataset.id = s.id;
    card.dataset.cat = s.cat;
    card.dataset.upgraded = s.upgraded ? '1' : '0';
    card.dataset.search = `${s.title} ${s.genre || ''} ${(s.keywords || []).join(' ')} ${s.desc || ''} ${s.pitfall || ''} ${s.upgradeNote || ''}`.toLowerCase();

    const stageHtml = s.isCustom
      ? `<div class="custom-stage h-44 p-5 flex flex-col justify-between transition-all" style="background: linear-gradient(135deg, ${escapeHtml(pal[0] || '#161614')}, ${escapeHtml(pal[1] || '#D64218')})">
           <span class="self-start text-[11px] font-mono font-semibold text-white/90">CUSTOM</span>
           <div class="text-white/90 text-[13px]">Chọn Đổi màu bên dưới để phối lại dải màu trực tiếp</div>
         </div>`
      : getStageMarkup(s.id);

    const hasSpecs = Boolean(s.upgradeNote || s.pitfall || (s.keywords && s.keywords.length) || s.recipe);

    const specSections = [];
    if (s.upgradeNote) {
      specSections.push(`<p class="text-[12.5px] leading-relaxed"><strong class="text-[var(--v-fg)]">Chuẩn 2026:</strong> <span class="text-[var(--v-muted)]">${escapeHtml(s.upgradeNote)}</span></p>`);
    }
    if (s.pitfall) {
      specSections.push(`<p class="text-[12.5px] leading-relaxed"><strong class="text-[var(--v-accent)]">Bẫy kỹ thuật:</strong> <span class="text-[var(--v-muted)]">${escapeHtml(s.pitfall)}</span></p>`);
    }
    if (s.keywords && s.keywords.length) {
      const kws = s.keywords
        .map((kw) => `<button type="button" class="spec-kw" title="Bấm để copy từ khóa nghiên cứu">${escapeHtml(kw)}</button>`)
        .join('<span class="text-[var(--v-border-strong)] mx-1.5">·</span>');
      specSections.push(`<div class="flex flex-wrap items-center leading-relaxed"><span class="text-[11.5px] font-mono text-[var(--v-muted)] mr-2">Từ khóa:</span>${kws}</div>`);
    }
    if (s.recipe) {
      specSections.push(`<pre class="p-2.5 rounded-[3px] text-[11.5px] font-mono bg-[var(--v-code-bg)] text-[var(--v-code-fg)] border border-[var(--v-border)] overflow-x-auto m-0">${escapeHtml(s.recipe)}</pre>`);
    }

    card.innerHTML = `
      ${stageHtml}
      <div class="p-4 flex-1 flex flex-col justify-between gap-3">
        <div class="space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <h2 class="text-[15px] font-bold tracking-[-0.015em] leading-snug text-[var(--v-fg)]">${escapeHtml(s.title)}</h2>
              <div class="text-[12.5px] text-[var(--v-muted)] mt-0.5">${escapeHtml(s.genre || 'Tùy chỉnh')}${s.cat === 'webgpu' ? ' · WebGL2 Shader' : ''}</div>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button type="button" class="expand-btn px-2 py-1 rounded-[2px] border border-transparent hover:border-[var(--v-border)] text-[13px] leading-none text-[var(--v-muted)] hover:text-[var(--v-fg)] cursor-pointer transition-colors duration-150" title="Phóng to Cinema Inspector">⛶</button>
              <button type="button" class="fav-btn px-2 py-1 rounded-[2px] border border-transparent hover:border-[var(--v-border)] text-[14px] leading-none cursor-pointer transition-colors duration-150 ${isFav ? 'text-[var(--v-accent)]' : 'text-[var(--v-muted)] hover:text-[var(--v-fg)]'}" title="Lưu mẫu yêu thích">${isFav ? '★' : '☆'}</button>
            </div>
          </div>

          <p class="text-[13px] text-[var(--v-muted)] leading-relaxed">${escapeHtml(s.desc)}</p>

          ${hasSpecs ? `<div class="spec-drawer hidden space-y-2">${specSections.join('')}</div>` : ''}
        </div>

        <div class="space-y-2 pt-2.5 border-t border-[var(--v-border)]">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="style-palette-slot"></div>
            <div class="flex items-center gap-2.5">
              <button type="button" class="export-pack-btn card-action-link is-accent" title="Xuất CSS Tokens, GLSL/TSL, Godot 4 & Art Prompt">Export</button>
              ${hasSpecs ? `<button type="button" class="spec-toggle card-action-link">Thông số</button>` : ''}
              <button type="button" class="note-toggle card-action-link">${noteText ? 'Ghi chú •' : 'Ghi chú'}</button>
              ${s.isCustom ? `<button type="button" class="del-custom-btn card-action-link hover:!text-rose-600">Xóa</button>` : ''}
            </div>
          </div>
          <div class="note-box hidden">
            <textarea class="note-input vault-input w-full text-[12.5px]" rows="2" placeholder="Ghi lại ý tưởng game, link Are.na/Cosmos hoặc thông số...">${escapeHtml(noteText)}</textarea>
          </div>
        </div>
      </div>
    `;

    // Mount Pantone-style live editable ink chip bar
    window.Vault.UI.PaletteBar.mount(card.querySelector('.style-palette-slot'), {
      id: s.id,
      defaultPalette: s.palette || ['#161614', '#D64218'],
      onChange: (updatedPalette) => {
        const customStage = card.querySelector('.custom-stage');
        if (customStage) {
          customStage.style.background = `linear-gradient(135deg, ${updatedPalette[0] || '#161614'}, ${updatedPalette[1] || '#D64218'})`;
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
      e.currentTarget.className = `fav-btn px-2 py-1 rounded-[2px] border border-transparent hover:border-[var(--v-border)] text-[14px] leading-none cursor-pointer transition-colors duration-150 ${nowFav ? 'text-[var(--v-accent)]' : 'text-[var(--v-muted)] hover:text-[var(--v-fg)]'}`;
      updateFavCounter();
      window.Vault.Audio.play('chime');
      applyFilters();
    });

    card.querySelectorAll('.spec-kw').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.Vault.Audio.play('mech');
        copyText(btn.textContent, `Đã copy từ khóa: ${btn.textContent}`);
      });
    });

    card.querySelector('.export-pack-btn')?.addEventListener('click', () => {
      window.Vault.UI.Exporter?.open(s);
    });

    card.querySelector('.spec-toggle')?.addEventListener('click', (e) => {
      const drawer = card.querySelector('.spec-drawer');
      if (!drawer) return;
      const open = drawer.classList.toggle('hidden') === false;
      e.currentTarget.textContent = open ? 'Ẩn thông số' : 'Thông số';
      window.Vault.Audio.play('mech');
    });

    card.querySelector('.note-toggle')?.addEventListener('click', () => {
      card.querySelector('.note-box').classList.toggle('hidden');
    });

    card.querySelector('.note-input')?.addEventListener('input', (e) => {
      const st = window.Vault.Storage.get();
      st.notes[s.id] = e.target.value;
      window.Vault.Storage.save();
      card.querySelector('.note-toggle').textContent = e.target.value.trim() ? 'Ghi chú •' : 'Ghi chú';
    });

    card.querySelector('.del-custom-btn')?.addEventListener('click', () => {
      const st = window.Vault.Storage.get();
      st.customStyles = st.customStyles.filter((c) => c.id !== s.id);
      window.Vault.Storage.save();
      card.remove();
      updateFavCounter();
      showToast('Đã xóa mẫu tùy chỉnh');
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
          b.classList.toggle('is-active', b === btn);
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
