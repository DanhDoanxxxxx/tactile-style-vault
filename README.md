# Tactile Style Vault — 52 Phong Cách Game, 26 GPU Shaders, Foley Lab & ABYSSAL P7 (2026)

Bộ sưu tập & phòng thí nghiệm **Game Art Direction + Tactile UI + GPU Shaders (Anti-AI-Slop)** hoàn chỉnh, chạy thuần **HTML / CSS / JS / WebGL2 / WebAudio** — không cần bundler, mở thẳng cục bộ hoặc triển khai miễn phí 100% trên **GitHub Pages**.

## 6 Phân Khu Chính Trong Studio

1. **🎨 Kho Style & GPU Shaders (`52 Styles · 26 WebGL2 Shaders` — Wave 1 → Wave 6):**
   - **Wave 6 (`#48–#52`):** Anisotropic Brushed Metal / Rose-Engine Guilloché / Damascus 15N20-1095, Volumetric Baltic Amber (12 tầng Snell + Sun Spangles TIR 40.49° + UV 475nm), Pháp Lam Cloisonné (Meniscus 23.6° + Paillon Foil), E-Ink Carta 1300 (4-bit Ghosting + GC16 Flash) & Giấy In Nhiệt POS 203 DPI (cào cháy ma sát), Dấu Sáp Niêm Phong + Letterpress 600gsm + Ép Kim Nóng.
   - **Wave 5 (`#43–#47`):** Dichroic Prism Cauchy 7-Band (N-SF11 / CZ, `R+T=1`), Black Opal Bragg–Snell 3D & Akoya Nacre, Kinetic Sand (EON JCGT 2025 + Deliot–Belcour Glint BRDF), Ukiyo-e / Mokuhanga (Beer–Lambert + Kento + Mokume), Deep Glacial Ice (Warren & Brandt 2008 + 6-Layer Snell + 60° Dendritic Frost).
   - **Wave 4 (`#38–#42`):** Ferrofluid & Liquid Mercury, Cross-Stitch 3D GPU (RNM + Charlie/Neubelt), Azulejo & Song Celadon Ceramic, FLIR LWIR 8–14 µm & Sonar P7, Deep-Sea Bioluminescence (Pope & Fry 1997).
   - **Wave 3 (`#33–#37`) & Core/Wave 1–2 (`#1–#32`):** PS1 Affine 3D, Anisotropic Kuwahara Oil Impasto, 35mm Film Halation, VHS Color-Under, Brass Astrolabe, Liquid Glass, Risograph 48 LPI, Playdate 1-Bit, Obra Dinn SphereMap, CRT 7 lớp, Voronoi Stained Glass, Caustics 3D, Thin-Film Iridescence...
   - **Công cụ Studio:** Cinema Inspector Pro (`⛶` phóng to, `←/→` duyệt nhanh, `⏸ Đóng băng`, `📸 Chụp PNG`), **Ngăn kéo `🎛️ Look-Dev`** (`Tốc độ / Exposure / Contrast / Saturation / Hue / B&W Value Audit`), **`⚖ So sánh A/B`** 2 phong cách cạnh nhau, và **`⚡ Export`** xuất thẳng **CSS Tokens / GLSL + Three.js TSL / Godot 4 (`.gdshader`) / Art Prompt / JSON**.
2. **🔤 Game HUD Typography Lab (`8 Mockup`):** Thử tên game trực tiếp trên 8 giao diện HUD Diegetic, đổi màu swatch & đo tương phản **WCAG 2.2 AA/AAA**.
3. **🎮 Game Feel Sandbox (`10 Skin`):** Mini-game *Tactile Orbit* đổi nóng 10 phong cách mỹ thuật & 4 công tắc Game Juice (Hit-Stop, Screenshake, Particles, Material SFX).
4. **🧪 Style Mixer (`1-File Game Starter`):** Ghép bất kỳ 1/52 Style + 1/8 bộ chữ HUD → tải file `.html` game chạy độc lập.
5. **🔊 Foley Audio & Spring Physics Lab:** 8 bộ tổng hợp âm thanh vật liệu WebAudio (**0 file MP3**) kèm Oscilloscope sống + Phòng thí nghiệm Lò xo bậc 2 (`f, ζ, r` chuẩn `t3ssel8r`) xuất JS Class & CSS `linear()`.
6. **🕹️ Showcase Games (2 Game Thật trong Studio):**
   - **🚤 ABYSSAL P7 v2.0 (`games/abyssal-p7/`):** Game sinh tồn tàu ngầm biển sâu 3 tầng vực thẳm (1.450m → 3.920m) với 3 cảm biến quang học WebGL2 thực (**Sonar P7 · FLIR LWIR · Biolum Optics**), Mini-Map Diegetic, Trạm Nâng Cấp 3 Mô-đun, Nhật ký Thám hiểm & Boss tầng 3 **ABYSSAL QUEEN**.
   - **🕯️ ROYAL SEAL (`games/royal-seal/`):** Game trinh thám thẩm định 6 sắc lệnh Hoàng gia (cảm hứng *Papers, Please*) dựng trực tiếp từ bộ chất liệu **Wave 6**: sổ tay **E-Ink Carta 1300** (bóng ma DU + chớp xóa GC16), sắc lệnh **Letterpress 600gsm ép kim**, **Kính Lúp Đồng 1.85×**, **Giấy Nhiệt POS 203 DPI** cào cháy ma sát, **Đóng Dấu Sáp 3D** & Foley WebAudio bàn làm việc.
7. **📱 Mobile Lite Companion (`mobile.html` + `src/core/gpu-pool-mobile.js`):** Phiên bản riêng cho điện thoại (1 cột gọn, giới hạn tối đa **2 WebGL context**, **30fps**, canvas `260×130`) để lướt mượt không đơ máy mà **giữ nguyên 100% chất lượng PC** trên `index.html`.

## Chạy thử cục bộ trên máy (0 tốn Credit)

### Cách 1 — Nhanh nhất (Local HTTP Server 0 phụ thuộc)
Nhấp đúp vào file `start-local.bat` hoặc chạy lệnh:
```bash
node scripts/dev-server.js
```
Sau đó mở trình duyệt tại:
- **Tactile Style Vault (PC Full):** `http://localhost:4173/`
- **Tactile Style Vault (Mobile Lite):** `http://localhost:4173/mobile.html`
- **ABYSSAL P7 v2.0 (Toàn màn hình):** `http://localhost:4173/games/abyssal-p7/`
- **ROYAL SEAL (Toàn màn hình):** `http://localhost:4173/games/royal-seal/`

### Cách 2 — Mở trực tiếp không cần server
Mở trực tiếp file `index.html` bằng Chrome/Edge (`file://`).

## Triển khai miễn phí không giới hạn trên GitHub Pages

Dự án đã tích hợp sẵn `.nojekyll` và `.github/workflows/pages.yml`:
1. Tạo 1 repository mới trên GitHub (ví dụ `tactile-style-vault`).
2. Kết nối remote và đẩy mã nguồn lên nhánh `main`:
   ```bash
   git remote add origin https://github.com/<username>/tactile-style-vault.git
   git push -u origin main
   ```
3. Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Mỗi lần `git push`, GitHub Actions tự động xuất bản miễn phí tại `https://<username>.github.io/tactile-style-vault/`!

## Cấu trúc thư mục

```text
tactile-style-vault/
├── index.html                  # Studio PC Full 6 Tab (52 Styles · 26 GPU Shaders)
├── mobile.html                 # Phiên bản Mobile Lite riêng (Max 2 WebGL · 30fps)
├── start-local.bat             # Khởi động nhanh Local Dev Server (port 4173)
├── .nojekyll                   # Tắt Jekyll khi xuất bản GitHub Pages
├── .github/workflows/pages.yml # Tự động deploy GitHub Pages khi push main
├── scripts/
│   └── dev-server.js           # Static HTTP server thuần Node.js (0 dependencies)
├── css/                        # tokens.css & vault.css
├── src/
│   ├── core/                   # utils, storage, audio, scheduler, gpu-pool, gpu-pool-mobile
│   ├── data/                   # styles-catalog (52), hud-fonts-catalog (8)
│   ├── engines/                # demos-core/w1/w2 + shaders-gpu/w3/w4/w5/w6
│   └── ui/                     # styles, exporter, compare, hud-fonts, sandbox, mixer, foley, app
├── games/
│   ├── abyssal-p7/             # Game #1: Tàu ngầm biển sâu ABYSSAL P7 v2.0
│   └── royal-seal/             # Game #2: Trinh thám thẩm định ROYAL SEAL (Wave 6)
└── docs/                       # Trọn bộ báo cáo Deep Research Wave 1–6 (.docx & .md)
```
