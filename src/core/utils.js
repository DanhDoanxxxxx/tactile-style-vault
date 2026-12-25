// ============================================================================
// CORE UTILS — Safe HTML Escaping, WCAG 2.2 Contrast Math, Toast & Color Utils
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.Utils = (() => {
  const HTML_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (ch) => HTML_MAP[ch]);
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#000000').replace('#', '').trim();
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return { r: 0, g: 0, b: 0 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const toLin = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }

  // WCAG 2.2 Contrast Ratio (1.0 .. 21.0)
  function contrastRatio(hex1, hex2) {
    const l1 = relativeLuminance(hex1);
    const l2 = relativeLuminance(hex2);
    const bright = Math.max(l1, l2);
    const dark = Math.min(l1, l2);
    return (bright + 0.05) / (dark + 0.05);
  }

  function wcagGrade(ratio) {
    if (ratio >= 7.0) return { label: 'AAA', cls: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/40' };
    if (ratio >= 4.5) return { label: 'AA', cls: 'bg-sky-500/20 text-sky-600 dark:text-sky-300 border-sky-500/40' };
    if (ratio >= 3.0) return { label: 'AA Large', cls: 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40' };
    return { label: 'Fail', cls: 'bg-rose-500/20 text-rose-600 dark:text-rose-300 border-rose-500/40' };
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.opacity = '0'; }, 1700);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(label || `Đã copy: ${text}`);
  }

  return { escapeHtml, hexToRgb, contrastRatio, wcagGrade, showToast, copyText };
})();
