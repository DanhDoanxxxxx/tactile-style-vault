// ============================================================================
// APP CONTROLLER — Theme/Sound Controls, Add Style Modal & JSON Backup/Restore
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.App = (() => {
  const { showToast } = window.Vault.Utils;

  function init() {
    document.getElementById('sound-toggle')?.addEventListener('click', (e) => {
      const on = window.Vault.Audio.toggle();
      e.currentTarget.textContent = on ? '🔊 Âm thanh' : '🔇 Tắt tiếng';
    });

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      document.body.classList.remove('auto-theme');
      document.body.classList.toggle('theme-dark');
    });

    document.getElementById('export-btn')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(window.Vault.Storage.get(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tactile-style-vault-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã xuất bản sao lưu JSON (gồm Style, Ghi chú & Bảng màu)!');
    });

    document.getElementById('import-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (window.Vault.Storage.replaceAll(parsed)) {
            window.Vault.UI.StylesView.renderAll();
            window.Vault.UI.HudFontsView?.renderAll();
            showToast('Đã khôi phục toàn bộ dữ liệu Vault!');
          }
        } catch {
          showToast('File JSON không hợp lệ.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    const styleModal = document.getElementById('add-style-modal');
    const toggleModal = (open) => {
      if (!styleModal) return;
      styleModal.classList.toggle('hidden', !open);
      styleModal.classList.toggle('flex', open);
    };

    document.getElementById('add-item-btn')?.addEventListener('click', () => toggleModal(true));
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => toggleModal(false));
    });

    document.getElementById('add-style-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const item = {
        id: 'custom_' + Date.now(),
        isCustom: true,
        title: String(fd.get('title')).trim(),
        cat: String(fd.get('cat')),
        genre: String(fd.get('genre')).trim() || 'Custom',
        keywords: String(fd.get('keywords')).split(',').map((x) => x.trim()).filter(Boolean),
        palette: String(fd.get('palette')).split(',').map((x) => x.trim()).filter(Boolean),
        desc: String(fd.get('desc')).trim() || 'Phong cách sưu tầm cá nhân.'
      };
      const st = window.Vault.Storage.get();
      st.customStyles.unshift(item);
      st.favorites.push(item.id);
      window.Vault.Storage.save();
      e.target.reset();
      toggleModal(false);
      window.Vault.UI.StylesView.prependCustomStyle(item);
      showToast(`Đã thêm style "${item.title}"!`);
    });

    // Primary section switcher (Styles | HUD Typography | Sandbox | Style Mixer | Foley & Spring Lab | Showcase Games)
    const SHOWCASE_GAMES = {
      abyssal: {
        src: 'games/abyssal-p7/index.html',
        title: '🚤 ABYSSAL P7 v2.0 — Tàu Ngầm Biển Sâu',
        badges: 'SONAR P7 · FLIR LWIR · BIOLUMINESCENCE · BOSS QUEEN',
        badgeClass: 'px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40',
        desc: 'Game sinh tồn 3 tầng vực sâu dựng trực tiếp từ shader & Foley WebAudio của Tactile Style Vault. Bấm vào cửa sổ tàu để điều khiển <strong>WASD</strong> / <strong>1·2·3</strong> / <strong>SPACE</strong> / <strong>F</strong> / <strong>N</strong>.'
      },
      royal: {
        src: 'games/royal-seal/index.html',
        title: '🕯️ ROYAL SEAL — Hồ Sơ Hoàng Gia (Trinh Thám Vật Liệu Wave 6)',
        badges: 'E-INK CARTA 1300 · KÍNH LÚP ĐỒNG 1.85× · GIẤY NHIỆT POS · DẤU SÁP 3D',
        badgeClass: 'px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40',
        desc: 'Game thẩm định 6 sắc lệnh Hoàng gia (cảm hứng Papers, Please) dùng bộ vật liệu Wave 6: soi mộc ép kim bằng <strong>[1] Kính Lúp</strong>, cào cháy biên lai bằng <strong>[2] Móng Tay Nhiệt</strong>, đóng dấu <strong>[3] Phê Duyệt</strong> / <strong>[4] Bác Bỏ</strong> &amp; tra sổ tay <strong>E-Ink</strong>.'
      }
    };
    let activeShowcaseGame = 'abyssal';

    function selectShowcaseGame(key, mountNow) {
      const cfg = SHOWCASE_GAMES[key] || SHOWCASE_GAMES.abyssal;
      activeShowcaseGame = key in SHOWCASE_GAMES ? key : 'abyssal';
      const frame = document.getElementById('abyssal-frame');
      const titleEl = document.getElementById('showcase-title');
      const badgeEl = document.getElementById('showcase-badges');
      const descEl = document.getElementById('showcase-desc');
      const fullLink = document.getElementById('showcase-fullscreen-link');

      if (titleEl) titleEl.textContent = cfg.title;
      if (badgeEl) {
        badgeEl.textContent = cfg.badges;
        badgeEl.className = cfg.badgeClass;
      }
      if (descEl) descEl.innerHTML = cfg.desc;
      if (fullLink) fullLink.setAttribute('href', cfg.src);
      if (frame) {
        frame.dataset.src = cfg.src;
        if (mountNow && frame.getAttribute('src') !== cfg.src) {
          frame.setAttribute('src', cfg.src);
        }
      }

      document.querySelectorAll('.showcase-game-btn').forEach((btn) => {
        const active = btn.dataset.showcaseGame === activeShowcaseGame;
        btn.className = active
          ? 'showcase-game-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-[var(--v-primary)] text-[var(--v-primary-fg)] shadow-sm transition cursor-pointer'
          : 'showcase-game-btn px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--v-bg)] border border-[var(--v-border)] text-[var(--v-muted)] hover:text-[var(--v-fg)] transition cursor-pointer';
      });
    }

    document.querySelectorAll('.showcase-game-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectShowcaseGame(btn.dataset.showcaseGame, true);
        window.Vault.Audio.play('mech');
      });
    });

    const sectionMap = {
      styles: document.getElementById('view-styles'),
      fonts: document.getElementById('view-fonts'),
      sandbox: document.getElementById('view-sandbox'),
      mixer: document.getElementById('view-mixer'),
      foley: document.getElementById('view-foley'),
      abyssal: document.getElementById('view-abyssal')
    };
    document.querySelectorAll('.section-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.section;
        Object.entries(sectionMap).forEach(([key, el]) => {
          el?.classList.toggle('hidden', key !== target);
        });
        // Lazy-mount active showcase game iframe only when Tab 6 is opened (zero startup GPU cost!)
        if (target === 'abyssal') {
          selectShowcaseGame(activeShowcaseGame, true);
        }
        document.querySelectorAll('.section-tab').forEach((b) => {
          const active = b === tab;
          b.className = active
            ? 'section-tab px-4 py-2 rounded-xl text-xs font-bold bg-[var(--v-primary)] text-[var(--v-primary-fg)] shadow-sm transition cursor-pointer'
            : 'section-tab px-4 py-2 rounded-xl text-xs font-semibold text-[var(--v-muted)] hover:text-[var(--v-fg)] transition cursor-pointer';
        });
        window.Vault.Audio.play('mech');
      });
    });

    window.Vault.UI.Exporter?.bind();
    window.Vault.UI.CompareView?.bind();
    window.Vault.UI.StylesView.bindToolbar();
    window.Vault.UI.StylesView.renderAll();
    window.Vault.UI.HudFontsView?.bindControls();
    window.Vault.UI.HudFontsView?.renderAll();
    window.Vault.UI.SandboxView?.init();
    window.Vault.UI.MixerView?.init();
    window.Vault.UI.FoleyMotionView?.init();
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => window.Vault.App.init());
