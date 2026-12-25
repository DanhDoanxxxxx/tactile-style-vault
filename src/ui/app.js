// ============================================================================
// APP CONTROLLER — Theme/Sound Controls, Workspace Tabs, Showcase Switcher & Backup
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.App = (() => {
  const { showToast } = window.Vault.Utils;

  function init() {
    document.getElementById('sound-toggle')?.addEventListener('click', (e) => {
      const on = window.Vault.Audio.toggle();
      e.currentTarget.textContent = on ? 'Âm thanh: Bật' : 'Âm thanh: Tắt';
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
      showToast('Đã xuất bản sao lưu JSON.');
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
            showToast('Đã khôi phục dữ liệu Vault.');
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
        genre: String(fd.get('genre')).trim() || 'Tùy chỉnh',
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
      showToast(`Đã thêm mẫu "${item.title}".`);
    });

    // Showcase Games switcher (ABYSSAL P7 v2.0 & ROYAL SEAL)
    const SHOWCASE_GAMES = {
      abyssal: {
        src: 'games/abyssal-p7/index.html',
        title: 'ABYSSAL P7 v2.0 — Tàu ngầm biển sâu',
        badges: 'Sonar P7 · FLIR LWIR · Bioluminescence · Boss Queen',
        desc: 'Game sinh tồn 3 tầng vực sâu dựng từ shader và WebAudio của Vault. Bấm vào cửa sổ game để điều khiển <strong>WASD</strong> / <strong>1·2·3</strong> / <strong>Space</strong> / <strong>F</strong> / <strong>N</strong>.'
      },
      royal: {
        src: 'games/royal-seal/index.html',
        title: 'ROYAL SEAL — Hồ sơ Hoàng gia',
        badges: 'E-Ink Carta 1300 · Kính lúp đồng 1.85× · Giấy nhiệt POS · Dấu sáp 3D',
        desc: 'Game thẩm định 6 sắc lệnh Hoàng gia từ bộ chất liệu Wave 6: soi mộc bằng <strong>[1] Kính lúp</strong>, cào biên lai bằng <strong>[2] Móng tay nhiệt</strong>, đóng dấu <strong>[3] Phê duyệt</strong> / <strong>[4] Bác bỏ</strong> và tra sổ <strong>E-Ink</strong>.'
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
      if (badgeEl) badgeEl.textContent = cfg.badges;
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
          ? 'showcase-game-btn vault-btn vault-btn-primary'
          : 'showcase-game-btn vault-btn';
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
        if (target === 'abyssal') {
          selectShowcaseGame(activeShowcaseGame, true);
        }
        document.querySelectorAll('.section-tab').forEach((b) => {
          b.classList.toggle('is-active', b === tab);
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

    // Deep-Link URL Router (#style=id, #compare=a,b, #tab=name, #game=abyssal|royal)
    function applyHashRoute() {
      const hash = (window.location.hash || '').replace(/^#/, '');
      if (!hash) return;
      const [key, rawVal] = hash.split('=');
      const val = decodeURIComponent(rawVal || '');
      const activateTab = (name) => {
        const tabBtn = document.querySelector(`.section-tab[data-section="${name}"]`);
        if (tabBtn) tabBtn.click();
      };
      if (key === 'style' && val) {
        activateTab('styles');
        setTimeout(() => window.Vault.UI.StylesView.openStyleById?.(val), 80);
      } else if (key === 'compare' && val) {
        const [a, b] = val.split(',');
        if (a && b) window.Vault.UI.CompareView?.open(a, b);
      } else if (key === 'tab' && val && sectionMap[val]) {
        activateTab(val);
      } else if (key === 'game' && (val === 'abyssal' || val === 'royal')) {
        activateTab('abyssal');
        selectShowcaseGame(val, true);
      }
    }
    applyHashRoute();
    window.addEventListener('hashchange', applyHashRoute);
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => window.Vault.App.init());
