// ============================================================================
// TACTILE STYLE VAULT — Structured Style Catalog (42 Built-in Styles)
// ============================================================================
window.Vault = window.Vault || {}; window.Vault.StylesCatalog = [
  {
    id: 'papercraft',
    num: 1,
    title: 'Papercraft Pop-Up Diorama',
    cat: 'tactile',
    genre: 'Puzzle / Xây đảo',
    upgraded: false,
    keywords: ['Papercraft diorama', 'Tearaway', 'Fold hinge 3D'],
    desc: 'Bìa giấy ấm có vân hạt, mép cắt trắng mỏng 2px, vật thể dựng lên theo bản lề 3D (rotateX) và bóng đổ nhuốm màu nâu ấm thay vì bóng đen.',
    pitfall: 'Tránh dùng nền trắng tinh #FFF hoặc bóng đen thuần rgba(0,0,0) — giấy thật luôn có tông kem ấm và bóng đổ nhuốm sắc nền.',
    palette: ['#FAF5EC', '#DFD3C0', '#2F6F4E', '#D95D39', '#8C6239'],
    recipe: `/* Mép cắt bìa cứng + bóng đổ nhuốm màu ấm */
background: #F4EDE0;
border-top: 2px solid #FFFDF9;
border-left: 2px solid #FFFDF9;
box-shadow: -12px 16px 0 rgba(145, 114, 82, 0.24);
transform-origin: bottom center; /* Bản lề mở gập */`
  },
  {
    id: 'risograph',
    num: 2,
    title: 'Risograph 4-Ink Halftone (43–55 LPI)',
    cat: 'graphic',
    genre: 'Thẻ bài / In ấn',
    upgraded: true,
    upgradeNote: 'Nâng cấp 2026: Lưới chấm 48 LPI xoay góc chống moiré (+15.5°/-15.5°/0°), giới hạn mực 80% & lệch bản có hướng',
    keywords: ['Risograph halftone 43-55 LPI', 'Directional misregistration', 'Soy ink overprint'],
    desc: 'Engine mô phỏng máy in Riso thật trên Canvas 2D: mực đậu nành bán trong suốt chồng màu quang học (Vàng + Xanh = Xanh lá, Hồng + Xanh = Tím), chấm tròn thô 48 LPI và trượt bản màu theo vector con lăn.',
    pitfall: 'Bẫy "Riso giả": lệch bản màu ngẫu nhiên thay vì có hướng nhất quán, mảng bệt 100% không nhiễu mật độ (±6%), hoặc lưới chấm quá mịn (150 LPI).',
    palette: ['#F4EFE4', '#FF48B0', '#0078BF', '#FFE800', '#1C1B19'],
    recipe: `// 4 bản mực Riso xoay góc chuẩn chống moiré (48 LPI)
const PLATES = [
  { ink: 'Fluorescent Pink', angle: +15.5, maxDensity: 0.80 },
  { ink: 'Medium Blue',      angle: -15.5, maxDensity: 0.80 },
  { ink: 'Sunflower Yellow', angle:   0.0, maxDensity: 0.80 }
];
// Lệch khớp bản có hướng nhất quán theo trục trượt con lăn (dx, dy)`
  },
  {
    id: 'hardware',
    num: 3,
    title: 'Tactile Hardware (Playdate / Teenage Engineering)',
    cat: 'retro',
    genre: 'Arcade / Rhythm',
    upgraded: true,
    upgradeNote: 'Nâng cấp 2026: Lưới 4px, vỏ Bone/Graphite, tay quay Hall-Effect kéo xoay thật & nhãn kỹ thuật deadpan',
    keywords: ['Teenage Engineering UI', 'Dieter Rams 4px grid', 'Playdate 1-bit Sharp LCD'],
    desc: 'Cỗ máy cầm tay hoàn chỉnh trên lưới mô-đun 4px: vỏ Bone/Graphite có ốc góc, lưới loa ma trận điểm, 1 màu nhấn cam TE #FF5A00, nhãn kỹ thuật SN 47-Δ và tay quay cơ khí kéo xoay trực tiếp.',
    pitfall: 'Tránh skeuomorphism giả da/gỗ bóng. Mọi phần tử lồi/lõm phải trung thực với chức năng và luôn đóng khung giao diện như một khí cụ vật lý.',
    palette: ['#EAE6DE', '#252523', '#B7C4A4', '#1D2419', '#FF5A00'],
    recipe: `/* 6 nguyên tắc Teenage Engineering UI */
/* 1. Lưới 4px + nền Bone (#EAE6DE) hoặc Graphite (#252523) */
/* 2. Duy nhất 1 màu nhấn #FF5A00 cho tác vụ chính & LED */
/* 3. Nút cơ học có hành trình lún khớp độ dày bóng: */
box-shadow: 0 4px 0 #A33300; /* :active -> translateY(3px) */`
  },
  {
    id: 'parallax',
    num: 4,
    title: 'Atmospheric Silhouette Parallax 2.5D',
    cat: '25d',
    genre: 'Runner / Platformer',
    upgraded: false,
    keywords: ['Atmospheric perspective', 'Alto Odyssey', 'Silhouette parallax'],
    desc: '4 lớp núi chạy lệch tốc độ: càng lùi xa về hậu cảnh càng sáng, giảm độ bão hòa và hòa vào màu sương hoàng hôn — tự động làm bật nhân vật tối đậm ở tiền cảnh.',
    pitfall: 'Lỗi hay gặp nhất: làm nền càng xa càng tối đen (ngược hoàn toàn với quy luật tán xạ khí quyển ngoài đời thực).',
    palette: ['#F7C58E', '#E27D60', '#7D4E6D', '#3B2748', '#161021'],
    recipe: `// Phối cảnh khí quyển: Xa = Sáng sương & Chậm | Gần = Tối sắc nét & Nhanh
layers.forEach(L => {
  const scrollX = (time * L.speed) % width;
  ctx.fillStyle = L.fogTintedColor;
});`
  },
  {
    id: 'spritestack',
    num: 5,
    title: 'Sprite-Stacking Fake-3D Pixel',
    cat: '25d',
    genre: 'Đua xe / Top-down',
    upgraded: false,
    keywords: ['Sprite Stacking', 'NIUM voxel', 'Orthographic pixel 3D'],
    desc: 'Tạo khối 3D xoay mượt 360° hoàn toàn từ ảnh 2D bằng cách xếp chồng 11 lát cắt pixel dịch lên theo trục Z (imageSmoothingEnabled = false).',
    pitfall: 'Không vẽ viền đen lên từng lát cắt riêng lẻ (sẽ tạo vạch ngang nhiễu); muốn viền bóng dáng phải gom cả chồng lát vào offscreen buffer rồi mới chạy 1 lượt viền.',
    palette: ['#6E9867', '#C9A97E', '#D64535', '#F4F1DE', '#28362B'],
    recipe: `ctx.imageSmoothingEnabled = false;
slices.forEach((slice, z) => {
  ctx.save();
  ctx.translate(car.x, car.y - z * 1.7);
  ctx.rotate(car.angle);
  drawPixelSlice(ctx, slice);
  ctx.restore();
});`
  },
  {
    id: 'clay',
    num: 6,
    title: 'Matte Clay & Toy-Box Stop-Motion',
    cat: 'tactile',
    genre: 'Casual / Cozy Sim',
    upgraded: false,
    keywords: ['Claymation SSS', 'Harold Halibut', 'On Twos 12fps'],
    desc: 'Khối đất sét plasticine lì bo tròn dày dặn, tán xạ ánh sáng nông (narrow SSS), cạnh trên bắt sáng sáp mịn và độ nảy đàn hồi như đồ chơi gỗ/đất sét thật.',
    pitfall: 'Trong 3D thực tế, nhớ khóa diễn hoạt nhân vật "On Twos" (12 fps) và tắt hoàn toàn motion blur để tránh cảm giác nhựa bóng AI.',
    palette: ['#F7EFE5', '#E06D53', '#5B9A8B', '#E8B85A', '#5D6D9E'],
    recipe: `border-radius: 18px;
box-shadow:
  0 7px 0 #B04A33,
  inset 2px 3px 5px rgba(255, 255, 255, 0.52),
  inset -2px -3px 6px rgba(0, 0, 0, 0.16);`
  },
  {
    id: 'swiss',
    num: 7,
    title: 'Swiss Kinetic Minimal (Bauhaus / Mini Metro)',
    cat: 'graphic',
    genre: 'Chiến thuật / Logic',
    upgraded: false,
    keywords: ['Swiss Graphic Design', 'Josef Müller-Brockmann', 'Subtractive reduction'],
    desc: 'Lưới là luật, hình học là cấu trúc: nền giấy kỹ thuật #F6F4EE, phép trừ có kỷ luật, đường tuyến dày sắc nét và tương phản khối tuyệt đối.',
    pitfall: 'Bảng màu Bauhaus (Đỏ/Xanh/Vàng) mang vai trò cấu trúc nên dễ xung đột với màu trạng thái UI (lỗi/cảnh báo) nếu không quy ước tách biệt.',
    palette: ['#F6F4EE', '#141413', '#E63946', '#F4A261', '#2A9D8F'],
    recipe: `/* Thang khoảng cách cố định 4/8/16/24/32px + đường tuyến hình học */
ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 8;
border: 3px solid #141413; box-shadow: 3px 3px 0 #141413;`
  },
  {
    id: 'liquidglass',
    num: 8,
    title: 'Spatial World + Liquid Glass HUD (iOS 26.1 / 27)',
    cat: 'graphic',
    genre: 'Action / RPG / Sci-Fi',
    upgraded: true,
    upgradeNote: 'Nâng cấp 2026: Khúc xạ thấu kính viền SVG + công tắc Clear / Tinted / Solid (WCAG 4.5:1)',
    keywords: ['Apple Liquid Glass HIG', 'SVG feDisplacementMap', 'WCAG 4.5:1 Clear Tinted'],
    desc: 'Chỉ đặt kính lỏng ở Lớp Điều khiển (Control Layer) nổi trên thế giới sinh động. Chuyển trực tiếp giữa Clear (kính trong khúc xạ), Tinted (iOS 26.1) và Solid (trợ năng WCAG 4.5:1).',
    pitfall: 'Safari/Firefox bỏ qua backdrop-filter: url() và Safari chưa hỗ trợ prefers-reduced-transparency — luôn cần nút chuyển nền đặc/tinted ngay trên UI.',
    palette: ['#071A2C', '#0D4F6C', '#2EC4B6', '#FF9F1C', '#FFFFFF'],
    recipe: `/* Chỉ dùng cho Control Layer, tránh kính chồng kính */
backdrop-filter: url(#hud-lens-refract) blur(10px) saturate(195%);
/* Kèm 3 chế độ HIG 2026: Clear / Tinted (rgba 0.58) / Solid (WCAG 4.5:1) */`
  },
  {
    id: 'kintsugi',
    num: 9,
    title: 'Porcelain & Kintsugi Lacquer (Gốm sứ & Sơn mài)',
    cat: 'tactile',
    genre: 'Cờ bàn / Chiến thuật',
    upgraded: false,
    keywords: ['Kintsugi ceramic PBR', 'Wabi-sabi lacquer', 'Metallic gold seam'],
    desc: 'Tương phản sâu giữa sơn mài đen nâu nhám thô và đường hàn vàng lá Kintsugi bóng loáng nối liền các quân cờ men sứ ngọc bích & trắng ngà.',
    pitfall: 'Đừng dán đường kẻ vàng 2D phẳng — đường hàn vàng cần Metallic = 1.0, Roughness thấp, gờ nổi mép nứt và bóng AO tối dọc hai bên đường nứt.',
    palette: ['#1B1513', '#E5B84B', '#F5F0E6', '#2A6F62', '#79C7B7'],
    recipe: `/* Men sứ bóng sâu + đường hàn vàng Kintsugi */
background: radial-gradient(circle at 32% 28%, #79C7B7 0%, #2A6F62 58%, #163E36 100%);
box-shadow: 0 4px 8px rgba(0,0,0,0.55), inset 0 -2px 4px rgba(0,0,0,0.25);`
  },
  {
    id: 'crt',
    num: 10,
    title: 'Amber Phosphor CRT — 7 Lớp Vật Lý (P3 #FFB000)',
    cat: 'retro',
    genre: 'Tàu ngầm / Sci-Fi / Giải mã',
    upgraded: true,
    upgradeNote: 'Nâng cấp 2026: Đủ 7 lớp CRT — P3 600nm, Aperture Grille, Phosphor Bloom, Persistence, Raster-Breathing & Glare',
    keywords: ['P3 Amber Phosphor 600nm', 'Libretro CRT 7-layer', 'Aperture Grille & Raster Bloom'],
    desc: 'Mô phỏng ống tia âm cực doanh nghiệp thập niên 1980 với phốt-pho hổ phách P3 (#FFB000): vệt lưu ảnh tắt dần, lưới khẩu độ dọc + dòng quét ngang, và hiện tượng "thở khung hình" (CRT-breathing) mỗi khi phát xung Sonar.',
    pitfall: 'Chỉ kẻ sọc scanlines mà quên bù sáng/tương phản và thiếu Aperture Grille sẽ khiến màn hình bị tối xỉn và trông giả.',
    palette: ['#120F0A', '#3A2808', '#9E6B0E', '#FFB000', '#FFE299'],
    recipe: `// 7 lớp CRT chuẩn: (1) Low-res buffer (2) Scanlines + gain
// (3) Aperture Grille 3px (4) P3 Bloom + Persistence fade (rgba 0.10)
// (5) CRT-Breathing (scale 1.0 -> 1.018 khi xung sáng nổ)
// (6) Vignette cong kính (7) Glare phản xạ bề mặt`
  },
  {
    id: 'sumie',
    num: 11,
    title: 'Sumi-e & Watercolor Bleed (Thủy mặc)',
    cat: 'tactile',
    genre: 'Phiêu lưu / Thiền',
    upgraded: false,
    keywords: ['Kubelka-Munk watercolor', 'Curtis SIGGRAPH 1997', 'Anisotropic Kuwahara'],
    desc: 'Nét cọ cá Koi và hoa mực Chu Sa chạy qua bộ lọc nhiễu sợi giấy SVG feDisplacementMap, tạo biên loang thấm nước tự nhiên trên giấy Xuyến.',
    pitfall: 'Ở cấp độ shader 3D, tránh chồng lớp bằng alpha-blend RGB thông thường (sẽ làm đục màu); hãy dùng mô hình Kubelka–Munk (K/S) + lọc Sobel tụ viền đậm.',
    palette: ['#F3ECE0', '#D9CEBC', '#1F1E1B', '#C83E2B', '#4A6B5D'],
    recipe: `<!-- SVG Filter nhòe mép mực thấm thớ giấy -->
<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3"/>
<feDisplacementMap in="SourceGraphic" scale="5.5"/>`
  },
  {
    id: 'voronoi',
    num: 12,
    title: 'Stained Glass Voronoi (Thuật toán 2 Vòng Lặp)',
    cat: 'tactile',
    genre: 'Fantasy RPG / Giải đố',
    upgraded: true,
    upgradeNote: 'Nâng cấp 2026: Tính trực tiếp voronoiBorder 2 vòng lặp trên pixel & bật/tắt so sánh với bẫy F2 - F1!',
    keywords: ['voronoiBorder two-pass', 'Worley noise 3x3', 'Stained glass lead lines'],
    desc: 'Render thời gian thực tranh kính màu bằng thuật toán Voronoi 2 vòng lặp: tính khoảng cách vuông góc chính xác tới đường trung trực biên ô để viền chì đều tăm tắp. Bấm nút để so sánh trực diện với lỗi méo góc của F2 - F1!',
    pitfall: 'Phép trừ nhanh F2 - F1 làm đường viền chì dày mỏng bất thường và bo tròn góc nhọn; luôn cần vòng lặp 2 tính dot(0.5*(rA + rB), normalize(rB - rA)).',
    palette: ['#18151E', '#D9A441', '#E11D48', '#0284C7', '#F59E0B'],
    recipe: `// Pass 1: Tìm hạt gần nhất (minVec, cellID)
// Pass 2: Khoảng cách vuông góc chính xác tới mọi biên lân cận:
const midX = 0.5 * (vx + minVx), midY = 0.5 * (vy + minVy);
const dir = normalize(vx - minVx, vy - minVy);
borderDist = Math.min(borderDist, midX * dir.x + midY * dir.y);`
  },
  {
    id: 'cyanotype',
    num: 13,
    title: 'Cyanotype Blueprint & Brass (Bản vẽ & Đồng thau)',
    cat: 'retro',
    genre: 'Chế tạo máy / Xây cầu',
    upgraded: false,
    keywords: ['Prussian Blue Cyanotype', 'Anna Atkins 1843', 'Opus Magnum brass UI'],
    desc: 'Giấy phơi nắng xanh Phổ (#153759) kết hợp đường gióng trắng phấn và cơ cấu bánh răng đồng thau ăn khớp truyền động thật khi bấm lắp chốt.',
    pitfall: 'Tránh nền xanh kỹ thuật số phẳng lì — bản in tiếp xúc UV thật luôn có chuyển sắc nhẹ ở mép phơi sáng và vân giấy màu nước định lượng dày.',
    palette: ['#153759', '#0E263E', '#E6F2FF', '#D4A359', '#8C6226'],
    recipe: `/* Tương phản Lạnh (Giấy Cyanotype) vs Ấm (Đồng thau kim loại) */
background: #153759; /* Prussian Blue */
brassGradient: ["#F3D08A", "#C99342", "#7D561C"];`
  },
  {
    id: 'felt',
    num: 14,
    title: 'Felt & Stitched Patchwork (Vải nỉ khâu tay)',
    cat: 'tactile',
    genre: 'Cozy / Word Game',
    upgraded: false,
    keywords: ['KHR_materials_sheen', 'Charlie BRDF velvet/felt', 'Yoshi Crafted World'],
    desc: 'Miếng vải nỉ mềm có đường chỉ khâu đứt nét lùi vào mép trong 4px và cúc nhựa 4 lỗ khâu chỉ chéo nổi khối.',
    pitfall: 'Trong 3D, đừng dùng phản xạ specular chuẩn (sẽ ra nhựa mờ); hãy bật KHR_materials_sheen (Charlie BRDF) để tán xạ ngược ánh sáng ở góc nghiêng.',
    palette: ['#DFD5C5', '#D65A47', '#4B8F7C', '#E2A43B', '#FFF8EC'],
    recipe: `.felt-patch::after {
  content: ""; position: absolute; inset: 4px;
  border: 1.8px dashed rgba(255, 250, 238, 0.85);
}`
  },
  {
    id: 'dither',
    num: 15,
    title: '1-Bit Dithering (Obra Dinn: Bayer 8×8 / Blue Noise)',
    cat: 'retro',
    genre: 'Trinh thám / Kinh dị cổ điển',
    upgraded: true,
    upgradeNote: 'Nâng cấp 2026: Bayer 8×8 vs Blue Noise, kéo xoay 3D thử World-Space Sphere Mapping & DIGITAL (1×) / ANALOG (2×)',
    keywords: ['Return of the Obra Dinn', 'World-Space Sphere Mapping', 'Bayer 8x8 & Blue Noise'],
    desc: 'Chỉ dùng đúng 2 màu (#181619 & #EAE3D2). Kéo chuột xoay camera 3D để thấy sự khác biệt giữa Screen-Space ("nhiễu bơi") và Sphere Mapping của Lucas Pope, kèm chế độ DIGITAL 1× và ANALOG 2× supersampling.',
    pitfall: 'Dither 1:1 theo màn hình sẽ bị rung lắc ("swimming dither") khi xoay camera 3D; còn dither độ tương phản cao lâu có thể gây mỏi mắt nên cần chế độ Analog 2× dịu hơn.',
    palette: ['#181619', '#EAE3D2'],
    recipe: `// World-Space Sphere Mapping (Lucas Pope):
// Chiếu tia nhìn (rayDir) theo góc yaw/pitch camera lên mặt cầu cố định
const u = Math.atan2(dirX, dirZ) * scale;
const v = Math.asin(dirY) * scale;
const threshold = useBlueNoise ? blueNoise(u, v) : BAYER_8X8[v&7][u&7] / 64;`
  },
  {
    id: 'iridescent',
    num: 16,
    title: 'Thin-Film Iridescence & Optical Droplets',
    cat: '25d',
    genre: 'Music / Zen / Physics',
    upgraded: false,
    keywords: ['Thin-film iridescence', '2nd cos(θ) = mλ', 'Three.js MeshPhysicalMaterial'],
    desc: 'Mô phỏng giao thoa màng mỏng (2nd cos θ = mλ) với viền ngũ sắc xanh–hồng–vàng đổi theo góc nhìn trên lõi trong suốt và vật lý tách đôi đàn hồi.',
    pitfall: 'Trong Three.js production, dùng sẵn MeshPhysicalMaterial (iridescence, iridescenceIOR, dispersion) hoặc tính Fresnel + bước sóng 380–780nm thuần thủ tục.',
    palette: ['#0B1026', '#7DD3FC', '#F472B6', '#FDE047', '#FFFFFF'],
    recipe: `// Điều kiện giao thoa tăng cường: 2 * n * d * cos(theta) = m * lambda
// Hoặc xấp xỉ nhẹ 60fps: fresnel = pow(1 - clamp(dot(N, V), 0, 1), p);`
  },
  // ==================== NEW TAB: 3D SHADER / WEBGPU (#17 - #20) ====================
  {
    id: 'caustics3d',
    num: 17,
    title: 'Real-Time 3D Caustics & Chromatic Dispersion',
    cat: 'webgpu',
    genre: '3D Puzzle / Water / Luxury UI',
    upgraded: true,
    upgradeNote: 'GPU 3D Shader thời gian thực: khúc xạ Snell RGB + dải tụ quang chiếu sàn gạch bể + đổi chiết suất IOR',
    keywords: ['Real-Time Caustics', 'Three.js Drei Caustics', 'WebGPU TSL Dispersion'],
    desc: 'Khối thủy tinh 3D raymarched thời gian thực bẻ cong ánh sáng tạo dải tụ quang (caustics) tách sắc cầu vồng R-G-B lên nền gạch phía dưới. Kéo xoay khối kính và bấm đổi IOR (Nước 1.33 / Kính 1.52 / Kim cương 2.42).',
    pitfall: 'Trong Three.js production, dùng camera phụ vẽ BackSide normals vào Render Target rồi lấy tỷ số diện tích Jacobian thay vì dò photon nặng GPU.',
    palette: ['#071828', '#1C5775', '#67E8F9', '#FDE68A', '#F472B6'],
    recipe: `// Three.js WebGPU / TSL Production (2026)
import { MeshPhysicalNodeMaterial } from 'three/webgpu';
const glass = new MeshPhysicalNodeMaterial({
  transmission: 1.0, ior: 1.52, thickness: 1.2, dispersion: 0.45
}); // Kết hợp BackSide normal RenderTarget -> Caustics plane`
  },
  {
    id: 'irid3d',
    num: 18,
    title: '3D Thin-Film Iridescence (Belcour–Barla Spectral)',
    cat: 'webgpu',
    genre: 'Sci-Fi / Collectibles / Cards',
    upgraded: true,
    upgradeNote: 'GPU 3D Shader: tính trực tiếp quang lộ 2·n·d·cos(θ) theo bước sóng 630/532/465nm, bấm đổi độ dày màng d',
    keywords: ['Belcour Barla 2017', '2nd cos(θ) = mλ', 'MeshPhysicalMaterial iridescence'],
    desc: 'Khối điêu khắc lỏng 3D mô phỏng giao thoa quang học màng mỏng cỡ nanomet không cần texture tra cứu. Kéo xoay 3D để thấy góc nhìn Fresnel đổi sắc và bấm thay đổi độ dày màng d (260nm–680nm).',
    pitfall: 'Không giả lập óng ánh bằng gradient cầu vồng cố định — màu giao thoa thật phải biến thiên theo góc nhìn cos(θ) = dot(N, V).',
    palette: ['#0B0E1A', '#38BDF8', '#F472B6', '#FACC15', '#34D399'],
    recipe: `// Three.js MeshPhysicalMaterial (chuẩn Belcour & Barla 2017)
const mat = new THREE.MeshPhysicalMaterial({
  metalness: 0.2, roughness: 0.12,
  iridescence: 1.0, iridescenceIOR: 1.38,
  iridescenceThicknessRange: [260, 680] // nanomet
});`
  },
  {
    id: 'npr3d',
    num: 19,
    title: '3D Stylized NPR (Cel + Gooch + Stylized PBR)',
    cat: 'webgpu',
    genre: 'Adventure / RPG / Action 3D',
    upgraded: true,
    upgradeNote: 'GPU 3D Shader: chuyển trực tiếp giữa 3 trường phái NPR kinh điển (Cel HSV-Shift, Gooch 2001 & Stylized PBR)',
    keywords: ['Cel-Shading HSV Shift', 'Gooch 2001 Warm-Cool', 'Stylized PBR'],
    desc: 'So sánh trực tiếp 3 ngôn ngữ 3D chống AI slop trên cùng một khối điêu khắc: Cel-Shading 3 bậc có dịch chuyển vùng tối sang tím lạnh + viền mực, Gooch xanh–vàng minh họa kỹ thuật, và Stylized PBR.',
    pitfall: 'Tô vùng tối bằng cách nhân màu gốc với xám đen sẽ làm nhân vật bị "bẩn" — luôn dịch sắc độ vùng tối sang tông lạnh (HSV Hue-Shift).',
    palette: ['#EFE9DC', '#F58F5C', '#D65940', '#3D356B', '#1A1721'],
    recipe: `// TSL / GLSL: Lượng tử hóa ánh sáng 3 bậc + viền mực silhouette
const ndl = dot(N, L);
const cel = ndl > 0.52 ? hiCol : (ndl > 0.05 ? midCol : coolShadowCol);
const inkOutline = smoothstep(0.22, 0.28, dot(N, V));`
  },
  {
    id: 'kubelka',
    num: 20,
    title: 'Kubelka–Munk Optical Watercolor (GPU Shader)',
    cat: 'webgpu',
    genre: 'Cozy / Painting / Narrative',
    upgraded: true,
    upgradeNote: 'GPU Shader: hòa màu quang học K/S (Xanh + Vàng = Xanh Ngọc rực rỡ) & so sánh lỗi RGB Alpha xỉn màu!',
    keywords: ['Kubelka-Munk K/S', 'Edge-darkening Curtis 1997', 'Paper granulation'],
    desc: 'Kéo mảng màu Vàng Cadmium đè lên Xanh Cobalt để xem phép hòa màu vật lý Kubelka–Munk tạo ra màu xanh ngọc lục bảo rực rỡ + tụ viền đậm (edge-darkening). Bấm nút góc phải để thấy RGB Alpha thường bị xỉn xám ra sao!',
    pitfall: 'Trộn màu nước bằng alpha-blend RGB tuyến tính tạo ra màu xám bùn khi chồng Xanh dương + Vàng; bắt buộc đổi sang không gian tỷ số hấp thụ/tán xạ K/S.',
    palette: ['#F3EFE6', '#0F52BD', '#FAD614', '#2F8F5B', '#D62E3D'],
    recipe: `// Kubelka-Munk Reflectance <-> K/S ratio
vec3 rgbToKS(vec3 r) { return (1.0 - r)*(1.0 - r) / (2.0 * r); }
vec3 ksToRgb(vec3 ks) { return 1.0 + ks - sqrt(ks*ks + 2.0*ks); }
// Trộn lớp màu: ksMix = ksPaper + ksBlue*m1 + ksYellow*m2;`
  },
  // ==================== 4 NEW TACTILE / RETRO / GRAPHIC STYLES (#21 - #24) ====================
  {
    id: 'woodblock',
    num: 21,
    title: 'Woodblock Ukiyo-e & Baren Print (Tranh khắc gỗ)',
    cat: 'tactile',
    genre: 'Phiêu lưu / Chiến thuật cổ phong',
    upgraded: false,
    keywords: ['Ukiyo-e Woodblock', 'Bokashi gradient', 'Mokume woodgrain'],
    desc: 'Tranh khắc ván gỗ Nhật Bản với thớ gỗ ngang (mokume) hằn nhẹ trên mảng màu, chuyển sắc chà tay bokashi xanh chàm và nét bản khắc mực đen (sumi-ban) dứt khoát. Bấm chuyển Ngày / Trăng & đánh sóng.',
    pitfall: 'Tránh dùng gradient CSS quá mịn — bokashi thật luôn có sọc vân gỗ ngang và vết ép không đều của miếng đệm tre baren.',
    palette: ['#EFE7D6', '#1D3557', '#457B9D', '#C84B31', '#1D1B1A'],
    recipe: `/* Bokashi chàm + vân thớ gỗ ngang (mokume) + nét mực khắc gỗ */
background: linear-gradient(180deg, #1D3557 0%, #457B9D 45%, #EFE7D6 100%);
/* Phủ sọc ngang opacity 0.06 mô phỏng thớ gỗ anh đào */`
  },
  {
    id: 'nixie',
    num: 22,
    title: 'Nixie Tube & Bakelite Instrument (Ống Nixie cổ)',
    cat: 'retro',
    genre: 'Giải mã / Sci-Fi / Idle Clicker',
    upgraded: false,
    keywords: ['Nixie Tube IN-14', 'Bakelite instrument', 'Cathode wire mesh'],
    desc: 'Đồng hồ ống phóng điện khí Neon cổ điển đặt trong khung gỗ/nhựa Bakelite: nhìn xuyên qua lưới tổ ong lục giác thấy các chữ số sợi đốt xếp chồng sâu trước–sau và vầng sáng plasma cam #FF6B1A.',
    pitfall: 'Đừng chỉ dùng font neon phẳng — nét ăn tiền của Nixie thật là bóng mờ của 9 chữ số kim loại không sáng xếp phía sau chữ số đang phát sáng.',
    palette: ['#1A120E', '#3A261B', '#FF6B1A', '#FFD199', '#5A4A3E'],
    recipe: `/* 3 lớp Nixie thật: (1) Sợi số tắt phía sau opacity 0.14
   (2) Chữ số đang sáng text-shadow 3 tầng cam plasma #FF6B1A
   (3) Lưới lục giác cathode mesh + vệt cong ống thủy tinh phía trước */`
  },
  {
    id: 'azulejo',
    num: 23,
    title: 'Azulejo & Terrazzo Tilecraft (Gạch men & Đá mài)',
    cat: 'tactile',
    genre: 'Puzzle xoay gạch / Board game',
    upgraded: false,
    keywords: ['Portuguese Azulejo', 'Terrazzo aggregate', 'Ceramic craquelure'],
    desc: 'Gạch men trắng thiếc vẽ xanh Cobalt Bồ Đào Nha có đường rạn men mảnh và mạch vữa lõm, đổi sang chế độ Đá mài Terrazzo Ý với mảnh đá cẩm thạch. Bấm xoay các viên gạch để nối liền hoa văn!',
    pitfall: 'Luôn có rãnh vữa (grout) tối nhẹ giữa các viên gạch và viền bắt sáng men sứ ở cạnh trên–trái mỗi viên để tạo độ dày vật lý.',
    palette: ['#F7F4ED', '#1B4B9C', '#4B79C7', '#D9B99B', '#2F3640'],
    recipe: `/* Gạch men có viền vát sáng + rãnh vữa lõm */
box-shadow: inset 1.5px 1.5px 0 rgba(255,255,255,0.9),
            inset -1.5px -1.5px 2px rgba(27,75,156,0.22);`
  },
  {
    id: 'eink',
    num: 24,
    title: 'E-Ink Editorial Newspaper (Báo giấy Mực điện tử)',
    cat: 'graphic',
    genre: 'Word Game / Trinh thám / Logic',
    upgraded: false,
    keywords: ['E-Ink refresh flash', 'NYT Games Editorial', 'Matte e-paper UI'],
    desc: 'Thẩm mỹ báo in & máy đọc sách ReMarkable/Kindle: nền mực điện tử #EBE8DF không đèn nền chói, đường kẻ cột mảnh 1px, typography Serif đậm nét và hiệu ứng chớp đảo ngược màn hình E-Ink thật khi lật ô!',
    pitfall: 'Không lạm dụng animation 60fps mượt mà trên style E-Ink — chính nhịp lật trang giật nhẹ kèm nháy đảo cực 90ms mới tạo cảm giác mực điện tử thật.',
    palette: ['#EBE8DF', '#DCD8CC', '#181816', '#57554E', '#B5382A'],
    recipe: `/* Hiệu ứng làm tươi toàn trang E-Ink (Full-Refresh Flash 90ms) */
.eink-flash { filter: invert(1) contrast(1.4); transition: none; }`
  },
  // ==================== WAVE 2: 8 NEW STYLES (#25 - #32) ====================
  {
    id: 'thermal',
    num: 25,
    title: 'Thermal Infrared Camera (FLIR Ironbow GPU)',
    cat: 'webgpu',
    genre: 'Stealth / Sci-Fi / Trinh thám',
    upgraded: true,
    upgradeNote: 'GPU Shader: bảng màu khoa học FLIR Ironbow & Black-Hot, đường đồng nhiệt và đo nhiệt độ theo con trỏ',
    keywords: ['FLIR Ironbow colormap', 'Thermal vision shader', 'Black-Hot infrared'],
    desc: 'Cảm biến hồng ngoại thời gian thực dùng bảng màu FLIR Ironbow chuẩn vật lý (Đen → Tím đậm → Đỏ tía → Cam → Vàng → Trắng nóng) kèm đường đồng nhiệt và đọc nhiệt độ trực tiếp theo chuột.',
    pitfall: 'Tránh dùng cầu vồng HSL tùy tiện — ảnh nhiệt thật đi theo đường cong độ chói tăng đơn điệu (Ironbow hoặc Inferno/Black-Hot) và luôn có nhiễu cảm biến nhẹ.',
    palette: ['#050314', '#470A7A', '#C2246B', '#F58014', '#FFEB59'],
    recipe: `// FLIR Ironbow ramp: Deep Violet -> Magenta -> Orange -> Yellow -> White-Hot
// Cộng thêm đường đồng nhiệt (isotherm) + sensor noise micro-grain`
  },
  {
    id: 'holofoil',
    num: 26,
    title: 'Holographic Diffraction Foil (Thẻ bài Balatro / Pokémon)',
    cat: 'webgpu',
    genre: 'Deckbuilder / Collectible Cards',
    upgraded: true,
    upgradeNote: 'GPU Shader: nhiễu xạ ánh sáng dị hướng theo góc nghiêng chuột + ánh kim tuyến Voronoi + vệt chói quét mặt thẻ',
    keywords: ['Anisotropic diffraction foil', 'Balatro Polychrome shader', 'Glitter sparkle Voronoi'],
    desc: 'Di chuột nghiêng lá bài để thấy ánh cầu vồng nhiễu xạ trượt theo góc nhìn, hạt kim tuyến lấp lánh cục bộ (Voronoi glitter) và vệt chói sáng đèn studio lướt qua mặt thẻ.',
    pitfall: 'Nếu chỉ phủ gradient cầu vồng di chuyển đều mà thiếu hạt kim tuyến theo góc nghiêng và vệt chói specular rời rạc thì thẻ sẽ trông giống nhựa rẻ tiền.',
    palette: ['#1C2138', '#38BDF8', '#F472B6', '#FDE047', '#F2EEE0'],
    recipe: `// Pha nhiễu xạ dị hướng theo vector nghiêng thẻ u_tilt
float grating = dot(cardUv, normalize(vec2(0.8, 0.55) + u_tilt * 0.9)) * 3.8;
float sparkle = pow(max(0.0, cos(flakeId * 6.28 + u_tilt.x * 7.0)), 24.0);`
  },
  {
    id: 'chalkboard',
    num: 27,
    title: 'Slate Blackboard & Dust Chalk (Phấn bảng đen)',
    cat: 'tactile',
    genre: 'Physics Puzzle / Giáo dục / Cozy',
    upgraded: false,
    keywords: ['Chalk dust brush', 'Matte slate texture', 'Eraser smudge haze'],
    desc: 'Bảng đá xanh thẫm mờ lì có vệt bụi phấn lau dở và đầu bút phấn rắc vi hạt thô tự nhiên. Vẽ trực tiếp công thức hoặc hình minh họa trên bảng và bấm Lau bảng.',
    pitfall: 'Nét phấn thật không bao giờ liền mạch mượt như vector — phải rắc hàng chục vi hạt độ đục ngẫu nhiên dọc nét vẽ và thêm lớp bụi mờ nền bảng.',
    palette: ['#1B2B25', '#243830', '#F5F3EA', '#F2C57C', '#9AC6C5'],
    recipe: `// Rắc vi hạt bụi phấn dọc theo đoạn vẽ (x0,y0 -> x1,y1)
for (let k = 0; k < 14; k++) {
  ctx.globalAlpha = 0.14 + Math.random() * 0.42;
  ctx.fillRect(x + (Math.random()-0.5)*6.5, y + (Math.random()-0.5)*6.5, 1.4, 1.4);
}`
  },
  {
    id: 'crossstitch',
    num: 28,
    title: 'Cross-Stitch Embroidery (Thêu chữ thập vải Aida)',
    cat: 'tactile',
    genre: 'Pixel Puzzle / Cozy Craft',
    upgraded: false,
    keywords: ['Cross-stitch Aida cloth', 'Cotton thread 3D X-stitch', 'Burberry embroidery'],
    desc: 'Vải Aida dệt sợi có lỗ kim nhỏ; mỗi ô bấm vào sẽ khâu mũi chữ thập 2 lớp chỉ cotton có bóng chồng giữa nét dưới (/) và nét trên (\\) kèm vệt sáng thớ chỉ.',
    pitfall: 'Nếu vẽ chữ X phẳng 1 lớp sẽ giống pixel art thường — phải tách rõ lớp chỉ nằm dưới, lớp chỉ nằm đè lên trên có đổ bóng và lỗ kim vải Aida.',
    palette: ['#F2EBDC', '#C83E37', '#235789', '#2E6F4E', '#D99B26'],
    recipe: `/* Khâu 2 lớp sợi có chiều sâu vật lý:
   1. Vẽ mũi dưới (/) + bóng nhẹ
   2. Vẽ mũi trên (\\) đè lên + bóng đổ lên mũi dưới + vệt sáng sợi 1.2px */`
  },
  {
    id: 'cardboard',
    num: 29,
    title: 'Corrugated Cardboard & Masking Tape (Labo / Flip-Side)',
    cat: 'tactile',
    genre: 'Craft / Platformer / Diorama',
    upgraded: false,
    keywords: ['Nintendo Labo kraft', 'Yoshi Flip-Side cardboard', 'Masking tape craft'],
    desc: 'Bìa carton kraft có mép sóng lượn lộ thiên, băng keo giấy xé tay bán trong suốt dán góc, dấu mực đóng hộp và nắp bìa gập lật mặt sau (Flip-Side).',
    pitfall: 'Chi tiết "đắt giá" nhất của carton là lát cắt rãnh sóng (corrugated flutes) ở cạnh hộp và dải băng keo giấy mờ đục lộ nền phía dưới.',
    palette: ['#D7B489', '#C49A6C', '#855E37', '#F3E9C9', '#2B2118'],
    recipe: `/* Lát cắt rãnh sóng carton lặp dọc mép bìa */
background-image: repeating-linear-gradient(90deg, #9C7146 0 3px, #593B1F 3px 6px);`
  },
  {
    id: 'flipdot',
    num: 30,
    title: 'Flip-Dot Mechanical Display (Bảng lật cơ khí)',
    cat: 'retro',
    genre: 'Arcade / Rhythm / Transit Sim',
    upgraded: false,
    keywords: ['Hanover Flip-Dot board', 'Electromagnetic split-flap', 'Cascading mechanical UI'],
    desc: 'Ma trận đĩa tròn nam châm điện lật mặt đen mờ ↔ vàng phản quang #F5D300 với hiệu ứng lật sóng lan truyền theo độ trễ và tiếng lạch cạch cơ khí cực đã tai.',
    pitfall: 'Đừng bật/tắt tức thì như đèn LED — mô phỏng góc lật co chiều ngang theo |cos(θ)| kèm độ trễ lan truyền (staggered cascade) theo từng cột.',
    palette: ['#0D0E10', '#25272C', '#F5D300', '#E5E7EB', '#181A1E'],
    recipe: `// Mô phỏng góc lật đĩa cơ khí theo hàm cos + độ trễ lan truyền
const flipScale = Math.abs(Math.cos(cell.angle * Math.PI));
ctx.scale(Math.max(0.12, flipScale), 1);`
  },
  {
    id: 'herbarium',
    num: 31,
    title: 'Botanical Herbarium & Loupe (Tiêu bản thực vật cổ)',
    cat: 'graphic',
    genre: 'Trinh thám / Giả kim / Narrative',
    upgraded: false,
    keywords: ['Strange Horticulture UI', '19th century Herbarium', 'Optical magnifying loupe'],
    desc: 'Phong cách Strange Horticulture & tập bản đồ thực vật thế kỷ 19: giấy da cừu ố ấm, cành dương xỉ ép khô cố định bằng băng vải lanh, nhãn phân loại Latin và kính lúp đồng thau kéo soi phóng đại 1.65×.',
    pitfall: 'Giữ bảng màu thực vật khô trầm ấm (xanh rêu sẫm, nâu đất, giấy da) và dùng kính lúp như công cụ Diegetic UI thật thay vì popup web.',
    palette: ['#EFE7D5', '#3B4D36', '#5C704A', '#9E783B', '#2A2621'],
    recipe: `// Kính lúp quang học Diegetic phóng đại 1.65x bằng ctx.clip()
ctx.beginPath(); ctx.arc(lx, ly, 44, 0, Math.PI * 2); ctx.clip();
ctx.translate(lx, ly); ctx.scale(1.65, 1.65); ctx.translate(-lx, -ly);`
  },
  {
    id: 'engraving',
    num: 32,
    title: 'Copperplate Engraving & Contour Hatching (Khắc đồng)',
    cat: 'graphic',
    genre: 'RPG cổ điển / Board / Mystery',
    upgraded: false,
    keywords: ['Copperplate engraving shader', 'Tonal Art Maps hatching', 'Variable-width contour lines'],
    desc: 'Kỹ thuật khắc bản đồng & báo in cổ: chỉ dùng 1 màu mực đen #1B1917 trên giấy bông #F4EFE6, nhưng độ dày nét khắc tự động nở to hay mảnh đi theo độ cong 3D và góc đèn soi.',
    pitfall: 'Không đặt lưới gạch chéo thẳng đơ đè lên ảnh — nét khắc thật phải uốn cong ôm theo bề mặt khối 3D và nở dày dần về phía vùng tối.',
    palette: ['#F4EFE6', '#1B1917', '#57534E', '#C84B31'],
    recipe: `// Độ dày nét khắc tỷ lệ thuận với độ tối bề mặt 3D (1 - dot(N, L))
ctx.lineWidth = Math.min(3.8, (1.0 - light) * 3.8);
// Chuyển sang Cross-Hatch ở vùng tối sâu (darkness > 0.48)`
  },
  // === WAVE 3: HARDWARE & PHYSICS-AUTHENTIC GPU SHADERS (#33–#37) ===
  {
    id: 'ps1retro',
    num: 33,
    title: 'PS1 Authentic Low-Poly (11-bit Snap · Affine · psx-spx)',
    cat: 'webgpu',
    genre: 'Survival Horror / Retro 3D / PSX Indie',
    upgraded: true,
    keywords: ['PS1 Vertex Jitter 11-bit', 'Affine Texture Mapping', 'psx-spx 4x4 Dither RGB555', 'Gouraud 2x Overbright'],
    desc: 'Tái hiện chuẩn phần cứng Sony PlayStation 1994 (GTE + GPU không FPU): làm tròn đỉnh về lưới số nguyên 11-bit trong không gian màn hình sau chia phối cảnh, nội suy UV Affine méo theo đường chéo tam giác, ánh sáng Gouraud trung tính 128/255 cho phép chói sáng 2× Overbright và ma trận dither ±4/256 chuẩn psx-spx trước lượng tử RGB555.',
    pitfall: 'Tránh snap đỉnh trong world-space (làm rung đồng loạt giả tạo) và tránh bơm Bayer dither mạnh gấp 5–6 lần chuẩn ±4/256 hoặc mất dải sáng 2× Overbright.',
    palette: ['#94704D', '#5C4F47', '#D15738', '#34D399', '#11131D'],
    recipe: `// Screen-space 11-bit vertex snap + Exact Affine UV + psx-spx ±4/256 dither
vec2 ndc = floor((clip.xy / clip.w) * vec2(160.0, 100.0) + 0.5) / vec2(160.0, 100.0);
clip.xy = ndc * clip.w; v_uvAffine = a_uv * clip.w;
// Fragment: uv = v_uvAffine * gl_FragCoord.w; col = clamp(tex * v_gouraud * 2.0, 0.0, 1.0);`
  },
  {
    id: 'impasto',
    num: 34,
    title: 'Anisotropic Kuwahara + Oil Impasto (Sơn dầu nổi)',
    cat: 'webgpu',
    genre: 'RPG Hội họa / Narrative / Stylized 3D',
    upgraded: true,
    keywords: ['Structure Tensor Kuwahara', 'Oil Impasto Relief', 'Raking Side Light', 'Linseed Oil Specular'],
    desc: 'Tính Structure Tensor chưa chuẩn hóa (làm mịn Gaussian để giữ hướng cạnh lan sang vùng phẳng), xoay 8 vùng lọc Kuwahara elip ôm sát đường viền kết hợp độ nổi 3D của sống sơn dầu Impasto, rãnh lông cọ và bóng loáng dầu lanh (linseed oil specular) dưới nguồn đèn chiếu xiên kéo tự do.',
    pitfall: 'Không làm mờ đẳng hướng (isotropic) gây đục bết màu; Impasto thật bắt buộc cần ánh sáng chiếu xiên (raking light) tạo vi bóng đổ hai bên gờ sơn.',
    palette: ['#1E3A5F', '#D97706', '#FBBF24', '#C84B31', '#F5E6C8'],
    recipe: `// Unnormalized Structure Tensor -> Tangent angle phi + Anisotropy A
float phi = 0.5 * atan(2.0 * Jxy, Jxx - Jyy);
float A = (l1 - l2) / max(l1 + l2, 1e-4);
// Perturb surface normal by bristle height gradient + glossy linseed specular`
  },
  {
    id: 'filmhalation',
    num: 35,
    title: '35mm Film Halation & Grain (Linear HDR → ACES)',
    cat: 'webgpu',
    genre: 'Noir / Thriller / Cinematic Web Game',
    upgraded: true,
    keywords: ['CineStill 800T Halation', 'Linear HDR before ACES', 'Asymmetric R>G>B Scatter', 'Mechanical Gate Weave'],
    desc: 'Mô phỏng quang học phim nhựa 35mm bóc lớp chống lóa Remjet (như CineStill 800T): chạy hoàn toàn trong không gian Linear HDR TRƯỚC bước nén ACES Filmic, tán xạ bất đối xứng kênh Đỏ mạnh nhất (R=1.0, G=0.42, B=0.16) tạo hào quang đỏ rực quanh nguồn sáng gắt mà không làm đục vùng tối, kèm hạt bạc theo độ chói và rung cửa trập cơ khí 24fps (Gate Weave).',
    pitfall: 'Tuyệt đối không đặt Halation sau Tone Mapping (khiến mất năng lượng HDR) và không nhầm với Bloom toàn ảnh làm nhấc đen vùng tối (crushed blacks bị bạc xám).',
    palette: ['#FF3B1F', '#FF9F43', '#FFD8A8', '#141B2D', '#080A10'],
    recipe: `// Strict Pipeline: Linear HDR -> Asymmetric Halation (R>G>B) -> ACES Filmic -> Grain
vec3 hal = vec3(blurR * 1.0, blurG * 0.42, blurB * 0.16);
vec3 hdr = sceneLinear + hal * remjetFactor;
vec3 ldr = acesFilmic(hdr); // Gate weave jitter at 24 fps`
  },
  {
    id: 'vhscolorunder',
    num: 36,
    title: 'Analog VHS Color-Under (YIQ 40 TVL · Head-Switch · DOC)',
    cat: 'webgpu',
    genre: 'Found Footage / Analog Horror / Retro',
    upgraded: true,
    keywords: ['VHS Color-Under 629kHz', 'YIQ Luma 240 vs Chroma 40 TVL', '6.5-line Head Switching', 'Dropout Compensator DOC'],
    desc: 'Vật lý băng từ VHS NTSC thật: chuyển sang hệ màu YIQ giữ độ chói Luma Y sắc (~240 TVL) trong khi làm nhòe mạnh và kéo trễ sang phải kênh màu Chroma I/Q (~40 TVL ở sóng mang 629 kHz), rách mép chuyển đầu từ 6.5 dòng ở đáy khung hình, dải nhiễu FM Tracking tương tác và mạch bù mất tín hiệu DOC lặp dòng trên (y - 1).',
    pitfall: 'Dấu hiệu "VHS giả" rõ nhất là tách lệch cứng 3 kênh RGB sắc nét — băng từ VHS thật chảy loang mềm kênh Chroma YIQ sang phải chứ không lệch RGB sắc cạnh.',
    palette: ['#22D3EE', '#F43F5E', '#FACC15', '#E2E8F0', '#090B0E'],
    recipe: `// RGB -> YIQ: Sharp Y (240 TVL), heavily blurred & right-delayed I/Q (40 TVL)
float Y = toYIQ(sampleTex(uv)).x;
vec2 IQ = blurYIQChroma(uv - vec2(chromaDelay, 0.0)).yz;
// Bottom 6.5-line head-switching tear + DOC (repeat y - 1 line on oxide dropout)`
  },
  {
    id: 'astrolabe',
    num: 37,
    title: 'Brass Astrolabe & Gold Leaf (GGX Dị hướng · Armenian Bole)',
    cat: 'webgpu',
    genre: 'Steampunk / Giả kim / Medieval Strategy',
    upgraded: true,
    keywords: ['Anisotropic GGX TBN', 'Stereographic Astrolabe', 'Guilloché Engine-Turning', 'Gold Leaf on Armenian Bole'],
    desc: 'Hai chế độ kim khí cổ điển chuẩn vật lý: (1) Thiên cầu đồng thau Astrolabe chiếu cực cầu (almucantars), vòng Rete xoay, hoa văn tiện Guilloché với Anisotropic GGX tái trực giao tiếp tuyến TBN; và (2) Lá vàng thủ bản trung cổ dát nổi trên nền thạch cao gesso cong gối (pillowed dome), để lộ lớp đất sét đỏ Armenian Bole lì ở các vết nứt mòn.',
    pitfall: 'Bắt buộc tái trực giao vector tiếp tuyến sau khi nhiễu pháp tuyến (T = normalize(T_raw - N*dot(N, T_raw))) để vệt sáng GGX không bị gãy góc giả tạo.',
    palette: ['#D4A359', '#F5D37E', '#8E3224', '#EFE6D5', '#0B0D12'],
    recipe: `// Re-orthogonalize Tangent after normal perturbation for Anisotropic GGX
vec3 T = normalize(T_raw - N * dot(N, T_raw));
vec3 B = cross(N, T);
// Illuminated Manuscript: Au (~89% F0) on pillowed gesso + matte red Armenian Bole`
  },
  // === WAVE 4: EXTREME MATERIAL & OPTICAL GPU SHADERS (#38–#42, Grounded in "5 Phong Cách Shader 2026") ===
  {
    id: 'ferrofluid',
    num: 38,
    title: 'Magnetic Ferrofluid & Liquid Mercury (Hex Rosensweig · Complex IOR)',
    cat: 'webgpu',
    genre: 'Sci-Fi / Abstract / Boss VFX',
    upgraded: true,
    keywords: ['Cowley-Rosensweig hex lattice', 'Ginzburg-Landau tau=0.28s', 'Complex IOR Hg n=1.744 k=4.921', 'Filament Specular AA'],
    desc: 'Chuẩn vật lý dầu từ tính Ferrotec EFH1 (mạng lục giác 1:√3, quán tính nhớt τ=0.28s, màng dầu điện môi n=1.48 → F₀=3.75% trên nền Fe₃O₄ #090B0E) tách biệt hoàn toàn với Thủy ngân lỏng dẫn điện Hg (n=1.744, k=4.921 → F₀=78.02% + góc Brewster 79.16°), hợp mượt smin đa thức và khử fireflies bằng Geometric Specular AA.',
    pitfall: 'Tuyệt đối không đặt metalness = 1.0 cho ferrofluid (sẽ biến dầu đen thành gương bạc) và không dùng min() cứng làm mất đường cong chân màng căng bề mặt.',
    palette: ['#090B0E', '#2C3E50', '#DCE2E8', '#E8F1F8', '#BFC6CE'],
    recipe: `// Exact Unpolarized Conductor Fresnel (Complex IOR n + ik) + Hex Rosensweig smin
vec2 q = hexLocal(p.xz - magXZ * 0.14, 0.20); // 1 : sqrt(3) hexagonal lattice
float d = smin(dBase, dSpikes, 0.065); // meniscus surface tension
vec3 F = fresnelConductor(ndotv, vec3(1.744), vec3(4.921)); // Hg 587.6nm`
  },
  {
    id: 'crossstitch3d',
    num: 39,
    title: 'Cross-Stitch 3D GPU & Knit Wool (RNM · Charlie/Neubelt · DMC)',
    cat: 'webgpu',
    genre: 'Cozy Indie / RPG Thủ công / Crafting',
    upgraded: true,
    keywords: ['Reoriented Normal Mapping RNM', 'KHR_materials_sheen Charlie Neubelt', 'Aida 14-count Ecru', 'DMC 321/322/327/760'],
    desc: 'Kiến trúc 3 tầng tần số trên vải Aida 14-count (#EFE6D5): nhánh trên \\ vắt cao +0.28 Z đè lên nhánh dưới / và đổ bóng tiếp xúc ở tâm, ghép pháp tuyến Macro–Meso (xoắn 3 tao S-twist) bằng Reoriented Normal Mapping (RNM), tán xạ vi sợi chuẩn glTF Charlie × Neubelt và bảng màu chỉ cotton DMC thật.',
    pitfall: 'Không cộng đại số normal map làm tối biên sợi (phải dùng RNM), không bỏ qua chênh lệch độ cao Z của hai nhánh X và giữ lỗ vải Aida tối (holeAO=0.22).',
    palette: ['#EFE6D5', '#C72B3B', '#5A8FB8', '#633666', '#F5ADAD'],
    recipe: `// RNM Macro+Meso Yarn Blending + glTF KHR_materials_sheen (Charlie * Neubelt)
vec3 N = blendRNM(nMacroTS, nPly);
float sheen = D_Charlie(0.42, ndoth) * V_Neubelt(ndotl, ndotv) * ndotl;`
  },
  {
    id: 'azulejo3d',
    num: 40,
    title: 'Azulejo & Song Celadon Ceramic (Snell IOR 1.52 · 2-Tier Voronoi)',
    cat: 'webgpu',
    genre: 'Puzzle / Kiến trúc Địa Trung Hải / Cổ phong',
    upgraded: true,
    keywords: ['Snell parallax IOR 1.52', 'KHR_materials_clearcoat', 'Longquan Song Celadon', 'Hierarchical Voronoi bevel'],
    desc: 'Quang học hai lớp chuẩn KHR_materials_clearcoat (F₀=4.26% ở IOR 1.52): dịch UV hoa văn dưới men theo Định luật khúc xạ Snell 1 bước, vết rạn Voronoi 2 tầng tính đúng pháp tuyến mép vát vào clearcoatNormal để bẻ gãy vệt sáng gương, kèm chế độ gốm men ngọc Long Tuyền (#9CB48F) đọng men rãnh khắc và ron vữa lõm tắt clearcoat.',
    pitfall: 'Vết rạn men phải bẻ gãy phản chiếu trên clearcoatNormal (không vẽ phẳng lên Albedo), tách độ sâu với lớp màu dưới men và tắt clearcoat hoàn toàn ở khe vữa.',
    palette: ['#F2EFE9', '#5081B6', '#2C4057', '#9CB48F', '#5F9EA0'],
    recipe: `// Snell Refraction Parallax + Dual-Lobe Energy-Conserving Clearcoat
vec3 refr = refract(-normalize(V), vec3(0,0,1), 1.0 / 1.52);
vec2 underUV = uv + (refr.xy / max(-refr.z, 0.25)) * glazeThickness;
// Output = baseLit * (1 - coat*Fc) + coatSpec * coat * Fc`
  },
  {
    id: 'flirsonar',
    num: 41,
    title: 'FLIR LWIR 8–14 µm & Sonar P7 (Sakuma–Hattori · Emissivity · NUC)',
    cat: 'webgpu',
    genre: 'Stealth / Submarine Sim / Tactical Diegetic HUD',
    upgraded: true,
    keywords: ['Sakuma-Hattori LWIR 8-14um', 'Emissivity Glass vs Aluminum', 'Microbolometer Column FPN NUC', 'P7 Dual-Layer Phosphor'],
    desc: 'Bức xạ kế Sakuma–Hattori (sai số <2.5% so với tích phân Planck 8–14 µm) kèm bài thử độ phát xạ ε thật: tấm kính trái (ε=0.94) CHẶN nhiệt người đi sau còn tấm nhôm phải (ε=0.05) phản xạ bóng nhiệt như gương hồng ngoại, nhiễu cột FPN trôi theo thời gian tự xóa sau cú bấm màn trập NUC 150ms; chế độ Sonar phốt-pho P7 2 tầng (lóe xanh #9EE0FF 45ms → đuôi vàng-lục #C2F047 τ=1.737s) + 2 bóng dội đa đường.',
    pitfall: 'Tuyệt đối tránh cầu vồng 7 màu làm loạn độ chói (dùng Ironbow 6 mốc), không để camera nhiệt nhìn xuyên cửa kính thường và không cắt cứng đuôi tia Sonar.',
    palette: ['#00000A', '#260087', '#E64616', '#FEB400', '#C2F047'],
    recipe: `// Sakuma-Hattori LWIR Radiometry + P7 Dual-Exponential Phosphor
float L = 6635.0 / (exp(1438.8 / tempK) - 1.0); // W/(m^2*sr)
vec3 p7 = energy * (vec3(0.62,0.88,1.0)*exp(-dt/0.045)*1.45 + vec3(0.76,0.94,0.28)*exp(-dt/1.737)*0.95);`
  },
  {
    id: 'biolum',
    num: 42,
    title: 'Deep-Sea Bioluminescence (Mesoglea n=1.344 · Pope & Fry 1997)',
    cat: 'webgpu',
    genre: 'Ocean Exploration / Atmospheric / Abyssal Indie',
    upgraded: true,
    keywords: ['Mesoglea n=1.344 vs 1.339', 'Barre-Brisebois Thin-Walled SSS', 'Pope & Fry 1997 Beer-Lambert', 'Coelenterazine 478nm + CoC Bokeh'],
    desc: 'Đo đạc quang học biển sâu thật: mô thạch mesoglea 95% nước (n=1.344 sát nước biển 1.339 → tâm dù sứa cực trong alpha ~0.10 để lộ rõ xúc tu & tuyết biển phía sau), Thin-Walled SSS Barré-Brisebois (GDC 2011), xung phát quang Coelenterazine 478nm (#00C8FF) & BRET-GFP 510nm (#2EF5AE), hấp thụ Beer–Lambert Pope & Fry (1997) và marine snow CoC bokeh bảo toàn năng lượng.',
    pitfall: 'Không tô dù sứa đặc đục như đèn neon (mất xuyên thấu mesoglea) và phải chia năng lượng đĩa bokeh theo 1/coc² để không gây bão đốm trắng.',
    palette: ['#020812', '#145C85', '#00C8FF', '#2EF5AE', '#7B2CBF'],
    recipe: `// Pope & Fry (1997) Beer-Lambert + Barre-Brisebois Thin-Walled SSS + CoC Energy Conservation
vec3 trans = exp(-(vec3(0.344, 0.056, 0.009) + 0.03*turb) * distM);
float energyConserv = clamp(0.025 / (coc * coc + 0.025), 0.08, 1.0);`
  },
  {
    id: 'dichroic',
    num: 43,
    title: 'Dichroic Prism & Optical Crystal Dispersion (N-SF11 · CZ · Wyman 7-Band)',
    cat: 'webgpu',
    genre: 'Optical Puzzle / Sci-Fi Luxury / Artifact UI',
    upgraded: true,
    upgradeNote: 'Nâng cấp Nghiên cứu 2026: Trọng số phổ Wyman 2013 chuẩn hóa + Cauchy giải tích N-SF11/CZ + TIR từng bước sóng + Đối chứng Nền Đen/Trắng',
    keywords: ['Cauchy Fraunhofer nd/Vd', 'Wyman-Sloan-Shirley 7-Band', 'Dichroic Blue-Shift R+T=1', 'Per-Wavelength TIR'],
    desc: 'Chuẩn quang học Schott/GIA: suy dẫn Cauchy giải tích từ N-SF11 (n_d=1.7847, V_d=25.68, TIR=34.08°) và Cubic Zirconia (n_d=2.1585, V_d=33.48) qua 7 dải phổ Wyman 2013, phông đối chứng nửa Đen/nửa Trắng lộ rõ cặp bù sắc Phản xạ Đỏ #E6392E (dịch lam → Cam → Vàng → Lục 517nm khi nghiêng) ↔ Truyền qua Lục lam #19C6D1.',
    pitfall: 'Tuyệt đối không dùng 3-tap RGB giả quang sai, không để màng cầu vồng vi phạm R+T=1 (hay dịch sai về phía đỏ) và phải xử lý nhánh reflect() khi refract() trả về 0 ở góc TIR.',
    palette: ['#0A0D14', '#E6392E', '#19C6D1', '#29CC5F', '#D633A0'],
    recipe: `// Analytical Cauchy (N-SF11 / CZ) + Lossless Super-Gaussian Blue-Shift Dichroic
float shift = sqrt(max(0.05, 1.0 - (1.0 - NoV*NoV) / (1.75*1.75)));
float R_dich = 0.985 * exp(-pow((lamNm - lam0 * shift) / 44.0, 4.0));
float T_lam = 1.0 - R_lam; // Strict R(lambda) + T(lambda) = 1.0`
  },
  {
    id: 'blackopal',
    num: 44,
    title: 'Black Opal Play-of-Color & Akoya Nacre (3D Bragg–Snell · JCGT Eq.2)',
    cat: 'webgpu',
    genre: 'Fantasy Loot / Alchemy / Collectible Gem UI',
    upgraded: true,
    upgradeNote: 'Nâng cấp Nghiên cứu 2026: 3 tầng Voronoi 3D khúc xạ n=1.45 + cầu silica FCC d111=0.8165·D + CIE XYZ JCGT Eq.2 + Xà cừ Akoya 360nm',
    keywords: ['Bragg-Snell 3D Voronoi', 'Lightning Ridge N1 Potch', 'Wyman JCGT Eq.2 XYZ', 'Akoya Nacre 360nm Aragonite'],
    desc: 'Ánh lửa Rolling Flash của Black Opal Lightning Ridge (Potch N1 #0D0F14): 3 tầng miền tinh thể Voronoi 3D khúc xạ bên dưới vòm cabochon n=1.45 (F₀=3.37%), cầu silica 185–292nm chỉ lóe sáng khi vector nửa nội bộ Ht khớp pháp tuyến mặt (111); kèm chế độ Xà cừ Akoya (aragonite 360nm, n=1.685, conchiolin 25nm) với ánh orient hồng-lục pastel.',
    pitfall: 'Tránh lỗi "Opal đèn disco" làm mọi ô Voronoi sáng đồng loạt thiếu cổng chọn lọc góc Bragg, và không đặt metalness=1.0 cho Xà cừ (sẽ biến ngọc trai thành kim loại anodized).',
    palette: ['#0D0F14', '#FF2A26', '#00E676', '#1E5BFF', '#EFECE6'],
    recipe: `// 3D Refracted Internal Half-Vector Ht + FCC (111) Bragg-Snell + JCGT Eq.2
vec3 Ht = normalize(-refract(-V, N, 1.0/1.45) - refract(-L, N, 1.0/1.45));
float lambdaBragg = 2.0 * 1.45 * (0.81649658 * sphereD) * clamp(dot(Vt, Ht), 0.0, 1.0);`
  },
  {
    id: 'kineticsand',
    num: 45,
    title: 'Kinetic Sand & Dune Ripples (EON JCGT 2025 · Deliot–Belcour Glint)',
    cat: 'webgpu',
    genre: 'Desert Exploration / Journey-like / Physics Sandbox',
    upgraded: true,
    upgradeNote: 'Nâng cấp Nghiên cứu 2026: Khuếch tán bảo toàn năng lượng EON (2025) + sóng lệch sin(p - 0.52·sin(p)) 14.5°/33° + Glint Nhị thức Deliot–Belcour (2023)',
    keywords: ['EON Rough Diffuse JCGT 2025', 'Deliot-Belcour 2023 Glint BRDF', 'Aeolian 14.5/33 deg Repose', 'Quartz F0=0.0458'],
    desc: 'Chuẩn nghiên cứu 2023–2025 cho cát thạch anh (n=1.5442, F₀=4.58%): hàm sóng bất đối xứng sin(phase - 0.52·sin(phase)) dựng đúng sườn đón gió 14.5° và sườn đổ 33° (đảo nắng trái/phải để kiểm chứng), khuếch tán bảo toàn năng lượng EON (đạt chuẩn white-furnace ở r=0.88) và Glint nhị thức Gated-Gaussian 2 tầng LOD lọc theo dFdx/dFdy.',
    pitfall: 'Tránh sóng sin đối xứng kiểu mái tôn, tránh khuếch tán Lambert bóng nhựa hay QON mất sáng, và tuyệt đối không rắc nhiễu trắng màn hình không hội tụ theo vết chiếu pixel.',
    palette: ['#2B2A29', '#A67B4E', '#D6B180', '#EAE4D7', '#FFF5DC'],
    recipe: `// EON Multi-Scattering (Portsmouth 2025) + Skewed Ripple + Binomial Gated-Gaussian Glint
float h = sin(phase - 0.52 * sin(phase)); // 14.5 deg windward / 33 deg leeward
vec3 fMulti = rhoMS * INV_PI * ((1.0 - EF_i) * (1.0 - EF_o)) / max(1e-4, 1.0 - avgEF);`
  },
  {
    id: 'ukiyoe',
    num: 46,
    title: 'Japanese Woodblock Print — Mokuhanga (Beer–Lambert · Kento · Edo)',
    cat: 'webgpu',
    genre: 'Samurai Action / Strategy / Narrative Painting',
    upgraded: true,
    upgradeNote: 'Nâng cấp Nghiên cứu 2026: Chồng mực trừ Beer–Lambert chuẩn trình tự Edo (Vàng→Đỏ→Xanh→Sumi) + Kento độc lập từng bản + giấy Kozo #F2EBDB',
    keywords: ['Beer-Lambert Subtractive Glaze', 'Independent Kento Registration', 'Yamazakura Mokume & Baren-suji', 'Edo Nishiki-e Bero-ai'],
    desc: 'Quy trình in mộc bản nước Mokuhanga chuẩn xưởng Edo: chồng màu trừ exp(-k·d) từ nhạt tới đậm (vàng nghệ Ukon-iro #E69B3A chồng xanh Phổ Bero-ai #003171 tự sinh sắc lục cổ điển) trên sợi dâu tằm Kozo Washi #F2EBDB, vân gỗ anh đào Yamazakura, vòng chà Baren-suji, chuyển ẩm Ichimonji-bokashi và lệch khớp Kento độc lập quanh bản nét Sumi #27221F đứng yên.',
    pitfall: 'Không dùng chấm lưới halftone phương Tây, không dùng quang sai RGB làm viền màu dính quanh nét mực Sumi (Kento chỉ dịch từng bản màu iroban) và không dùng alpha-blend đục bệt.',
    palette: ['#F2EBDB', '#27221F', '#003171', '#EA504E', '#E69B3A'],
    recipe: `// Beer-Lambert Subtractive Water-Pigment Glaze on Kozo Washi (Light -> Dark -> Sumiban)
vec3 k = -log(max(pigmentLinear, vec3(0.015)));
vec3 outCol = paperLinear * exp(-k * clamp(cov * mokumeMod * barenMod * fiberMod, 0.0, 1.0));`
  },
  {
    id: 'glacialice',
    num: 47,
    title: 'Deep Glacial Ice & 6-Fold Dendritic Frost (Warren–Brandt · 6-Layer Snell)',
    cat: 'webgpu',
    genre: 'Arctic Survival / Atmospheric Puzzle / Environmental Art',
    upgraded: true,
    upgradeNote: 'Nâng cấp Nghiên cứu 2026: Hấp thụ O–H Warren & Brandt 2008 (0.25, 0.05, 0.005 m⁻¹) + 6 tầng Snell n=1.309 + Tinh thể sương giá gập cực 60°',
    keywords: ['Warren & Brandt 2008 Ice Absorption', '6-Layer Snell Parallax n=1.309', '6-Fold 60-deg Dendritic Frost', 'Barre-Brisebois Ice SSS'],
    desc: 'Quang học băng hà cổ đại chuẩn phòng thí nghiệm (Ice Ih n=1.309, F₀=1.79%, TIR=49.8°): 6 tầng thị sai khúc xạ Snell kết hợp hệ số hấp thụ O–H Warren & Brandt 2008 (vết nứt tầng 1 trắng trong #F1FCFF chuyển dần sang cô-ban #13A3F4 → #095FC2 ở tầng sâu), bọt khí kéo dài theo dòng chảy và lớp sương giá lục giác 6 nhánh gập cực 60° cắt đứt vệt sáng gương (roughness 0.045 → 0.68).',
    pitfall: 'Không tô băng xanh neon trên lớp mặt (băng mỏng phải trắng trong, màu xanh chỉ đến từ hấp thụ đỏ theo độ sâu), không bỏ qua khúc xạ Snell và không dùng mây Perlin giả tinh thể sương giá 60°.',
    palette: ['#F1FCFF', '#92E4FC', '#51CCF9', '#13A3F4', '#095FC2'],
    recipe: `// Warren & Brandt (2008) Beer-Lambert + 6-Layer Snell Parallax + 60-deg Polar Fold Frost
const vec3 ALPHA_ICE = vec3(0.25, 0.05, 0.005); // m^-1 at 650, 550, 450nm
float sector = mod(atan(p.y, p.x) + PI/6.0, PI/3.0) - PI/6.0; // Ice Ih 6-fold symmetry`
  },
  {
    id: 'damascus',
    num: 48,
    title: 'Anisotropic Brushed Metal, Guilloché & Damascus 15N20/1095',
    cat: 'webgpu',
    genre: 'Luxury Horology UI / Sci-Fi Craft / RPG Forging',
    upgraded: true,
    upgradeNote: 'Wave 6 Nghiên cứu 2026: Anisotropic GGX + Heitz Smith + Conductor Fresnel (SS316/Au/Ni) + Thép Damascus 15N20/1095 khắc axit FeCl₃',
    keywords: ['Anisotropic GGX Heitz 2014', 'Rose-Engine Guilloche', 'Damascus 15N20/1095 FeCl3', 'Geometric Specular AA T=0.10'],
    desc: 'Phản xạ dị hướng chuẩn glTF KHR_materials_anisotropy kết hợp chiết suất phức Johnson & Christy: chế độ mặt số đồng hồ phay tròn SS316 + khắc máy tiện hoa hồng Guilloché vàng hồng 18k 5N (#FDE1AA) sinh vệt sáng cánh bướm xoay theo đèn, và chế độ thép Damascus 15N20/1095 nổi gờ niken bạc trên thung lũng oxit sắt tối kèm Specular AA T=0.10.',
    pitfall: 'Tuyệt đối không tô gradient xám hình quạt tĩnh giả kim loại phay tròn (vệt cánh bướm phải xoay theo hướng nguồn sáng thật) và không dùng sóng đen-trắng phẳng thiếu gờ khắc axit trên thép Damascus.',
    palette: ['#121418', '#525864', '#B8C0CC', '#FDE1AA', '#D99B52'],
    recipe: `// Heitz (2014) Anisotropic GGX + Domain-Warped 15N20/1095 Stratification + Specular AA T=0.10
float strata = sin((q.y + w1 * 0.92 + w2 * 0.42) * 26.0);
float m_ni = smoothstep(-0.18, 0.18, strata); // 15N20 bright metalness=1.0 vs 1095 oxide=0.42`
  },
  {
    id: 'amberresin',
    num: 49,
    title: 'Volumetric Baltic Amber, Fossil Inclusion & Sun-Spangle Crazing',
    cat: 'webgpu',
    genre: 'Archaeology / Alchemy Relic / Atmospheric Mystery',
    upgraded: true,
    upgradeNote: 'Wave 6 Nghiên cứu 2026: Hổ phách Baltic n=1.54 + 12 tầng Snell Parallax + Beer–Lambert #F8E5A5→#7B0700 + Sun Spangles TIR 40.49° + Đèn UV 475nm',
    keywords: ['Baltic Succinite IOR 1.54', 'Sun Spangles TIR 40.49 deg', 'Beer-Lambert Amber Absorption', 'UV 365nm 475nm Fluorescence'],
    desc: 'Nhựa hóa thạch Baltic (n=1.54, F₀=4.52%, TIR=40.49°): 12 tầng thị sai khúc xạ Snell xuyên qua khối cabochon mật ong (#F8E5A5 ở rìa 1mm → hổ phách #D17603 → đỏ anh đào #7B0700 ở lõi dày), cành dương xỉ hóa thạch lơ lửng, đĩa rạn Sun Spangles phản xạ toàn phần lóe lửa vàng và chế độ soi đèn UV 365nm phát quang xanh lơ 475nm.',
    pitfall: 'Tránh tô khối nhựa cam đục đồng nhất thiếu chuyển sắc Beer–Lambert theo độ dày quang học và thiếu góc nhảy phản xạ toàn phần TIR trên đĩa rạn khí Sun Spangles.',
    palette: ['#2B0B04', '#7B0700', '#D17603', '#F8E5A5', '#24AEA0'],
    recipe: `// Baltic Amber Beer-Lambert + 40.49 deg Air-Crack Sun Spangle TIR
vec3 trans = exp(-vec3(0.072, 0.34, 1.55) * thicknessMm);
float tirJump = 1.0 - smoothstep(0.62, 0.79, abs(dot(-R_in, discN)));`
  },
  {
    id: 'cloisonne',
    num: 50,
    title: 'Cloisonné Enamel / Pháp Lam (Meniscus 23.6° · Paillon Foil)',
    cat: 'webgpu',
    genre: 'Historical RPG / Tarot & Relic Cards / Heritage UI',
    upgraded: true,
    upgradeNote: 'Wave 6 Nghiên cứu 2026: Mặt thoáng lõm mao dẫn 23.6° ôm sát dây vàng/đồng + Hấp thụ khứ hồi 3 oxit (Cô-ban/Ngọc lam/Chu sa) + Lá bạc Paillon',
    keywords: ['Concave Capillary Meniscus 23.6 deg', 'Phap Lam Hue Enamel', 'Paillon Hammered Foil Parallax', 'Round-Trip Beer-Lambert n=1.52'],
    desc: 'Vật liệu kép 1-pass: mạng dây đồng/vàng uốn nổi tách các ô men thủy tinh (n=1.52, F₀=4.26%) có mặt thoáng lõm mao dẫn nghiêng 23.6° ngay chân dây tạo vòng sáng gương đặc trưng, khúc xạ khứ hồi qua 3 hệ oxit chuẩn (Xanh Cô-ban #1365DF, Ngọc lam #1ED1BD, Đỏ Chu sa #D6220E) xuống lớp lá bạc/vàng dập búa Paillon; kèm chế độ Pháp Lam Huế men đục.',
    pitfall: 'Đừng vẽ kính màu 2D phẳng thiếu pháp tuyến mặt khum lõm meniscus dọc chân dây kim loại, thiếu độ nổi vát của dây cloison và thiếu thị sai lá bạc paillon dưới đáy men.',
    palette: ['#1365DF', '#86C5F5', '#1ED1BD', '#D6220E', '#F5CC5C'],
    recipe: `// Concave Capillary Meniscus (23.6 deg at wire wall) + Round-Trip Paillon Glaze
vec3 N_meniscus = normalize(vec3(gradD * (0.44 * exp(-dFromWall * 24.0)), 1.0));
vec3 glazeTrans = exp(-sigmaA * (0.40 + 1.05 * exp(-dFromWall * 18.0)));`
  },
  {
    id: 'einkpos',
    num: 51,
    title: 'E-Ink Carta EPD & Thermal POS Receipt (4-Bit Ghosting · Nail Burn)',
    cat: 'webgpu',
    genre: 'Detective Dossier / Papers-Please / Minimalist Tactile UI',
    upgraded: true,
    upgradeNote: 'Wave 6 Nghiên cứu 2026: Carta 1300 phản xạ lì ~42% + 4-bit vi nang + Bóng ma DU / Chớp GC16 + Giấy in nhiệt POS 203 DPI cào cháy ma sát!',
    keywords: ['E-Ink Carta 1300 4-Bit', 'DU Ghosting & GC16 Waveform', 'Direct Thermal POS 203 DPI', 'Leuco Dye >60C Friction Burn'],
    desc: 'Hai chất liệu hiển thị phản xạ thuần túy: E-Ink Carta 1300 cân bằng giấy #E6E2D8 / mực than #232528 với 16 mức xám vi nang, bấm để lật trang quan sát bóng ma làm tươi từng phần (DU) và bấm GC16 Flash để chớp đảo cực xóa sạch; chuyển sang Giấy In Nhiệt POS 203 DPI có độ bóng Bekk, sọc đầu in nhiệt và kéo chuột nhanh để cào cháy vệt nhiệt ma sát >60°C!',
    pitfall: 'Tuyệt đối không dùng trắng #FFFFFF / đen #000000 phẳng lì của CSS; màn hình điện di chỉ phản xạ ~40% ánh sáng mờ lì và luôn có dấu vết waveform khi chuyển trang.',
    palette: ['#E6E2D8', '#BFBCB5', '#8B8A86', '#575757', '#232528'],
    recipe: `// 4-Bit Microcapsule Quantization + DU Ghosting + POS Thermal Nail-Friction Burn
float q4bit = floor(clamp(curInk + prevInk * u_ghost + capsuleNoise, 0.0, 1.0) * 15.0 + 0.5) / 15.0;
vec3 col = mix(vec3(0.902, 0.886, 0.847), vec3(0.137, 0.145, 0.157), q4bit);`
  },
  {
    id: 'waxseal',
    num: 52,
    title: 'Molten Wax Seal, 600gsm Debossed Letterpress & Hot-Foil Stamping',
    cat: 'webgpu',
    genre: 'Royal Quest Letters / Victorian Mystery / Ceremonial Menu',
    upgraded: true,
    upgradeNote: 'Wave 6 Nghiên cứu 2026: Sáp Shellac n=1.48 độ nhám kép (0.18/0.34) + SSS mép nổi + Giấy cotton 600gsm dập chìm pillowing + Ép kim vàng bẹp xơ',
    keywords: ['Shellac Sealing Wax SSS', '600gsm Cotton Letterpress Pillowing', 'Hot-Foil Stamping 110-130C', 'Dual Roughness Brass Stamp'],
    desc: 'Tổ hợp ấn phẩm nghi lễ 3 tầng vật lý: dấu sáp nóng chảy (n=1.48, đỏ son Venetian #8B1A1A / xanh rừng #1B4332) có gờ tràn bất đối xứng, độ nhám kép (lòng dấu khuôn đồng bóng 0.18 vs gờ tràn satin 0.34) và SSS ửng đỏ ở rìa huy hiệu; đặt trên giấy cotton 600 gsm (#F7F4EC) dập chìm tạo gờ pillowing + mực nén viền và ép kim vàng nóng ép bẹp 85% xơ giấy.',
    pitfall: 'Không dán hình tròn đỏ vector có drop-shadow; dấu sáp thật phải có vòng tràn dày, tán xạ SSS ở gờ mỏng và vùng ép kim phải triệt giảm xơ giấy ngay dưới màng nhôm.',
    palette: ['#F7F4EC', '#8B1A1A', '#1B4332', '#F5C957', '#2A1412'],
    recipe: `// Dual-Roughness Shellac Wax SSS + Hot-Foil Cotton Fiber Flattening (85%)
float fiberAmp = mix(0.18, 0.025, foilMask); // 5-ton heat press flattens cotton rag
float sss = pow(clamp(dot(V, -normalize(L + N_wax * 0.35)), 0.0, 1.0), 3.0) * 0.85;`
  },
  {
    id: 'webgpu-sand',
    num: 53,
    title: 'WebGPU Compute: 32.768 Hạt Cát Động Học (WGSL Compute Pipeline)',
    cat: 'webgpu',
    genre: 'Physics Sandbox / Desert Adventure / Interactive Title',
    upgraded: true,
    upgradeNote: 'Wave 7 WebGPU 2026: Chạy @compute @workgroup_size(64) trực tiếp trên storage buffer GPU 32.768 hạt thạch anh (tự động fallback khi trình duyệt tắt WebGPU)',
    keywords: ['WebGPU WGSL Compute Shader', 'Storage Buffer 32K Particles', 'Instanced Microfacet Glint', 'Workgroup Size 64'],
    desc: 'Mô phỏng trực tiếp 32.768 hạt cát thạch anh ngay trên GPU bằng WGSL Compute Shader (@workgroup_size(64)) không qua CPU vòng lặp. Kéo chuột để khuấy đụn cát hoặc chuyển chế độ Xoáy Không Trọng Lực; tự động nhận diện WebGPU phần cứng và chuyển dự phòng mượt khi trình duyệt chưa bật WebGPU.',
    pitfall: 'Không cập nhật hàng chục nghìn hạt bằng vòng lặp CPU rồi đẩy lại buffer mỗi khung hình; để toàn bộ vật lý tích phân nằm trong GPU storage buffer.',
    palette: ['#17130F', '#946E47', '#C8A376', '#E8CE9C', '#FFF5D9'],
    recipe: `@compute @workgroup_size(64)
fn cs_main(@builtin(global_invocation_id) gid: vec3<u32>) {
  var g = grains[gid.x];
  g.vel.y += -0.42 * u.dt; g.pos += g.vel * u.dt;
  grains[gid.x] = g;
}`
  },
  {
    id: 'webgpu-ink',
    num: 54,
    title: 'WebGPU Compute: Loang Mực Thủy Mặc Kubelka–Munk (WGSL Ping-Pong)',
    cat: 'webgpu',
    genre: 'Calligraphy Game / Eastern Ink Adventure / Painting Tool',
    upgraded: true,
    upgradeNote: 'Wave 7 WebGPU 2026: Mô phỏng khuếch tán mao dẫn 256×128 bằng Ping-Pong Storage Buffer trên giấy Washi + Tụ viền đậm (coffee-ring) & hấp thụ trừ sắc Beer–Lambert',
    keywords: ['WebGPU Ping-Pong Compute', 'Capillary Washi Paper Diffusion', 'Kubelka-Munk Subtractive Ink', 'Coffee-Ring Edge Darkening'],
    desc: 'Bàn giấy Washi tương tác thời gian thực: bấm giữ và vẽ trực tiếp bằng Mực Tàu Đen, Xanh Phổ Prussian hoặc Chu Sa Đỏ Son. Compute shader WGSL 8×8 mô phỏng mao dẫn theo thớ giấy, tụ viền mực đậm tại ranh giới ướt–khô và pha màu quang học trừ sắc (không bị đục như alpha blend RGB).',
    pitfall: 'Không trộn màu nước bằng alpha blending RGB tuyến tính vì 2 lớp màu sẽ xỉn bùn; hãy tích lũy mật độ hấp thụ quang học rồi chiếu qua hàm mũ exp(-K * d).',
    palette: ['#F1EBDF', '#22211F', '#1A4B7A', '#C83728', '#B8AB96'],
    recipe: `@compute @workgroup_size(8, 8)
fn cs_diffuse(@builtin(global_invocation_id) gid: vec3<u32>) {
  let lap = (n + s + e + w) * 0.25 - c;
  dstBuf[idx] = c + lap * (0.22 * washiFiber(gid.x, gid.y) * wetness);
}`
  },
  {
    id: 'bento-grid',
    num: 55,
    title: 'Bento Grid SaaS AI (12-Col OKLCH · Squircle · 60fps Spotlight)',
    cat: 'graphic',
    genre: 'SaaS AI / DevTools / Analytics Dashboard / Sci-Fi Menu',
    upgraded: true,
    upgradeNote: 'UI Systems 2026: Lưới 12 cột khép kín [7+5] & [4+3+5] chuẩn WCAG (không dense), hệ màu OKLCH Sáng/Tối, bo góc đồng tâm + corner-shape: squircle & Mouse Spotlight CSS vars',
    keywords: ['Bento Grid 12-Col [7+5]', 'OKLCH 60-30-10 Dark Mode', 'corner-shape: squircle', 'Zero-Rerender Mouse Spotlight'],
    desc: 'Chuẩn mực giao diện SaaS AI (Linear, Raycast, Vercel, Apple): lưới 12 cột bất đối xứng khép kín phân cấp bằng diện tích ô, chứa lát cắt UI sản phẩm thật (Agent Trace, Smart Router, P99 Sparkline, PII Redact, SDK). Bấm Light/Dark để kiểm tra độ nâng tầng OKLCH không dùng #000/#FFF, bấm ⌘K Route và rê chuột để xem đèn Spotlight 60fps chạy hoàn toàn bằng CSS variables.',
    pitfall: 'Tuyệt đối không dùng grid-auto-flow: dense (phá vỡ thứ tự Tab WCAG 2.2), không dán icon/ảnh stock vô nghĩa vào ô, và không dùng nền #000 chữ #FFF gây quầng sáng halation.',
    palette: ['#09090B', '#141417', '#6366F1', '#22D3EE', '#F4F4F5'],
    recipe: `/* Bo góc đồng tâm + nâng cấp Squircle + 60fps Mouse Spotlight */
.bento-cell {
  --r: 14px; border-radius: var(--r);
  border: 1px solid oklch(1 0 0 / 0.08);
  box-shadow: inset 0 1px 0 oklch(1 0 0 / 0.06);
  background: radial-gradient(240px circle at var(--mx) var(--my), oklch(0.673 0.182 276.9 / 0.16), transparent 65%), #141417;
}
@supports (corner-shape: squircle) { .bento-cell { corner-shape: squircle; } }`
  },
  {
    id: 'neobrutalism',
    num: 56,
    title: 'Neo-Brutalism / Pop-Art Print (Hard 0-Blur Shadow · 3px Ink)',
    cat: 'graphic',
    genre: 'Indie Creator / Arcade Menu / Zine / Pop-Art Game UI',
    upgraded: true,
    upgradeNote: 'UI Systems 2026: Đối trọng chống SaaS bóng bẩy — nền giấy kem #FFFDF5, viền mực 3px #0B0B0B, bóng cứng blur=0 khớp hành trình bấm + nhãn dán xoay góc',
    keywords: ['Neubrutalism Gumroad UI', 'Hard Offset Shadow 0-Blur', 'Pop-Art Print Contrast', 'Mechanical Press Travel'],
    desc: 'Ngôn ngữ chống lại vẻ bóng bẩy rập khuôn của AI SaaS: nền giấy kem ấm #FFFDF5 phối mảng màu bão hòa cao (#FFD23F, #FF6B6B, #74B9FF), viền đen 3px sắc lẹm và bóng cứng dịch góc 4px 4px 0 #0B0B0B (blur = 0). Bấm nút CTA để cảm nhận hành trình lún +3px khớp độ dày bóng, đổi bán kính 0px/6px/10px và đổi màu giấy ngay trực tiếp.',
    pitfall: 'Đừng thêm blur mờ vào bóng đổ hoặc dùng độ dày viền mảnh 1px xám nhạt — sức nặng thị giác của Neo-Brutalism nằm ở độ tương phản mực in tuyệt đối và khoảng nghỉ thoáng.',
    palette: ['#FFFDF5', '#0B0B0B', '#FFD23F', '#FF6B6B', '#74B9FF'],
    recipe: `/* Neo-Brutalism: Viền mực dày + Bóng cứng 0-blur + Hành trình lún khớp bóng */
.nb-btn {
  border: 3px solid #0B0B0B;
  box-shadow: 4px 4px 0 0 #0B0B0B;
  transition: transform 90ms ease-out, box-shadow 90ms ease-out;
}
.nb-btn:active { transform: translate(3px, 3px); box-shadow: 1px 1px 0 0 #0B0B0B; }`
  },
  {
    id: 'lacquer-inlay',
    num: 57,
    title: 'Sơn Mài Khảm Trai Việt Nam (Laccol n=1.54 · Cánh Gián · Xà Cừ · Vỏ Trứng)',
    cat: 'webgpu',
    genre: 'Vietnamese Heritage RPG / Folklore Card / Museum Showcase',
    upgraded: true,
    upgradeNote: 'Wave 8 Nghiên cứu 2026: Lớp phủ bóng Laccol n=1.54 phẳng liên tục (SpecAA) + Sơn cánh gián Beer-Lambert khứ hồi + Xà cừ Haliotis Belcour-Barla + Vỏ trứng vịt Voronoi 2 cấp',
    keywords: ['Vietnamese Laccol n=1.54', 'Son Canh Gian Beer-Lambert', 'Belcour-Barla Haliotis Nacre', '2-Level Duck Eggshell Voronoi'],
    desc: 'Kỹ nghệ mài lộ tầng truyền thống Việt Nam trong 1-pass GPU 60fps: 4 miền chất liệu (Sơn Then sâu, Vàng quỳ dưới Sơn Cánh Gián dày 32–220 µm chuyển vàng mật sang nâu đỏ góc nghiêng, Xà cừ Haliotis giao thoa Airy Belcour-Barla đứt đoạn theo ô cắt và Vỏ trứng vịt Voronoi 2 cấp độ nướng chuyển tông) cùng nằm gọn dưới một mặt phủ clearcoat Laccol phẳng hoàn toàn liền mạch.',
    pitfall: 'Tránh dập nổi giả (false emboss) lên mảnh vỏ trứng/xà cừ vì sơn mài thật được mài nước phẳng tuyệt đối; không dùng cầu vồng UV trơn hay đen bệt #000 thiếu phản xạ F₀ = 4.52%.',
    palette: ['#0D0B0A', '#F0BF64', '#BD5A08', '#26B8A8', '#EFECE2'],
    recipe: `// Unified Flat Laccol Clearcoat (n=1.54) + Round-Trip Beer-Lambert Son Canh Gian
float rtPath = cgThick_mm * (1.0 / cosTv + 1.0 / cosTl);
vec3 beerCG = exp(-vec3(2.2, 6.8, 16.5) * rtPath); // 30um #F0BF64 -> 250um #9B2D00`
  },
  {
    id: 'atomic-pcb',
    num: 58,
    title: 'Nhựa Polycarbonate Đục Hạt & Bo Mạch FR-4 PCB (n=1.5848 · Abbe 27.86)',
    cat: 'webgpu',
    genre: 'Retro Handheld Hardware / Cyberpunk Gadget / Diegetic Tech UI',
    upgraded: true,
    upgradeNote: 'Wave 8 Nghiên cứu 2026: Khúc xạ Snell n=1.5848 + Tán sắc Abbe Vd=27.86 + Làm mờ giải tích tỷ lệ độ sâu z + Gân 4.5mm Beer-Lambert & Mạch đồng 45° FR-4',
    keywords: ['Atomic Purple Polycarbonate', 'Snell Multi-Layer PCB Parallax', 'Depth-Scaled Analytic SDF Blur', 'Abbe Vd=27.86 Dispersion'],
    desc: 'Vỏ máy cầm tay trong mờ kinh điển (Atomic Purple, Bondi Blue, Glacier Clear) với phun hạt khuôn SPI D-1/D-2: di chuột để nghiêng góc nhìn quan sát thị sai khúc xạ 3 tầng (gân gia cường 4.5mm đậm màu & trụ ren đồng thau sắc nét áp sát mặt trong → chip IC QFP đen mờ tầng giữa → bo mạch sợi thủy tinh FR-4 đi dây vát 45° & lỗ via vàng ENIG nhòe dần theo độ sâu kèm tán sắc Abbe).',
    pitfall: 'Tuyệt đối không dùng alpha blend 50% phẳng hoặc làm mờ đồng nhất toàn khung; gân gia cường sát mặt vỏ phải sắc nét và đậm màu hơn 35–45% so với thành vỏ 2.0mm.',
    palette: ['#B07EDD', '#6C30B9', '#154A28', '#DAB04C', '#1E2024'],
    recipe: `// Exact Snell Multi-Layer Offset (n=1.5848) + Depth-Scaled Analytic Blur
vec3 R_ts = refract(-V_ts, N_micro, 1.0 / 1.5848);
vec2 uvLayer = p + (R_ts.xy / max(-R_ts.z, 0.25)) * depthZ;`
  },
  {
    id: 'intaglio',
    num: 59,
    title: 'Khắc Đồng Bản Đồ Cổ & Tiền Giấy Intaglio (L₂ Analytic TAM · Mực Nổi)',
    cat: 'webgpu',
    genre: 'Historical Strategy Map / Detective Finance / Victorian Adventure',
    upgraded: true,
    upgradeNote: 'Wave 8 Nghiên cứu 2026: Tích phân hộp giải tích chuẩn L₂ triệt tiêu moiré & lỗi mờ chéo 45° của fwidth + TAM lồng nhau 3 tầng (+38°/-34°) + Platemark & Sống mực nổi 20–70 µm',
    keywords: ['Copperplate Intaglio Engraving', 'Isotropic L2 Analytic Hatching', 'Nested Tonal Art Maps', 'Platemark & Raised Oil Ink'],
    desc: 'Kỹ thuật in lõm khắc đồng (Intaglio) chuẩn bảo tàng và tiền giấy bảo mật: toàn bộ sắc độ dựng bằng 3 tầng nét mũi burin lồng nhau (0°, +38°, -34°) khử moiré giải tích bằng chuẩn L₂ đẳng hướng, nằm trong khung lún platemark có lớp mực chà tay plate tone ấm. Di đèn chiếu nghiêng 12° để thấy sống mực dầu nổi 20–70 µm bắt ánh bán bóng nổi bật trên nền giấy cotton nhám lì Oren-Nayar.',
    pitfall: 'Không dùng step(sin) gây moiré hay fwidth() chuẩn L₁ làm mờ nhạt nét chéo 45°; mực in lõm thật luôn đứng gồ thành sống nổi có sheen chứ không ngấm phẳng vào giấy.',
    palette: ['#EDE2CA', '#DDD0B4', '#231E1A', '#1C3326', '#152E47'],
    recipe: `// Isotropic L2 Box-Filtered Periodic Burin Stroke (Zero Moire, Zero 45-deg Fade)
float fw = max(length(vec2(dFdx(phase), dFdy(phase))), 1e-4);
float i0 = w * floor(p0) + min(fract(p0), w), i1 = w * floor(p1) + min(fract(p1), w);
float cov = clamp((i1 - i0) / fw, 0.0, 1.0);`
  },
  {
    id: 'xray-p20',
    num: 60,
    title: 'Phim X-Quang Xanh Lam Bạc & Fluoroscopy P20 (Beer-Lambert SDF · 60 keV)',
    cat: 'webgpu',
    genre: 'Medical Mystery / Sci-Fi Bio-Scanner / Horror Diagnostic UI',
    upgraded: true,
    upgradeNote: 'Wave 8 Nghiên cứu 2026: Raymarching thể tích Beer-Lambert 44 bước qua 2 ống xương vỏ rỗng bắt chéo (NIST 60 keV) + Nhiễu lượng tử Poisson phụ thuộc liều + Đường cong H&D / P20 550nm',
    keywords: ['Beer-Lambert Volumetric X-Ray', 'Hollow Cortical Bone M-Profile', 'Poisson Quantum Mottle', 'P20 550nm Fluoroscopy'],
    desc: 'Chiếu truyền qua thể tích X-Quang thực thụ theo bảng suy giảm NIST 60 keV (xương vỏ μ=0.6044, mô mềm μ=0.2171 cm⁻¹): di chuột xoay cặp xương ống rỗng bắt chéo để thấy hai thành vỏ tiếp tuyến sáng rực (đồ thị chữ M), độ cản tia cộng dồn τ₁+τ₂ ngay tại điểm giao xương, nhiễu lượng tử Poisson mạnh hơn sau vùng xương dày, cùng 3 chế độ Phim Xanh Lam Bạc H&D, Màn P20 550nm (#A1FF00) và C-Arm DICOM.',
    pitfall: 'Không giả lập X-Quang bằng Fresnel bề mặt (1-N·V)^3 viền cyan neon vì mất cộng dồn độ sâu quang học khi xương chồng lớp và sai quy luật nhiễu Poisson 1/√N.',
    palette: ['#070C12', '#2A4054', '#CBE2F8', '#A1FF00', '#1A3104'],
    recipe: `// Volumetric Beer-Lambert Integration + Signal-Dependent Poisson Quantum Mottle
float trans = exp(-opticalDepth);
float noisyTrans = max(1e-4, trans + sqrt(max(trans, 1e-4) / doseN0) * gaussianNoise);`
  },
  {
    id: 'shousugiban',
    num: 61,
    title: 'Gỗ Đốt Nhật Bản Shou Sugi Ban / Yakisugi & Than Hồng Planck (AgX HDR)',
    cat: 'webgpu',
    genre: 'Samurai Dark Fantasy / Cozy Fireplace / Tactile Architectural UI',
    upgraded: true,
    upgradeNote: 'Wave 8 Nghiên cứu 2026: Vảy than cá sấu 4:1 dọc thớ + Conductor Fresnel Graphit (n=2.77, k=1.54) ánh bạc >65° + Gỗ tuyết tùng chải Aniso GGX + Than hồng Planck 900–1600K AgX',
    keywords: ['Shou Sugi Ban Yakisugi 4:1', 'Graphite Conductor Fresnel n=2.77', 'Planck Blackbody 900-1600K', 'AgX Highlight Tone Mapping'],
    desc: 'Ván gỗ tuyết tùng đốt lửa Nhật Bản (Cryptomeria japonica): vảy than cá sấu kéo dài 4:1 dọc thớ theo vòng năm, áp dụng Fresnel dẫn điện Graphit (Djurišić & Li 1999) kết hợp bẫy sáng vi xốp (đen sâu nhìn thẳng, bật ánh bạc chì lạnh khi nghiêng >65°), khe gỗ chải dây đồng phản xạ dị hướng Anisotropic GGX và than hồng vật đen Planck (900–1600 K) phập phồng theo gió sâu trong đáy khe qua bộ nén AgX không ngả vàng gắt.',
    pitfall: 'Không dùng Voronoi 1:1 giống đất bùn nứt hay PBR điện môi F₀=4% mất ánh bạc góc nghiêng; tuyệt đối không để lửa tràn đỉnh vảy hay ngả vàng chanh #FFFF00.',
    palette: ['#151413', '#6F7682', '#5C341A', '#FF4D00', '#FF7300'],
    recipe: `// Planck Blackbody Micro-Ember (1400K=1.0) + Graphite Grazing Fresnel (n=2.7712, k=1.5391)
float relLum = exp(24380.0 * (1.0 / 1400.0 - 1.0 / tempK));
vec3 col = agxToneMap(litSurface + chrom * relLum * deepCrack);`
  },
  {
    id: 'dongho-diep',
    num: 62,
    title: 'Giấy Dó Phủ Điệp Đông Hồ & Khắc Gỗ Dân Gian (EON · CaCO₃ Glint)',
    cat: 'webgpu',
    genre: 'Vietnamese Folklore Card / Strategy Map / Cultural Narrative',
    upgraded: true,
    upgradeNote: 'Wave 9 Nghiên cứu 2026: Khuếch tán EON r=0.88 bảo toàn năng lượng + Pháp tuyến chổi lá thông + Micro-Flake vảy điệp CaCO₃ F₀=5.05% (inkAtten 0.15 trên mực đen) + Bản khắc gỗ lệch khớp',
    keywords: ['Dong Ho Woodblock Print', 'Giay Do Rhamnoneuron', 'EON Diffuse Roughness 0.88', 'Stochastic CaCO3 Micro-Flake'],
    desc: 'Chất liệu tranh dân gian Đông Hồ trong 1-pass 60fps: giấy Dó thủ công khuếch tán nhám EON (r=0.88) quét hồ điệp bằng chổi lá thông tạo sọc định hướng và ánh lấp lánh vảy sò điệp CaCO₃ rời rạc chuyển mượt sang GGX theo khoảng cách. Bảng màu tự nhiên sỏi son (#A63426), hoa hòe (#D9A426), chàm/rỉ đồng (#2C6B57), gỗ mít (#C86A28) và bản nét than lá tre (#211E1B) đè sau cùng làm tắt 85% glint.',
    pitfall: 'Không dùng nền trắng bệt #FFFFFF hay đỏ cờ #FF0000, và tuyệt đối không để hạt kim tuyến lấp lánh phủ lên nét mực đen than lá tre.',
    palette: ['#F0EAD8', '#A63426', '#D9A426', '#2C6B57', '#211E1B'],
    recipe: `// EON Energy-Preserving Oren-Nayar + Stochastic Scallop Micro-Flake Glint (F0 = 5.05%)
vec3 diff = evalEONDiffuseLit(albedo, 0.88, N, V, L) * lightCol;
float inkAtten = 1.0 - 0.85 * blackMask; // Charcoal key line suppresses shell glints`
  },
  {
    id: 'labradorite',
    num: 63,
    title: 'Đá Quý Quang Sắc Labradorite & Đá Mắt Hổ (Bøggild Bragg · Chatoyancy)',
    cat: 'webgpu',
    genre: 'Alchemy / Jewelry Inventory / Fantasy Relic Inspection',
    upgraded: true,
    upgradeNote: 'Wave 9 Nghiên cứu 2026: Khúc xạ Snell 2 lượt qua vỏ cabochon n=1.563/1.544 + Giao thoa Bragg phiến Bøggild (3-tap Wyman CIE) + Dải Chatoyancy Đá Mắt Hổ vuông góc bó sợi',
    keywords: ['Labradorite Boggild Bragg', 'Spectrolite 193nm', 'Tigers Eye Chatoyancy', 'Snell Cabochon Dual BRDF'],
    desc: 'Mô hình đá quý BRDF kép trong 1-pass: (A) Labradorite / Spectrolite với phiến Bøggild (d=160–193 nm) dịch xanh đúng vật lý Bragg khi nghiêng góc và đứt sắc tại rãnh cát khai trên nền feldspar tối; (B) Đá Mắt Hổ / Mắt Diều Hâu tạo dải ánh sáng mảnh chatoyancy trượt vuông góc bó sợi goethite/crocidolite tách rời hoàn toàn khỏi highlight trắng của vỏ thạch anh.',
    pitfall: 'Không dán gradient cầu vồng vào albedo hay bật metallic=1 (mất highlight trắng điện môi F₀=4.8%), và không xoay dải sáng Mắt Hổ chạy song song thay vì vuông góc phương sợi.',
    palette: ['#282828', '#00FFBC', '#FF5800', '#D49B4B', '#24435C'],
    recipe: `// Snell Refracted Half-Vector + Boggild Bragg (Blue-Shift) & Perpendicular Chatoyancy
float lamBragg = 2.0 * nHost * dLocalNM * abs(dot(Hi, nLam));
float chatoy = pow(sqrt(max(1.0 - dot(Hi, tLocal) * dot(Hi, tLocal), 0.0)), bandExp);`
  },
  {
    id: 'silk-velvet',
    num: 64,
    title: 'Vải Lụa Tơ Tằm Charmeuse & Nhung Velvet (Aniso GGX · Charlie Sheen)',
    cat: 'webgpu',
    genre: 'Character Costume Look-Dev / Historical RPG / Fashion UI',
    upgraded: true,
    upgradeNote: 'Wave 9 Nghiên cứu 2026: Lụa fibroin tam giác Bombyx mori n=1.5605 (Dual Aniso GGX + Shot Silk chuyển sắc dọc/ngang) & Nhung Velvet Charlie Sheen NDF bù năng lượng lõi tối',
    keywords: ['Shot Silk Charmeuse', 'Bombyx Mori n=1.5605', 'Charlie Sheen NDF', 'Velvet Dark Core Energy Conserving'],
    desc: 'Hai chất liệu dệt cao cấp trên nếp gấp 3D thời gian thực: Lụa Shot Silk Charmeuse mô phỏng tiết diện sợi tam giác bằng 2 lobe Anisotropic GGX (F₀=4.79%) chuyển sắc giữa sợi dọc đỏ thẫm (#8E1B3A) và sợi ngang vàng mật (#D49B4B); chuyển sang Nhung Velvet với Charlie Sheen NDF giữ vùng lõi trực diện tối sâu nhưng bùng viền sheen mượt bảo toàn năng lượng.',
    pitfall: 'Tránh dùng GGX tròn đẳng hướng làm lụa giống nilon PVC, và tránh cộng cứng Fresnel trắng lên viền nhung làm bệt phấn xám mất màu nhuộm.',
    palette: ['#8E1B3A', '#D49B4B', '#EAE3D2', '#3D0814', '#A83254'],
    recipe: `// Charlie Sheen NDF (Estevez & Kulla 2017) + Energy-Conserving Dark Core Scaling
float dCh = (2.0 + 1.0 / alpha) * pow(sqrt(max(1.0 - NoH * NoH, 0.0)), 1.0 / alpha) / (2.0 * PI);
float diffScale = clamp(1.0 - sheenMax * eSheen, 0.05, 1.0);`
  },
  {
    id: 'raku-luster',
    num: 65,
    title: 'Gốm Men Raku Nhật Bản & Ánh Kim Đồng Khử (6-Tap Complex Airy Cu₂O/Cu)',
    cat: 'webgpu',
    genre: 'Tea Ceremony Sim / Japanese Craft / Collectible Pottery',
    upgraded: true,
    upgradeNote: 'Wave 9 Nghiên cứu 2026: Tách 4 miền vật lý — Đất sét carbon hóa Y_lin<3% + Rạn crazing hút muội + Bọt khí pinhole SpecAA T=0.1 + Giao thoa 6-tap Airy phức Cu₂O trên nền Cu',
    keywords: ['Japanese Raku Pottery', 'Copper Reduction Luster', 'Complex Airy Cu2O on Cu', 'Thermal Shock Crazing'],
    desc: 'Bình gốm trà đạo Raku sốc nhiệt và khử oxy trong thùng mùn cưa: chân gốm đất mộc carbon hóa đen lì (#282828, Y_lin=2.1%), mạng rạn crazing Voronoi hút muội đen (#121110), lỗ bọt khí pinhole bắt sáng vành lọc Specular AA (T=0.1), và lớp ánh kim đồng khử tính giải tích bằng 6 mẫu giao thoa phức Airy (Cu₂O trên nền đồng n+ik) dưới lớp men trong n=1.52.',
    pitfall: 'Không dùng đất sét xám sáng hoặc dán cầu vồng cos(uv) tĩnh lên diffuse; ánh kim Raku thật phụ thuộc góc VoH và phải tắt hoàn toàn trong khe rạn muội.',
    palette: ['#282828', '#121110', '#C86838', '#1A76B5', '#E4DFD4'],
    recipe: `// 6-Tap Complex Airy Thin-Film Interference (Cu2O n=2.75 on Complex Cu n+ik)
vec2 rs = cDiv(vec2(r12s, 0.0) + cMul(r23s, e), vec2(1.0, 0.0) + r12s * cMul(r23s, e));
float R = 0.5 * (dot(rs, rs) + dot(rp, rp));`
  },
  {
    id: 'vfd-505nm',
    num: 66,
    title: 'Màn Hình Huỳnh Quang Chân Không VFD Xanh Ngọc (ZnO:Zn 505 nm · 3 Tầng)',
    cat: 'webgpu',
    genre: 'Retro Hi-Fi Audio / 1980s Cockpit / Cyberpunk Instrument HUD',
    upgraded: true,
    upgradeNote: 'Wave 9 Nghiên cứu 2026: 3 tầng thị sai qua kính n=1.52 + Bóng ma phản xạ kép 2d·tanθₜ + Bộ lọc tương phản 1/T + Dây đốt Vonfram 1000K + Lưới tổ ong chống moiré & AgX Bloom',
    keywords: ['Vacuum Fluorescent Display VFD', 'Futaba ZnO:Zn 505nm', 'Double Internal Glass Ghost', 'Tungsten Cathode Filament 1000K'],
    desc: 'Ống hiển thị huỳnh quang chân không VFD 3 tầng (Futaba 1980s): tấm kính lọc xanh lục-xám n=1.52 tăng tương phản 1/T kèm bóng ma phản xạ nội kép dịch theo góc nghiêng, 2 sợi đốt cathode vonfram phát đỏ cam mờ 1000 K (#FF3000) phía trước lưới tổ ong thép (tự pha về độ mở 0.76 chống moiré), và thanh VU meter 14 đoạn ZnO:Zn đỉnh 505 nm (#00FFC7) qua bloom HDR tuyến tính + AgX.',
    pitfall: 'Không tô xanh lá #00FF00 phẳng lì trên 1 mặt UV hay chạy bloom sau tone mapping; sắc ZnO:Zn thực là xanh ngọc 505 nm (#00FFC7) và độ trễ VU đến từ mạch giữ đỉnh RC chứ không phải tàn dư phosphor (1–10 µs).',
    palette: ['#070B0C', '#00FFC7', '#38FFD8', '#FF3000', '#FF5800'],
    recipe: `// 3-Layer VFD Optical Stack (T^2 Ambient vs T^1 Emissive + Glass Ghost + AgX HDR)
vec2 uvGhost = uvAnode + stepPerDepth * (2.0 * glassThickUV);
vec3 hdr = envRefl * Fglass + T2 * unlit + T1 * (gridOpen * (anode + ghost * gGain) + bloom + filHDR);`
  }
];


