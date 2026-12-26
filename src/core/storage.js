// ============================================================================
// CORE STORAGE — Zero-Trust Validated LocalStorage & JSON Import Schema
// Implements OWASP ASVS 5.0.0:
//   • Anti-Prototype Pollution (strips __proto__, constructor, prototype)
//   • Anti-Mass Assignment (strict allowlist schema, zero raw object spread)
//   • Strict HEX allowlist on every palette color (prevents Stored CSS/XSS)
//   • Bounded collection sizes (prevents storage / memory DoS)
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.Storage = (() => {
  const STORE_KEY = 'tactile_style_vault_v2';
  const LEGACY_KEY = 'tactile_style_vault_v1';
  const ALLOWED_CATS = new Set(['webgpu', 'tactile', 'retro', 'graphic', '25d']);
  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  const DEFAULT_DATA = {
    version: 2,
    favorites: ['caustics3d', 'kubelka', 'risograph', 'hardware', 'voronoi', 'dither'],
    fontFavorites: ['swiss-grotesk', 'editorial-serif', 'te-mono'],
    notes: {},
    customStyles: [],
    customFonts: [],
    palettes: {},
    fontColors: {}
  };

  function getUtils() {
    return window.Vault.Utils || {
      sanitizeHex: (v, fb = '#161614') => (/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(v || '').trim()) ? String(v).trim().toUpperCase() : fb),
      sanitizeText: (v, n = 400) => String(v == null ? '' : v).trim().slice(0, n),
      isSafeId: (v) => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(v)
    };
  }

  function isPlainObject(v) {
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  }

  function sanitizeIdArray(arr, fallback, maxItems = 200) {
    const { isSafeId } = getUtils();
    if (!Array.isArray(arr)) return [...fallback];
    const out = [];
    const seen = new Set();
    for (const item of arr) {
      if (out.length >= maxItems) break;
      if (isSafeId(item) && !seen.has(item)) {
        seen.add(item);
        out.push(item);
      }
    }
    return out;
  }

  function sanitizeNotes(obj) {
    const { isSafeId, sanitizeText } = getUtils();
    const out = {};
    if (!isPlainObject(obj)) return out;
    let count = 0;
    for (const [k, v] of Object.entries(obj)) {
      if (count >= 300) break;
      if (FORBIDDEN_KEYS.has(k) || !isSafeId(k)) continue;
      if (typeof v !== 'string') continue;
      const clean = sanitizeText(v, 1000);
      if (clean) {
        out[k] = clean;
        count += 1;
      }
    }
    return out;
  }

  function sanitizePalettes(obj) {
    const { isSafeId, sanitizeHex } = getUtils();
    const out = {};
    if (!isPlainObject(obj)) return out;
    let count = 0;
    for (const [k, v] of Object.entries(obj)) {
      if (count >= 300) break;
      if (FORBIDDEN_KEYS.has(k) || !isSafeId(k) || !Array.isArray(v)) continue;
      const hexes = v
        .slice(0, 8)
        .map((c) => sanitizeHex(c, ''))
        .filter(Boolean);
      if (hexes.length > 0) {
        out[k] = hexes;
        count += 1;
      }
    }
    return out;
  }

  function sanitizeCustomStyles(arr) {
    const { isSafeId, sanitizeHex, sanitizeText } = getUtils();
    if (!Array.isArray(arr)) return [];
    const out = [];
    for (const raw of arr) {
      if (out.length >= 100) break;
      if (!isPlainObject(raw)) continue;
      const title = sanitizeText(raw.title, 120);
      if (!title) continue;
      const id = isSafeId(raw.id) ? raw.id : `custom_${Date.now()}_${out.length}`;
      const cat = ALLOWED_CATS.has(raw.cat) ? raw.cat : 'tactile';
      const genre = sanitizeText(raw.genre, 80) || 'Tùy chỉnh';
      const desc = sanitizeText(raw.desc, 600) || 'Phong cách sưu tầm cá nhân.';
      const keywords = Array.isArray(raw.keywords)
        ? raw.keywords.slice(0, 10).map((k) => sanitizeText(k, 48)).filter(Boolean)
        : [];
      const palette = Array.isArray(raw.palette)
        ? raw.palette.slice(0, 6).map((c) => sanitizeHex(c, '')).filter(Boolean)
        : [];
      out.push({
        id,
        isCustom: true,
        title,
        cat,
        genre,
        keywords,
        palette: palette.length ? palette : ['#F2EFE9', '#161614', '#D64218', '#C7A35A'],
        desc
      });
    }
    return out;
  }

  // Strict allowlist schema builder (zero raw spread, fail-closed defaults)
  function validateStoreSchema(raw, useDefaultFavs) {
    if (!isPlainObject(raw)) return null;
    return {
      version: 2,
      favorites: sanitizeIdArray(raw.favorites, useDefaultFavs ? DEFAULT_DATA.favorites : []),
      fontFavorites: sanitizeIdArray(raw.fontFavorites, useDefaultFavs ? DEFAULT_DATA.fontFavorites : []),
      notes: sanitizeNotes(raw.notes),
      customStyles: sanitizeCustomStyles(raw.customStyles),
      customFonts: [],
      palettes: sanitizePalettes(raw.palettes),
      fontColors: {}
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (raw && raw.length <= 512 * 1024) {
        const parsed = JSON.parse(raw);
        const clean = validateStoreSchema(parsed, true);
        if (clean) return clean;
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
    const { sanitizeHex } = getUtils();
    const saved = state.palettes[id];
    if (Array.isArray(saved) && saved.length > 0) {
      return saved.map((c) => sanitizeHex(c, '#161614'));
    }
    return Array.isArray(fallback) ? fallback.map((c) => sanitizeHex(c, '#161614')) : [];
  }

  function setPaletteColor(id, fallback, index, newHex) {
    const { isSafeId, sanitizeHex } = getUtils();
    if (!isSafeId(id) || !Number.isInteger(index) || index < 0 || index >= 8) return getPalette(id, fallback);
    const arr = getPalette(id, fallback);
    arr[index] = sanitizeHex(newHex, arr[index] || '#161614');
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
    const clean = validateStoreSchema(imported, false);
    if (!clean) return false;
    state = clean;
    save();
    return true;
  }

  return { get, save, getPalette, setPaletteColor, resetPalette, replaceAll };
})();
