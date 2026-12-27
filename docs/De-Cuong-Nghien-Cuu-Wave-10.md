# Đề Cương Nghiên Cứu Chuyên Sâu Wave 10: 5 Chất Liệu Quang Học Nâng Cao & Hiệu Ứng Pha Biến Thời Gian Thực (WebGPU / WGSL / GLSL ES 3.00, 60fps)

> **Mục tiêu:** Hoàn thiện bộ đặc tả giải phẫu vật lý, hằng số đo đạc thực nghiệm, công thức toán học, mã shader 1–2 pass đạt 60 fps (`≤ 16.67 ms`) dùng chung đường ống **Linear HDR → EON Diffuse → Geometric Specular AA (`T = 0.10`, uniform control flow) → AgX Tone Mapping → sRGB**, bảng màu HEX tuyến tính/sRGB, danh sách lỗi AI Slop và 3 bài kiểm định A/B cho **5 chất liệu mốc kỷ niệm Wave 10 (`#67`–`#71`)** của **Tactile Style Vault**.

---

## Chất Liệu 1 (`#67`): Tem Bảo An Hologram Nhiễu Xạ Cầu Vồng & Ống Kính Dẫn Sóng Quang Học (Diffractive Rainbow Foil / Kinegram)
- **Giải phẫu vật lý cần khảo cứu:**
  - Cấu trúc **cách tử nhiễu xạ vi mô (micro-diffraction grating)** dập nổi trên màng nhôm hóa hơi dày ~40–60 nm với chu kỳ rãnh `Λ = 0.7–1.4 µm` (700–1,400 đường/mm) phân vùng theo nhiều góc phương vị khác nhau (`θ_g`) trên cùng một con tem hộ chiếu/tiền giấy/thẻ bài bảo an.
  - Phương trình cách tử phản xạ bậc `m = ±1`: `Λ · (sin θᵢ + sin θᵣ) = m · λ`, cho thấy màu sắc chỉ bùng sáng mạnh khi vectơ nửa `H` nằm trên mặt phẳng vuông góc với hướng rãnh cách tử, và dịch phổ liên tục theo góc xoay 3D.
  - Phân tách rõ giữa **kinegram vector chuyển động** (vùng nhiễu xạ đổi hình khi nghiêng) và lớp **nhựa bảo vệ PET (`n = 1.57`)** phủ trên cùng.
- **Bài kiểm định A/B:** Phân biệt cách tử nhiễu xạ vật lý (xoay hướng rãnh làm đảo pha sắc theo góc nhìn) với lớp màu cầu vồng HSV trơn (AI Slop).

## Chất Liệu 2 (`#68`): Ngọc Bích Cẩm Thạch Hoàng Gia (Imperial Jadeite / Nephrite Subsurface Scattering)
- **Giải phẫu vật lý cần khảo cứu:**
  - **Ngọc Cẩm Thạch Jadeite (`NaAlSi₂O₆`, `n ≈ 1.66`, `F₀ = 6.16%`)** so với **Ngọc Bích Nephrite (`n ≈ 1.61`, `F₀ = 5.46%`)**: cấu trúc đa tinh thể dạng sợi đan xen chặt tạo hiện tượng **tán xạ dưới bề mặt (SSS)** kết hợp **hấp thụ Beer-Lambert do tạp chất Cr³⁺/Fe²⁺** (xanh lục bảo *Imperial Green* `#009B5B` và trắng băng *Icy Jade* `#DDE8E0`).
  - Hiệu ứng độ dày cục bộ (thickness-driven translucency): vùng chạm khắc mỏng hoặc rìa vòng ngọc bừng sáng xanh ngọc phát quang khi ngược sáng (**back-lit wrap SSS**), trong khi khối dày giữ sắc xanh trầm sâu và độ bóng **vitreous-greasy** đặc trưng (`α ≈ 0.08–0.14`).
  - Vân mây khoáng chất nội bộ (*bông tuyết / rễ xanh*) lơ lửng theo thị sai độ sâu dưới mặt bóng.
- **Bài kiểm định A/B:** Kiểm chứng sự chuyển sắc rìa mỏng ngược sáng và vân khoáng thị sai so với nhựa xanh đục gắn phát sáng đều (AI Slop).

## Chất Liệu 3 (`#69`): Mực Nhiệt Sắc & Quang Sắc (Thermochromic Leuco-Dye & Photochromic UV Ink)
- **Giải phẫu vật lý cần khảo cứu:**
  - Cơ chế chuyển pha màu thuận nghịch của **vi nang nhiệt sắc (thermochromic microcapsules 1–10 µm)** gồm thuốc nhuộm Leuco + chất hiện màu (developer) + dung môi điểm nóng chảy `T_m ≈ 31–37 °C` (chạm tay vào làm nóng cục bộ trên cốc/thẻ bài biến lớp mực đen/tím đục thành trong suốt để lộ đồ họa ẩn bên dưới, rồi từ từ hồi màu theo phương trình khuếch tán nhiệt 2D `∂T/∂t = α∇²T − γ(T − T_env)`!).
  - Cơ chế **quang sắc (Photochromic Spiropyran / Naphthopyran)**: gần như không màu dưới ánh sáng phòng, chuyển nhanh sang tím/lam đậm khi quét tia đèn UV `365 nm` và suy giảm theo hàm mũ kép khi tắt đèn.
- **Bài kiểm định A/B:** Kiểm chứng phương trình truyền nhiệt 2D lan tỏa mượt quanh dấu tay và độ trễ hồi nhiệt (hysteresis) so với mặt nạ alpha tròn bật/tắt cứng (AI Slop).

## Chất Liệu 4 (`#70`): Băng Sương Kết Tinh Nhánh Cây & Giọt Ngưng Tụ Chảy Trên Kính Lạnh (Dendritic Frost & Condensation)
- **Giải phẫu vật lý cần khảo cứu:**
  - **Tinh thể băng nhánh cây lục giác (hexagonal dendritic frost, `n_ice = 1.309`, `F₀ = 1.79%`)** bám mặt trong kính cửa sổ lạnh (`n_glass = 1.52`), tán xạ mạnh ánh sáng hậu cảnh tạo độ mờ khúc xạ biến thiên theo độ dày tinh thể (`r_blur ∝ thickness`) và ánh lấp lánh vi diện băng sắc cạnh.
  - **Vùng tan chảy tương tác (warm finger melt trail):** chạm tay làm tan lớp tinh thể băng thành màng nước mỏng (`n_water = 1.333`) trong suốt sắc nét kèm các giọt nước ngưng tụ cầu lệch trọng lực trượt dọc kính (khúc xạ đảo ngược hình nền bên trong giọt nước!).
- **Bài kiểm định A/B:** So sánh khúc xạ hai ngưỡng `n_ice / n_water` + giọt nước lồi với texture bông tuyết PNG dán mờ (AI Slop).

## Chất Liệu 5 (`#71`): Ảnh Tấm Ướt Bạc Collodion Thế Kỷ 19 (Wet-Plate Collodion Tintype / Ambrotype)
- **Giải phẫu vật lý cần khảo cứu:**
  - Tấm kim loại sắt sơn đen (japanned iron, `albedo < 2%`) tráng màng collodion pha muối bạc halogen phát triển bằng sắt sunfat: điểm đặc thù là **ảnh âm bản bạc kim loại (`Ag`, độ phản xạ hạt bạc vi mô) nằm trên nền đen tuyền**, nên nhìn thẳng cho **ảnh dương bản (positive)** sắc bạc kem ấm (`#DDD4C2`), còn khi nghiêng mạnh dưới ánh sáng rọi ngang lại **lật tương phản sang ánh bạc dương/âm đặc trưng (solarized metallic sheen)**!
  - Độ nhạy phổ chỉ bắt tia **xanh lam và cực tím (orthochromatic / blue-only sensitivity)**: bầu trời cháy sáng trắng, sắc đỏ/cam hóa sẫm đen, kèm viền đổ hóa chất thủ công (*pour artifacts*), vệt khô collodion ở 4 góc tấm phim và lớp vecni dầu hổ phách phủ bảo vệ.
- **Bài kiểm định A/B:** So sánh phản xạ hạt bạc kim loại lật ánh góc nghiêng + đáp ứng phổ chỉ nhạy kênh lam với bộ lọc ảnh trắng đen sepia kỹ thuật số (AI Slop).
