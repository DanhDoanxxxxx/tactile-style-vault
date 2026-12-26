# Đề Cương Nghiên Cứu Chuyên Sâu Wave 8 — 5 Chất Liệu Vật Lý & Quang Học Độc Bản (WebGPU / WGSL 60fps · 2026)

> **Mục tiêu:** Dùng làm prompt nghiên cứu sâu (Deep Research) để thu thập thông số quang học đo đạc thực tế (IOR, độ dày lớp màng nanomet, hệ số hấp thụ Beer–Lambert, phân bố vi bề mặt BRDF, bảng màu HEX chuẩn vật liệu và bẫy "AI Slop") trước khi lập trình 5 GPU shaders **Wave 8 (`#55–#59`)** vào **Tactile Style Vault**.

---

## 1. Sơn Mài Khảm Trai Việt Nam (Vietnamese Urushi Lacquerware, Eggshell Crackle & *Haliotis* Mother-of-Pearl)
- **Bản chất vật lý cần nghiên cứu:**
  - Lớp sơn cánh gián / sơn then tự nhiên từ nhựa cây sơn (*Toxicodendron succedaneum*): chiết suất bề mặt `n ≈ 1.53–1.55`, độ bóng clearcoat mài nước (`roughness ≈ 0.06–0.12`), độ sâu quang học bán trong suốt của lớp sơn cánh gián phủ trên lá vàng/bạc quỳ.
  - **Khảm vỏ trai / ốc xà cừ (*Haliotis* / *Pinctada*):** Cấu trúc tấm tinh thể aragonite xếp lớp độ dày `250–500 nm` tạo giao thoa màng mỏng đổi màu lục–lam–tím–hồng theo góc nhìn (`2 n d cos(θ) = m λ`), kết hợp vết rạn cắt mảnh thủ công (mosaic mảnh trai) có độ nghiêng pháp tuyến hơi khác nhau giữa từng mảnh.
  - **Khảm vỏ trứng vịt (Eggshell Crackle):** Mạng đa giác Voronoi 2 cấp độ (mảnh lớn vỡ đều + khe rạn đen thấm sơn then lấp đầy giữa các mảnh trứng trắng ngà).
- **Yêu cầu đầu ra:** Phương trình 2-lớp Clearcoat + Thin-Film Interference cho mảnh trai khảm nghiêng pháp tuyến, công thức tạo khe sơn then ăn vào vết rạn vỏ trứng, bảng màu HEX sơn mài truyền thống (Then / Cánh gián / Son thắm / Vỏ trứng / Ốc xà cừ), và lỗi "sơn mài giả AI" (phủ gradient cầu vồng phẳng không có chiều sâu clearcoat và không tách pháp tuyến từng mảnh khảm).

## 2. Nhựa Trong Suốt Đục Hạt & Bo Mạch PCB Bên Trong (Translucent Atomic Purple Polycarbonate + Parallax FR-4 PCB)
- **Bản chất vật lý cần nghiên cứu:**
  - Vỏ nhựa kỹ thuật Polycarbonate / ABS mờ của phần cứng cầm tay thập niên 1990–2000 (Game Boy Color Atomic Purple, iMac G3 Bondi Blue, Playdate Clear): chiết suất `n ≈ 1.58`, bề mặt nhám phun cát vi mô (`matte bead-blasted roughness ≈ 0.35–0.48`) làm tán xạ nhẹ (frosted blur) hình ảnh bên trong tùy theo khoảng cách từ mặt vỏ tới linh kiện.
  - **Thị sai quang học đa tầng (Refracted Multi-Layer Parallax):** Vỏ nhựa ngoài dày `1.8–2.5 mm` có gờ gân gia cường (injection-molding ribs) & trụ ốc đồng thau đúc chìm, bên dưới là tấm **FR-4 PCB** phủ mặt nạ hàn (solder mask xanh lá/tím/đen) lộ đường mạch đồng (copper traces góc `45°` chuẩn EDA), chân hàn thiếc bóng (solder pads) và chip IC nhựa epoxy đen khắc laser.
- **Yêu cầu đầu ra:** Công thức khúc xạ Snell + làm mờ phụ thuộc khoảng cách (depth-dependent frosted blur approximation 1-pass), thuật toán thủ tục vẽ đường mạch đồng góc 45° + via hole + chân IC, bảng màu HEX cho 3 phiên bản (Atomic Purple, Smoke Translucent, Glacier Ice), và bẫy AI-slop (làm vỏ trong suốt như kính sạch không có độ mờ tán xạ độ sâu và mạch điện vẽ ngẫu nhiên sai quy tắc 45°).

## 3. Khắc Đồng Bản Đồ Cổ & Tiền Giấy (Copperplate Intaglio Engraving & Banknote Guilloché Etching)
- **Bản chất vật lý cần nghiên cứu:**
  - Kỹ thuật khắc rãnh bằng mũi dao burin trên bản đồng: độ tối không tạo bằng sắc độ xám mà bằng **bề rộng rãnh mực thay đổi liên tục** (`variable-width hatching`) uốn theo đường cong độ cao địa hình hoặc đường đẳng sáng của vật thể, chồng chéo thành lưới **cross-hatching** tại vùng tối sâu.
  - **Tonal Art Maps (Praun et al. 2001) & Anti-Aliased Procedural Hatching:** Cơ chế triệt tiêu moiré và nhấp nháy khi thu phóng hoặc xoay góc nhìn thời gian thực trên GPU (dùng đạo hàm màn hình `fwidth` / mipmap mức nét).
  - **Dấu vết bản in Intaglio thật:** Tông nền mờ do lau mực chưa sạch tuyệt đối trên bản đồng (`plate tone`), viền hằn khung ép trục lăn (`platemark deboss`) trên giấy bông định lượng cao và hạt mực dầu hơi gồ nhẹ (raised ink relief).
- **Yêu cầu đầu ra:** Công thức shader nét khắc biến thiên bề rộng theo ánh sáng + chống moiré bằng `fwidth`, góc giao lưới cross-hatching chuẩn in khắc cổ điển (`30°–45°`), bảng màu HEX (Sepia / Prussian Engraving / Iron-Gall Ink trên giấy bông cổ), và bẫy AI-slop (dùng bộ lọc edge detect đơn thuần hoặc nét gạch thẳng cứng không uốn theo khối).

## 4. Phim X-Quang & Màn Huỳnh Quang Fluoroscopy (Medical Radiograph & P20 Image Intensifier)
- **Bản chất vật lý cần nghiên cứu:**
  - **Tích phân suy giảm Beer–Lambert theo mật độ mô (`I = I₀ · exp(-∫ μ(x) dx)`):** Vật thể dày đặc (xương, kim loại cấy ghép) hấp thụ tia X mạnh cho vùng sáng trắng (radiopaque), mô mềm cho dải xám mờ bán trong suốt, khí/nền cho đen sâu (radiolucent) — ngược lại với chiếu sáng bề mặt thông thường (đặc biệt độ sáng tăng ở **cạnh tiếp tuyến vỏ xương** nơi tia đi xuyên qua chiều dày vỏ lớn nhất!).
  - **Nhiễu lượng tử photon (Quantum Mottle — Poisson Noise)** đặc trưng của tia X liều thấp (phụ thuộc cường độ tín hiệu thay vì nhiễu Gaussian đều), kết hợp độ mờ hình học tiêu điểm (penumbra blur) và tông phim xanh lam bạc (Blue-Base Radiograph Film) hoặc màn tăng quang huỳnh quang xanh lục P20 (Live Fluoroscopy).
- **Yêu cầu đầu ra:** Công thức tích phân độ dày/vỏ cho SDF 3D thời gian thực (tạo hiệu ứng vỏ xương sáng rực chuẩn X-quang thay vì Fresnel thường!), mô hình nhiễu Poisson lượng tử, bảng màu HEX (Blue-Base X-Ray & Green P20 Fluoroscopy), và bẫy AI-slop (dùng shader Fresnel rim-glow màu xanh dương giả X-quang khiến bên trong vật thể rỗng tuếch không thể hiện cấu trúc mật độ xuyên thấu).

## 5. Gỗ Đốt Nhật Bản *Shou Sugi Ban* (*Yakisugi*) & Than Cháy Đỏ Vi Mô
- **Bản chất vật lý cần nghiên cứu:**
  - Gỗ tuyết tùng (*Cryptomeria japonica*) đốt lửa trực tiếp tạo lớp than nhiệt phân bề mặt nứt thành các **ô vảy cá sấu bất đẳng hướng (anisotropic alligator-skin char cracks)** kéo dài dọc theo thớ gỗ (tỷ lệ chiều dài : rộng `≈ 3:1` đến `5:1`).
  - **Quang học hai miền vật liệu:** Mặt vảy than carbon đen sâu (`albedo ≈ 0.02–0.04`) có ánh phản xạ gương sắc bén trên các cạnh gãy tinh thể graphite (`roughness ≈ 0.25–0.35`, góc nghiêng ánh bạc chì), tương phản với các khe nứt sâu lộ thớ gỗ tuyết tùng nâu ấm chải dây đồng (`brushed cedar grain`) hoặc ánh than hồng âm ỉ phát xạ bức xạ vật đen (blackbody `900K → 1600K`) khi di chuột thổi gió!
- **Yêu cầu đầu ra:** Hàm nhiễu tế bào Voronoi kéo giãn bất đẳng hướng kết hợp vặn xoắn theo vân gỗ (wood-grain domain warping), phân tách pháp tuyến & độ nhám giữa vảy than carbon và khe gỗ/khe than hồng, bảng màu HEX chuẩn vật lý, và bẫy AI-slop (dán texture vết nứt bùn tròn đều nhau thiếu hướng thớ gỗ và thiếu ánh bạc carbon ở góc nhìn nghiêng).

---

## Định dạng Yêu cầu Trả lời cho Báo cáo Deep Research
Với mỗi trong 5 chất liệu trên, hãy trình bày đủ 4 mục chuẩn để chuyển thẳng thành mã nguồn WGSL/GLSL 60fps:
1. **Giải phẫu vật lý & quang học thực tế** (kèm hằng số đo đạc: IOR, độ nhám, độ dày lớp, hệ số hấp thụ/tán xạ).
2. **Công thức toán học & đoạn mã shader cốt lõi (GLSL ES 3.00 / WGSL)** chạy mượt 60fps 1-pass hoặc 2-pass trên trình duyệt.
3. **Bảng tham số & Bảng màu HEX gợi ý** (gồm chế độ vật liệu chuẩn + biến thể nghệ thuật + chế độ so sánh "AI Slop").
4. **Danh sách lỗi "giả lập AI Slop" cần tránh** và tiêu chí kiểm định thị giác (A/B visual test).
