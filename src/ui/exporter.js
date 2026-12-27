// ============================================================================
// UI COMPONENT — Export Starter Pack Modal (CSS Tokens, GLSL/TSL, Art Prompt, JSON)
// Dynamically injects the user's live-edited color palette for any of the 37+ styles!
// ============================================================================
window.Vault = window.Vault || {};
window.Vault.UI = window.Vault.UI || {};

window.Vault.UI.Exporter = (() => {
  const { escapeHtml, hexToRgb, contrastRatio, wcagGrade, copyText, showToast } = window.Vault.Utils;

  let currentStyle = null;
  let activeTab = 'css';

  function slugify(str) {
    return String(str || 'style')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'tactile-style';
  }

  function hexToVec3(hex) {
    const { r, g, b } = hexToRgb(hex);
    return `vec3(${(r / 255).toFixed(3)}, ${(g / 255).toFixed(3)}, ${(b / 255).toFixed(3)})`;
  }

  function getLookDev() {
    return window.Vault.GpuPool?.getLookDev?.() || { exposure: 1.0, contrast: 1.0, saturation: 1.0, hue: 0, speed: 1.0 };
  }

  function buildCssTokens(s, pal) {
    const slug = slugify(s.id || s.title);
    const ld = getLookDev();
    const filterCss = window.Vault.GpuPool?.getLookDevFilterCss?.() || '';
    const roles = ['bg', 'surface', 'primary', 'accent', 'ink'];
    const vars = pal.map((hex, i) => `  --${slug}-${roles[i] || ('c' + (i + 1))}: ${hex};`).join('\n');
    const twVars = pal.map((hex, i) => `  --color-${slug}-${roles[i] || ('c' + (i + 1))}: ${hex};`).join('\n');
    return `/* ==========================================================================
   TACTILE STYLE VAULT — CSS Design Tokens: ${s.title}
   Genre: ${s.genre || 'Game / Interactive Web'}
   ========================================================================== */
:root {
${vars}
  --${slug}-grid: 4px;
  --${slug}-radius: 12px;
  --${slug}-exposure: ${ld.exposure.toFixed(2)};
  --${slug}-contrast: ${ld.contrast.toFixed(2)};
  --${slug}-saturation: ${ld.saturation.toFixed(2)};
  --${slug}-time-scale: ${ld.speed.toFixed(2)};
}

/* Tailwind CSS v4 @theme block */
@theme {
${twVars}
}

/* Base Surface Guardrail (Anti-AI-Slop)
   Pitfall: ${s.pitfall || 'Giữ độ tương phản WCAG >= 4.5:1 và chất liệu nhất quán theo ánh sáng.'} */
.${slug}-surface {
  background-color: var(--${slug}-bg);
  color: var(--${slug}-ink, ${pal[pal.length - 1] || '#1B1D21'});
  border: 1px solid color-mix(in srgb, var(--${slug}-surface, ${pal[1] || '#888888'}) 65%, transparent);${filterCss ? `\n  filter: ${filterCss};` : ''}
}`;
  }

  function findRealShaderSource(id) {
    const E = window.Vault.Engines || {};
    const list = [E.ShadersWave9, E.ShadersWave8, E.ShadersWebGPU, E.ShadersWave6, E.ShadersWave5, E.ShadersWave4, E.ShadersWave3, E.ShadersGPU];
    for (const eng of list) {
      if (eng && typeof eng.getShaderSource === 'function') {
        const hit = eng.getShaderSource(id);
        if (hit && hit.frag) return hit;
      }
    }
    return null;
  }

  function transpileGlslToGodot4(fragSrc, s, pal, ld) {
    // Convert WebGL2 GLSL ES 3.00 fragment shader into runnable Godot 4.3+ canvas_item .gdshader
    const palUniforms = pal
      .map((hex, i) => `uniform vec3 pal_${i} : source_color = ${hexToVec3(hex)}; // ${hex}`)
      .join('\n');

    let body = fragSrc
      .replace(/^\s*#version\s+300\s+es\s*$/gm, '')
      .replace(/^\s*precision\s+(?:highp|mediump|lowp)\s+(?:float|int)\s*;\s*$/gm, '')
      .replace(/^\s*in\s+vec2\s+v_uv\s*;\s*$/gm, '')
      .replace(/^\s*out\s+vec4\s+outColor\s*;\s*$/gm, '')
      .replace(/^\s*uniform\s+float\s+u_time\s*;\s*$/gm, '')
      .replace(/^\s*uniform\s+vec2\s+u_res\s*;\s*$/gm, '')
      // Give clean Godot inspector defaults to interactive uniforms
      .replace(/uniform\s+vec2\s+(u_ptr|u_mouse|u_light|u_mag|u_rot|u_tilt|u_burnA|u_burnB)\s*;/g, 'uniform vec2 $1 = vec2(0.0, 0.0);')
      .replace(/uniform\s+int\s+(u_mode|u_palette|u_foil|u_stock|u_doc|u_page)\s*;/g, 'uniform int $1 = 0;')
      .replace(/uniform\s+float\s+(u_ior|u_thick|u_track|u_sinceNuc|u_nucFreeze|u_pulse|u_flash|u_ghost|u_burnAmt)\s*;/g, 'uniform float $1 = 0.0;')
      // Convert GLSL ES 3.00 typed array initializers float[N](...) -> { ... }
      .replace(/const\s+(float|vec2|vec3|vec4|int)\s+([A-Z0-9_]+)\[(\d+)\]\s*=\s*\1\[\3\]\s*\(([\s\S]*?)\)\s*;/g, 'const $1 $2[$3] = {$4};')
      // Replace WebGL2 built-ins & varyings with Godot 4 canvas_item equivalents
      .replace(/\bu_time\b/g, '(TIME * look_time_scale)')
      .replace(/\bu_res\b/g, '(1.0 / TEXTURE_PIXEL_SIZE)')
      .replace(/\bv_uv\b/g, 'UV')
      .replace(/\boutColor\b/g, 'COLOR')
      .replace(/void\s+main\s*\(\s*\)/g, 'void fragment()')
      .trim();

    return `// ============================================================================
// TACTILE STYLE VAULT — REAL Godot 4.3+ Shader (Auto-Ported from Live GPU Engine)
// Style: ${s.title}
// Synced Look-Dev: exposure=${ld.exposure.toFixed(2)}, contrast=${ld.contrast.toFixed(2)}, sat=${ld.saturation.toFixed(2)}, speed=${ld.speed.toFixed(2)}x
// Usage: Attach to a ColorRect or Sprite2D in Godot 4.3+
// ============================================================================
shader_type canvas_item;

${palUniforms}
uniform float look_exposure : hint_range(0.5, 2.0) = ${ld.exposure.toFixed(2)};
uniform float look_saturation : hint_range(0.0, 2.0) = ${ld.saturation.toFixed(2)};
uniform float look_time_scale : hint_range(0.0, 3.0) = ${ld.speed.toFixed(2)};

${body}`;
  }

  function buildShaderStarter(s, pal) {
    const ld = getLookDev();
    const uniforms = pal.map((hex, i) => `const vec3 PAL_${i} = ${hexToVec3(hex)}; // ${hex}`).join('\n');
    const tslColors = pal.map((hex, i) => `const pal${i} = color('${hex}');`).join('\n');
    const real = findRealShaderSource(s.id);

    if (real && real.frag) {
      const cleanFrag = real.frag.trim();
      return `// ============================================================================
// TACTILE STYLE VAULT — REAL LIVE GLSL ES 3.00 SHADER: ${s.title}
// Synced Palette: ${pal.join(' · ')}
// Synced Look-Dev: exposure=${ld.exposure.toFixed(2)}, contrast=${ld.contrast.toFixed(2)}, sat=${ld.saturation.toFixed(2)}, hue=${Math.round(ld.hue)}deg, speed=${ld.speed.toFixed(2)}x
// ============================================================================

${cleanFrag}

/* ============================================================================
   SYNCED PALETTE & THREE.JS WEBGPU / TSL (r187+) REFERENCE
   ============================================================================
${uniforms}
import * as THREE from 'three/webgpu';
import { color, uniform } from 'three/tsl';
${tslColors}
const uExposure = uniform(${ld.exposure.toFixed(2)});
const uTimeScale = uniform(${ld.speed.toFixed(2)});
*/`;
    }

    return `// ============================================================================
// TACTILE STYLE VAULT — GPU Shader & Three.js TSL Starter: ${s.title}
// Synced Cinema Look-Dev: exposure=${ld.exposure.toFixed(2)}, contrast=${ld.contrast.toFixed(2)}, sat=${ld.saturation.toFixed(2)}, hue=${Math.round(ld.hue)}deg, speed=${ld.speed.toFixed(2)}x
// ============================================================================

// --- 1) WebGL2 GLSL 300 es Palette & Look-Dev Uniforms ---
#version 300 es
precision highp float;
precision highp int;

${uniforms}
const float LOOK_EXPOSURE   = ${ld.exposure.toFixed(3)};
const float LOOK_CONTRAST   = ${ld.contrast.toFixed(3)};
const float LOOK_SATURATION = ${ld.saturation.toFixed(3)};
const float LOOK_TIME_SCALE = ${ld.speed.toFixed(3)};

vec3 applyLookDev(vec3 c) {
  c *= LOOK_EXPOSURE;
  c = (c - 0.5) * LOOK_CONTRAST + 0.5;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return clamp(mix(vec3(lum), c, LOOK_SATURATION), 0.0, 1.0);
}

// Core Style Recipe:
${s.recipe || '// Áp dụng lighting/material physics của phong cách này trên fragment shader.'}

// --- 2) Three.js WebGPU / TSL (r187+) Starter ---
/*
import * as THREE from 'three/webgpu';
import { color, uniform, mix } from 'three/tsl';

${tslColors}
const uExposure = uniform(${ld.exposure.toFixed(2)});
const uTimeScale = uniform(${ld.speed.toFixed(2)});
const mat = new THREE.MeshPhysicalNodeMaterial({
  color: '${pal[0] || '#FAF5EC'}',
  roughness: 0.72,
  metalness: ${s.id === 'kintsugi' ? '0.88' : '0.08'}
});
*/`;
  }

  function buildArtPrompt(s, pal) {
    return `# ART DIRECTION BRIEF — ${s.title}

- **Danh mục:** ${s.cat} | **Thể loại game phù hợp:** ${s.genre || 'Indie Web Game'}
- **Lời hứa thị giác (Visual Promise):** ${s.desc}
- **Từ khóa nghiên cứu (Are.na / Cosmos / Game UI DB):** ${(s.keywords || []).join(', ')}

## Bảng màu chuẩn (Đã tùy chỉnh)
${pal.map((hex, i) => `- Swatch ${i + 1}: \`${hex}\``).join('\n')}

## Bẫy kỹ thuật & Quy tắc Chống "AI Slop"
- ${s.pitfall || 'Đảm bảo vật liệu phản hồi hợp lý với nguồn sáng và thao tác người dùng, không dán texture phẳng.'}
- Kiểm soát độ tương phản chữ/nền đạt tối thiểu **WCAG 2.2 AA (4.5:1)** cho mọi thành phần HUD đọc số liệu.
- Tách lớp giao diện theo mô hình Fagerholt–Lorentzon: phản hồi theo giây hòa nhập thế giới (Diegetic), quản lý dài hạn giữ lưới gọn gàng.

## Công thức kỹ thuật gợi ý
\`\`\`glsl
${s.recipe || '// Triển khai theo hệ vật liệu và ánh sáng của phong cách.'}
\`\`\``;
  }

  function buildJsonSpec(s, pal) {
    return JSON.stringify({
      vaultVersion: '3.0',
      id: s.id,
      num: s.num || null,
      title: s.title,
      category: s.cat,
      genre: s.genre || 'Custom',
      keywords: s.keywords || [],
      palette: pal.map((hex, i) => ({ index: i, hex, rgb: hexToRgb(hex) })),
      pitfall: s.pitfall || '',
      recipe: s.recipe || '',
      exportedAt: new Date().toISOString()
    }, null, 2);
  }

  function buildGodotShader(s, pal) {
    const ld = getLookDev();
    const real = findRealShaderSource(s.id);
    if (real && real.frag && s.id !== 'ps1retro' && real.lang !== 'wgsl') {
      return transpileGlslToGodot4(real.frag, s, pal, ld);
    }
    const uniforms = pal
      .map((hex, i) => `uniform vec3 pal_${i} : source_color = ${hexToVec3(hex)}; // ${hex}`)
      .join('\n');
    const isSpatial = s.cat === 'webgpu';
    if (isSpatial) {
      return `// ============================================================================
// TACTILE STYLE VAULT — Godot 4.3+ Spatial Shader Starter: ${s.title}
// Synced Look-Dev: exposure=${ld.exposure.toFixed(2)}, contrast=${ld.contrast.toFixed(2)}, sat=${ld.saturation.toFixed(2)}, speed=${ld.speed.toFixed(2)}x
// ============================================================================
shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back, diffuse_burley, specular_schlick_ggx;

${uniforms}
uniform float roughness_val : hint_range(0.04, 1.0) = ${s.id === 'kineticsand' || s.id === 'crossstitch3d' ? '0.82' : '0.22'};
uniform float fresnel_power : hint_range(1.0, 8.0) = 4.5;
uniform float sheen_strength : hint_range(0.0, 1.5) = 0.45;
uniform float look_exposure : hint_range(0.5, 2.0) = ${ld.exposure.toFixed(2)};
uniform float look_saturation : hint_range(0.0, 2.0) = ${ld.saturation.toFixed(2)};
uniform float look_time_scale : hint_range(0.0, 3.0) = ${ld.speed.toFixed(2)};

void fragment() {
  float ndotv = clamp(dot(NORMAL, VIEW), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, fresnel_power);
  vec3 base_col = mix(pal_0, pal_1, smoothstep(0.15, 0.85, UV.y));
  vec3 rim_col = mix(pal_2, pal_${Math.min(3, pal.length - 1)}, fresnel);
  vec3 graded = mix(base_col, rim_col, fresnel * sheen_strength) * look_exposure;
  float luma = dot(graded, vec3(0.2126, 0.7152, 0.0722));

  ALBEDO = mix(vec3(luma), graded, look_saturation);
  ROUGHNESS = roughness_val;
  METALLIC = ${s.id === 'astrolabe' || s.id === 'kintsugi' || s.id === 'ferrofluid' || s.id === 'damascus' ? '0.88' : '0.05'};
  EMISSION = rim_col * fresnel * 0.18;
}

/* Original Vault Formula Reference:
${s.recipe || '// Plug style-specific SDF / optical terms above.'}
*/`;
    }
    return `// ============================================================================
// TACTILE STYLE VAULT — Godot 4.3+ CanvasItem (2D) Shader Starter: ${s.title}
// Synced Look-Dev: exposure=${ld.exposure.toFixed(2)}, contrast=${ld.contrast.toFixed(2)}, sat=${ld.saturation.toFixed(2)}
// ============================================================================
shader_type canvas_item;

${uniforms}
uniform float grain_strength : hint_range(0.0, 0.25) = 0.06;
uniform float look_exposure : hint_range(0.5, 2.0) = ${ld.exposure.toFixed(2)};
uniform float look_saturation : hint_range(0.0, 2.0) = ${ld.saturation.toFixed(2)};

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void fragment() {
  vec4 src = texture(TEXTURE, UV);
  float luma = dot(src.rgb, vec3(0.299, 0.587, 0.114));
  vec3 mapped = mix(pal_0, pal_${Math.min(2, pal.length - 1)}, smoothstep(0.15, 0.85, luma)) * look_exposure;
  float g = (hash21(floor(FRAGCOORD.xy)) - 0.5) * grain_strength;
  vec3 graded = mix(vec3(dot(mapped, vec3(0.2126, 0.7152, 0.0722))), mapped, look_saturation);
  COLOR = vec4(clamp(graded + vec3(g), 0.0, 1.0), src.a);
}`;
  }

  function getTabContent(tab, s, pal) {
    if (tab === 'css') return { code: buildCssTokens(s, pal), ext: 'css', mime: 'text/css' };
    if (tab === 'shader') {
      const real = findRealShaderSource(s.id);
      const isWgsl = real && real.lang === 'wgsl';
      return { code: buildShaderStarter(s, pal), ext: isWgsl ? 'wgsl' : 'glsl', mime: 'text/plain' };
    }
    if (tab === 'godot') return { code: buildGodotShader(s, pal), ext: 'gdshader', mime: 'text/plain' };
    if (tab === 'prompt') return { code: buildArtPrompt(s, pal), ext: 'md', mime: 'text/markdown' };
    return { code: buildJsonSpec(s, pal), ext: 'json', mime: 'application/json' };
  }

  function renderModal() {
    if (!currentStyle) return;
    const modal = document.getElementById('export-pack-modal');
    if (!modal) return;
    const pal = window.Vault.Storage.getPalette(currentStyle.id, currentStyle.palette || ['#1B365D', '#F4EFE4']);

    document.getElementById('exp-title').textContent = `${currentStyle.num ? '#' + currentStyle.num + ' · ' : ''}${currentStyle.title}`;
    const ldMod = window.Vault.GpuPool?.isLookDevModified?.();
    document.getElementById('exp-sub').textContent = `${currentStyle.genre || 'Custom'} · Tự động đồng bộ bảng màu${ldMod ? ' + Look-Dev Cinema Inspector' : ''}`;

    // Live swatches + WCAG contrast between first & last color
    const swHost = document.getElementById('exp-swatches');
    const c1 = pal[0] || '#111111';
    const c2 = pal[pal.length - 1] || '#FFFFFF';
    const ratio = contrastRatio(c1, c2);
    const grade = wcagGrade(ratio);
    swHost.innerHTML =
      pal.map((hex) => `
        <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[11.5px] font-mono bg-[var(--v-bg)] border border-[var(--v-border)]">
          <span class="w-3 h-3 rounded-[2px] border border-black/25" style="background:${escapeHtml(hex)}"></span>
          ${escapeHtml(hex)}
        </span>`).join('') +
      `<span class="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-[11px] font-mono font-semibold border ${grade.cls}" title="Độ tương phản giữa màu đầu (${c1}) và màu cuối (${c2})">
        WCAG ${ratio.toFixed(1)}:1 · ${grade.label}
      </span>`;

    // Update tab button styles
    modal.querySelectorAll('[data-exp-tab]').forEach((btn) => {
      const on = btn.dataset.expTab === activeTab;
      btn.className = on
        ? 'vault-btn vault-btn-primary text-[12.5px]'
        : 'vault-btn text-[12.5px]';
    });

    const { code } = getTabContent(activeTab, currentStyle, pal);
    document.getElementById('exp-code').textContent = code;
  }

  function open(styleObj) {
    currentStyle = styleObj;
    activeTab = styleObj.cat === 'webgpu' ? 'shader' : 'css';
    const modal = document.getElementById('export-pack-modal');
    if (!modal) return;
    renderModal();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    window.Vault.Audio.play('chime');
  }

  function close() {
    const modal = document.getElementById('export-pack-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function bind() {
    const modal = document.getElementById('export-pack-modal');
    if (!modal || modal.dataset.bound) return;
    modal.dataset.bound = '1';

    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    modal.querySelectorAll('[data-close-export]').forEach((b) => b.addEventListener('click', close));
    modal.querySelectorAll('[data-exp-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        activeTab = b.dataset.expTab;
        window.Vault.Audio.play('mech');
        renderModal();
      });
    });

    document.getElementById('exp-copy-btn')?.addEventListener('click', () => {
      if (!currentStyle) return;
      const pal = window.Vault.Storage.getPalette(currentStyle.id, currentStyle.palette || []);
      const { code, ext } = getTabContent(activeTab, currentStyle, pal);
      window.Vault.Audio.play('chime');
      copyText(code, `Đã copy Starter Pack (.${ext}) cho ${currentStyle.title}!`);
    });

    document.getElementById('exp-download-btn')?.addEventListener('click', () => {
      if (!currentStyle) return;
      const pal = window.Vault.Storage.getPalette(currentStyle.id, currentStyle.palette || []);
      const { code, ext, mime } = getTabContent(activeTab, currentStyle, pal);
      const blob = new Blob([code], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slugify(currentStyle.id || currentStyle.title)}-starter.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
      window.Vault.Audio.play('stamp');
      showToast(`Đã tải xuống ${a.download}!`);
    });
  }

  return { open, close, bind };
})();
