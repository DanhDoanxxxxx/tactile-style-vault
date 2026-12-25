// ============================================================================
// UI COMPONENT — Pantone-Style Editable Ink Chip Bar (Zero Emoji / Bubble Slop)
// Click chip to copy HEX; click "Đổi màu" (or double-click chip) to edit live!
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.PaletteBar = (() => {
  const { copyText, showToast } = window.Vault.Utils;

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
          const wrap = document.createElement('label');
          wrap.className = 'relative inline-flex items-center cursor-pointer';
          wrap.title = `Đổi màu${roleLabel}: ${hex}`;

          const input = document.createElement('input');
          input.type = 'color';
          input.value = normalizeHex(hex);
          input.className = 'sr-only';

          const chip = document.createElement('span');
          chip.className = 'w-5 h-5 rounded-[2px] border-2 border-[var(--v-accent)] block transition-transform duration-150 hover:scale-110';
          chip.style.backgroundColor = hex;

          input.addEventListener('input', (e) => {
            const next = e.target.value.toUpperCase();
            chip.style.backgroundColor = next;
            const updated = window.Vault.Storage.setPaletteColor(id, defaultPalette, idx, next);
            if (onChange) onChange(updated);
          });

          wrap.appendChild(input);
          wrap.appendChild(chip);
          row.appendChild(wrap);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.title = `Bấm copy ${hex}${roleLabel} · Bấm đúp để đổi màu`;
          btn.className = 'w-[18px] h-[18px] rounded-[2px] border border-black/25 hover:scale-110 transition-transform duration-150 cursor-pointer';
          btn.style.backgroundColor = hex;
          btn.addEventListener('click', () => {
            window.Vault.Audio.play('mech');
            copyText(hex, `Đã copy ${hex}${roleLabel}`);
          });
          btn.addEventListener('dblclick', () => {
            editMode = true;
            window.Vault.Audio.play('chime');
            render();
          });
          row.appendChild(btn);
        }
      });

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.title = editMode ? 'Xong chỉnh màu' : 'Chỉnh bảng màu này';
      editBtn.className = editMode
        ? 'ml-1 px-1.5 py-0.5 rounded-[2px] text-[11.5px] font-mono font-semibold bg-[var(--v-primary)] text-[var(--v-primary-fg)] cursor-pointer'
        : 'ml-1 card-action-link font-mono text-[11.5px]';
      editBtn.textContent = editMode ? 'Xong' : 'Đổi màu';
      editBtn.addEventListener('click', () => {
        editMode = !editMode;
        window.Vault.Audio.play('mech');
        render();
      });
      row.appendChild(editBtn);

      if (isCustomized) {
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.title = 'Khôi phục bảng màu gốc';
        resetBtn.className = 'card-action-link font-mono text-[11.5px]';
        resetBtn.textContent = 'Gốc';
        resetBtn.addEventListener('click', () => {
          window.Vault.Storage.resetPalette(id);
          editMode = false;
          window.Vault.Audio.play('stamp');
          showToast('Đã khôi phục bảng màu gốc');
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
      return '#161614';
    }

    render();
  }

  return { mount };
})();
