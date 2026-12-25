// ============================================================================
// UI COMPONENT — Side-by-Side A/B Style Comparator Modal (All 52+ Styles)
// Compares Palette, WCAG 2.2 Contrast, Genre, Pitfalls, Keywords & Recipes
// with live swatch sync, Random Pair, A<->B Swap, Export & Markdown Report Copy!
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.CompareView = (() => {
  const { escapeHtml, contrastRatio, wcagGrade, copyText, showToast } = window.Vault.Utils;

  const state = {
    idA: 'cloisonne',
    idB: 'ukiyoe'
  };

  function getAllStyles() {
    return [...(window.Vault.Storage?.get().customStyles || []), ...(window.Vault.StylesCatalog || [])];
  }

  function findStyle(id) {
    const all = getAllStyles();
    return all.find((s) => s.id === id) || all[0];
  }

  function renderColumn(host, s, label) {
    if (!host || !s) return;
    const pal = window.Vault.Storage.getPalette(s.id, s.palette || ['#1B365D', '#F4EFE4']);
    const c0 = pal[0] || '#111111';
    const cLast = pal[pal.length - 1] || '#FFFFFF';
    const ratio = contrastRatio(c0, cLast);
    const grade = wcagGrade(ratio);
    const grad = `linear-gradient(135deg, ${pal.slice(0, 4).join(', ')})`;

    host.innerHTML = `
      <div class="rounded-2xl border border-[var(--v-border)] bg-[var(--v-bg)] overflow-hidden flex flex-col h-full">
        <div class="h-24 p-3.5 flex flex-col justify-between relative" style="background:${escapeHtml(grad)}">
          <div class="flex items-center justify-between gap-2">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-black/65 text-white">STYLE ${label} · ${s.num ? '#' + s.num : 'CUSTOM'}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-black/65 text-white uppercase">${escapeHtml(s.cat)}</span>
          </div>
          <div class="text-xs font-bold text-white drop-shadow bg-black/45 px-2 py-0.5 rounded-lg w-fit max-w-full truncate">${escapeHtml(s.title)}</div>
        </div>

        <div class="p-3.5 space-y-3 text-xs flex-1 flex flex-col justify-between">
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded bg-[var(--v-card)] border border-[var(--v-border)] text-[11px] text-[var(--v-muted)]">${escapeHtml(s.genre || 'Custom')}</span>
              <span class="px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${grade.cls}">WCAG ${ratio.toFixed(1)}:1 · ${grade.label}</span>
            </div>

            <div class="flex items-center gap-1.5 flex-wrap">
              ${pal.map((hex) => `
                <button type="button" class="cmp-swatch inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--v-card)] border border-[var(--v-border)] text-[10px] font-mono cursor-pointer hover:border-[var(--v-primary)]" data-hex="${escapeHtml(hex)}" title="Copy ${escapeHtml(hex)}">
                  <span class="w-2.5 h-2.5 rounded-full border border-black/25" style="background:${escapeHtml(hex)}"></span>${escapeHtml(hex)}
                </button>`).join('')}
            </div>

            <p class="text-[11px] text-[var(--v-muted)] leading-relaxed">${escapeHtml(s.desc || '')}</p>

            ${s.pitfall ? `
              <div class="p-2 rounded-lg bg-[var(--v-card)] border-l-2 border-[var(--v-accent)] text-[11px] text-[var(--v-muted)]">
                <strong class="text-[var(--v-fg)]">Bẫy AI Slop:</strong> ${escapeHtml(s.pitfall)}
              </div>` : ''}

            <div class="flex flex-wrap gap-1">
              ${(s.keywords || []).map((kw) => `<span class="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--v-card)] border border-[var(--v-border)] text-[var(--v-muted)]">${escapeHtml(kw)}</span>`).join('')}
            </div>

            ${s.recipe ? `<pre class="p-2 rounded-lg text-[10px] font-mono bg-[var(--v-code-bg)] text-[var(--v-code-fg)] overflow-x-auto m-0 leading-relaxed">${escapeHtml(s.recipe)}</pre>` : ''}
          </div>

          <div class="pt-2 border-t border-[var(--v-border)] flex items-center justify-end">
            <button type="button" class="cmp-export-btn px-3 py-1 rounded-lg text-[11px] font-bold bg-[var(--v-primary)] text-[var(--v-primary-fg)] hover:opacity-90 cursor-pointer">
              ⚡ Export Style ${label}
            </button>
          </div>
        </div>
      </div>
    `;

    host.querySelectorAll('.cmp-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.Vault.Audio.play('mech');
        copyText(btn.dataset.hex, `Đã copy mã màu ${btn.dataset.hex}`);
      });
    });

    host.querySelector('.cmp-export-btn')?.addEventListener('click', () => {
      close();
      window.Vault.UI.Exporter?.open(s);
    });
  }

  function render() {
    const sA = findStyle(state.idA);
    const sB = findStyle(state.idB);
    renderColumn(document.getElementById('cmp-col-a'), sA, 'A');
    renderColumn(document.getElementById('cmp-col-b'), sB, 'B');

    // Cross-Style Compatibility Summary (e.g. Style A Environment + Style B HUD!)
    const summaryEl = document.getElementById('cmp-summary');
    if (summaryEl && sA && sB) {
      const pA = window.Vault.Storage.getPalette(sA.id, sA.palette || ['#111111']);
      const pB = window.Vault.Storage.getPalette(sB.id, sB.palette || ['#FFFFFF']);
      const crossRatio = contrastRatio(pA[0] || '#111111', pB[pB.length - 1] || '#FFFFFF');
      const crossGrade = wcagGrade(crossRatio);
      const sameEngine = sA.cat === sB.cat;
      summaryEl.innerHTML = `
        <span class="font-semibold text-[var(--v-fg)]">Ghép Bối cảnh A + HUD B:</span>
        <span class="px-2 py-0.5 rounded font-mono text-[10px] font-bold border ${crossGrade.cls}">Tương phản chéo ${crossRatio.toFixed(1)}:1 · ${crossGrade.label}</span>
        <span class="text-[var(--v-muted)]">· ${sameEngine ? 'Cùng nhóm kỹ thuật (' + escapeHtml(sA.cat) + ')' : 'Lai ghép 2 nhóm (' + escapeHtml(sA.cat) + ' + ' + escapeHtml(sB.cat) + ') — độ tương phản thị giác cao!'}</span>
      `;
    }
  }

  function buildMarkdownReport() {
    const sA = findStyle(state.idA);
    const sB = findStyle(state.idB);
    const pA = window.Vault.Storage.getPalette(sA.id, sA.palette || []);
    const pB = window.Vault.Storage.getPalette(sB.id, sB.palette || []);
    return `# SO SÁNH ART DIRECTION A/B — TACTILE STYLE VAULT

| Tiêu chí | Style A: ${sA.title} | Style B: ${sB.title} |
| :--- | :--- | :--- |
| **Mã / Nhóm** | #${sA.num || 'Custom'} · \`${sA.cat}\` | #${sB.num || 'Custom'} · \`${sB.cat}\` |
| **Thể loại game** | ${sA.genre || 'Custom'} | ${sB.genre || 'Custom'} |
| **Bảng màu HEX** | ${pA.map((c) => `\`${c}\``).join(' ')} | ${pB.map((c) => `\`${c}\``).join(' ')} |
| **Từ khóa nghiên cứu** | ${(sA.keywords || []).join(', ')} | ${(sB.keywords || []).join(', ')} |
| **Bẫy AI Slop cần tránh** | ${sA.pitfall || '—'} | ${sB.pitfall || '—'} |

## Công thức Kỹ thuật A
\`\`\`glsl
${sA.recipe || '// N/A'}
\`\`\`

## Công thức Kỹ thuật B
\`\`\`glsl
${sB.recipe || '// N/A'}
\`\`\``;
  }

  function populateSelects() {
    const selA = document.getElementById('cmp-sel-a');
    const selB = document.getElementById('cmp-sel-b');
    if (!selA || !selB) return;
    const all = getAllStyles();
    const fill = (sel, val) => {
      sel.innerHTML = '';
      all.forEach((s) => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.num ? '#' + s.num + ' · ' : '★ '}${s.title}`;
        sel.appendChild(opt);
      });
      sel.value = val;
    };
    fill(selA, state.idA);
    fill(selB, state.idB);
  }

  function open(idA, idB) {
    const modal = document.getElementById('compare-modal');
    if (!modal) return;
    if (idA) state.idA = idA;
    if (idB) state.idB = idB;
    populateSelects();
    render();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    window.Vault.Audio.play('chime');
  }

  function close() {
    const modal = document.getElementById('compare-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function bind() {
    const modal = document.getElementById('compare-modal');
    if (!modal || modal.dataset.bound) return;
    modal.dataset.bound = '1';

    document.getElementById('compare-open-btn')?.addEventListener('click', () => open());
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelectorAll('[data-close-compare]').forEach((b) => b.addEventListener('click', close));

    document.getElementById('cmp-sel-a')?.addEventListener('change', (e) => {
      state.idA = e.target.value;
      window.Vault.Audio.play('mech');
      render();
    });
    document.getElementById('cmp-sel-b')?.addEventListener('change', (e) => {
      state.idB = e.target.value;
      window.Vault.Audio.play('mech');
      render();
    });

    document.getElementById('cmp-swap-btn')?.addEventListener('click', () => {
      const tmp = state.idA; state.idA = state.idB; state.idB = tmp;
      populateSelects();
      window.Vault.Audio.play('mech');
      render();
    });

    document.getElementById('cmp-random-btn')?.addEventListener('click', () => {
      const all = getAllStyles();
      if (all.length < 2) return;
      const i = Math.floor(Math.random() * all.length);
      let j = Math.floor(Math.random() * all.length);
      if (j === i) j = (i + 1) % all.length;
      state.idA = all[i].id;
      state.idB = all[j].id;
      populateSelects();
      window.Vault.Audio.play('chime');
      render();
    });

    document.getElementById('cmp-copy-md')?.addEventListener('click', () => {
      window.Vault.Audio.play('stamp');
      copyText(buildMarkdownReport(), 'Đã copy bảng so sánh Art Direction A/B (.md)!');
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) close();
    });
  }

  return { open, close, bind };
})();
