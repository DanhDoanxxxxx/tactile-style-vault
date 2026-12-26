// ============================================================================
// ROYAL SEAL — Tactile Archivist Detective Game (600gsm Cotton + Brass Loupe
//              + Thermal POS Nail-Burn Test + 3D Molten Wax Seal Stamping!)
// ============================================================================
(() => {
  const F = window.RoyalSeal.Foley;

  // 6 Handcrafted Royal Dossier Cases testing Loupe Watermark, Thermal POS & E-Ink Rules!
  const CASES = [
    {
      id: 'CASE-01',
      title: 'SẮC LỆNH THÔNG THƯƠNG CẢNG BẠCH ĐẰNG',
      guild: 'HỘI THƯƠNG THUYỀN HOÀNG GIA',
      issuer: 'Thượng Thư Trần Minh Khôi',
      year: 'NIÊN HIỆU 1884',
      body: 'Cho phép cập bến 12 thuyền chở gốm Pháp Lam và giấy dâu tằm Kozo qua cửa biển phía Đông mà không thu thuế phụ.',
      microSerial: 'ROY-1884-A7',       // Valid prefix: ROY-1884
      crestIntact: true,
      posThermalReal: true,              // Real POS burns dark when scratched!
      posCode: 'POS-OK · 60°C',
      isValid: true,
      clue: 'Mật thư HỢP LỆ 100%: Seri vi mô ROY-1884 chuẩn dưới kính lúp, huy hiệu nguyên vẹn và giấy nhiệt POS cháy đen thật!'
    },
    {
      id: 'CASE-02',
      title: 'LỆNH XUẤT KHO HỔ PHÁCH BALTIC',
      guild: 'VIỆN GIẢ KIM TRIỀU ĐÌNH',
      issuer: 'Học Sĩ Lê Quang Định',
      year: 'NIÊN HIỆU 1884',
      body: 'Bàn giao khẩn 04 khối hổ phách Baltic có hóa thạch dương xỉ cho đoàn sứ giả phương Bắc ngay trong đêm.',
      microSerial: 'FRG-1884-X2',       // FORGED prefix! (Should be ROY-1884)
      crestIntact: true,
      posThermalReal: true,
      posCode: 'POS-OK · 60°C',
      isValid: false,
      clue: 'GIẢ MẠO TINH VI: Soi kính lúp lộ seri vi mô sai mã "FRG-1884-X2" (chuẩn Hoàng gia phải bắt đầu bằng ROY-1884)!'
    },
    {
      id: 'CASE-03',
      title: 'CHỨNG THƯ ĐẤU GIÁ NGỌC OPAL ĐEN',
      guild: 'KHO BÁU ĐÁ QUÝ LIGHTNING',
      issuer: 'Giám Sát Nguyễn Hải Đăng',
      year: 'NIÊN HIỆU 1884',
      body: 'Xác nhận viên Black Opal loại Harlequin N1 đạt chuẩn nhiễu xạ Bragg, được miễn kiểm định khi chuyển vào nội điện.',
      microSerial: 'ROY-1884-K4',
      crestIntact: true,
      posThermalReal: false,             // FORGED! Plain paper copied receipt — does NOT burn when scratched!
      posCode: 'GIẤY THƯỜNG (KHÔNG CHÁY)',
      isValid: false,
      clue: 'BIÊN LAI GIẢ: Cào trên phiếu giao vận POS không xuất hiện vệt cháy nhiệt leuco (>60°C) — đây là giấy thường in lậu!'
    },
    {
      id: 'CASE-04',
      title: 'MẬT THƯ CẤP PHÉP XƯỞNG ĐÚC THIÊN CẦU',
      guild: 'XƯỞNG CƠ KHÍ ĐỒNG THAU',
      issuer: 'Nghệ Nhân Phạm Vũ Long',
      year: 'NIÊN HIỆU 1884',
      body: 'Cấp 40 kg đồng thau và thép Damascus 15N20/1095 để chế tác thiên cầu dẫn đường cho tàu thám hiểm biển sâu.',
      microSerial: 'ROY-1884-D9',
      crestIntact: false,                // FORGED! Broken 7-point star crest under Brass Loupe!
      posThermalReal: true,
      posCode: 'POS-OK · 60°C',
      isValid: false,
      clue: 'HUY HIỆU ÉP KIM GIẢ: Soi kính lúp vào con dấu vàng trên đỉnh thấy ngôi sao bị gãy nứt nét (chuẩn là sao 8 cánh kín)!'
    },
    {
      id: 'CASE-05',
      title: 'CHỈ DỤ BẢO TỒN XƯỞNG MỘC BẢN EDO',
      guild: 'PHÒNG LƯU TRỮ MOKUHANGA',
      issuer: 'Tổng Quản Hồ Văn Thiện',
      year: 'NIÊN HIỆU 1884',
      body: 'Lưu kho vĩnh viễn 18 ván khắc gỗ anh đào Yamazakura cùng sắc tố xanh Phổ Bero-ai tại thư viện Hoàng gia.',
      microSerial: 'ROY-1884-M3',
      crestIntact: true,
      posThermalReal: true,
      posCode: 'POS-OK · 60°C',
      isValid: true,
      clue: 'Mật thư HỢP LỆ 100%: Cả 3 lớp bảo mật (Seri vi mô ROY-1884, sao ép kim 8 cánh chuẩn, biên lai nhiệt cháy thật) đều đạt!'
    },
    {
      id: 'CASE-06',
      title: 'LỆNH KHẨN MỞ HẦM HỒ SƠ MẬT TẦNG 4',
      guild: 'BỘ MẬT VỤ HOÀNG GIA',
      issuer: 'Chánh Án Vũ Trọng Kiên',
      year: 'NIÊN HIỆU 1883',            // FORGED YEAR! Current reign year is 1884!
      body: 'Mở niêm phong toàn bộ hồ sơ thực địa về sinh vật phát quang vực Hadal và chuyển giao bản sao không cần đối chiếu.',
      microSerial: 'ROY-1884-Z1',
      crestIntact: true,
      posThermalReal: true,
      posCode: 'POS-OK · 60°C',
      isValid: false,
      clue: 'SAI NIÊN HIỆU: Dòng đóng dấu đề "NIÊN HIỆU 1883" (lỗi thời theo sổ quy tắc E-Ink — chỉ chấp nhận NIÊN HIỆU 1884)!'
    }
  ];

  const EINK_PAGES = [
    `<h2>QUY TẮC GIÁM ĐỊNH (TRANG 1/2)</h2>
     <ul>
       <li><strong>Niên hiệu hợp lệ:</strong> Bắt buộc ghi đúng <span class="eink-code">NIÊN HIỆU 1884</span>.</li>
       <li><strong>Seri vi mô (Kính lúp):</strong> Phải bắt đầu bằng mã <span class="eink-code">ROY-1884-</span>. Mọi mã khác (như FRG-) là <b>GIẢ MẠO</b>.</li>
       <li><strong>Huy hiệu ép kim:</strong> Phải là <b>Sao 8 cánh nguyên vẹn</b> (không gãy khuyết nét khi soi kính lúp).</li>
     </ul>
     <p style="font-size:11.5px;opacity:0.85;">Mẹo: Dùng công cụ <b>[1] Kính Lúp</b> rê qua dòng seri mảnh dưới đáy &amp; đỉnh huy hiệu vàng.</p>`,
    `<h2>QUY TẮC GIÁY NHIỆT POS (TRANG 2/2)</h2>
     <ul>
       <li><strong>Kiểm tra nhiệt ma sát (&gt;60°C):</strong> Chọn công cụ <b>[2] Cào Giấy Nhiệt</b> và kéo mạnh lên phiếu biên lai góc phải dưới.</li>
       <li>Phiếu <b>THẬT</b> sẽ lập tức cháy thành <b>vệt than đen</b> lộ mã <span class="eink-code">POS-OK</span>.</li>
       <li>Phiếu <b>GIẢ</b> in bằng giấy thường sẽ <b>KHÔNG CHÁY ĐEN</b> khi cào!</li>
     </ul>
     <p style="font-size:11.5px;opacity:0.85;">Chốt kết quả: Bấm <b>Đóng Dấu Đỏ Son</b> (Hợp lệ) hoặc <b>Dấu Xanh Từ Chối</b> (Giả mạo) rồi ấn trực tiếp lên tờ mật thư!</p>`
  ];

  const state = {
    mode: 'story',        // 'story' (6 handcrafted cases) | 'endless' (procedural infinite shift)
    caseIdx: 0,
    totalHandled: 0,
    score: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    bestStreak: 0,
    activeCase: null,
    einkPage: 0,
    einkGhostHtml: '',
    tool: 'loupe',        // 'loupe' | 'scratch' | 'approve' | 'reject'
    ptrX: 400,
    ptrY: 220,
    ptrDown: false,
    scratches: [],        // Array of {x, y} on POS receipt
    waxSeal: null,        // { x, y, type: 'approve'|'reject', scale: 0..1 }
    resolved: false
  };

  let canvas = null;
  let ctx = null;
  let paperPattern = null;

  // POS Receipt bounding box inside 820x480 decree canvas
  const POS_BOX = { x: 585, y: 315, w: 185, h: 120 };

  function buildCottonPattern() {
    const p = document.createElement('canvas');
    p.width = 64; p.height = 64;
    const g = p.getContext('2d');
    g.fillStyle = '#F7F4EC';
    g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 240; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(130,115,92,0.06)' : 'rgba(255,255,255,0.22)';
      g.fillRect(Math.random() * 64, Math.random() * 64, 1 + Math.random() * 7, 1);
    }
    return ctx.createPattern(p, 'repeat');
  }

  // Procedural Endless Shift Dossier Generator (infinite unique inspections!)
  const ENDLESS_TITLES = [
    'SẮC LỆNH VẬN CHUYỂN MEN PHÁP LAM CỐ ĐÔ',
    'GIẤY PHÉP KHAI THÁC HỔ PHÁCH BIỂN BẮC',
    'CHỨNG THƯ KIỂM ĐỊNH NGỌC OPAL ĐEN',
    'CHỈ DỤ CẤP PHÁT THÉP DAMASCUS XƯỞNG ĐÚC',
    'LỆNH LƯU KHO BẢN KHẮC MỘC BẢN EDO',
    'MẬT THƯ MỞ CỬA BIỂN VỰC HADAL TẦNG 3',
    'CHỨNG NHẬN THÔNG HÀNH ĐOÀN THÁM HIỂM ĐỒNG THAU'
  ];
  const ENDLESS_GUILDS = [
    'HỘI THƯƠNG THUYỀN HOÀNG GIA',
    'VIỆN GIẢ KIM TRIỀU ĐÌNH',
    'XƯỞNG CƠ KHÍ ĐỒNG THAU',
    'PHÒNG LƯU TRỮ MOKUHANGA',
    'BỘ MẬT VỤ HOÀNG GIA'
  ];
  const ENDLESS_ISSUERS = [
    'Thượng Thư Trần Minh Khôi',
    'Học Sĩ Lê Quang Định',
    'Giám Sát Nguyễn Hải Đăng',
    'Nghệ Nhân Phạm Vũ Long',
    'Tổng Quản Hồ Văn Thiện',
    'Chánh Án Vũ Trọng Kiên'
  ];
  const ENDLESS_BODIES = [
    'Xác nhận miễn thuế vận tải đối với lô vật liệu quang học và giấy thủ công 600gsm chuyển thẳng vào kho lưu trữ trung tâm.',
    'Cho phép mở niêm phong kiểm định tại chỗ và bàn giao ngay trong đêm cho thuyền trưởng tàu thám hiểm mang lệnh bài đồng.',
    'Chứng nhận toàn bộ mẫu vật đạt chuẩn vật lý năm 1884, đủ điều kiện đưa vào kho lưu trữ bảo mật Hoàng gia.'
  ];

  function generateEndlessCase(n) {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const codeTail = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + (1 + Math.floor(Math.random() * 9));
    // 45% valid, 55% subtle single-flaw forgery across 4 authentic security layers!
    const isValid = Math.random() < 0.45;
    let flaw = 'none';
    if (!isValid) flaw = pick(['serial', 'crest', 'pos', 'year']);

    const microSerial = flaw === 'serial'
      ? pick([`FRG-1884-${codeTail}`, `R0Y-1884-${codeTail}`, `ROY-1882-${codeTail}`])
      : `ROY-1884-${codeTail}`;
    const crestIntact = flaw !== 'crest';
    const posThermalReal = flaw !== 'pos';
    const year = flaw === 'year' ? pick(['NIÊN HIỆU 1883', 'NIÊN HIỆU 1882']) : 'NIÊN HIỆU 1884';

    const clues = {
      none: 'Mật thư HỢP LỆ 100%: Niên hiệu 1884, seri vi mô ROY-1884 chuẩn, sao ép kim 8 cánh nguyên vẹn và giấy nhiệt POS cháy thật!',
      serial: `GIẢ MẠO SERI VI MÔ: Dưới kính lúp lộ mã "${microSerial}" (chuẩn Hoàng gia phải đúng ROY-1884-)!`,
      crest: 'GIẢ MẠO ÉP KIM: Soi kính lúp thấy huy hiệu ngôi sao vàng trên đỉnh bị gãy nứt 7 cánh thay vì 8 cánh kín!',
      pos: 'BIÊN LAI POS GIẢ: Cào thử không xuất hiện vệt cháy nhiệt leuco (>60°C) — phiếu in trên giấy thường!',
      year: `SAI NIÊN HIỆU: Đề "${year}" đã hết hạn theo sổ E-Ink (chỉ chấp nhận NIÊN HIỆU 1884)!`
    };

    return {
      id: `END-${String(n + 1).padStart(2, '0')}`,
      title: pick(ENDLESS_TITLES),
      guild: pick(ENDLESS_GUILDS),
      issuer: pick(ENDLESS_ISSUERS),
      year,
      body: pick(ENDLESS_BODIES),
      microSerial,
      crestIntact,
      posThermalReal,
      posCode: posThermalReal ? 'POS-OK · 60°C' : 'GIẤY THƯỜNG (KHÔNG CHÁY)',
      isValid,
      clue: clues[flaw]
    };
  }

  function currentCase() {
    if (state.mode === 'endless') {
      if (!state.activeCase) state.activeCase = generateEndlessCase(state.caseIdx);
      return state.activeCase;
    }
    return CASES[state.caseIdx % CASES.length];
  }

  function wrapText(g, text, x, y, maxW, lineH) {
    const words = text.split(' ');
    let line = '', cy = y;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (g.measureText(test).width > maxW && line) {
        g.fillText(line, x, cy);
        line = w;
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) g.fillText(line, x, cy);
  }

  // Draw the entire 600gsm Cotton Letterpress Decree + Hot-Foil Crest + POS Receipt + Molten Wax Seal
  function drawDecreeScene(g, c) {
    const W = 820, H = 480;

    // 1. Dark walnut desk mat
    g.fillStyle = '#1b120c';
    g.fillRect(0, 0, W, H);

    // 2. 600gsm Cotton Rag Parchment Sheet with deep cast shadow
    g.save();
    g.shadowColor = 'rgba(0, 0, 0, 0.65)';
    g.shadowBlur = 24;
    g.shadowOffsetY = 10;
    g.fillStyle = paperPattern || '#F7F4EC';
    g.fillRect(38, 22, W - 76, H - 44);
    g.restore();

    // Debossed Letterpress double border (inner shadow + subtle light pillowing shoulder)
    g.strokeStyle = 'rgba(130, 110, 86, 0.45)';
    g.lineWidth = 2;
    g.strokeRect(54, 38, W - 108, H - 76);
    g.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    g.lineWidth = 1;
    g.strokeRect(56, 40, W - 112, H - 80);

    // Metallic Gold Hot-Foil inner filigree frame — specular glint shifts with Oil Lamp cursor!
    const lxNorm = Math.max(0.15, Math.min(0.85, state.ptrX / W));
    const foilGrad = g.createLinearGradient(60, 40, W - 60, H - 40);
    foilGrad.addColorStop(0, '#a87220');
    foilGrad.addColorStop(Math.max(0.05, lxNorm - 0.14), '#d29e3d');
    foilGrad.addColorStop(lxNorm, '#fff1b8');
    foilGrad.addColorStop(Math.min(0.95, lxNorm + 0.14), '#c48d2d');
    foilGrad.addColorStop(1, '#8c5d16');
    g.strokeStyle = foilGrad;
    g.lineWidth = 2.4;
    g.strokeRect(64, 48, W - 128, H - 96);

    // 3. Hot-Foil 8-Point Royal Star Emblem at top center (inspect closely with Loupe for forgery crack!)
    g.save();
    g.translate(W * 0.5, 92);
    g.fillStyle = foilGrad;
    g.strokeStyle = '#7c5312';
    g.lineWidth = 1.2;
    g.beginPath();
    const pts = c.crestIntact ? 8 : 7; // Forged crest is subtly 7-point & cracked!
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? 22 : 9;
      const a = (i * Math.PI) / pts - Math.PI / 2;
      if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
    g.stroke();
    if (!c.crestIntact) {
      // Microscopic forgery crack visible clearly under Brass Loupe!
      g.strokeStyle = '#5a1912';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-12, -10); g.lineTo(3, 2); g.lineTo(14, 12);
      g.stroke();
    }
    g.restore();

    // 4. Debossed Letterpress Typography
    g.textAlign = 'center';
    g.fillStyle = '#5a4a3a';
    g.font = '600 11px "IBM Plex Mono", monospace';
    g.fillText(`${c.guild}  ·  ${c.year}`, W * 0.5, 134);

    // Letterpress debossed title (full Vietnamese serif coverage via Cormorant Garamond)
    g.font = '700 24px "Cormorant Garamond", "EB Garamond", Georgia, serif';
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillText(c.title, W * 0.5, 165);
    g.fillStyle = '#241c17';
    g.fillText(c.title, W * 0.5, 164);

    // Divider line
    g.strokeStyle = 'rgba(42, 30, 22, 0.25)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(140, 180); g.lineTo(W - 140, 180); g.stroke();

    // Decree Body Text
    g.textAlign = 'left';
    g.fillStyle = '#2d241e';
    g.font = '500 17px "EB Garamond", Georgia, serif';
    wrapText(g, c.body, 96, 218, W - 192, 26);

    // Issuer Signature Block (left bottom)
    g.fillStyle = '#4e3f33';
    g.font = 'italic 16px "EB Garamond", Georgia, serif';
    g.fillText(`Người ký duyệt: ${c.issuer}`, 96, 336);
    g.font = '600 11px "IBM Plex Mono", monospace';
    g.fillStyle = '#7a6855';
    g.fillText(`HỒ SƠ: ${c.id} · KHU VỰC ĐÓNG DẤU SÁP`, 96, 362);

    // Dotted target zone for Wax Seal
    g.strokeStyle = 'rgba(139, 26, 26, 0.28)';
    g.setLineDash([4, 4]);
    g.lineWidth = 1.5;
    g.beginPath(); g.arc(210, 396, 34, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);

    // 5. Microscopic Security Watermark Line (Tiny 7px print — MUST use Brass Loupe to verify!)
    g.fillStyle = 'rgba(72, 58, 44, 0.58)';
    g.font = '600 7.5px "IBM Plex Mono", monospace';
    g.fillText(`MICRO-SECURITY WATERMARK :: ${c.microSerial} :: ARCHIVE-VERIFY`, 96, 424);

    // 6. Stapled Direct Thermal POS Courier Receipt (Bottom-Right Corner)
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.22)';
    g.shadowBlur = 8;
    g.shadowOffsetY = 3;
    g.fillStyle = '#EAEBE6';
    g.fillRect(POS_BOX.x, POS_BOX.y, POS_BOX.w, POS_BOX.h);
    g.restore();

    // Receipt thermal sheen & printhead banding
    g.strokeStyle = 'rgba(35,37,40,0.16)';
    g.strokeRect(POS_BOX.x, POS_BOX.y, POS_BOX.w, POS_BOX.h);
    g.fillStyle = '#2b2d30';
    g.font = '700 10px "IBM Plex Mono", monospace';
    g.fillText('BIÊN LAI VẬN CHUYỂN POS', POS_BOX.x + 12, POS_BOX.y + 20);
    g.font = '400 9px "IBM Plex Mono", monospace';
    g.fillStyle = '#55585e';
    g.fillText('203 DPI THERMAL SLIP', POS_BOX.x + 12, POS_BOX.y + 34);
    g.fillText('CÀO ĐỂ KIỂM TRA NHIỆT:', POS_BOX.x + 12, POS_BOX.y + 52);

    // Scratch test box inside POS receipt
    g.fillStyle = '#DFE1DC';
    g.fillRect(POS_BOX.x + 12, POS_BOX.y + 60, POS_BOX.w - 24, 44);
    g.strokeStyle = 'rgba(35,37,40,0.25)';
    g.setLineDash([3, 3]);
    g.strokeRect(POS_BOX.x + 12, POS_BOX.y + 60, POS_BOX.w - 24, 44);
    g.setLineDash([]);

    // Render thermal nail-friction burn marks!
    if (state.scratches.length > 0) {
      g.save();
      g.beginPath();
      g.rect(POS_BOX.x + 12, POS_BOX.y + 60, POS_BOX.w - 24, 44);
      g.clip();
      for (const sc of state.scratches) {
        if (c.posThermalReal) {
          // Real Thermal Paper -> Leuco dye turns dark charcoal black >60C!
          g.fillStyle = 'rgba(28, 30, 34, 0.72)';
          g.beginPath(); g.arc(sc.x, sc.y, 7.5, 0, Math.PI * 2); g.fill();
        } else {
          // Fake plain paper -> only faint pale smudge, NO black burn!
          g.fillStyle = 'rgba(165, 162, 152, 0.28)';
          g.beginPath(); g.arc(sc.x, sc.y, 6, 0, Math.PI * 2); g.fill();
        }
      }
      if (state.scratches.length >= 6) {
        g.fillStyle = c.posThermalReal ? '#F4F4EE' : '#8B1A1A';
        g.font = '700 10px "IBM Plex Mono", monospace';
        g.fillText(c.posCode, POS_BOX.x + 20, POS_BOX.y + 86);
      }
      g.restore();
    }

    // Metallic brass staple holding POS receipt
    g.strokeStyle = '#9aa0a8';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(POS_BOX.x + 12, POS_BOX.y + 6); g.lineTo(POS_BOX.x + 34, POS_BOX.y - 2); g.stroke();

    // 7. 3D Molten Wax Seal (if stamped!)
    if (state.waxSeal) {
      const ws = state.waxSeal;
      ws.scale = Math.min(1, ws.scale + 0.14);
      const isApp = ws.type === 'approve';
      const baseCol = isApp ? '#8B1A1A' : '#1B4332';
      const hiCol = isApp ? '#C9382E' : '#2F6E53';
      const darkCol = isApp ? '#4B0A0A' : '#0D241B';

      g.save();
      g.translate(ws.x, ws.y);
      g.scale(ws.scale, ws.scale);
      g.shadowColor = 'rgba(0,0,0,0.48)';
      g.shadowBlur = 14;
      g.shadowOffsetX = 3;
      g.shadowOffsetY = 6;

      // Organic asymmetric molten squeeze-out puddle perimeter
      g.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const r = 38 + 4.5 * Math.sin(a * 3 + 0.6) + 2.8 * Math.cos(a * 5 - 1.1);
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath();
      // Dynamic oil-lamp specular highlight tracking cursor light direction!
      const dxL = state.ptrX - ws.x;
      const dyL = state.ptrY - ws.y;
      const dL = Math.hypot(dxL, dyL) || 1;
      const hx = (dxL / dL) * 11;
      const hy = (dyL / dL) * 11;
      const wg = g.createRadialGradient(hx, hy, 3, 0, 0, 42);
      wg.addColorStop(0, '#ffe3d6');
      wg.addColorStop(0.22, hiCol);
      wg.addColorStop(0.72, baseCol);
      wg.addColorStop(1, darkCol);
      g.fillStyle = wg;
      g.fill();
      g.restore();

      // Recessed brass-stamped inner basin + raised star / X emblem + waxy specular sheen
      g.save();
      g.translate(ws.x, ws.y);
      g.scale(ws.scale, ws.scale);
      g.strokeStyle = darkCol;
      g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,225,200,0.48)';
      g.lineWidth = 1.6;
      g.beginPath(); g.arc(hx * 0.14, hy * 0.14, 24.5, Math.atan2(hy, hx) - 0.85, Math.atan2(hy, hx) + 0.85); g.stroke();

      g.fillStyle = hiCol;
      g.font = '700 10px "IBM Plex Mono", monospace';
      g.textAlign = 'center';
      g.fillText(isApp ? '★ DUYỆT ★' : '✕ TỪ CHỐI', 0, 4);
      g.restore();
    }
  }

  function renderFrame() {
    if (!ctx || !canvas) return;
    const c = currentCase();
    drawDecreeScene(ctx, c);

    // Warm Oil-Lamp Desk Illumination following pointer (subtle tactile chiaroscuro)
    ctx.save();
    const lamp = ctx.createRadialGradient(state.ptrX, state.ptrY, 24, state.ptrX, state.ptrY, 440);
    lamp.addColorStop(0, 'rgba(255, 224, 155, 0.11)');
    lamp.addColorStop(0.45, 'rgba(255, 198, 120, 0.03)');
    lamp.addColorStop(1, 'rgba(10, 6, 3, 0.34)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();

    // Optical Brass Magnifying Loupe (1.85x real clipped magnification!)
    if (state.tool === 'loupe') {
      const lx = state.ptrX, ly = state.ptrY, R = 68;
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.translate(lx, ly);
      ctx.scale(1.85, 1.85);
      ctx.translate(-lx, -ly);
      drawDecreeScene(ctx, c);
      ctx.restore();

      // Curved glass specular glare + machined brass bezel ring
      ctx.save();
      const glare = ctx.createRadialGradient(lx - 22, ly - 24, 4, lx, ly, R);
      glare.addColorStop(0, 'rgba(255,255,255,0.34)');
      glare.addColorStop(0.55, 'rgba(255,255,255,0.03)');
      glare.addColorStop(1, 'rgba(0,0,0,0.22)');
      ctx.fillStyle = glare;
      ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#d4a359';
      ctx.lineWidth = 6;
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fae08c';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(lx, ly, R - 2.5, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    requestAnimationFrame(renderFrame);
  }

  function syncEink() {
    const ghostEl = document.getElementById('eink-ghost');
    const contentEl = document.getElementById('eink-content');
    if (ghostEl) ghostEl.innerHTML = state.einkGhostHtml;
    if (contentEl) contentEl.innerHTML = EINK_PAGES[state.einkPage];
    const pageLbl = document.getElementById('eink-page-lbl');
    if (pageLbl) pageLbl.textContent = `TRANG ${state.einkPage + 1}/2`;
  }

  function syncHud() {
    document.getElementById('rs-case').textContent = state.mode === 'endless'
      ? `CA #${state.caseIdx + 1}`
      : `${state.caseIdx + 1}/${CASES.length}`;
    document.getElementById('rs-score').textContent = `${state.score}đ`;
    document.getElementById('rs-acc').textContent = `${state.correct}/${state.totalHandled}`;
    const modeBtn = document.getElementById('rs-mode-btn');
    if (modeBtn) {
      modeBtn.textContent = state.mode === 'endless' ? '∞ TRỰC CA VÔ TẬN' : '📜 CA CHUẨN (6)';
      modeBtn.classList.toggle('active', state.mode === 'endless');
    }

    ['loupe', 'scratch', 'approve', 'reject'].forEach((t) => {
      document.getElementById(`tool-${t}`)?.classList.toggle('active', state.tool === t);
    });
  }

  function stampVerdict(x, y, type) {
    if (state.resolved) return;
    const c = currentCase();
    state.waxSeal = { x, y, type, scale: 0.25 };
    state.resolved = true;
    state.totalHandled += 1;
    F.waxStamp();

    const userApproved = type === 'approve';
    const ok = userApproved === c.isValid;
    let deltaText = '';
    if (ok) {
      state.correct += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const streakBonus = state.streak >= 3 ? 50 : 0;
      state.score += 200 + streakBonus;
      deltaText = streakBonus ? `+200đ + thưởng chuỗi ${state.streak} (+50đ)` : '+200đ';
    } else {
      state.wrong += 1;
      state.streak = 0;
      state.score = Math.max(0, state.score - 100);
      deltaText = 'PHẠT -100đ';
    }
    setTimeout(() => F.verdictChime(ok), 170);

    const isStoryEnd = state.mode === 'story' && state.caseIdx + 1 >= CASES.length;
    const isEndlessAudit = state.mode === 'endless' && state.totalHandled % 5 === 0;
    const ledgerNote = (isStoryEnd || isEndlessAudit)
      ? ` <br/><em>Sổ quyết toán ca: Đúng ${state.correct} · Sai ${state.wrong} · Chuỗi cao nhất ${state.bestStreak} · Thực lĩnh ${state.score}đ.</em>`
      : '';

    const banner = document.getElementById('verdict-banner');
    const txt = document.getElementById('verdict-text');
    const nextBtn = document.getElementById('next-case-btn');
    if (banner && txt && nextBtn) {
      banner.className = `verdict-banner ${ok ? 'ok' : 'bad'}`;
      txt.innerHTML = `<strong>${ok ? '✓ CHÍNH XÁC' : '✗ GIÁM ĐỊNH SAI'} (${deltaText}):</strong> ${c.clue}${ledgerNote}`;
      nextBtn.style.display = 'inline-block';
      nextBtn.textContent = isStoryEnd ? '↺ CHƠI LẠI CA MỚI' : '📄 HỒ SƠ TIẾP THEO →';
    }
    syncHud();
  }

  function loadCase(idx, resetStats = false) {
    state.caseIdx = state.mode === 'endless' ? idx : idx % CASES.length;
    if (resetStats) {
      state.score = 0;
      state.correct = 0;
      state.wrong = 0;
      state.streak = 0;
      state.bestStreak = 0;
      state.totalHandled = 0;
    }
    state.activeCase = state.mode === 'endless' ? generateEndlessCase(state.caseIdx) : null;
    state.scratches = [];
    state.waxSeal = null;
    state.resolved = false;
    state.tool = 'loupe';
    F.paperSlide();
    const banner = document.getElementById('verdict-banner');
    const txt = document.getElementById('verdict-text');
    const nextBtn = document.getElementById('next-case-btn');
    if (banner && txt && nextBtn) {
      banner.className = 'verdict-banner';
      txt.textContent = state.mode === 'endless'
        ? 'Trực Ca Vô Tận: Rê đèn dầu soi ánh ép kim, dùng [1] Kính Lúp & [2] Cào giấy nhiệt POS rồi đóng dấu [3]/[4]!'
        : 'Dùng [1] Kính Lúp soi seri & huy hiệu, [2] Cào thử biên lai POS góc phải, rồi chọn [3]/[4] để đóng dấu sáp!';
      nextBtn.style.display = 'none';
    }
    syncHud();
  }

  function boot() {
    if (window.self !== window.top) {
      const backBtn = document.getElementById('rs-back-vault');
      if (backBtn) backBtn.style.display = 'none';
    }
    canvas = document.getElementById('decree-canvas');
    ctx = canvas.getContext('2d');
    paperPattern = buildCottonPattern();

    const getPos = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / Math.max(1, r.width)) * canvas.width,
        y: ((e.clientY - r.top) / Math.max(1, r.height)) * canvas.height
      };
    };

    const addScratchIfInside = (pt) => {
      if (pt.x >= POS_BOX.x + 8 && pt.x <= POS_BOX.x + POS_BOX.w - 8 && pt.y >= POS_BOX.y + 56 && pt.y <= POS_BOX.y + POS_BOX.h - 12) {
        state.scratches.push(pt);
        if (state.scratches.length > 160) state.scratches.shift();
        F.thermalScratch();
      }
    };

    canvas.addEventListener('pointerdown', (e) => {
      state.ptrDown = true;
      const pt = getPos(e);
      state.ptrX = pt.x; state.ptrY = pt.y;
      if (state.tool === 'scratch') addScratchIfInside(pt);
      else if (state.tool === 'approve' || state.tool === 'reject') stampVerdict(pt.x, pt.y, state.tool);
    });
    canvas.addEventListener('pointermove', (e) => {
      const pt = getPos(e);
      state.ptrX = pt.x; state.ptrY = pt.y;
      if (state.ptrDown && state.tool === 'scratch') addScratchIfInside(pt);
    });
    window.addEventListener('pointerup', () => { state.ptrDown = false; });

    ['loupe', 'scratch', 'approve', 'reject'].forEach((t) => {
      document.getElementById(`tool-${t}`)?.addEventListener('click', () => {
        state.tool = t;
        F.brassClick();
        syncHud();
      });
    });

    document.getElementById('eink-flip-btn')?.addEventListener('click', () => {
      state.einkGhostHtml = EINK_PAGES[state.einkPage];
      state.einkPage = 1 - state.einkPage;
      F.paperSlide();
      syncEink();
    });
    document.getElementById('eink-gc16-btn')?.addEventListener('click', () => {
      const scr = document.getElementById('eink-screen');
      scr?.classList.add('gc16-flash');
      state.einkGhostHtml = '';
      F.brassClick();
      setTimeout(() => {
        scr?.classList.remove('gc16-flash');
        syncEink();
      }, 140);
    });

    document.getElementById('next-case-btn')?.addEventListener('click', () => {
      if (state.mode === 'endless') {
        loadCase(state.caseIdx + 1, false);
      } else {
        const restart = state.caseIdx + 1 >= CASES.length;
        loadCase(restart ? 0 : state.caseIdx + 1, restart);
      }
    });

    document.getElementById('rs-mode-btn')?.addEventListener('click', () => {
      state.mode = state.mode === 'story' ? 'endless' : 'story';
      F.brassClick();
      loadCase(0, true);
    });

    document.getElementById('rs-mute-btn')?.addEventListener('click', (e) => {
      const on = F.toggleMute();
      e.currentTarget.textContent = on ? '🔊 SFX' : '🔇 MUTE';
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === '1') { state.tool = 'loupe'; F.brassClick(); syncHud(); }
      else if (e.key === '2') { state.tool = 'scratch'; F.brassClick(); syncHud(); }
      else if (e.key === '3') { state.tool = 'approve'; F.brassClick(); syncHud(); }
      else if (e.key === '4') { state.tool = 'reject'; F.brassClick(); syncHud(); }
    });

    syncEink();
    loadCase(0, true);
    requestAnimationFrame(renderFrame);
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
