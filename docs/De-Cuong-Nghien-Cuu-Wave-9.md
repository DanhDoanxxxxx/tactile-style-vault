# Đề Cương Nghiên Cứu Chuyên Sâu Wave 9: 5 Chất Liệu Vật Lý, Di Sản & Quang Học Thời Gian Thực (WebGPU / WGSL / GLSL ES 3.00, 60fps)

> **Mục tiêu:** Xây dựng bộ đặc tả giải phẫu vật lý, hằng số đo đạc thực nghiệm, mô hình toán học, mã shader cốt lõi (GLSL ES 3.00 & WGSL 1–2 pass đạt 60fps ≤ 16.6 ms), bảng tham số – bảng màu HEX tuyến tính/sRGB, danh sách lỗi giả lập "AI Slop" và tiêu chí kiểm định thị giác A/B cho **5 chất liệu mới của Wave 9 (`#62`–`#66`)** trong dự án **Tactile Style Vault**.

---

## Yêu cầu chuẩn mực chung cho cả 5 chất liệu
- Tính toán toàn bộ trong **linear HDR** trước tone mapping (ưu tiên AgX khi có phát xạ mạnh như VFD hoặc ánh kim đồng Raku).
- Chống răng cưa phản xạ gương bằng **Geometric Specular AA** (`dFdx`/`dFdy` hoặc `dpdx`/`dpdy` đặt trong uniform control flow).
- Không dùng `pow(số âm)`, không dùng `smoothstep(edgeCao, edgeThấp)` đảo ngược trong GLSL ES 3.00.
- Mỗi chất liệu phải đi kèm ít nhất **2 biến thể nghệ thuật** và **1 chế độ so sánh AI Slop** kèm 3 bài test A/B (Pass/Fail).

---

## Chất Liệu 1 (`#62`): Giấy Dó Phủ Điệp Đông Hồ & Khắc Gỗ Dân Gian Việt Nam
- **Giải phẫu vật lý cần khảo cứu:**
  - Xơ vỏ cây Dó (*Rhamnoneuron balansae*): cấu trúc sợi dài dẻo không tẩy trắng, phân bố mật độ không đều tạo hiệu ứng xuyên sáng nhẹ và bề mặt nhám Oren-Nayar / EON.
  - Lớp **quét điệp** truyền thống: bột vỏ sò điệp nghiền mịn (*Chlamys* / *Placuna*, calcite/aragonite micro-flakes cỡ 10–60 µm) trộn hồ nếp, quét bằng chổi lá thông tạo **vệt chổi định hướng (directional brush streaks)** và hiệu ứng **micro-glint lấp lánh rời rạc** theo góc nhìn.
  - Bảng màu khoáng/thực vật Đông Hồ (đen than lá tre, đỏ sỏi son, vàng hoa hòe, xanh lá chàm/rỉ đồng) in chồng bản gỗ (woodblock overprint) có độ thấm biên mềm và độ lệch khớp thủ công tinh tế.
- **Kỹ thuật shader cần đặc tả:**
  - Thủ tục kết hợp EON rough diffuse + anisotropic brush normal của chổi lá thông + **Stochastic Micro-Flake Glint** (hạt vỏ điệp lấp lánh chuẩn vật lý không nhấp nháy thời gian bằng SpecAA).
  - Kiểm định A/B so với "giấy trắng dán kim tuyến RGB" (AI Slop).

## Chất Liệu 2 (`#63`): Đá Quý Quang Sắc Labradorite (Labradorescence) & Đá Mắt Hổ (Chatoyancy)
- **Giải phẫu vật lý cần khảo cứu:**
  - **Labradorite** (plagioclase feldspar `An50–An70`, chiết suất trung bình `n ≈ 1.56`): cấu trúc phiến xen kẽ **Bøggild intergrowth** (lamellae dày ~100–250 nm) tạo hiện tượng giao thoa định hướng mạnh (**schiller / labradorescence**) bùng sáng xanh lam-lục-vàng kim chỉ trong một nón góc tới hẹp trên nền đá xám tối có vết nứt phân cắt (cleavage planes).
  - **Đá Mắt Hổ (Tiger's Eye)** (thạch anh `n = 1.544` giả hình sợi crocidolite giàu sắt oxit): hàng nghìn sợi song song hình trụ tạo dải sáng mảnh **chatoyancy** (hiệu ứng mắt mèo) trượt vuông góc với phương sợi khi xoay đá hoặc đổi góc đèn.
- **Kỹ thuật shader cần đặc tả:**
  - Mô hình BRDF kép (polished quartz/feldspar dielectric surface + sub-surface oriented Bøggild lamellar interference / anisotropic cylindrical fiber band) chạy 1-pass 60fps.
  - Kiểm định A/B: chuyển động dải sáng chatoyancy vuông góc phương sợi và nón bật/tắt schiller của Labradorite.

## Chất Liệu 3 (`#64`): Vải Lụa Tơ Tằm (Silk Charmeuse) & Nhung Velvet Anisotropic
- **Giải phẫu vật lý cần khảo cứu:**
  - **Lụa Tơ Tằm (*Bombyx mori*):** tiết diện sợi fibroin hình **tam giác bo góc** hoạt động như vi lăng kính (`n ≈ 1.54–1.59`), kết hợp kiểu dệt satin tạo **phản xạ dị hướng kép (dual-lobe anisotropic specular)** có màu highlight trượt sắc ấm/lạnh theo hướng sợi dọc (warp) và sợi ngang (weft).
  - **Nhung Velvet:** hàng triệu sợi đứng vuông góc bề mặt (pile fibers) hấp thụ sâu khi nhìn thẳng (dark core) nhưng bùng lên viền sáng mượt mà mạnh ở góc nhìn lướt (**grazing sheen / retro-reflection**) mô tả bằng **Charlie Sheen NDF** (Estevez & Kulla 2017) hoặc **LTC Sheen** (Zeltner et al. 2022) kết hợp bảo toàn năng lượng albedo.
- **Kỹ thuật shader cần đặc tả:**
  - Mô hình chuyển đổi trực tiếp giữa **Lụa Tơ Tằm Ánh Đổi Màu (Shot Silk / Iridescent Warp-Weft)** và **Nhung Đỏ Đô / Xanh Lục Bảo** kèm nếp gấp 3D thời gian thực.
  - Kiểm định A/B: phân biệt Charlie/LTC Sheen thực với rim-light Fresnel nhựa thông thường (AI Slop).

## Chất Liệu 4 (`#65`): Gốm Men Raku Nhật Bản & Ánh Kim Đồng Khử (Copper Reduction Luster)
- **Giải phẫu vật lý cần khảo cứu:**
  - Quy trình nung **Raku**: lấy gốm nóng đỏ (~900–1000 °C) ra khỏi lò nung thả trực tiếp vào thùng mùn cưa/lá khô để **sốc nhiệt (thermal shock)** và **khử oxy mạnh (post-firing reduction)**.
  - Bốn dấu ấn quang học trên cùng một mặt gốm: (1) Xương đất sét mộc không tráng men thấm khói carbon hóa đen lì (`albedo < 3%`), (2) Mạng **rạn men sốc nhiệt (crazing)** hút muội đen sắc nét, (3) Bọt khí vi mô vỡ (pinholes/cratering) trên men thủy tinh dày, và (4) Màng nano hạt đồng kim loại hoàn nguyên tạo **ánh kim đồng khử cầu vồng (copper reduction luster)** với chiết suất phức `n + ik` biến thiên theo độ khử.
- **Kỹ thuật shader cần đặc tả:**
  - Mô hình 1-pass kết hợp Voronoi crazing thấm carbon + màng giao thoa bán kim loại Cu/Cu₂O (thin-film trên nền dẫn điện) + phân ranh giới gốm mộc đen lì và men bóng.

## Chất Liệu 5 (`#66`): Màn Hình Huỳnh Quang Chân Không VFD Xanh Ngọc (Vacuum Fluorescent Display — ZnO:Zn 505 nm)
- **Giải phẫu vật lý cần khảo cứu:**
  - Cấu trúc ống chân không 3 lớp thực tế của đồng hồ/dàn âm thanh thập niên 1980–1990 (Sony, Technics, Toyota Celica):
    1. **Tấm kính mặt trước dày 1.5–2.0 mm (`n = 1.52`)** nhuộm lọc xanh lục-xám (smoke/teal filter) tạo **bóng phản xạ nội kép (double internal glass reflection)** dịch thị sai theo góc nhìn.
    2. **Sợi đốt cathode tungsten siêu mảnh** chạy ngang trước mặt hiển thị (phát sáng đỏ cam âm ỉ ~950–1050 K ở mức cực mờ, gây bóng mờ nhẹ cắt ngang thanh sáng) và **lưới kim loại tổ ong (control grid mesh)** phủ phía trước anode.
    3. **Các thanh anode 7/14 đoạn & vạch VU meter** phủ bột huỳnh quang **ZnO:Zn** phát phổ rộng đỉnh **505 nm** (xanh ngọc lam rực `#38FFD8` trong HDR, tự động ngả trắng tâm khi bloom) có độ mờ tán xạ vi hạt phosphor và sắc tắt sáng nhanh hơn CRT.
- **Kỹ thuật shader cần đặc tả:**
  - Mô phỏng đồng thời 3 tầng vật lý (kính dày thị sai kép + lưới grid + thanh ZnO:Zn HDR có bloom AgX + sợi đốt tungsten đỏ mờ) + so sánh với chữ LED phẳng màu cyan (AI Slop).
