# Đề cương Deep Research — Wave 6: 5 Chất liệu Chế tác Cơ khí, Pháp Lam, Hổ Phách, E-Ink & Dấu Sáp (Styles #48–#52)

Copy toàn bộ đoạn prompt bên dưới dán vào **Gemini Deep Research** để nghiên cứu chuyên sâu cho **Wave 6** của dự án **Tactile Style Vault** (nâng từ 47 lên cột mốc **52 Style · 26 GPU Shaders**). Khi nghiên cứu xong và lưu trên Google Drive, chỉ cần nhắn tôi đọc tài liệu để lập trình thẳng 5 shader chuẩn phòng thí nghiệm!

---

## Prompt Nghiên cứu Chuyên sâu Wave 6 (Copy & Paste)

> **Chủ đề:** Nghiên cứu Chuyên sâu 5 Phong cách Chất liệu Kim loại Dị hướng, Hổ phách Thể tích, Pháp Lam Cloisonné, Mực Điện tử E-Ink & Dấu Sáp Letterpress Thời gian thực (WebGL2 / WebGPU / TSL) cho Game Web & Tactile UI — Wave 6 (2026)
>
> Hãy thực hiện báo cáo nghiên cứu kỹ thuật chuyên sâu, có đối chiếu cơ chế vật lý–quang học gốc, hằng số đo đạc chuẩn, phương trình toán học & mã nguồn **GLSL ES 3.00 / Three.js TSL (`three/webgpu` & `three/tsl` r187+)** thực chiến chạy mượt 60 fps trên trình duyệt (kỷ luật Linear HDR + Tone Mapping AgX, tuân thủ tuyệt đối GLSL ES 3.00 không đảo cận `smoothstep`), bảng tham số đo đạc kèm mã màu HEX tham chiếu thực tế, cùng **3 lỗi giả lập AI Slop phổ biến nhất và 2 bài kiểm tra so sánh A/B trực quan** cho đúng 5 phong cách sau:
>
> 1. **Anisotropic Brushed Metal, Engine-Turned Guilloché & Folded Damascus Steel (Kim loại Phay xước Dị hướng, Hoa văn Đồng hồ Guilloché & Thép Gập rèn Damascus):**
>    - Vật lý phản xạ **Anisotropic GGX BRDF** ($\alpha_x \neq \alpha_y$, Heitz 2014 / Disney / glTF `KHR_materials_anisotropy`) xoay theo trường tiếp tuyến (*tangent field*) đồng tâm (phay xước tiện tròn *radial lathe brushing*) hoặc hoa văn khắc máy tiện hoa hồng (*rose-engine guilloché* dạng *barleycorn* / *clous de Paris*), tạo hiệu ứng vệt sáng **"cánh bướm / chữ thập" (bowtie specular cross)** xoay mượt theo hướng đèn.
>    - Kết hợp **Conductor Fresnel chiết suất phức ($n + ik$)** cho Thép không gỉ, Titan phay xước và Vàng hồng 18k, cùng cơ chế khắc axit **thép Damascus** (phân tầng địa hình độ cao & độ nhám giữa lớp thép niken sáng `15N20` và thung lũng thép carbon tối `1095`).
>    - Bẫy cần tránh: tô gradient xám hình quạt tĩnh thay vì tính GGX dị hướng theo trường tiếp tuyến thực, hoặc dùng vân nhiễu sóng đen–trắng phẳng cho thép Damascus thiếu độ lõm khắc axit và tương phản độ nhám.
>
> 2. **Volumetric Amber Resin, Fossil Inclusion & Sun-Spangle Crazing (Hổ phách Baltic Cổ đại, Dị vật Hóa thạch & Tán xạ Thể tích):**
>    - Quang học nhựa thông hóa thạch Baltic (`IOR ≈ 1.54`, `F₀ ≈ 4.5%`): hấp thụ thể tích **Beer–Lambert theo độ dày quang học thực** khiến màu chuyển tự nhiên từ **vàng mật ong sáng rực** ở rìa mỏng → **hổ phách cognac** ở thân trung bình → **đỏ nâu cánh gián gần như đen** ở lõi dày.
>    - Kết hợp khúc xạ Snell đa tầng cho **dị vật hóa thạch 3D lơ lửng bên trong** (cành dương xỉ / bóng côn trùng cổ đại & bọt khí nguyên thủy có thị sai theo góc nhìn) cùng các **vết rạn đĩa ứng suất (*sun spangles / discoid crazing*)** bắt tia sáng vàng kim cục bộ khi xoay đèn.
>    - Bẫy cần tránh: tô khối cầu cam bóng đồng nhất như nhựa trong suốt rẻ tiền (thiếu sự chuyển sắc Beer–Lambert theo độ dày và thiếu chiều sâu khúc xạ của dị vật bên trong).
>
> 3. **Cloisonné Enamel / Pháp Lam Ngăn dây Đồng & Paillon Foil (Tráng men Thủy tinh Ngăn ô & Lá bạc Dập tay):**
>    - Quang học vật liệu kép thủ công (Pháp Lam Huế / Cloisonné Nhật Bản / Champlevé): gờ dây đồng/vàng uốn nổi (**cloisons**, `metalness ≈ 0.95`, pháp tuyến mép vát sắc nét) chia tách các ô men thủy tinh bán trong suốt (`IOR ≈ 1.52`, `clearcoat = 1.0`).
>    - Mô phỏng chính xác **độ cong mặt khum lõm do sức căng bề mặt (*concave meniscus*)** của lớp men thủy tinh dọc theo chân mỗi sợi dây đồng (làm uốn cong vệt phản chiếu gương dọc viền ô), kết hợp khúc xạ xuyên qua lớp men màu (Xanh coban hoàng gia, Ngọc lam malachite, Đỏ chu sa) xuống lớp **lá bạc/vàng dập búa (*paillon* / *bassetaille*)** lấp lánh bên dưới đáy ô.
>    - Bẫy cần tránh: vẽ kính màu Voronoi 2D phẳng thiếu độ lõm mặt khum meniscus dọc chân dây đồng, thiếu độ cao nổi khối kim loại của dây cloison và thiếu ánh lấp lánh khúc xạ từ lớp lá bạc đáy men.
>
> 4. **Electrophoretic E-Ink (Carta EPD) & Thermal Receipt Paper (Mực Điện tử E-Ink Vi nang & Giấy In Nhiệt POS):**
>    - Quang học màn hình điện di vi nang (*electrophoretic microcapsules*): hạt sắc tố trắng $\text{TiO}_2$ và đen carbon lơ lửng trong vi nang dưới lớp phủ chống chói mờ lì (suất phản xạ khuếch tán thực ~40–45%, nền xám ấm giấy thật khoảng `#E6E2D8` và mực than `#232528` — tuyệt đối không dùng trắng `#FFFFFF` / đen `#000000`), phân cấp 16 mức xám (4-bit) kèm cụm vi nang hạt mịn.
>    - Mô phỏng **hiệu ứng bóng ma làm tươi từng phần (*partial-refresh waveform ghosting*)** lưu lại vết mờ của khung hình cũ cho tới khi người dùng kích hoạt chu kỳ chớp đảo cực làm sạch (*full-refresh black/white flash*); bổ sung chế độ **Giấy In Nhiệt POS (*Thermal Receipt Paper*)** với sọc đầu in nhiệt vi mô (*printhead banding*), mật độ cháy mực không đều và độ phai ngả vàng của giấy nhiệt cuộn.
>    - Bẫy cần tránh: chỉ đổi CSS sang chữ đen nền trắng phẳng lì thiếu suất phản xạ giấy mờ, thiếu hạt vi nang 4-bit và thiếu cơ chế ghosting/waveform làm tươi đặc trưng của phần cứng EPD.
>
> 5. **Molten Wax Seal, Debossed Letterpress & Metallic Hot-Foil Stamping (Dấu Sáp Niêm phong, In Chữ nổi Letterpress & Ép kim Nóng):**
>    - Địa hình & quang học dấu sáp nóng chảy (sáp đỏ son Venetian `#8B1A1A` / xanh rừng cổ điển `#1B4332`, `IOR ≈ 1.44`, độ bóng sáp bán mờ `roughness 0.28–0.38`): hình thái **vòng tràn sáp dày bất quy tắc (*molten squeeze-out overflow rim*)** bao quanh huy hiệu đóng chìm ở tâm, kết hợp **tán xạ dưới bề mặt (SSS) bán kính nông** làm rìa nét nổi của sáp ánh lên sắc đỏ ấm khi có đèn xiên.
>    - Kết hợp nền **giấy bông định lượng dày 300–600 gsm in chữ lõm (*debossed letterpress pillowing*)** — thể hiện đúng bóng hắt trong rãnh chữ lõm và gờ giấy phồng nhẹ quanh mép chữ — cùng chi tiết **ép kim vàng nóng (*hot-foil stamping*)** có phản xạ kim loại vi hạt dị hướng.
>    - Bẫy cần tránh: dán hình tròn đỏ phẳng có `box-shadow` như sticker vector thiếu vòng sáp tràn dày 3D, thiếu SSS mép sáp và thiếu độ lõm/phồng vật lý của giấy in letterpress.
>
> **Yêu cầu cấu trúc đầu ra:**
> - Với mỗi phong cách: (a) Bản chất vật lý/quang học & hằng số đo đạc gốc, (b) Thuật toán & mã nguồn GLSL ES 3.00 + Three.js TSL (`three/webgpu`) chạy mượt 60 fps trên trình duyệt, (c) Bảng tham số chuẩn & mã màu HEX tham chiếu thực tế, (d) 3 lỗi giả lập AI Slop phổ biến nhất và 2 bài kiểm tra so sánh A/B trực quan.
> - Kết thúc bằng phần **Kiến trúc tích hợp 60 fps & quản trị tài nguyên GPU** khi vận hành song song trên trình duyệt PC 2026.
