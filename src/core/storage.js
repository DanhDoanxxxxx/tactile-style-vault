// ============================================================================
// CORE STORAGE — Versioned LocalStorage + Custom Palettes + Font Recolors
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.Storage = (() => {
  const STORE_KEY = 'tactile_style_vault_v2';
  const LEGACY_KEY = 'tactile_style_vault_v1';

  const DEFAULT_DATA = {
    version: 2,
    favorites: ['caustics3d', 'kubelka', 'risograph', 'hardware', 'voronoi', 'dither'],
    fontFavorites: ['swiss-grotesk', 'editorial-serif', 'te-mono'],
    notes: {},
    customStyles: [],
    customFonts: [],
    // User-customized palettes keyed by style/font id -> array of HEX strings
    palettes: {},
    // User-selected active bg/fg/accent indices or HEX overrides for font cards
    fontColors: {}
  };

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_DATA,
          ...parsed,
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites : DEFAULT_DATA.favorites,
          fontFavorites: Array.isArray(parsed.fontFavorites) ? parsed.fontFavorites : DEFAULT_DATA.fontFavorites,
          notes: parsed.notes || {},
          customStyles: Array.isArray(parsed.customStyles) ? parsed.customStyles : [],
          customFonts: Array.isArray(parsed.customFonts) ? parsed.customFonts : [],
          palettes: parsed.palettes || {},
          fontColors: parsed.fontColors || {}
        };
      }
    } catch (_) {}
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function get() {
    return state;
  }

  function getPalette(id, fallback) {
    const saved = state.palettes[id];
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return Array.isArray(fallback) ? [...fallback] : [];
  }

  function setPaletteColor(id, fallback, index, newHex) {
    const arr = getPalette(id, fallback);
    arr[index] = newHex.toUpperCase();
    state.palettes[id] = arr;
    save();
    return arr;
  }

  function resetPalette(id) {
    delete state.palettes[id];
    delete state.fontColors[id];
    save();
  }

  function replaceAll(imported) {
    if (!imported || typeof imported !== 'object') return false;
    state = {
      ...DEFAULT_DATA,
      ...imported,
      version: 2,
      favorites: Array.isArray(imported.favorites) ? imported.favorites : [],
      fontFavorites: Array.isArray(imported.fontFavorites) ? imported.fontFavorites : [],
      notes: imported.notes || {},
      customStyles: Array.isArray(imported.customStyles) ? imported.customStyles : [],
      customFonts: Array.isArray(imported.customFonts) ? imported.customFonts : [],
      palettes: imported.palettes || {},
      fontColors: imported.fontColors || {}
    };
    save();
    return true;
  }

  return { get, save, getPalette, setPaletteColor, resetPalette, replaceAll };
})();
