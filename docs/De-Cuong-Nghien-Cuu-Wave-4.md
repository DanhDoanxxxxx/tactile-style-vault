# Đề cương Deep Research — Wave 4: 5 Chất liệu & Quang học Cực đoan (Styles #38–#42)

Copy toàn bộ đoạn prompt dưới đây dán vào công cụ Deep Research (Gemini Deep Research) để nghiên cứu chuyên sâu tiếp cho **Wave 4** của dự án **Tactile Style Vault** (nâng từ 37 lên 42 Style). Sau khi có kết quả, gửi lại file `.docx` hoặc link Google Doc để tôi lập trình trực tiếp 5 WebGL2/WebGPU shader mới chuẩn vật lý.

---

## Prompt Nghiên cứu Chuyên sâu Wave 4 (Copy & Paste)

> **Chủ đề:** Nghiên cứu Chuyên sâu 5 Phong cách Vật liệu & Quang học Thời gian thực (WebGL2 / WebGPU / TSL) cho Game Web & Tactile UI — Wave 4 (2026)
>
> Hãy thực hiện báo cáo nghiên cứu kỹ thuật chuyên sâu, có đối chiếu cơ chế vật lý quang học, công thức toán học/GLSL thực chiến, thông số định lượng và **danh sách bẫy lỗi ("dấu hiệu giả lập rẻ tiền cần tránh")** cho đúng 5 phong cách sau:
>
> 1. **Magnetic Ferrofluid & Liquid Mercury (Chất lỏng từ tính & Thủy ngân lỏng):**
>    - Vật lý bất ổn định Rosensweig (Rosensweig instability) tạo các chóp gai nhọn tuần hoàn dưới từ trường.
>    - Kỹ thuật Raymarching SDF + Smooth Minimum (`smin`) + phản xạ kim loại lỏng Complex IOR (Hg/Cr) với môi trường HDRI và độ trễ quán tính khi tương tác con trỏ nam châm.
>    - Bẫy cần tránh: làm gai cứng như hình nón 3D thiếu đường cong bề mặt căng (surface tension) hoặc phản xạ như nhựa đen bóng.
>
> 2. **Cross-Stitch Embroidery & Knit Wool 3D (Thêu chữ thập & Len đan thủ công):**
>    - Cấu trúc hình học của mũi thêu chữ X trên vải Aida đục lỗ và vòng sợi len đan xoắn (twisted yarn micro-normal).
>    - Mô hình tán xạ vi sợi `KHR_materials_sheen` (Charlie BRDF) + sợi tơ biên (fuzz silhouette) + đổ bóng khe lỗ vải (micro-AO).
>    - Bẫy cần tránh: chỉ ốp ảnh texture vải phẳng không có chiều nổi từng sợi chỉ chéo chồng lên nhau (trên/dưới của dấu X).
>
> 3. **Azulejo Craquelure Glazed Ceramic (Gạch men rạn Bồ Đào Nha & Gốm men ngọc):**
>    - Quang học hai lớp (Dual-layer Clearcoat PBR): lớp men thủy tinh trong suốt dày có độ bóng cao (IOR ~1.52) phủ lên lớp hoa văn vẽ Cobalt Blue dưới men (underglaze) và mạng lưới vết rạn men (craquelure) dạng Voronoi phân cấp.
>    - Hiệu ứng thị sai nông (parallax depth) dưới lớp men kính + đường ron vữa lõm mờ nhám (roughness ~0.95).
>    - Bẫy cần tránh: để đường rạn men nằm phẳng cùng lớp với hoa văn mà thiếu bóng phản chiếu gãy góc tại mép vết rạn.
>
> 4. **FLIR Thermal Infrared & Diegetic Sonar HUD (Ảnh nhiệt Hồng ngoại & Radar Thủy âm):**
>    - Vật lý bức xạ vật đen (Planck's law), bảng màu chuẩn khoa học **Ironbow / White-Hot / Black-Hot** (không dùng rainbow colormap gây nhiễu nhận thức), hiệu ứng tản nhiệt dư (thermal persistence trail) và nhiễu cố định đầu dò microbolometer (FPN + NUC shutter click).
>    - Kết hợp quét tia Sonar vòng xoay có độ suy giảm phốt-pho theo hàm mũ `exp(-dt / tau)` và dội âm đa đường (multipath echo).
>    - Bẫy cần tránh: dùng gradient cầu vồng 7 màu giả tạo hoặc làm tia quét radar biến mất cứng thay vì mờ dần theo đường cong suy giảm vật lý.
>
> 5. **Deep-Sea Bioluminescence & Translucent Jellyfish (Phát quang Sinh học Biển sâu):**
>    - Quang học vật thể mỏng bán trong suốt (Thin-walled Subsurface Scattering + Fresnel rim glow) cho sứa và sinh vật phù du phát sáng sinh học (luciferin-luciferase quanh 470–490 nm xanh lam-ngọc).
>    - Hạt bụi tuyết biển (marine snow) có độ sâu trường ảnh (bokeh theo khoảng cách Z) và hấp thụ phổ ánh sáng dưới nước theo định luật Beer–Lambert (mất đỏ trước, giữ xanh lam sâu).
>    - Bẫy cần tránh: biến sinh vật phát quang thành đèn neon đặc ruột mất độ trong suốt của lớp thạch (mesoglea).
>
> **Yêu cầu cấu trúc đầu ra:**
> - Với mỗi phong cách: (a) Bản chất vật lý/quang học gốc, (b) Thuật toán & công thức GLSL/WGSL thời gian thực chạy mượt 60fps trên trình duyệt, (c) Bảng tham số chuẩn & bảng màu HEX gợi ý, (d) Các lỗi "giả lập AI slop" cần tránh và cách so sánh A/B trực quan.
