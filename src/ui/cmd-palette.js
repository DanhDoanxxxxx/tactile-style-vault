// ============================================================================
// UI COMPONENT — Global ⌘K / Ctrl+K Command Palette (Linear/Raycast Speed)
// Instant fuzzy navigation across 61 styles, 4 Showcase Games, 6 Tabs & Tools.
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.CmdPalette = (() => {
  const { escapeHtml } = window.Vault.Utils;

  let modal = null;
  let input = null;
  let listEl = null;
  let items = [];
  let filtered = [];
  let activeIdx = 0;

  function buildCatalogItems() {
    const out = [
      { kind: 'GAME', title: 'XƯỞNG TRANH ĐÔNG HỒ — Quét Hồ Điệp & Ép 5 Bản Khắc Gỗ', sub: 'Showcase Game #6 · Wave 9', keywords: 'game dong ho woodblock giay do diep khac go vietnam', run: () => { window.location.hash = '#game=dongho'; } },
      { kind: 'GAME', title: 'RADIOLOGY & INTAGLIO LAB — Giám định cổ vật X-Quang & Khắc đồng', sub: 'Showcase Game #5 · Wave 8', keywords: 'game radiology xray p20 intaglio lab giam dinh co vat', run: () => { window.location.hash = '#game=radiology'; } },
      { kind: 'GAME', title: 'MÀI SƠN TA — Trò chơi mài lộ tầng WebGL2 Laccol', sub: 'Showcase Game #4 · Wave 8', keywords: 'game mai son ta laccol vietnam', run: () => { window.location.hash = '#game=maison'; } },
      { kind: 'GAME', title: 'SUMI CHRONICLE — Phù chú Thủy mặc WebGPU', sub: 'Showcase Game #3 · Wave 7', keywords: 'game sumi chronicle webgpu ink', run: () => { window.location.hash = '#game=sumi'; } },
      { kind: 'GAME', title: 'ROYAL SEAL v2.0 — Hồ sơ Hoàng gia E-Ink & Đèn dầu', sub: 'Showcase Game #2 · Wave 6', keywords: 'game royal seal eink wax pos', run: () => { window.location.hash = '#game=royal'; } },
      { kind: 'GAME', title: 'ABYSSAL P7 v2.0 — Tàu ngầm biển sâu Sonar & FLIR', sub: 'Showcase Game #1 · Wave 4', keywords: 'game abyssal p7 sonar flir submarine', run: () => { window.location.hash = '#game=abyssal'; } },
      { kind: 'TOOL', title: 'Mở Project Art Bible Studio', sub: 'Đóng gói mẫu + chữ + foley ra .md / .css / .html', keywords: 'art bible studio export spec', run: () => window.Vault.UI.ArtBibleView?.open() },
      { kind: 'TOOL', title: 'Mở So sánh A/B trực tiếp', sub: 'Đặt 2 shader hoặc UI systems cạnh nhau', keywords: 'compare so sanh ab', run: () => window.Vault.UI.CompareView?.open() },
      { kind: 'TOOL', title: 'Đổi chế độ Sáng / Tối (OKLCH)', sub: 'Chuyển giao diện Archival Paper ↔ Anodized Graphite', keywords: 'theme dark light sang toi', run: () => document.getElementById('theme-toggle')?.click() },
      { kind: 'TOOL', title: 'Bật / Tắt Âm thanh Foley', sub: 'Tắt mở phản hồi âm thanh WebAudio', keywords: 'sound audio am thanh mute', run: () => document.getElementById('sound-toggle')?.click() },
      { kind: 'TAB', title: 'Tab: Kho mẫu (66 mẫu)', sub: 'Toàn bộ bộ sưu tập chất liệu & 38 GPU Shaders', keywords: 'tab styles kho mau', run: () => document.querySelector('.section-tab[data-section="styles"]')?.click() },
      { kind: 'TAB', title: 'Tab: Chữ HUD (8 cặp phông)', sub: 'Game HUD Typography Lab', keywords: 'tab fonts chu hud typography', run: () => document.querySelector('.section-tab[data-section="fonts"]')?.click() },
      { kind: 'TAB', title: 'Tab: Game Feel Sandbox (10 skin)', sub: 'Chơi thử Tactile Orbit với Hit-Stop & Screenshake', keywords: 'tab sandbox game feel juice', run: () => document.querySelector('.section-tab[data-section="sandbox"]')?.click() },
      { kind: 'TAB', title: 'Tab: Trộn mẫu HTML Starter', sub: 'Xuất file HTML 1-file độc lập', keywords: 'tab mixer tron mau html', run: () => document.querySelector('.section-tab[data-section="mixer"]')?.click() },
      { kind: 'TAB', title: 'Tab: Foley & Lò xo bậc hai', sub: 'WebAudio modal synth + Spring physics (f, ζ, r)', keywords: 'tab foley spring lo xo audio', run: () => document.querySelector('.section-tab[data-section="foley"]')?.click() },
      { kind: 'TAB', title: 'Tab: Showcase Games (6)', sub: 'ABYSSAL · ROYAL SEAL · SUMI · MÀI SƠN TA · RADIOLOGY · ĐÔNG HỒ', keywords: 'tab games showcase', run: () => document.querySelector('.section-tab[data-section="abyssal"]')?.click() }
    ];

    const styles = [...(window.Vault.Storage?.get().customStyles || []), ...(window.Vault.StylesCatalog || [])];
    styles.forEach((s) => {
      out.push({
        kind: s.cat === 'webgpu' ? 'GPU' : 'STYLE',
        title: `#${String(s.num || '★').padStart(2, '0')} ${s.title}`,
        sub: s.genre || 'Tactile Style',
        keywords: `${s.id} ${s.title} ${s.genre || ''} ${(s.keywords || []).join(' ')}`,
        run: () => {
          document.querySelector('.section-tab[data-section="styles"]')?.click();
          setTimeout(() => window.Vault.UI.StylesView?.openStyleById(s.id), 40);
        }
      });
    });
    return out;
  }

  function renderList() {
    if (!listEl) return;
    if (!filtered.length) {
      listEl.innerHTML = `<div class="p-6 text-center text-[13px] text-[var(--v-muted)]">Không có kết quả khớp "${escapeHtml(input?.value || '')}". Thử tìm "Sơn Mài", "Bento", "X-Quang", "PCB" hoặc "Game"...</div>`;
      return;
    }
    const maxShow = Math.min(filtered.length, 14);
    listEl.innerHTML = filtered.slice(0, maxShow).map((it, i) => `
      <button type="button" data-cmd-idx="${i}" class="cmd-item ${i === activeIdx ? 'is-active' : ''}">
        <span class="cmd-badge">${escapeHtml(it.kind)}</span>
        <span class="cmd-text">
          <strong>${escapeHtml(it.title)}</strong>
          <small>${escapeHtml(it.sub)}</small>
        </span>
        <span class="cmd-enter">↵</span>
      </button>
    `).join('');

    listEl.querySelectorAll('.cmd-item').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        activeIdx = Number(btn.dataset.cmdIdx || 0);
        listEl.querySelectorAll('.cmd-item').forEach((b, j) => b.classList.toggle('is-active', j === activeIdx));
      });
      btn.addEventListener('click', () => execute(Number(btn.dataset.cmdIdx || 0)));
    });
  }

  function filterItems(q) {
    const norm = String(q || '').trim().toLowerCase();
    if (!norm) {
      filtered = items.slice(0, 14);
    } else {
      const tokens = norm.split(/\s+/).filter(Boolean);
      filtered = items.filter((it) => {
        const hay = `${it.title} ${it.sub} ${it.keywords} ${it.kind}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      });
    }
    activeIdx = 0;
    renderList();
  }

  function execute(idx) {
    const it = filtered[idx];
    if (!it) return;
    close();
    window.Vault.Audio?.play('mech');
    it.run();
  }

  function open() {
    if (!modal) return;
    items = buildCatalogItems();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 10);
    }
    filterItems('');
    window.Vault.Audio?.play('glass');
  }

  function close() {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function isOpen() {
    return Boolean(modal && !modal.classList.contains('hidden'));
  }

  function bind() {
    modal = document.getElementById('cmd-palette-modal');
    input = document.getElementById('cmd-palette-input');
    listEl = document.getElementById('cmd-palette-list');
    if (!modal) return;

    document.getElementById('cmd-open-btn')?.addEventListener('click', open);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    input?.addEventListener('input', (e) => filterItems(e.target.value));

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen()) close();
        else open();
        return;
      }
      if (!isOpen()) return;
      const cap = Math.min(filtered.length, 14);
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'ArrowDown' && cap > 0) {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % cap;
        renderList();
      } else if (e.key === 'ArrowUp' && cap > 0) {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + cap) % cap;
        renderList();
      } else if (e.key === 'Enter' && cap > 0) {
        e.preventDefault();
        execute(activeIdx);
      }
    });
  }

  return { bind, open, close };
})();
