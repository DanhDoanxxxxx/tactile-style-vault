// ============================================================================
// UI COMPONENT — Project Art Bible Studio (Zero-Trust Multi-Style Spec Builder)
// Bundles 1-5 Vault Styles + 1 HUD Font Pairing + 1 Foley Material + 1 Spring Curve
// into a ready-to-share Art Bible (.md), Unified CSS Tokens (.css), or Printable HTML!
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.ArtBibleView = (() => {
  const { escapeHtml, sanitizeText, sanitizeHex, contrastRatio, wcagGrade, copyText, showToast } = window.Vault.Utils;

  const FOLEY_OPTS = [
    { id: 'paper',   label: 'MAT-01 Giấy Kraft 300gsm (Bandpass Noise)' },
    { id: 'ceramic', label: 'MAT-02 Pháp Lam / Gốm Sứ (4 Modal Partials)' },
    { id: 'ice',     label: 'MAT-03 Băng Sông Băng Nứt (Micro-Fracture + 95Hz)' },
    { id: 'brass',   label: 'MAT-04 Đồng Thau / Thiên Cầu (Metallic Bell)' },
    { id: 'wax',     label: 'MAT-05 Đóng Dấu Sáp Niêm Phong (Thud + Suction)' },
    { id: 'sand',    label: 'MAT-06 Cát Động Học Thạch Anh (12 Granular Clicks)' },
    { id: 'mech',    label: 'MAT-07 Phím Cơ Playdate / TE (2-Stage Click)' },
    { id: 'eink',    label: 'MAT-08 Lật Trang E-Ink / Cotton 600gsm' }
  ];

  const SPRING_OPTS = [
    { id: 'paper', label: 'Giấy Kraft (f=3.2Hz, ζ=0.45, r=+0.5)', f: 3.2, z: 0.45, r: 0.5 },
    { id: 'brass', label: 'Đồng Thau Đầm (f=1.6Hz, ζ=1.05, r=0.0)', f: 1.6, z: 1.05, r: 0.0 },
    { id: 'clay',  label: 'Đất Sét Pixar (f=2.4Hz, ζ=0.35, r=-1.4)', f: 2.4, z: 0.35, r: -1.4 },
    { id: 'mech',  label: 'Phím Cơ TE (f=5.2Hz, ζ=0.72, r=+1.8)', f: 5.2, z: 0.72, r: 1.8 },
    { id: 'jelly', label: 'Thạch Biển Sâu (f=1.25Hz, ζ=0.22, r=+0.8)', f: 1.25, z: 0.22, r: 0.8 }
  ];

  const state = {
    projectName: 'Project Washi & Brass',
    visualPromise: 'Thế giới thủ công chống AI-slop: giấy dâu tằm 600gsm, mực loang mao dẫn và khí cụ đồng thau khắc máy.',
    targetEngine: 'WebGPU / WebGL2 (HTML5)',
    styleIds: ['ukiyoe', 'webgpu-ink', 'astrolabe'],
    fontId: 'hud-herbarium',
    foleyId: 'paper',
    springId: 'brass',
    activeTab: 'md' // 'md' | 'css' | 'html'
  };

  function getAllStyles() {
    return [...(window.Vault.Storage?.get().customStyles || []), ...(window.Vault.StylesCatalog || [])];
  }

  function getSelectedStyles() {
    const all = getAllStyles();
    return state.styleIds.map((id) => all.find((s) => s.id === id)).filter(Boolean);
  }

  function getSelectedFont() {
    const fonts = window.Vault.HudFontsCatalog || [];
    return fonts.find((f) => f.id === state.fontId) || fonts[0];
  }

  function getSelectedFoley() {
    return FOLEY_OPTS.find((x) => x.id === state.foleyId) || FOLEY_OPTS[0];
  }

  function getSelectedSpring() {
    return SPRING_OPTS.find((x) => x.id === state.springId) || SPRING_OPTS[0];
  }

  function slugify(str) {
    return String(str || 'project')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'art-bible';
  }

  function computeSpringLinear(sp) {
    const piF = Math.PI * sp.f;
    const k1 = sp.z / piF, k2 = 1 / (4 * piF * piF), k3 = (sp.r * sp.z) / (2 * piF);
    let xp = 0, y = 0, yd = 0;
    const dt = 1.1 / 24;
    const pts = ['0.000'];
    for (let i = 1; i <= 24; i++) {
      const xd = (1 - xp) / dt;
      xp = 1;
      const k2s = Math.max(k2, (dt * dt) / 2 + (dt * k1) / 2, dt * k1);
      y += dt * yd;
      yd += (dt * (1 + k3 * xd - y - k1 * yd)) / k2s;
      pts.push(y.toFixed(3));
    }
    return `linear(${pts.join(', ')})`;
  }

  function buildMarkdown() {
    const styles = getSelectedStyles();
    const font = getSelectedFont();
    const foley = getSelectedFoley();
    const spring = getSelectedSpring();
    const fPal = font ? window.Vault.Storage.getPalette(font.id, font.palette) : ['#F2EFE9', '#161614', '#D64218', '#B6AEA0'];
    const fRatio = contrastRatio(fPal[0] || '#F2EFE9', fPal[1] || '#161614');
    const fGrade = wcagGrade(fRatio);

    const styleBlocks = styles.map((s, idx) => {
      const pal = window.Vault.Storage.getPalette(s.id, s.palette || []);
      return `### Trụ cột ${idx + 1}: ${s.title} (\`#${s.num || 'custom'}\` · \`${s.cat}\`)
- **Vai trò gợi ý:** ${idx === 0 ? 'Bối cảnh / Môi trường chính' : idx === 1 ? 'Chất liệu tương tác / FX nổi bật' : 'Đạo cụ / Chi tiết nhấn'}
- **Thể loại hợp:** ${s.genre || 'Custom'}
- **Bảng màu (HEX):** ${pal.map((c) => `\`${c}\``).join(' · ')}
- **Bẫy AI-Slop bắt buộc tránh:** ${s.pitfall || 'Giữ phản hồi ánh sáng nhất quán với vật liệu thật.'}
- **Từ khóa Moodboard (Are.na / Cosmos / Game UI DB):** ${(s.keywords || []).join(', ')}`;
    }).join('\n\n');

    return `# PROJECT ART BIBLE — ${state.projectName}

- **Lời hứa thị giác (Visual Promise):** ${state.visualPromise}
- **Engine / Nền tảng mục tiêu:** ${state.targetEngine}
- **Xuất từ:** Tactile Style Vault v9.0 (Secure-by-Design · Anti-AI-Slop)

---

## 1. Hệ Chất Liệu & Trụ Cột Mỹ Thuật (${styles.length} Mẫu)

${styleBlocks || '_Chưa chọn mẫu nào._'}

---

## 2. Hệ Thống Chữ HUD & Trợ Năng WCAG 2.2

- **Bộ chữ HUD:** ${font ? font.title : 'N/A'} (${font ? font.pairedStyle : ''})
- **Display Font:** \`${font ? font.displayFont : ''}\` (Tracking: \`${font ? font.tracking : '0'}\`)
- **HUD / Body Font:** \`${font ? font.bodyFont : ''}\` (Bắt buộc \`font-variant-numeric: tabular-nums\`)
- **Bảng màu HUD:** ${fPal.map((c) => `\`${c}\``).join(' · ')} — **WCAG ${fRatio.toFixed(1)}:1 (${fGrade.label})**
- **Nguyên tắc Fagerholt–Lorentzon:** Phản hồi theo giây (máu, năng lượng, va chạm) hòa nhập thế giới (Diegetic); quản lý dài hạn (kho đồ, bản đồ) giữ lưới Swiss rõ ràng.

---

## 3. Cảm Giác Xúc Giác (Game Feel: Foley Audio + Spring Physics)

- **Chất liệu Foley WebAudio (0 file MP3):** ${foley.label}
- **Động lực học Lò xo bậc hai (t3ssel8r):** ${spring.label}
  - \`f = ${spring.f} Hz\`, \`zeta = ${spring.z}\`, \`r = ${spring.r}\`
  - CSS Timing: \`${computeSpringLinear(spring)}\`

---

## 4. Cổng Kiểm Tra Bảo Mật & Chống AI-Slop Trước Khi Phát Hành
- Không dán texture nhiễu tĩnh hay bóng đổ phẳng lên vật liệu vật lý.
- Mọi HUD chữ đọc số liệu đạt tối thiểu **WCAG 2.2 AA (4.5:1)**.
- Mã nguồn web/game áp dụng nghiêm ngặt **OWASP ASVS 5.0.0** (CSP \`script-src 'self'\`, Zero-Trust input, 0 bí mật hardcode).`;
  }

  function buildCss() {
    const styles = getSelectedStyles();
    const font = getSelectedFont();
    const spring = getSelectedSpring();
    const fPal = font ? window.Vault.Storage.getPalette(font.id, font.palette) : ['#F2EFE9', '#161614', '#D64218', '#B6AEA0'];
    const styleVars = styles.map((s) => {
      const slug = slugify(s.id);
      const pal = window.Vault.Storage.getPalette(s.id, s.palette || []);
      return `  /* #${s.num || 'custom'} ${s.title} */\n` + pal.map((hex, i) => `  --${slug}-c${i + 1}: ${sanitizeHex(hex)};`).join('\n');
    }).join('\n\n');

    return `/* ==========================================================================
   PROJECT ART BIBLE — UNIFIED DESIGN TOKENS: ${state.projectName}
   Engine: ${state.targetEngine}
   ========================================================================== */
${font && font.googleImport ? `@import url('https://fonts.googleapis.com/css2?family=${font.googleImport}&display=swap');\n` : ''}
:root {
  /* HUD Typography & Core Surface */
  --proj-hud-bg: ${sanitizeHex(fPal[0])};
  --proj-hud-ink: ${sanitizeHex(fPal[1])};
  --proj-hud-accent: ${sanitizeHex(fPal[2])};
  --proj-hud-trim: ${sanitizeHex(fPal[3])};
  --proj-font-display: ${font ? font.displayFont : 'sans-serif'};
  --proj-font-body: ${font ? font.bodyFont : 'sans-serif'};
  --proj-tracking: ${font ? font.tracking : '0'};

  /* Second-Order Dynamics Spring (${spring.label}) */
  --proj-spring: ${computeSpringLinear(spring)};
  --proj-grid: 4px;

${styleVars}
}

.proj-hud-title {
  font-family: var(--proj-font-display);
  letter-spacing: var(--proj-tracking);
  color: var(--proj-hud-ink);
}

.proj-spring-ui {
  transition: transform 620ms var(--proj-spring);
}`;
  }

  function buildHtmlSheet() {
    const styles = getSelectedStyles();
    const font = getSelectedFont();
    const foley = getSelectedFoley();
    const spring = getSelectedSpring();
    const fPal = font ? window.Vault.Storage.getPalette(font.id, font.palette) : ['#F2EFE9', '#161614', '#D64218', '#B6AEA0'];
    const safeCss = buildCss().replace(/<\/style>/gi, '');

    const cards = styles.map((s) => {
      const pal = window.Vault.Storage.getPalette(s.id, s.palette || []);
      const chips = pal.map((c) => {
        const sc = sanitizeHex(c);
        return `<span class="chip"><i style="background:${sc}"></i>${sc}</span>`;
      }).join('');
      return `<article class="sheet-card">
        <div class="sheet-head"><h3>${escapeHtml(s.title)}</h3><span class="meta">${escapeHtml(s.genre || 'Custom')}</span></div>
        <p>${escapeHtml(s.desc || '')}</p>
        ${s.pitfall ? `<p class="pitfall"><strong>Bẫy kỹ thuật:</strong> ${escapeHtml(s.pitfall)}</p>` : ''}
        <div class="chips">${chips}</div>
      </article>`;
    }).join('\n');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data:;" />
  <title>Art Bible — ${escapeHtml(state.projectName)}</title>
  <style>
${safeCss}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #f2efe9; color: #161614; font-family: system-ui, sans-serif; padding: 32px 20px; line-height: 1.55; }
    main { max-width: 960px; margin: 0 auto; display: grid; gap: 22px; }
    header { border-bottom: 2px solid #161614; padding-bottom: 14px; }
    h1 { font-size: 30px; letter-spacing: -0.02em; }
    .sub { color: #55524b; margin-top: 6px; font-size: 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; }
    .sheet-card { background: #faf8f4; border: 1px solid #d5cec1; border-radius: 4px; padding: 16px; display: grid; gap: 10px; }
    .sheet-head { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
    .meta { font-family: monospace; font-size: 11px; color: #55524b; }
    .pitfall { font-size: 12.5px; color: #8c2d12; border-top: 1px solid #e4ddd0; padding-top: 8px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip { display: inline-flex; align-items: center; gap: 5px; font-family: monospace; font-size: 11px; padding: 2px 6px; border: 1px solid #d5cec1; background: #f2efe9; }
    .chip i { width: 11px; height: 11px; display: inline-block; border: 1px solid rgba(0,0,0,0.2); }
    .spec-box { background: #faf8f4; border: 1px solid #d5cec1; border-radius: 4px; padding: 16px; font-size: 13.5px; }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>${escapeHtml(state.projectName)}</h1>
      <p class="sub">${escapeHtml(state.visualPromise)} · <strong>${escapeHtml(state.targetEngine)}</strong></p>
    </header>
    <section class="grid">${cards}</section>
    <section class="spec-box">
      <strong>HUD Typography:</strong> ${escapeHtml(font ? font.title : '')} (${escapeHtml(fPal.join(' · '))})<br/>
      <strong>Foley WebAudio:</strong> ${escapeHtml(foley.label)}<br/>
      <strong>Second-Order Spring:</strong> ${escapeHtml(spring.label)}
    </section>
  </main>
</body>
</html>`;
  }

  function getOutput() {
    if (state.activeTab === 'css') return { code: buildCss(), ext: 'css', mime: 'text/css' };
    if (state.activeTab === 'html') return { code: buildHtmlSheet(), ext: 'html', mime: 'text/html' };
    return { code: buildMarkdown(), ext: 'md', mime: 'text/markdown' };
  }

  function renderSelectedChips() {
    const host = document.getElementById('ab-selected-styles');
    if (!host) return;
    const styles = getSelectedStyles();
    host.innerHTML = '';
    styles.forEach((s) => {
      const chip = document.createElement('span');
      chip.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[12px] font-mono bg-[var(--v-bg)] border border-[var(--v-border)]';
      chip.innerHTML = `<span>#${s.num || 'c'} ${escapeHtml(s.title.split('(')[0].trim())}</span><button type="button" class="ab-rm-style text-[var(--v-muted)] hover:text-[var(--v-accent)] cursor-pointer" data-id="${escapeHtml(s.id)}">✕</button>`;
      chip.querySelector('.ab-rm-style').addEventListener('click', () => {
        if (state.styleIds.length <= 1) {
          showToast('Art Bible cần ít nhất 1 mẫu chất liệu.');
          return;
        }
        state.styleIds = state.styleIds.filter((id) => id !== s.id);
        window.Vault.Audio.play('mech');
        render();
      });
      host.appendChild(chip);
    });
  }

  function render() {
    renderSelectedChips();
    const modal = document.getElementById('art-bible-modal');
    if (!modal) return;
    modal.querySelectorAll('[data-ab-tab]').forEach((btn) => {
      const on = btn.dataset.abTab === state.activeTab;
      btn.className = on ? 'vault-btn vault-btn-primary text-[12.5px]' : 'vault-btn text-[12.5px]';
    });
    const outEl = document.getElementById('ab-output');
    if (outEl) outEl.textContent = getOutput().code;
  }

  function populateSelects() {
    const addSel = document.getElementById('ab-add-style');
    const fontSel = document.getElementById('ab-font-sel');
    const foleySel = document.getElementById('ab-foley-sel');
    const springSel = document.getElementById('ab-spring-sel');

    if (addSel) {
      addSel.innerHTML = '<option value="">+ Thêm mẫu từ 54 Styles (tối đa 5)...</option>';
      getAllStyles().forEach((s) => {
        const o = document.createElement('option');
        o.value = s.id;
        o.textContent = `#${s.num || '★'} · ${s.title}`;
        addSel.appendChild(o);
      });
    }
    if (fontSel && !fontSel.options.length) {
      (window.Vault.HudFontsCatalog || []).forEach((f) => {
        const o = document.createElement('option');
        o.value = f.id;
        o.textContent = `${f.num}. ${f.title}`;
        fontSel.appendChild(o);
      });
      fontSel.value = state.fontId;
    }
    if (foleySel && !foleySel.options.length) {
      FOLEY_OPTS.forEach((f) => {
        const o = document.createElement('option');
        o.value = f.id; o.textContent = f.label;
        foleySel.appendChild(o);
      });
      foleySel.value = state.foleyId;
    }
    if (springSel && !springSel.options.length) {
      SPRING_OPTS.forEach((s) => {
        const o = document.createElement('option');
        o.value = s.id; o.textContent = s.label;
        springSel.appendChild(o);
      });
      springSel.value = state.springId;
    }
  }

  function open() {
    const modal = document.getElementById('art-bible-modal');
    if (!modal) return;
    populateSelects();
    render();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    window.Vault.Audio.play('chime');
  }

  function close() {
    const modal = document.getElementById('art-bible-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function bind() {
    const modal = document.getElementById('art-bible-modal');
    if (!modal || modal.dataset.bound) return;
    modal.dataset.bound = '1';

    document.getElementById('art-bible-open-btn')?.addEventListener('click', open);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelectorAll('[data-close-bible]').forEach((b) => b.addEventListener('click', close));

    document.getElementById('ab-name-in')?.addEventListener('input', (e) => {
      state.projectName = sanitizeText(e.target.value, 90) || 'Untitled Game';
      render();
    });
    document.getElementById('ab-promise-in')?.addEventListener('input', (e) => {
      state.visualPromise = sanitizeText(e.target.value, 240);
      render();
    });
    document.getElementById('ab-engine-sel')?.addEventListener('change', (e) => {
      state.targetEngine = e.target.value;
      render();
    });
    document.getElementById('ab-add-style')?.addEventListener('change', (e) => {
      const id = e.target.value;
      e.target.value = '';
      if (!id) return;
      if (state.styleIds.includes(id)) { showToast('Mẫu này đã nằm trong Art Bible.'); return; }
      if (state.styleIds.length >= 5) { showToast('Khuyến nghị giữ tối đa 5 trụ cột chất liệu.'); return; }
      state.styleIds.push(id);
      window.Vault.Audio.play('chime');
      render();
    });
    document.getElementById('ab-use-favs-btn')?.addEventListener('click', () => {
      const favs = (window.Vault.Storage?.get().favorites || []).slice(0, 5);
      if (!favs.length) { showToast('Bạn chưa lưu mẫu yêu thích nào.'); return; }
      state.styleIds = favs;
      window.Vault.Audio.play('chime');
      render();
    });
    document.getElementById('ab-font-sel')?.addEventListener('change', (e) => { state.fontId = e.target.value; render(); });
    document.getElementById('ab-foley-sel')?.addEventListener('change', (e) => { state.foleyId = e.target.value; render(); });
    document.getElementById('ab-spring-sel')?.addEventListener('change', (e) => { state.springId = e.target.value; render(); });

    modal.querySelectorAll('[data-ab-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        state.activeTab = b.dataset.abTab;
        window.Vault.Audio.play('mech');
        render();
      });
    });

    document.getElementById('ab-copy-btn')?.addEventListener('click', () => {
      const { code, ext } = getOutput();
      window.Vault.Audio.play('chime');
      copyText(code, `Đã copy Project Art Bible (.${ext})!`);
    });
    document.getElementById('ab-download-btn')?.addEventListener('click', () => {
      const { code, ext, mime } = getOutput();
      const blob = new Blob([code], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slugify(state.projectName)}-art-bible.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
      window.Vault.Audio.play('stamp');
      showToast(`Đã tải xuống ${a.download}`);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) close();
    });
  }

  return { open, close, bind };
})();
