// ============================================================================
// APP CONTROLLER — Theme/Sound Controls, Workspace Tabs, Showcase Switcher & Backup
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.App = (() => {
  const { showToast } = window.Vault.Utils;

  function init() {
    document.getElementById('sound-toggle')?.addEventListener('click', (e) => {
      const on = window.Vault.Audio.toggle();
      e.currentTarget.textContent = on ? 'Âm: Bật' : 'Âm: Tắt';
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
      // Zero-Trust payload size guard before parsing (OWASP ASVS v5.0.0-2.2.1)
      if (file.size > 512 * 1024) {
        showToast('File JSON vượt quá giới hạn an toàn 512 KB.');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          if (window.Vault.Storage.replaceAll(parsed)) {
            window.Vault.UI.StylesView.renderAll();
            window.Vault.UI.HudFontsView?.renderAll();
            showToast('Đã xác thực schema và khôi phục dữ liệu Vault.');
          } else {
            showToast('Cấu trúc JSON không hợp lệ.');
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
      const { sanitizeText, sanitizeHex } = window.Vault.Utils;
      const fd = new FormData(e.target);
      const allowedCats = new Set(['webgpu', 'tactile', 'retro', 'graphic', '25d']);
      const rawCat = String(fd.get('cat') || 'tactile');
      const title = sanitizeText(fd.get('title'), 120);
      if (!title) {
        showToast('Vui lòng nhập tên phong cách hợp lệ.');
        return;
      }
      const rawPal = String(fd.get('palette') || '').split(',').map((x) => sanitizeHex(x, '')).filter(Boolean).slice(0, 6);
      const item = {
        id: 'custom_' + Date.now(),
        isCustom: true,
        title,
        cat: allowedCats.has(rawCat) ? rawCat : 'tactile',
        genre: sanitizeText(fd.get('genre'), 80) || 'Tùy chỉnh',
        keywords: String(fd.get('keywords') || '').split(',').map((x) => sanitizeText(x, 48)).filter(Boolean).slice(0, 10),
        palette: rawPal.length ? rawPal : ['#F2EFE9', '#161614', '#D64218', '#C7A35A'],
        desc: sanitizeText(fd.get('desc'), 600) || 'Phong cách sưu tầm cá nhân.'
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
        title: 'ROYAL SEAL v2.0 — Hồ sơ Hoàng gia',
        badges: 'E-Ink Carta 1300 · Đèn dầu Specular · Giấy nhiệt POS · Trực ca vô tận',
        desc: 'Game thẩm định sắc lệnh Hoàng gia từ bộ chất liệu Wave 6: soi mộc bằng <strong>[1] Kính lúp</strong>, cào biên lai bằng <strong>[2] Móng tay nhiệt</strong>, đóng dấu <strong>[3] Phê duyệt</strong> / <strong>[4] Bác bỏ</strong> và chế độ <strong>Trực ca vô tận</strong>.'
      },
      sumi: {
        src: 'games/sumi-chronicle/index.html',
        title: 'SUMI CHRONICLE — Phù chú Thủy mặc (WebGPU Compute)',
        badges: 'WGSL Compute 256×160 · Kubelka–Munk Washi · 3 Sắc tố Edo · Ấn Triện Hanko',
        desc: 'Game thư pháp & vẽ phù chú chạy thẳng trên <strong>WebGPU Compute Loang Mực (#54)</strong> (tự động fallback 2D): chọn mực <strong>[1·2·3]</strong>, kéo cọ theo điểm dẫn trên giấy Washi rồi bấm <strong>[Space]</strong> để đóng ấn triện và lưu PNG!'
      },
      maison: {
        src: 'games/mai-son-ta/index.html',
        title: 'MÀI SƠN TA — Mài Lộ Tầng Sơn Mài Khảm Trai (WebGL2 Laccol)',
        badges: 'Laccol n=1.54 · Beer-Lambert 250→35 µm · Xà Cừ Haliotis · Vỏ Trứng Vịt · 4 Tác phẩm',
        desc: 'Trò chơi thủ công dựng từ shader <strong>Wave 8 (#57 Sơn Mài Việt Nam)</strong>: kéo đá mài nước <strong>[1] P400</strong> / <strong>[2] P1200</strong> để mài mỏng lớp Sơn Cánh Gián cho vàng quỳ &amp; xà cừ lộ sáng mà không trầy cốt vóc, rồi dùng <strong>[3] Than hoa</strong> đánh bóng gương Laccol và bấm <strong>[Space]</strong> nghiệm thu!'
      },
      radiology: {
        src: 'games/radiology-lab/index.html',
        title: 'RADIOLOGY & INTAGLIO LAB — Giám Định Cổ Vật (X-Quang 60 keV + Khắc Đồng)',
        badges: 'Beer-Lambert SDF · Fluoroscopy P20 550nm · L₂ Analytic TAM · Đèn 12° Platemark · 6 Hồ sơ + Vô tận',
        desc: 'Phòng thí nghiệm pháp y bảo tàng kết hợp 2 shader <strong>Wave 8 (#60 X-Quang + #59 Khắc Đồng)</strong>: xoay cổ vật dưới tia X <strong>[1]</strong>, bật màn <strong>[F] P20</strong> phát hiện ốc thép/chốt chì ẩn, chuyển <strong>[2] Đèn 12°</strong> soi rãnh Platemark &amp; mực nổi rồi chốt <strong>[A] Thật</strong> / <strong>[D] Giả</strong>!'
      },
      dongho: {
        src: 'games/dong-ho-atelier/index.html',
        title: 'XƯỞNG TRANH ĐÔNG HỒ — Quét Hồ Điệp & Ép 5 Bản Khắc Gỗ (WebGL2 EON)',
        badges: 'EON r=0.88 · Chổi Lá Thông CaCO₃ Glint · 5 Bản Khắc Gỗ Thủ Công · 3 Tranh Dân Gian',
        desc: 'Trò chơi in tranh dân gian Việt Nam dựng từ shader <strong>Wave 9 (#62 Giấy Dó Phủ Điệp)</strong>: kéo chổi lá thông quét hồ điệp sáng lấp lánh <strong>[0]</strong>, rồi căn khớp cữ và bấm <strong>[Space]</strong> ép lần lượt 4 bản màu tự nhiên + bản nét than lá tre <strong>[5]</strong>!'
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
    function switchSection(target, mountDefaultGame = true) {
      if (!sectionMap[target]) return;
      Object.entries(sectionMap).forEach(([key, el]) => {
        el?.classList.toggle('hidden', key !== target);
      });
      if (target === 'abyssal' && mountDefaultGame) {
        selectShowcaseGame(activeShowcaseGame, true);
      }
      document.querySelectorAll('.section-tab').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.section === target);
      });
    }

    document.querySelectorAll('.section-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        switchSection(tab.dataset.section, true);
        window.Vault.Audio.play('mech');
      });
    });

    window.Vault.UI.Exporter?.bind();
    window.Vault.UI.ArtBibleView?.bind();
    window.Vault.UI.CompareView?.bind();
    window.Vault.UI.StylesView.bindToolbar();
    window.Vault.UI.StylesView.renderAll();
    window.Vault.UI.HudFontsView?.bindControls();
    window.Vault.UI.HudFontsView?.renderAll();
    window.Vault.UI.SandboxView?.init();
    window.Vault.UI.MixerView?.init();
    window.Vault.UI.FoleyMotionView?.init();
    window.Vault.UI.CmdPalette?.bind();

    // Progressive PWA Offline Service Worker registration (HTTPS / localhost only, silent skip on file://)
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Deep-Link URL Router with strict ID allowlist validation (#style=id, #compare=a,b, #tab=name, #game=abyssal|royal)
    function applyHashRoute() {
      const { isSafeId } = window.Vault.Utils;
      const hash = (window.location.hash || '').replace(/^#/, '');
      if (!hash || hash.length > 160) return;
      const [key, rawVal] = hash.split('=');
      let val = '';
      try { val = decodeURIComponent(rawVal || ''); } catch (_) { return; }
      if (key === 'style' && isSafeId(val)) {
        switchSection('styles', false);
        setTimeout(() => window.Vault.UI.StylesView.openStyleById?.(val), 80);
      } else if (key === 'compare' && val) {
        const [a, b] = val.split(',');
        if (isSafeId(a) && isSafeId(b)) window.Vault.UI.CompareView?.open(a, b);
      } else if (key === 'tab' && isSafeId(val) && sectionMap[val]) {
        switchSection(val, true);
      } else if (key === 'game' && (val === 'abyssal' || val === 'royal' || val === 'sumi' || val === 'maison' || val === 'radiology' || val === 'dongho')) {
        switchSection('abyssal', false);
        selectShowcaseGame(val, true);
      } else if (key === 'bible') {
        window.Vault.UI.ArtBibleView?.open();
      }
    }
    applyHashRoute();
    window.addEventListener('hashchange', applyHashRoute);
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => window.Vault.App.init());
