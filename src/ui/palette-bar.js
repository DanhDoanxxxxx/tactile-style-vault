// ============================================================================
// UI COMPONENT — Editable Color Swatch Bar (Shared by Styles Vault & Font Lab)
// Click swatch to copy HEX; click 🎨 (or double-click swatch) to pick any color live!
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.PaletteBar = (() => {
  const { copyText, showToast } = window.Vault.Utils;

  /**
   * Mounts an interactive, customizable swatch bar inside `container`.
   * @param {HTMLElement} container
   * @param {Object} opts { id, defaultPalette, roles?, onChange?(palette) }
   */
  function mount(container, opts) {
    const { id, defaultPalette, roles = [], onChange } = opts;
    let editMode = false;

    function render() {
      const current = window.Vault.Storage.getPalette(id, defaultPalette);
      const isCustomized = Boolean(window.Vault.Storage.get().palettes[id]);
      container.innerHTML = '';

      const row = document.createElement('div');
      row.className = 'flex items-center gap-1.5 flex-wrap';

      current.forEach((hex, idx) => {
        const roleLabel = roles[idx] ? ` (${roles[idx]})` : '';
        if (editMode) {
          // Live color picker swatch
          const wrap = document.createElement('label');
          wrap.className = 'relative inline-flex items-center cursor-pointer group';
          wrap.title = `Đổi màu${roleLabel}: ${hex}`;

          const input = document.createElement('input');
          input.type = 'color';
          input.value = normalizeHex(hex);
          input.className = 'sr-only';

          const dot = document.createElement('span');
          dot.className = 'w-6 h-6 rounded-full border-2 border-[var(--v-primary)] shadow-sm ring-2 ring-amber-400/40 block transition hover:scale-110';
          dot.style.backgroundColor = hex;

          input.addEventListener('input', (e) => {
            const next = e.target.value.toUpperCase();
            dot.style.backgroundColor = next;
            const updated = window.Vault.Storage.setPaletteColor(id, defaultPalette, idx, next);
            if (onChange) onChange(updated);
          });

          wrap.appendChild(input);
          wrap.appendChild(dot);
          row.appendChild(wrap);
        } else {
          // Click to copy HEX; double-click to enter live edit mode
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.title = `Bấm copy ${hex}${roleLabel} · Bấm đúp để đổi màu`;
          btn.className = 'w-5 h-5 rounded-full border border-black/25 shadow-sm hover:scale-115 transition cursor-pointer';
          btn.style.backgroundColor = hex;
          btn.addEventListener('click', () => {
            window.Vault.Audio.play('mech');
            copyText(hex, `Đã copy màu ${hex}${roleLabel}`);
          });
          btn.addEventListener('dblclick', () => {
            editMode = true;
            window.Vault.Audio.play('chime');
            render();
          });
          row.appendChild(btn);
        }
      });

      // Toggle Edit Color Mode pill
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.title = editMode ? 'Xong chỉnh màu' : 'Đổi màu bảng swatch này';
      editBtn.className = `px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border cursor-pointer transition ${
        editMode
          ? 'bg-[var(--v-primary)] text-[var(--v-primary-fg)] border-transparent'
          : 'bg-[var(--v-bg)] border-[var(--v-border)] text-[var(--v-muted)] hover:text-[var(--v-fg)]'
      }`;
      editBtn.textContent = editMode ? '✓ Xong' : '🎨 Đổi màu';
      editBtn.addEventListener('click', () => {
        editMode = !editMode;
        window.Vault.Audio.play('mech');
        render();
      });
      row.appendChild(editBtn);

      // Reset button if user customized any color
      if (isCustomized) {
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.title = 'Khôi phục bảng màu gốc';
        resetBtn.className = 'px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--v-bg)] border border-[var(--v-border)] text-[var(--v-muted)] hover:text-rose-500 cursor-pointer';
        resetBtn.textContent = '↺ Gốc';
        resetBtn.addEventListener('click', () => {
          window.Vault.Storage.resetPalette(id);
          editMode = false;
          window.Vault.Audio.play('stamp');
          showToast('Đã khôi phục bảng màu mặc định');
          if (onChange) onChange([...defaultPalette]);
          render();
        });
        row.appendChild(resetBtn);
      }

      container.appendChild(row);
    }

    function normalizeHex(hex) {
      const clean = String(hex || '#000000').replace('#', '').trim();
      if (clean.length === 3) return '#' + clean.split('').map((c) => c + c).join('');
      if (clean.length === 6) return '#' + clean;
      return '#1b365d';
    }

    render();
  }

  return { mount };
})();
