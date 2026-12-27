// ============================================================================
// MOBILE APP CONTROLLER — Externalized Boot Script for mobile.html
// Enables strict CSP (script-src 'self' with zero 'unsafe-inline')!
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('m-sound-toggle')?.addEventListener('click', (e) => {
    const on = window.Vault.Audio.toggle();
    e.currentTarget.textContent = on ? 'Âm: Bật' : 'Âm: Tắt';
  });
  document.getElementById('m-theme-toggle')?.addEventListener('click', () => {
    document.body.classList.remove('auto-theme');
    document.body.classList.toggle('theme-dark');
  });
  document.getElementById('m-pause-gpu')?.addEventListener('click', (e) => {
    const nowPaused = window.Vault.GpuPool.setPaused(!window.Vault.GpuPool.isPaused());
    e.currentTarget.textContent = nowPaused ? 'Chạy GPU' : 'Dừng GPU';
    window.Vault.Utils.showToast(nowPaused ? 'Đã tạm dừng GPU shaders.' : 'Đã bật lại GPU shaders (30fps Lite).');
  });
  window.Vault.UI.Exporter?.bind();
  window.Vault.UI.StylesView.bindToolbar();
  window.Vault.UI.StylesView.renderAll();

  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
