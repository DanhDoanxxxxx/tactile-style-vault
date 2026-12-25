# Đề cương Deep Research — Wave 5: 5 Quang học Tinh thể, Hạt Vi mô & Thủ công Á Đông (Styles #43–#47)

Copy toàn bộ đoạn prompt bên dưới dán vào **Gemini Deep Research** để nghiên cứu chuyên sâu tiếp cho **Wave 5** của dự án **Tactile Style Vault** (nâng từ 42 lên **47 Style · 21 GPU Shaders**). Khi nghiên cứu xong và lưu trên Google Drive, chỉ cần nhắn tôi đọc tài liệu để lập trình thẳng 5 shader chuẩn vật lý!

---

## Prompt Nghiên cứu Chuyên sâu Wave 5 (Copy & Paste)

> **Chủ đề:** Nghiên cứu Chuyên sâu 5 Phong cách Quang học Tinh thể, Bề mặt Hạt Vi mô & In Thủ công Thời gian thực (WebGL2 / WebGPU / TSL) cho Game Web & Tactile UI — Wave 5 (2026)
>
> Hãy thực hiện báo cáo nghiên cứu kỹ thuật chuyên sâu, có đối chiếu cơ chế vật lý–quang học gốc, phương trình toán học & mã nguồn GLSL ES 3.00 / Three.js TSL thực chiến chạy mượt 60 fps trên trình duyệt, bảng tham số đo đạc chuẩn kèm mã màu HEX gợi ý, cùng **quy tắc chặn lỗi "AI slop" và bài kiểm tra A/B trực quan** cho đúng 5 phong cách sau:
>
> 1. **Dichroic Prism & Optical Crystal Dispersion (Kính Lưỡng sắc & Tán sắc Pha lê Cauchy / Abbe):**
>    - Vật lý tán sắc quang phổ theo **phương trình Cauchy** và **chỉ số Abbe (`V_d`)** (tách ánh sáng trắng thành 6–7 dải phổ vật lý qua lăng kính thủy tinh chì/flint hoặc kim cương thay vì lệch cứng 3 kênh RGB).
>    - Quang học **kính lưỡng sắc (Dichroic Glass)**: lớp phủ oxit kim loại chân không tuân theo bảo toàn năng lượng `R(λ) + T(λ) ≈ 1` khiến màu phản xạ và màu truyền qua là cặp màu bổ túc nhau (ví dụ phản xạ vàng-hổ phách ↔ truyền qua xanh lam-lục bảo), kết hợp phản xạ toàn phần nội bộ (TIR) tại các mặt vát.
>    - Bẫy cần tránh: giả lập tán sắc bằng lệch kênh R/G/B phẳng kiểu chromatic aberration 2D hoặc để màu phản xạ và truyền qua giống hệt nhau.
>
> 2. **Black Opal Play-of-Color & Nacre Mother-of-Pearl (Đá Opal Nhiễu xạ Bragg & Khảm Xà cừ):**
>    - Màu sắc cấu trúc từ tinh thể quang tử 3D theo **Định luật nhiễu xạ Bragg (`mλ = 2d·n·sinθ`)** của các quả cầu silica nano (đường kính 150–300 nm) trong đá Opal đen quý và lớp tiểu bản aragonite trong khảm xà cừ (Nacre).
>    - Mô phỏng hiệu ứng **"Play-of-Color" (loé màu theo miền tinh thể Voronoi / Harlequin / Pinfire)**: từng mảng tế bào sáng bừng lên hoặc tắt hẳn đột ngột theo góc nhìn/góc đèn trên nền đá tối (*potch* `#0E1218`), khác biệt hoàn toàn với cầu vồng trơn liên tục của bong bóng xà phòng (Thin-Film Iridescence).
>    - Bẫy cần tránh: phủ dải cầu vồng mượt đều khắp mặt đá làm mất cảm giác các miền tinh thể nhiễu xạ rời rạc.
>
> 3. **Kinetic Sand, Dune Ripples & Stochastic Glint BRDF (Cát Động học & Hạt Thạch anh Lấp lánh):**
>    - Hình học gợn sóng cát gió thổi bất đối xứng: sườn đón gió thoai thoải (~10°–15°) và sườn trượt khuất gió gắt ở **góc nghỉ tự nhiên (angle of repose ~32°–34°)** kết hợp khuếch tán thô **Oren–Nayar / EON**.
>    - Thuật toán **Stochastic Microfacet Glint BRDF** (theo hướng nghiên cứu Yan / Deliot & Belcour 2023) lọc theo diện tích điểm ảnh không gian màn hình để từng hạt cát thạch anh lấp lánh nhất quán theo không gian thế giới (*world-space coherent sparkle*) khi đèn hoặc camera di chuyển.
>    - Bẫy cần tránh: rắc nhiễu trắng ngẫu nhiên mỗi khung hình (gây nhấp nháy như nhiễu TV tĩnh) hoặc làm bề mặt cát trơn bóng như nhựa cam.
>
> 4. **Japanese Woodblock Print — Ukiyo-e / Mokuhanga (Tranh Khắc gỗ Nhật Bản — Mokume, Bokashi & Washi):**
>    - Vật lý in khắc gỗ mực nước truyền thống Nhật Bản (phân biệt rõ với in Risograph mực đậu nành chấm halftone): vân thớ gỗ anh đào (**mokume**) hằn nhẹ lên mảng màu phẳng, vết xoa tròn của miếng chà **baren**, kỹ thuật chuyển sắc ẩm bằng tay dọc mép ván khắc (**bokashi** — không dùng lưới chấm halftone), sai lệch khớp bản góc **kento** nhẹ do giấy ẩm giãn nở, và nét ván chính mực nho (**sumi keyblock `#1A1817`**) trên giấy dâu tằm **kozo washi (`#F2E9D6`)**.
>    - Bẫy cần tránh: dùng lưới chấm halftone (lẫn sang Riso/truyện tranh) hoặc dùng gradient tuyến tính số trơn tru thiếu thớ gỗ và độ thấm sợi giấy washi.
>
> 5. **Deep Glacial Ice, Internal Fracture Parallax & Dendritic Frost (Băng Sông băng Đa lớp & Tinh thể Sương giá):**
>    - Quang học băng khối chiết suất **`IOR = 1.31` (`F₀ ≈ 1.8%`)**: nhiều tầng thị sai khúc xạ Snell sâu bên trong khối băng cho các **mặt nứt nội bộ (internal crack planes)** và **bọt khí nén kéo dài** theo dòng chảy băng, kết hợp hấp thụ phổ ánh sáng đỏ mạnh của băng dày (tạo ánh xanh băng sâu `#0A4D7A → #29A8DF` trong khe nứt) và lớp tinh thể sương giá nhánh cây (*dendritic frost*) dị hướng bám trên bề mặt ngoài.
>    - Bẫy cần tránh: tô khối băng xanh nhạt đặc đục như nhựa mờ thiếu chiều sâu thị sai của các vết nứt và bọt khí nằm sâu dưới lớp vỏ băng trong.
>
> **Yêu cầu cấu trúc đầu ra:**
> - Với mỗi phong cách: (a) Bản chất vật lý/quang học & hằng số đo đạc gốc, (b) Thuật toán & mã nguồn GLSL ES 3.00 / Three.js TSL chạy 60 fps trên trình duyệt, (c) Bảng tham số chuẩn & mã màu HEX tham chiếu thực tế, (d) 3 lỗi giả lập AI Slop phổ biến nhất và 2 bài kiểm tra so sánh A/B trực quan.
