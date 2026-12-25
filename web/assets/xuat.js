/* Xuất báo cáo, Mẫu số 03, Mẫu số 04, Danh mục tài liệu kiểm chứng, phiếu chấm điểm (Mẫu TT-01, TT-03), báo cáo cá nhân (Mẫu TT-02)
 * ra tệp Word (.docx) ngay trên trình duyệt.
 * Tệp do trình duyệt tự dựng (Open XML), không gửi dữ liệu ra ngoài. Dùng các hàm thuần của gas/02_Logic.js, gas/03_TieuChi.js. */
(function () {
  'use strict';
  function x(s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /** Bộ dựng văn bản. ngang = true: A4 ngang. */
  function tao(ngang) {
    var RONG = ngang ? 14570 : 9071;
    function run(r, o) {
      if (typeof r === 'string') r = { t: r };
      var b = r.b === undefined ? o.b : r.b, i = r.i === undefined ? o.i : r.i, sz = r.sz || o.sz;
      var pr = (b ? '<w:b/>' : '') + (i ? '<w:i/>' : '') + (r.color ? '<w:color w:val="' + r.color + '"/>' : '') + (sz ? '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/>' : '') + (r.sup ? '<w:vertAlign w:val="superscript"/>' : '');
      var t = String(r.t).split('\n').map(function (s) { return '<w:t xml:space="preserve">' + x(s) + '</w:t>'; }).join('<w:br/>');
      return '<w:r>' + (pr ? '<w:rPr>' + pr + '</w:rPr>' : '') + t + '</w:r>';
    }
    /** line: chuỗi hoặc mảng đoạn chữ; o: {jc, b, i, sz, before, after, ind (thụt đầu dòng), keep} */
    function p(line, o) {
      o = o || {};
      var runs = Array.isArray(line) ? line : [line == null ? '' : line];
      return '<w:p><w:pPr>' + (o.keep ? '<w:keepNext/>' : '') + '<w:spacing w:before="' + (o.before || 0) + '" w:after="' + (o.after || 0) + '"/>' +
        (o.ind ? '<w:ind w:firstLine="567"/>' : '') + '<w:jc w:val="' + (o.jc || 'left') + '"/></w:pPr>' + runs.map(function (r) { return run(r, o); }).join('') + '</w:p>';
    }
    /** Đoạn thân văn bản: thụt đầu dòng, căn đều. */
    function than(line, o) { return p(line, Object.assign({ ind: true, jc: 'both', before: 60, after: 60 }, o || {})); }
    /** Nội dung nhiều dòng do người dùng nhập. */
    function doan(text) { return String(text || '').split(/\n+/).filter(function (s) { return s.trim(); }).map(function (s) { return than(s.trim()); }).join(''); }
    function tc(lines, width, o) {
      o = o || {};
      if (!Array.isArray(lines)) lines = [lines];
      var ps = (lines.length ? lines : ['']).map(function (l) { return typeof l === 'string' && l.indexOf('<w:p>') === 0 ? l : p(l, { jc: o.jc, b: o.b, i: o.i, sz: o.sz }); }).join('');
      return '<w:tc><w:tcPr><w:tcW w:w="@' + (o.span || 1) + '@" w:type="dxa"/>' + (o.span ? '<w:gridSpan w:val="' + o.span + '"/>' : '') + '<w:vAlign w:val="' + (o.v || 'top') + '"/></w:tcPr>' + ps + '</w:tc>';
    }
    function tr(cells, header) { return '<w:tr>' + (header ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + cells.join('') + '</w:tr>'; }
    /** pct: tỷ lệ bề rộng các cột (tổng 100). */
    function w(pct) { return Math.round(RONG * pct / 100); }
    function tbl(pcts, rows, vien) {
      var b = vien ? '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (k) { return '<w:' + k + ' w:val="single" w:sz="4" w:space="0" w:color="000000"/>'; }).join('') + '</w:tblBorders>' : '';
      return '<w:tbl><w:tblPr><w:tblW w:w="' + RONG + '" w:type="dxa"/>' + b + '<w:tblLayout w:type="fixed"/>' +
        '<w:tblCellMar><w:left w:w="85" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' +
        pcts.map(function (v) { return '<w:gridCol w:w="' + w(v) + '"/>'; }).join('') + '</w:tblGrid>' + rows.map(function (row) {
          var i = 0;
          return row.replace(/<w:tcW w:w="@(\d+)@"/g, function (m0, span) { var sum = 0; for (var k = 0; k < Number(span); k++) sum += w(pcts[i++] || 0); return '<w:tcW w:w="' + sum + '"'; });
        }).join('') + '</w:tbl>';
    }
    function pack(body) {
      var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
      var HDR = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
      var REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
      var sect = ngang ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/>'
        : '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1701" w:header="567" w:footer="567" w:gutter="0"/>';
      var doc = HDR + '<w:document ' + NS + '><w:body>' + body + '<w:sectPr>' + sect + '</w:sectPr></w:body></w:document>';
      var styles = HDR + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr>' +
        '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="vi-VN"/>' +
        '</w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
        '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>';
      return zip([
        ['[Content_Types].xml', HDR + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
          '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
          '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
        ['_rels/.rels', HDR + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + REL + 'officeDocument" Target="word/document.xml"/></Relationships>'],
        ['word/document.xml', doc],
        ['word/styles.xml', styles],
        ['word/_rels/document.xml.rels', HDR + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="' + REL + 'styles" Target="styles.xml"/></Relationships>']
      ]);
    }
    return { p: p, than: than, doan: doan, tc: tc, tr: tr, tbl: tbl, pack: pack };
  }


  // Đóng gói ZIP (không nén) cho .docx
  var CRC = (function () {
    var t = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], cd = [], off = 0;
    var d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    function hdr(len) { var b = new Uint8Array(len); return { b: b, v: new DataView(b.buffer) }; }
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data);
      var h = hdr(30), v = h.v;
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true); v.setUint16(8, 0, true);
      v.setUint16(10, time, true); v.setUint16(12, date, true); v.setUint32(14, crc, true);
      v.setUint32(18, data.length, true); v.setUint32(22, data.length, true); v.setUint16(26, name.length, true); v.setUint16(28, 0, true);
      parts.push(h.b, name, data);
      var c = hdr(46), u = c.v;
      u.setUint32(0, 0x02014b50, true); u.setUint16(4, 20, true); u.setUint16(6, 20, true); u.setUint16(8, 0x0800, true); u.setUint16(10, 0, true);
      u.setUint16(12, time, true); u.setUint16(14, date, true); u.setUint32(16, crc, true);
      u.setUint32(20, data.length, true); u.setUint32(24, data.length, true); u.setUint16(28, name.length, true);
      u.setUint32(42, off, true);
      cd.push(c.b, name);
      off += 30 + name.length + data.length;
    });
    var cdLen = cd.reduce(function (s, b) { return s + b.length; }, 0);
    var e = hdr(22), ev = e.v;
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdLen, true); ev.setUint32(16, off, true);
    var all = parts.concat(cd, [e.b]), len = all.reduce(function (s, b) { return s + b.length; }, 0), out = new Uint8Array(len), p = 0;
    all.forEach(function (b) { out.set(b, p); p += b.length; });
    return out;
  }

  // ---------------- Nội dung các văn bản ----------------
  var KY = 'từ ngày 15/12/2025 đến hết ngày 14/12/2026';
  var KH = 'Kế hoạch số 481/KH-UBND ngày 04/12/2026 của UBND tỉnh';
  var CHAM = '…………';

  function tenDv(hs) { return hs.donVi.ten; }
  function laXa(hs) { return hs.donVi.loai === 'XA'; }
  function coQuan(hs) { return laXa(hs) ? 'UBND ' + lcDau(tenDv(hs)) : tenDv(hs); }
  function lcDau(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  /** Chỉ dùng khi dựng tài liệu mẫu (tools/tao-mau.js): { so, ngayDay, ngayNgan, chucVu, thuTruong, lapBieu, luu } - số, ngày, người ký giả định. */
  var KM = null;
  /** Phần đầu báo cáo: tên cơ quan, quốc hiệu, tiêu ngữ, địa danh ngày tháng. */
  function dauVanBan(D, hs) {
    var trai = laXa(hs) ? [{ t: 'ỦY BAN NHÂN DÂN', b: true }, { t: '\n' + tenDv(hs).toUpperCase(), b: true }] : [{ t: 'UBND TỈNH THANH HÓA' }, { t: '\n' + tenDv(hs).toUpperCase(), b: true }];
    return D.tbl([40, 60], [D.tr([
      D.tc([D.p(trai, { jc: 'center', sz: 26 }), D.p(KM ? 'Số: ' + KM.so : 'Số:        /BC-' + CHAM, { jc: 'center', sz: 26, before: 120 })], 3628),
      D.tc([D.p([{ t: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', b: true, sz: 24 }, { t: '\nĐộc lập - Tự do - Hạnh phúc', b: true }], { jc: 'center' }),
        D.p(KM ? KM.ngayDay : CHAM + ', ngày      tháng      năm 2026', { jc: 'center', i: true, before: 120 })], 5443)
    ])], false);
  }

  function kyTen(D, trai, phai) {
    return D.tbl([50, 50], [D.tr([D.tc(trai, 0, {}), D.tc(phai, 0, { jc: 'center' })])], false);
  }

  function kyBieu(D) {
    return D.p('', { before: 200 }) + D.tbl([50, 50], [D.tr([
      D.tc([D.p(KM ? [{ t: 'Người lập biểu', b: true }, { t: '\n(Đã ký)', i: true }, { t: '\n\n' + KM.lapBieu, b: true }] : [{ t: 'Người lập biểu', b: true }, { t: '\n(Ký, ghi rõ họ tên, chức vụ, đơn vị)', i: true, sz: 24 }], { jc: 'center' })], 0),
      D.tc([D.p(KM ? [{ t: KM.chucVu, b: true }, { t: '\n(Đã ký số)', i: true }, { t: '\n\n' + KM.thuTruong, b: true }] : [{ t: 'Thủ trưởng cơ quan, đơn vị', b: true }, { t: '\n(Ký số, ghi rõ họ tên, chức vụ)', i: true, sz: 24 }], { jc: 'center' })], 0)
    ])], false);
  }

  function nguonDaRa(hs) {
    var n = (hs.keKhai || {}).nguon || {};
    return GT_NGUON.filter(function (g) { return n[g.k]; }).map(function (g) { return lcDau(g.t); });
  }

  function thoiGianRa(hs) {
    return 'Phạm vi rà soát: toàn bộ các vụ việc, yêu cầu giải trình phát sinh trong thời kỳ ' + KY + ' và vụ việc, yêu cầu giải trình từ năm trước chưa đánh giá chuyển sang.';
  }

  function baoCao(hs) {
    var D = tao(false), than = D.than, k = hs.keKhai || {}, ds = hs.vuViec || [], m = gtMau03(ds), cq = coQuan(hs);
    var H = function (t) { return than(t, { b: true, before: 120, keep: true }); };
    var b = dauVanBan(D, hs) +
      D.p('BÁO CÁO', { jc: 'center', b: true, before: 240 }) +
      D.p('Kết quả đánh giá hiệu quả thực hiện trách nhiệm giải trình\ntrong thực hiện nhiệm vụ, công vụ năm 2026', { jc: 'center', b: true }) +
      D.p('Kính gửi: Ủy ban nhân dân tỉnh Thanh Hóa (qua Thanh tra tỉnh).', { jc: 'center', before: 240, after: 240 }) +
      than('Thực hiện ' + KH + ' và Hướng dẫn của Thanh tra tỉnh về đánh giá hiệu quả thực hiện trách nhiệm giải trình trong thực hiện nhiệm vụ, công vụ năm 2026, ' + cq + ' báo cáo kết quả như sau:');
    var nguon = nguonDaRa(hs);
    var raSoat = than(thoiGianRa(hs)) + (nguon.length ? than('Các nguồn thông tin đã rà soát: ' + nguon.join('; ') + '.') : '') + D.doan(k.chiDao);

    if (gtKhongPhaiDanhGia(ds)) {
      b += H('I. VIỆC TỔ CHỨC RÀ SOÁT') + raSoat + H('II. KẾT QUẢ RÀ SOÁT');
      if (!ds.length) b += than('1. Trong thời kỳ ' + KY + ', ' + cq + ' không phát sinh vụ việc, yêu cầu giải trình.');
      else {
        b += than('1. Trong thời kỳ ' + KY + ', ' + cq + ' phát sinh ' + ds.length + ' yêu cầu giải trình nhưng không đáp ứng điều kiện giải trình theo quy định hoặc đến hết ngày 14/12/2026 còn trong thời hạn giải trình (chuyển sang năm 2027), cụ thể:');
        ds.forEach(function (v) { b += than('- ' + v.maSo + ': ' + v.ten + '; loại (' + v.loai + '); lý do: ' + v.ghiChu + (/[.;]$/.test(v.ghiChu) ? '' : '.')); });
      }
      b += than('2. Không có vụ việc, yêu cầu giải trình từ năm trước chưa đánh giá chuyển sang.') +
        H('III. KẾT LUẬN') +
        than('Căn cứ kết quả rà soát, ' + cq + ' không thuộc trường hợp tổ chức đánh giá, xếp loại hiệu quả thực hiện trách nhiệm giải trình trong thực hiện nhiệm vụ, công vụ năm 2026. Thủ trưởng cơ quan, đơn vị chịu trách nhiệm về tính chính xác của kết quả rà soát.') +
        H('IV. KIẾN NGHỊ, ĐỀ XUẤT') + (k.kienNghi ? D.doan(k.kienNghi) : than('Không.')) +
        than([{ t: 'Hồ sơ kèm theo: ', i: true }, { t: '(1) Mẫu số 03; (2) Mẫu số 04.', i: true }], { before: 120 });
    } else {
      var duoc = ds.filter(function (v) { return gtLoai(v.loai).tinh; });
      var n968 = duoc.filter(function (v) { return v.boTieuChi === '968'; }).length, khac = {}, tt = 1;
      duoc.forEach(function (v) { if (v.boTieuChi === 'KHAC') khac[v.tenBoTieuChi] = (khac[v.tenBoTieuChi] || 0) + 1; });
      var xl = gtXepLoai(ds), cn = gtXepLoaiCaNhan(ds);
      var dem = function (t) { return cn.filter(function (c) { return c.xepLoai === t; }).length; };
      b += H('I. CÔNG TÁC LÃNH ĐẠO, CHỈ ĐẠO TỔ CHỨC THỰC HIỆN ĐÁNH GIÁ') + (k.chiDao ? '' : than(CHAM + CHAM + CHAM)) + raSoat +
        H('II. CÁC BỘ TIÊU CHÍ ĐƯỢC ÁP DỤNG');
      if (n968) b += than((tt++) + '. Bộ tiêu chí ban hành kèm theo Quyết định số 968/QĐ-TTCP ngày 21/10/2026 của Tổng Thanh tra Chính phủ: ' + n968 + ' vụ việc.');
      Object.keys(khac).forEach(function (t) { b += than((tt++) + '. Bộ tiêu chí ban hành kèm theo ' + t + ': ' + khac[t] + ' vụ việc.'); });
      b += H('III. KẾT QUẢ ĐÁNH GIÁ') +
        than('1. Tổng số vụ việc, yêu cầu giải trình phát sinh trong năm: ' + m['1'] + ', trong đó:') +
        than('a) Số vụ việc, yêu cầu giải trình không đáp ứng điều kiện giải trình theo quy định của pháp luật: ' + m['1.1'] + ';') +
        than('b) Số vụ việc, yêu cầu giải trình đáp ứng điều kiện giải trình theo quy định của pháp luật: ' + m['1.2'] + ', trong đó:') +
        than('- Số vụ việc được giải trình trong năm: ' + m['1.2.1'] + ', gồm: số đã hoàn thành giải trình và chưa được đánh giá theo yêu cầu: ' + m['1.2.1.1'] +
          '; số đã hoàn thành giải trình và đã được đánh giá theo yêu cầu: ' + m['1.2.1.2'] + '; số đến hết ngày 14/12/2026 chưa hoàn thành việc giải trình và đã quá hạn giải trình: ' + m['1.2.1.3'] +
          '; số đến hết ngày 14/12/2026 chưa hoàn thành việc giải trình và vẫn trong thời hạn giải trình (chuyển sang năm 2027): ' + m['1.2.1.4'] + ';') +
        than('- Số vụ việc không được thực hiện giải trình trong năm: ' + m['1.2.2'] + '.') +
        than('2. Số vụ việc, yêu cầu giải trình từ năm trước chưa đánh giá chuyển sang: ' + m['2'] + '.') +
        than('3. Tổng số vụ việc, yêu cầu giải trình được đánh giá (định kỳ và theo yêu cầu): ' + m['3'] + ', trong đó: số vụ việc được đánh giá "Đạt": ' + m['4'] + '; số vụ việc được đánh giá "Không đạt": ' + m['5'] +
          (m.chuaCham ? '; chưa có điểm: ' + m.chuaCham : '') + '.') +
        H('IV. KẾT QUẢ XẾP LOẠI') +
        than('1. Đối với cơ quan, đơn vị: tỷ lệ số vụ việc "Đạt" trên tổng số vụ việc phải giải trình trong năm: ' + xl.dat + '/' + xl.tong + ' = ' + gtSo2(xl.tyLe) + '%; xếp loại: "' + (m.chuaCham ? CHAM : xl.xepLoai) + '".') +
        than(cn.length ? '2. Đối với cá nhân: tổng số ' + cn.length + ' cá nhân có vụ việc được đánh giá; trong đó xếp loại "Thực hiện tốt": ' + dem('Thực hiện tốt') + ' người; "Đạt yêu cầu": ' + dem('Đạt yêu cầu') +
          ' người; "Không đạt yêu cầu": ' + dem('Không đạt yêu cầu') + ' người (danh sách chi tiết tại hồ sơ báo cáo của các cá nhân kèm theo).' : '2. Đối với cá nhân: không có cá nhân có vụ việc được đánh giá.') +
        H('V. NHẬN XÉT, ĐÁNH GIÁ');
      [['1. Ưu điểm', 'uuDiem'], ['2. Hạn chế, thiếu sót', 'hanChe'], ['3. Trách nhiệm của cơ quan, tổ chức, đơn vị, cá nhân có vụ việc, yêu cầu giải trình được đánh giá "Không đạt"', 'trachNhiem'],
        ['4. Biện pháp xử lý vi phạm quy định pháp luật về thực hiện trách nhiệm giải trình (nếu có)', 'xuLy'], ['5. Biện pháp khắc phục hạn chế, thiếu sót', 'khacPhuc']].forEach(function (r) {
        b += than(r[0] + ':' + (k[r[1]] ? '' : ' ' + CHAM + CHAM)) + D.doan(k[r[1]]);
      });
      b += H('VI. KIẾN NGHỊ, ĐỀ XUẤT') + (k.kienNghi ? D.doan(k.kienNghi) : than('Không.')) +
        than([{ t: 'Hồ sơ kèm theo: (1) Mẫu số 03; (2) Mẫu số 04 (đã ghi điểm, kết quả); (3) Phiếu chấm điểm của cơ quan, đơn vị; (4) Hồ sơ báo cáo kết quả đánh giá của các cá nhân (báo cáo tổng hợp và phiếu chấm điểm); (5) Tài liệu, dữ liệu kiểm chứng bản điện tử của từng vụ việc và Danh mục tài liệu kiểm chứng (Mẫu DMKC).', i: true }], { before: 120 });
    }
    b += D.p('', { before: 200 }) + kyTen(D,
      [D.p([{ t: 'Nơi nhận:', b: true, i: true, sz: 24 }, { t: '\n- UBND tỉnh (qua Thanh tra tỉnh);\n- Lưu: VT, ' + (KM ? KM.luu : '…') + '.', sz: 22 }])],
      [D.p(KM ? [{ t: KM.chucVu, b: true }, { t: '\n(Đã ký số)', i: true }, { t: '\n\n' + KM.thuTruong, b: true }] : [{ t: 'THỦ TRƯỞNG CƠ QUAN, ĐƠN VỊ', b: true }, { t: '\n(Ký số, ghi rõ họ tên)', i: true, sz: 24 }], { jc: 'center' })]);
    return D.pack(b);
  }

  function dauBieu(D, mau, kem, tieuDe, hs) {
    return D.p(mau, { jc: 'right', b: true }) + D.p(kem, { jc: 'right', i: true, sz: 24 }) +
      tieuDe.map(function (t, i) { return D.p(t, { jc: 'center', b: true, before: i ? 0 : 160 }); }).join('') +
      D.p('NĂM ' + GT_NAM, { jc: 'center', b: true }) +
      D.p('(Kèm theo Báo cáo số ' + (KM ? KM.so : '……') + ' ngày ' + (KM ? KM.ngayNgan : '……') + ' của ' + coQuan(hs) + ')', { jc: 'center', i: true }) +
      D.p('CƠ QUAN: ' + coQuan(hs).toUpperCase(), { before: 160, after: 120, b: true });
  }
  var KEM3910 = '(Kèm theo Công văn số 3910/TTCP-C.IV ngày 21/10/2026 của Thanh tra Chính phủ)';

  function mau03(hs) {
    var D = tao(true), m = gtMau03(hs.vuViec || []), W = [8, 67, 10, 15], sz = 26;
    var rows = [D.tr(['TT', 'Nội dung', 'Số liệu', 'Ghi chú'].map(function (t, i) { return D.tc(t, 0, { jc: 'center', b: true, sz: sz, v: 'center' }); }), true)];
    GT_MAU03_DONG.forEach(function (d) {
      var c1 = d[0].length <= 1;
      rows.push(D.tr([D.tc(d[0], 0, { jc: 'center', sz: sz, b: c1 }), D.tc(d[1], 0, { jc: 'both', sz: sz, b: c1 }), D.tc(String(m[d[0]]), 0, { jc: 'center', sz: sz, b: c1 }),
        D.tc(d[0] === '3' && m.chuaCham ? 'Trong đó ' + m.chuaCham + ' vụ việc chưa có điểm' : '', 0, { sz: 24 })]));
    });
    return D.pack(dauBieu(D, 'Mẫu số 03', KEM3910, ['BIỂU TỔNG HỢP SỐ LIỆU VỤ VIỆC, YÊU CẦU GIẢI TRÌNH', 'CỦA CƠ QUAN, TỔ CHỨC, ĐƠN VỊ'], hs) + D.tbl(W, rows, true) + kyBieu(D));
  }

  function cotKetQua(v) {
    var l = gtLoai(v.loai);
    if (!l.tinh) return '';
    var kq = gtKetQua(v);
    return 'X' + (v.diem !== undefined && v.diem !== '' && !l.khongDat ? '; ' + gtSo2(gtNum(v.diem)) + ' điểm' : '') + (kq ? '; ' + kq : '');
  }
  function ghiChuVv(v) { return [v.ghiChu, v.vbDanhGia ? 'Kết quả đánh giá theo yêu cầu: ' + v.vbDanhGia : '', v.boTieuChi === 'KHAC' ? 'Bộ tiêu chí: ' + v.tenBoTieuChi : ''].filter(String).join('; '); }

  function mau04(hs) {
    var D = tao(true), ds = hs.vuViec || [], sz = 24;
    var H = function (ts) { return D.tr(ts.map(function (t) { return D.tc(t, 0, { jc: 'center', b: true, sz: sz, v: 'center' }); }), true); };
    var o = { sz: sz }, g = { sz: sz, jc: 'center' };
    function bang(phan) {
      var caNhan = phan === 'II', W = caNhan ? [4, 11, 24, 13, 13, 8, 15, 12] : [4, 11, 28, 16, 8, 19, 14];
      var rows = [H(['TT', 'Mã số vụ việc, yêu cầu giải trình', 'Tên vụ việc, yêu cầu giải trình'].concat(caNhan ? ['Tên cá nhân được yêu cầu giải trình', 'Tên cơ quan, tổ chức, đơn vị nơi cá nhân công tác'] : ['Tên cơ quan, tổ chức, đơn vị được yêu cầu giải trình'])
        .concat(['Loại vụ việc, yêu cầu giải trình', 'Ghi chú (Lý do, thông tin bổ sung)', 'Được đánh giá trong năm đánh giá; điểm, xếp loại kết quả']))];
      var l = ds.filter(function (v) { return v.phan === phan; });
      l.forEach(function (v, i) {
        rows.push(D.tr([D.tc(String(i + 1), 0, g), D.tc(v.maSo || '', 0, g), D.tc(v.ten, 0, o), D.tc(v.chuThe, 0, o)].concat(caNhan ? [D.tc(v.noiCongTac || tenDv(hs), 0, o)] : [])
          .concat([D.tc('(' + v.loai + ')', 0, g), D.tc(ghiChuVv(v), 0, o), D.tc(cotKetQua(v), 0, g)])));
      });
      if (!l.length) rows.push(D.tr([D.tc(ds.length ? 'Không có' : 'Không phát sinh vụ việc, yêu cầu giải trình trong năm ' + GT_NAM, 0, { span: W.length, jc: 'center', sz: sz })]));
      return D.tbl(W, rows, true);
    }
    return D.pack(dauBieu(D, 'Mẫu số 04', KEM3910, ['DANH MỤC CÁC VỤ VIỆC, YÊU CẦU GIẢI TRÌNH TRONG NĂM'], hs) +
      D.p('I. Các vụ việc, yêu cầu giải trình cơ quan, tổ chức, đơn vị phải giải trình', { b: true, after: 80 }) + bang('I') +
      D.p('II. Các vụ việc, yêu cầu giải trình của cá nhân', { b: true, before: 200, after: 80 }) + bang('II') + kyBieu(D));
  }

  function dmkc(hs) {
    var D = tao(true), sz = 24, o = { sz: sz }, g = { sz: sz, jc: 'center' }, W = [5, 15, 9, 38, 21, 12], n = 0;
    var rows = [D.tr(['TT', 'Mã số vụ việc, yêu cầu giải trình', 'Mã tiêu chí', 'Tên tài liệu, dữ liệu kiểm chứng (tên loại, số, ngày, cơ quan ban hành)', 'Tên tệp điện tử', 'Ghi chú']
      .map(function (t) { return D.tc(t, 0, { jc: 'center', b: true, sz: sz, v: 'center' }); }), true)];
    (hs.vuViec || []).forEach(function (v) {
      var fs = ((hs.files || {})[v.maSo] || []).filter(function (f) { return f.loaiTep !== 'PHIEU'; });
      fs.sort(function (a, b) { return GT_TEP_VU_VIEC.indexOf(a.loaiTep) - GT_TEP_VU_VIEC.indexOf(b.loaiTep) || String(a.ten).localeCompare(b.ten); });
      fs.forEach(function (f) {
        rows.push(D.tr([D.tc(String(++n), 0, g), D.tc(v.maSo, 0, g), D.tc(f.loaiTep, 0, g), D.tc(f.moTa || '', 0, o), D.tc(String(f.ten).replace(/\.pdf$/i, ''), 0, o), D.tc('', 0, o)]));
      });
    });
    if (!n) rows.push(D.tr([D.tc('Chưa có tài liệu kiểm chứng được tải lên', 0, { span: 6, jc: 'center', sz: sz })]));
    return D.pack(dauBieu(D, 'Mẫu DMKC', '(Kèm theo Hướng dẫn của Thanh tra tỉnh)', ['DANH MỤC TÀI LIỆU, DỮ LIỆU KIỂM CHỨNG'], hs) + D.tbl(W, rows, true) + kyBieu(D));
  }


  // ---------------- Phiếu chấm điểm (Mẫu TT-01, TT-03; khung Mẫu số 06, 07) và báo cáo cá nhân (Mẫu TT-02) ----------------
  var KEM968 = '(Kèm theo Quyết định số 968/QĐ-TTCP ngày 21/10/2026 của Tổng Thanh tra Chính phủ)';
  var CHAM_DAI = '……………………………………………………………………………………………………';
  function soTD(n) { return String(n).replace('.', ','); }
  function tachTen(chuThe) { var a = String(chuThe || '').split(','); return { ten: a[0].trim(), chucVu: a.slice(1).join(',').trim() }; }
  /** Ô chữ ký: tiêu đề đậm, dòng hướng dẫn hoặc "(Đã ký)" và họ tên khi dựng tài liệu mẫu. */
  function oKy(D, ngay, tieuDe, hoTen) {
    var r = [];
    if (ngay) r.push({ t: ngay + '\n', i: true });
    r.push({ t: tieuDe, b: true });
    if (hoTen) r.push({ t: '\n(Đã ký)', i: true }, { t: '\n\n' + hoTen, b: true });
    else r.push({ t: '\n(Ký, ghi rõ họ tên, chức vụ, đơn vị)', i: true, sz: 24 }, { t: '\n\n\n' });
    return D.tc([D.p(r, { jc: 'center' })], 0);
  }
  var NGAY_KY = '……, ngày … tháng … năm …';
  /** Vụ việc của UBND tỉnh, Chủ tịch UBND tỉnh (nhóm III, mã VPUB): Văn phòng UBND tỉnh xác nhận phiếu, báo cáo. */
  var XN_VPUB = 'Xác nhận của Văn phòng UBND tỉnh';

  /**
   * Phiếu chấm điểm một vụ việc, điền sẵn theo dữ liệu trên trang.
   * ky (tùy chọn, dùng cho tài liệu mẫu): { ngay, nguoi1, nguoi2 } - họ tên người ký; { nguoiYeuCau, thoiGianGT, hinhThuc } - thông tin vụ việc khi trang không lưu;
   * ghiNhom { A: [căn cứ chấm, tài liệu], … } cho Bộ tiêu chí khác; raSoat { luuY, coQuan, nguoi, ngay, thuTruong, nguoiKy, lyDo, quyetDinh } - phần rà soát giả định.
   */
  function phieu(hs, v, ky) {
    ky = ky || {};
    var D = tao(true), kieu = gtKieuPhieu(v), caNhan = kieu === 'CN', khac = v.boTieuChi === 'KHAC', sz = 22;
    var mau = khac ? (caNhan ? 'Mẫu số 06' : 'Mẫu số 07') : (caNhan ? 'Mẫu TT-01' : 'Mẫu TT-03');
    var L = function (t) { return D.p(t, { before: 40 }); };
    var H = function (t) { return D.p(t, { b: true, before: 140, after: 40, keep: true }); };
    var R = caNhan ? ['I', 'II', 'III', 'IV', 'V', 'VI'] : ['II', 'III', 'IV', 'V', 'VI', 'VII'];
    var b = D.p(mau, { jc: 'right', b: true }) + D.p(khac ? KEM3910 : KEM968, { jc: 'right', i: true, sz: 24 }) +
      D.p('PHIẾU CHẤM ĐIỂM', { jc: 'center', b: true, before: 160 }) +
      D.p('TỪNG VỤ VIỆC, YÊU CẦU GIẢI TRÌNH CỦA ' + (caNhan ? 'CÁ NHÂN' : 'CƠ QUAN, TỔ CHỨC, ĐƠN VỊ'), { jc: 'center', b: true }) +
      D.p('THEO BỘ TIÊU CHÍ ĐÁNH GIÁ HIỆU QUẢ THỰC HIỆN TRÁCH NHIỆM GIẢI TRÌNH TRONG THỰC HIỆN NHIỆM VỤ, CÔNG VỤ THUỘC LĨNH VỰC QUẢN LÝ NHÀ NƯỚC ' +
        (khac ? 'CỦA BỘ, CƠ QUAN NGANG BỘ' : 'CỦA THANH TRA CHÍNH PHỦ'), { jc: 'center', b: true }) +
      D.p('Năm đánh giá: ' + GT_NAM, { jc: 'center', before: 120, after: 120 });
    if (khac) b += L('Bộ tiêu chí áp dụng: ' + (v.tenBoTieuChi || CHAM));
    if (caNhan) {
      var cn = tachTen(v.chuThe);
      b += L('Họ và tên: ' + cn.ten) + L('Chức vụ Đảng (nếu có): ' + (ky.chucVuDang || CHAM)) + L('Chức vụ chính quyền: ' + (cn.chucVu || CHAM)) +
        L('Cơ quan, đơn vị công tác: ' + (v.noiCongTac || CHAM));
    } else b += L('I. Cơ quan/tổ chức/đơn vị thực hiện giải trình: ' + (v.chuThe || coQuan(hs)));
    b += H(R[0] + '. Vụ việc, yêu cầu giải trình') +
      L('1. Mã số vụ việc, yêu cầu giải trình: ' + (v.maSo || CHAM)) + L('2. Tên vụ việc, yêu cầu giải trình: ' + (v.ten || CHAM)) +
      L('3. Cơ quan, tổ chức, cá nhân yêu cầu giải trình: ' + (v.nguoiYeuCau || ky.nguoiYeuCau || CHAM)) + L('4. Thời gian thực hiện việc giải trình: ' + (v.thoiGianGT || ky.thoiGianGT || CHAM)) +
      L('5. Hình thức giải trình: ' + (v.hinhThuc || ky.hinhThuc || CHAM));
    var tep = ((hs.files || {})[v.maSo] || []).filter(function (x) { return x.loaiTep !== 'PHIEU'; });
    b += H(R[1] + '. Tài liệu, dữ liệu kiểm chứng:') + (tep.length ? tep.map(function (x, i) {
      return L((i + 1) + '. ' + (x.moTa || 'Tài liệu kiểm chứng') + ' (tệp ' + String(x.ten).replace(/\.pdf$/i, '') + ').');
    }).join('') : L(CHAM_DAI));
    b += H(R[2] + '. Chấm điểm');
    var o = function (t, them) { return D.tc(t, 0, Object.assign({ sz: sz }, them || {})); };
    var rows = [D.tr([khac ? 'TIÊU CHÍ ĐÁNH GIÁ' : 'TÊN TIÊU CHÍ ĐÁNH GIÁ', 'CÁCH TÍNH ĐIỂM', 'YÊU CẦU TÀI LIỆU, SỐ LIỆU PHỤC VỤ ĐÁNH GIÁ', 'ĐIỂM TỐI ĐA', 'ĐIỂM TỰ ĐÁNH GIÁ']
      .map(function (t) { return o(t, { jc: 'center', b: true, v: 'center' }); }), true)];
    var g = { jc: 'center' }, gd = { jc: 'center', b: true };
    if (khac) {
      GT_NHOM_KHAC.forEach(function (n) {
        var d = (v.chamNhom || {})[n.ma], gn = (ky.ghiNhom || {})[n.ma];
        rows.push(D.tr([o(n.ma + '. ' + n.ten.toUpperCase(), { b: true }), o(gn ? gn[0] : ''), o(gn ? gn[1] : ''), o(String(n.toiDa), gd), o(d === undefined || d === '' ? '' : gtSo2(gtNum(d)), gd)]));
        if (!gn) rows.push(D.tr([o('(Ghi các tiêu chí thành phần ' + n.ma + '.1, ' + n.ma + '.2, … theo Bộ tiêu chí của bộ, ngành)', { i: true }), o(''), o(''), o(''), o('')]));
      });
    } else {
      GT_TIEU_CHI[kieu].forEach(function (t) {
        var d = gtDiemDong(kieu, t, v.cham), dam = !t.cachTinh;
        rows.push(D.tr([o(t.ma + '. ' + t.ten, { b: dam }), o(dam ? '' : t.cachTinh.split('\n')), o(dam ? '' : t.taiLieu.split('\n')),
          o(soTD(t.toiDa), dam ? gd : g), o(d === null ? '' : gtSo2(d), dam ? gd : g)]));
      });
    }
    var coDiem = v.diem !== undefined && v.diem !== null && v.diem !== '';
    rows.push(D.tr([o('TỔNG ĐIỂM ĐÁNH GIÁ', { b: true }), o(''), o(''), o('100', gd), o(coDiem ? gtSo2(gtNum(v.diem)) : '', gd)]));
    b += D.tbl([24, 34, 25, 8, 9], rows, true) +
      D.p('Lưu ý:', { b: true, sz: 24, before: 100 }) +
      D.p('1. Điểm của từng tiêu chí được làm tròn đến 2 chữ số thập phân sau dấu phẩy; Tổng điểm là tổng các điểm tiêu chí đã được làm tròn đến 2 chữ số thập phân sau dấu phẩy.', { sz: 24, jc: 'both' }) +
      D.p('2. Tài liệu, số liệu phục vụ đánh giá phải thuộc vụ việc, yêu cầu giải trình được đánh giá, bảo đảm đầy đủ, chính xác và có thể kiểm chứng.', { sz: 24, jc: 'both' }) +
      D.p(R[3] + '. Kết quả tự đánh giá: ' + (gtKetQua(v) ? '"' + gtKetQua(v) + '"' : '……………… ("Đạt" hay "Không đạt")'), { b: true, before: 160, after: 80 });
    if (caNhan) b += D.than('Tôi xin cam đoan việc chấm điểm, thông tin, số liệu, tài liệu kiểm chứng là hoàn toàn chính xác và chịu trách nhiệm trước pháp luật về kết quả tự chấm điểm, thông tin, số liệu, tài liệu kiểm chứng./.') +
      D.tbl([50, 50], [D.tr([v.ubt ? oKy(D, '', XN_VPUB) : D.tc('', 0), oKy(D, ky.ngay || NGAY_KY, 'Người tự đánh giá', ky.nguoi1)])], false);
    else b += D.tbl([50, 50], [D.tr([oKy(D, '', v.ubt ? XN_VPUB : 'Thủ trưởng cơ quan, tổ chức, đơn vị tự đánh giá', ky.nguoi1),
      oKy(D, ky.ngay || NGAY_KY, 'Người được giao tham mưu đánh giá', ky.nguoi2)])], false);
    // Phần dành cho cơ quan, đơn vị rà soát và người có thẩm quyền (để trống)
    var doiTuong = caNhan ? 'cá nhân' : 'cơ quan, tổ chức, đơn vị', rs = ky.raSoat, dongRs;
    if (rs) {
      var nh = khac ? GT_NHOM_KHAC.map(function (n) { return [n.ma + '. ' + n.ten, gtNum((v.chamNhom || {})[n.ma])]; }) :
        GT_TIEU_CHI[kieu].filter(function (t) { return !t.cachTinh; }).map(function (t) { return [t.ma + '. ' + t.ten, gtDiemDong(kieu, t, v.cham)]; });
      dongRs = nh.map(function (n, i) { return D.tr([o(String(i + 1), g), o(n[0]), o(gtSo2(n[1]), g), o(gtSo2(n[1]), g), o(rs.lyDo)]); });
      dongRs.push(D.tr([o(''), o('Tổng điểm', { b: true }), o(gtSo2(gtNum(v.diem)), gd), o(gtSo2(gtNum(v.diem)), gd), o('')]));
    } else dongRs = [D.tr([o('1', g), o('…'), o(''), o(''), o('')]), D.tr([o('2', g), o('…'), o(''), o(''), o('')])];
    b += H(R[4] + '. KẾT QUẢ RÀ SOÁT, KIỂM TRA CỦA CƠ QUAN, ĐƠN VỊ ĐƯỢC PHÂN CÔNG') +
      (rs && rs.luuY ? D.p([{ t: rs.luuY.replace('{V}', R[4]).replace('{VI}', R[5]), i: true, color: 'C00000' }], { sz: 24, jc: 'both', after: 40 }) : '') +
      L('Tên cơ quan, đơn vị rà soát, kiểm tra: ' + (rs ? rs.coQuan : CHAM + CHAM + CHAM)) + L('Tên người được giao nhiệm vụ rà soát, kiểm tra: ' + (rs ? rs.nguoi : CHAM + CHAM + CHAM)) + D.p('', { after: 60 }) +
      D.tbl([6, 34, 18, 14, 28], [D.tr(['TT', 'Tiêu chí đánh giá', 'Điểm tự chấm của ' + doiTuong, 'Điểm sau rà soát', 'Lý do điều chỉnh điểm'].map(function (t) { return o(t, { jc: 'center', b: true, v: 'center' }); }), true)].concat(dongRs), true) + D.p('', { after: 100 }) +
      D.tbl([50, 50], [D.tr([oKy(D, rs ? rs.ngay : NGAY_KY, 'Thủ trưởng cơ quan, đơn vị rà soát, kiểm tra', rs && rs.thuTruong), oKy(D, rs ? rs.ngay : NGAY_KY, 'Người rà soát, kiểm tra', rs && rs.nguoiKy)])], false) +
      H(R[5] + '. QUYẾT ĐỊNH CỦA NGƯỜI CÓ THẨM QUYỀN VỀ ĐIỂM TỰ ĐÁNH GIÁ CHÍNH THỨC TRONG TRƯỜNG HỢP ' + (caNhan ? 'CÁ NHÂN' : 'CƠ QUAN, TỔ CHỨC, ĐƠN VỊ TỰ ĐÁNH GIÁ') + ' CÓ Ý KIẾN ĐỐI VỚI ĐIỂM SAU RÀ SOÁT') +
      (rs ? L(rs.quyetDinh.replace('{dt}', doiTuong)) : L(CHAM_DAI) + L(CHAM_DAI) + D.tbl([50, 50], [D.tr([D.tc('', 0), oKy(D, NGAY_KY, 'Người có thẩm quyền')])], false));
    return D.pack(b);
  }

  /** Báo cáo tổng hợp của cá nhân (Mẫu TT-02), lập từ các vụ việc Phần II của cá nhân đó. ky (tùy chọn): { ngay, kinhGui, nguoi1, nguoi2 }. */
  function tt02(hs, tenCaNhan, ky) {
    ky = ky || {};
    var D = tao(true), sz = 24, khoa = String(tenCaNhan || '').trim().toLowerCase(), rs = ky.raSoat;
    var ds = (hs.vuViec || []).filter(function (v) { return v.phan === 'II' && String(v.chuThe || '').trim().toLowerCase() === khoa && gtLoai(v.loai) && gtLoai(v.loai).tinh; });
    if (!ds.length) throw new Error('Cá nhân chưa có vụ việc được đánh giá.');
    var cn = tachTen(ds[0].chuThe), x = gtXepLoai(ds), daCo = ds.filter(function (v) { return gtLoai(v.loai).daCo; }).length;
    var bo = [];
    ds.forEach(function (v) {
      var t = 'Bộ tiêu chí ban hành kèm theo ' + (v.boTieuChi === 'KHAC' ? v.tenBoTieuChi : 'Quyết định số 968/QĐ-TTCP ngày 21/10/2026 của Tổng Thanh tra Chính phủ');
      if (bo.indexOf(t) < 0) bo.push(t);
    });
    var o = function (t, them) { return D.tc(t, 0, Object.assign({ sz: sz }, them || {})); }, g = { jc: 'center' };
    var dau = function (ts) { return D.tr(ts.map(function (t) { return o(t, { jc: 'center', b: true, v: 'center' }); }), true); };
    var b = D.p('Mẫu TT-02', { jc: 'right', b: true }) + D.p(KEM968, { jc: 'right', i: true, sz: 24 }) +
      D.tbl([40, 60], [D.tr([
        D.tc([D.p([{ t: (ds[0].ubt ? TINH : coQuan(hs)).toUpperCase(), b: true }], { jc: 'center', sz: 26 }), D.p('Số văn bản: ' + (ky.soVb || '……'), { jc: 'center', sz: 26, before: 120 })], 0),
        D.tc([D.p([{ t: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', b: true, sz: 26 }, { t: '\nĐộc lập - Tự do - Hạnh phúc', b: true }], { jc: 'center' }),
          D.p(ky.ngay || NGAY_KY, { jc: 'center', i: true, before: 120 })], 0)])], false) +
      D.p('BÁO CÁO', { jc: 'center', b: true, before: 240 }) +
      D.p('TỔNG HỢP KẾT QUẢ ĐÁNH GIÁ HIỆU QUẢ THỰC HIỆN TRÁCH NHIỆM GIẢI TRÌNH TRONG THỰC HIỆN NHIỆM VỤ, CÔNG VỤ CỦA CÁ NHÂN', { jc: 'center', b: true }) +
      D.p('Năm đánh giá: ' + GT_NAM, { jc: 'center', before: 80 }) +
      D.p('Kính gửi: ' + (ky.kinhGui || CHAM + CHAM + CHAM) + '.', { jc: 'center', before: 160, after: 160 }) +
      D.than('Họ và tên: ' + cn.ten) + D.than('Chức vụ Đảng (nếu có): ' + (ky.chucVuDang || CHAM)) + D.than('Chức vụ chính quyền: ' + (cn.chucVu || CHAM)) +
      D.than('Đơn vị công tác: ' + (ds[0].noiCongTac || CHAM)) +
      D.than('Tôi xin báo cáo kết quả đánh giá hiệu quả thực hiện trách nhiệm giải trình trong thực hiện nhiệm vụ, công vụ của bản thân trong năm ' + GT_NAM + ' như sau:') +
      D.than('I. Tổng số vụ việc, yêu cầu giải trình được đánh giá: ' + ds.length + ', trong đó:') +
      D.than('- Số vụ việc, yêu cầu giải trình trong năm đã được đánh giá theo yêu cầu của cơ quan, tổ chức, đơn vị, cá nhân có thẩm quyền theo quy định: ' + daCo + ';') +
      D.than('- Số vụ việc, yêu cầu giải trình được đánh giá trong đợt đánh giá định kỳ của năm đánh giá hiện tại: ' + (ds.length - daCo) + '.') +
      D.than('II. Bộ tiêu chí đánh giá được áp dụng: ' + bo.join('; ') + '.') +
      D.than('III. Kết quả chấm điểm theo từng vụ việc, yêu cầu giải trình', { b: true, keep: true });
    var rows = [dau(['STT', 'Mã số vụ việc, yêu cầu giải trình', 'Tên vụ việc, yêu cầu giải trình', 'Kết quả chấm điểm (điểm)', 'Kết quả đánh giá ("Đạt" hoặc "Không đạt")', 'Ghi chú'])];
    ds.forEach(function (v, i) {
      var l = gtLoai(v.loai), coDiem = v.diem !== undefined && v.diem !== null && v.diem !== '';
      rows.push(D.tr([o(String(i + 1), g), o(v.maSo || '', g), o(v.ten), o(l.khongDat ? 'Không chấm điểm do không thực hiện giải trình' : coDiem ? gtSo2(gtNum(v.diem)) : '', g),
        o(gtKetQua(v), g), o(ghiChuVv(v))]));
    });
    var bangXl = function (dien) {
      return D.tbl([25, 25, 30, 20], [dau(['Số vụ việc, yêu cầu giải trình được đánh giá ở mức "Đạt" (A)', 'Tổng số vụ việc, yêu cầu phải giải trình trong năm (B)',
        'Tỷ lệ số vụ việc, yêu cầu giải trình được đánh giá ở mức "Đạt" trên Tổng số vụ việc, yêu cầu phải giải trình trong năm (A/B x 100%)', 'Kết quả tự xếp loại']),
        D.tr((dien && !x.chuaCham ? [String(x.dat), String(x.tong), gtSo2(x.tyLe) + '%', x.xepLoai] : ['', '', '', '']).map(function (t) { return o(t, g); }))], true);
    };
    b += D.tbl([6, 15, 35, 13, 14, 17], rows, true) + D.than('IV. Kết quả tự xếp loại đánh giá đối với cá nhân', { b: true, before: 160, keep: true }) + bangXl(true) +
      D.than('Kèm theo Báo cáo này là Phiếu chấm điểm của từng vụ việc, yêu cầu giải trình. Tôi xin cam đoan thông tin, số liệu, tài liệu kiểm chứng là hoàn toàn chính xác và chịu trách nhiệm trước pháp luật về kết quả tự đánh giá, thông tin, số liệu, tài liệu kiểm chứng./.', { before: 120 }) +
      D.tbl([50, 50], [D.tr([D.tc('', 0), oKy(D, ky.ngay || NGAY_KY, 'Người báo cáo', ky.nguoi1)])], false) +
      D.p(ds[0].ubt ? 'V. XÁC NHẬN CỦA VĂN PHÒNG UBND TỈNH' : 'V. XÁC NHẬN CỦA NGƯỜI ĐỨNG ĐẦU ĐƠN VỊ QUẢN LÝ TRỰC TIẾP', { b: true, before: 160 }) +
      D.tbl([50, 50], [D.tr([D.tc([D.p(ky.nguoi2 ? [{ t: '(Đã ký)', i: true }, { t: '\n\n' + ky.nguoi2, b: true }] :
        [{ t: '(Ký, ghi rõ họ tên, chức vụ, đơn vị)', i: true, sz: 24 }, { t: '\n\n\n' }], { jc: 'center' })], 0), D.tc('', 0)])], false) +
      D.p('VI. KẾT QUẢ RÀ SOÁT, KIỂM TRA CỦA CƠ QUAN, ĐƠN VỊ ĐẦU MỐI ĐƯỢC PHÂN CÔNG', { b: true, before: 160, after: 80 }) +
      (rs && rs.luuY ? D.p([{ t: rs.luuY.replace('{V}', 'VI').replace('{VI}', 'VII, Mục VIII').replace('lập phiếu', 'lập báo cáo').replace('hai mục này', 'các mục này'), i: true, color: 'C00000' }], { sz: 24, jc: 'both', after: 60 }) : '') +
      D.tbl([50, 50], [D.tr([oKy(D, rs ? rs.ngay : '', 'THỦ TRƯỞNG CƠ QUAN, ĐƠN VỊ ĐẦU MỐI', rs && rs.thuTruong), oKy(D, rs ? rs.ngay : '', 'NGƯỜI RÀ SOÁT, KIỂM TRA', rs && rs.nguoiKy)])], false) +
      D.p('VII. QUYẾT ĐỊNH CỦA NGƯỜI CÓ THẨM QUYỀN VỀ ĐIỂM TỰ ĐÁNH GIÁ CHÍNH THỨC TRONG TRƯỜNG HỢP CÁ NHÂN CÓ Ý KIẾN ĐỐI VỚI ĐIỂM SAU RÀ SOÁT', { b: true, before: 160, after: 80 }) +
      D.tbl([5, 14, 27, 13, 12, 16, 13], [dau(['STT', 'Mã số vụ việc, yêu cầu giải trình', 'Tên vụ việc, yêu cầu giải trình', 'Điểm tự chấm của cá nhân (điểm)', 'Điểm sau rà soát (điểm)',
        'Điểm tự đánh giá chính thức theo quyết định của Người có thẩm quyền (điểm)', 'Kết quả đánh giá ("Đạt" hoặc "Không đạt")'])].concat(rs ? ds.map(function (v, i) { var d = gtLoai(v.loai).khongDat ? '' : gtSo2(gtNum(v.diem)); return D.tr([o(String(i + 1), g), o(v.maSo || '', g), o(v.ten), o(d, g), o(d, g), o('Không phát sinh', g), o(gtKetQua(v), g)]); }) :
        [D.tr([o('1', g), o('…'), o('…'), o(''), o(''), o(''), o('')]), D.tr([o('2', g), o('…'), o('…'), o(''), o(''), o(''), o('')])]), true) +
      D.p('VIII. KẾT QUẢ TỰ XẾP LOẠI ĐÁNH GIÁ ĐỐI VỚI CÁ NHÂN SAU KHI CÓ QUYẾT ĐỊNH CỦA NGƯỜI CÓ THẨM QUYỀN VỀ ĐIỂM TỰ ĐÁNH GIÁ CHÍNH THỨC', { b: true, before: 160, after: 80 }) +
      (rs ? D.than(rs.quyetDinh.replace('{dt}', 'cá nhân') + ' Kết quả xếp loại giữ như Mục IV.') : bangXl(false) + D.p('', { after: 100 }) + D.tbl([50, 50], [D.tr([D.tc('', 0), oKy(D, NGAY_KY, 'Người có thẩm quyền')])], false)) +
      D.p('Ghi chú: Tỷ lệ phần trăm được tính đến hai chữ số thập phân sau dấu phẩy, không làm tròn lên để đạt ngưỡng. Tên vụ việc nêu ngắn gọn, bảo đảm quy định về bảo vệ bí mật nhà nước, bí mật cá nhân.', { i: true, sz: 22, before: 120, jc: 'both' });
    return D.pack(b);
  }

  // ---------------- Biểu tổng hợp toàn tỉnh (trang rà soát của Thanh tra tỉnh) ----------------
  var TINH = 'UBND tỉnh Thanh Hóa';
  function tenCq(u) { return u.loai === 'XA' ? 'UBND ' + lcDau(u.ten) : u.ten; }
  /**
   * Gộp dữ liệu các đơn vị thành một "hồ sơ" của UBND tỉnh để dựng Mẫu số 03, 04 và Danh mục tài liệu kiểm chứng toàn tỉnh.
   * T: { donVi: [{ma, ten, loai}], vuViec: { mã: danh mục đã áp điểm chính thức }, files: { mã: { mã số: [tệp] } } }.
   */
  function hsTinh(T) {
    var ds = [], files = {};
    (T.donVi || []).forEach(function (u) {
      ((T.vuViec || {})[u.ma] || []).forEach(function (v) {
        var o = Object.assign({}, v);
        if (o.phan === 'II' && !o.noiCongTac) o.noiCongTac = tenCq(u);
        ds.push(o);
        if (((T.files || {})[u.ma] || {})[v.maSo]) files[v.maSo] = T.files[u.ma][v.maSo];
      });
    });
    return { donVi: { ma: 'TINH', ten: TINH, loai: 'TINH' }, vuViec: ds, files: files, keKhai: {} };
  }
  function tyLeS(r) { return r.tyLe === null ? '' : gtSo2(r.tyLe) + '%'; }

  function mau02(T) {
    var D = tao(true), m = gtMau02(T.donVi, T.vuViec), sz = 24, g = { sz: sz, jc: 'center' }, o = { sz: sz };
    var W = [5, 33, 14, 14, 14, 12, 8];
    function dau(cot) {
      return D.tr(['TT', cot, 'Số vụ việc, yêu cầu giải trình được đánh giá ở mức "Đạt"\n(A)', 'Tổng số vụ việc, yêu cầu phải giải trình trong năm\n(B)',
        'Tỷ lệ số vụ việc, yêu cầu giải trình được đánh giá ở mức "Đạt" trên Tổng số vụ việc, yêu cầu phải giải trình trong năm\n(A/B x 100%)', 'Kết quả xếp loại', 'Ghi chú']
        .map(function (t) { return D.tc(t, 0, { jc: 'center', b: true, sz: sz, v: 'center' }); }), true);
    }
    function bang(cot, rows, tong, nhan) {
      var r = [dau(cot)];
      rows.forEach(function (x, i) {
        var u = (T.donVi || []).filter(function (d) { return d.ma === x.ma; })[0] || { ten: x.ten };
        r.push(D.tr([D.tc(String(i + 1), 0, g), D.tc(tenCq(u), 0, o), D.tc(String(x.dat), 0, g), D.tc(String(x.tong), 0, g), D.tc(tyLeS(x), 0, g), D.tc(x.xepLoai, 0, g),
          D.tc(!x.tong ? 'Không có vụ việc phải đánh giá' : x.chuaCham ? x.chuaCham + ' vụ việc chưa có điểm' : '', 0, { sz: 22 })]));
      });
      r.push(D.tr([D.tc('Tổng cộng', 0, { span: 2, jc: 'center', b: true, sz: sz }), D.tc(tong.dat + ' (' + nhan[0] + ')', 0, { sz: sz, jc: 'center', b: true }),
        D.tc(tong.tong + ' (' + nhan[1] + ')', 0, { sz: sz, jc: 'center', b: true }), D.tc('', 0, g), D.tc('', 0, g), D.tc('', 0, g)]));
      return D.tbl(W, r, true);
    }
    var b = D.p('Mẫu số 02', { jc: 'right', b: true }) + D.p(KEM3910, { jc: 'right', i: true, sz: 24 }) +
      D.p('BIỂU TỔNG HỢP KẾT QUẢ XẾP LOẠI ĐÁNH GIÁ HIỆU QUẢ THỰC HIỆN TRÁCH NHIỆM GIẢI TRÌNH', { jc: 'center', b: true, before: 160 }) +
      D.p('TRONG THỰC HIỆN NHIỆM VỤ, CÔNG VỤ NĂM ' + GT_NAM, { jc: 'center', b: true }) +
      D.p('(Kèm theo Báo cáo số …… ngày …… của ' + TINH + ')', { jc: 'center', i: true }) +
      D.p('CƠ QUAN: ỦY BAN NHÂN DÂN TỈNH THANH HÓA', { before: 160, after: 120, b: true }) +
      D.p('I. Kết quả xếp loại các sở, ngành, đơn vị thuộc Ủy ban nhân dân tỉnh', { b: true, after: 80 }) + bang('Tên sở, ngành, đơn vị', m.I, m.tong.I, ['Tổng 1', 'Tổng 2']) +
      D.p('II. Kết quả xếp loại Ủy ban nhân dân xã, phường', { b: true, before: 200, after: 80 }) + bang('Tên Ủy ban nhân dân xã, phường', m.II, m.tong.II, ['Tổng 3', 'Tổng 4']) +
      D.p('III. Kết quả xếp loại Ủy ban nhân dân tỉnh', { b: true, before: 200, after: 80 }) +
      D.tbl([22, 22, 26, 18, 12], [D.tr(['Số vụ việc, yêu cầu giải trình được đánh giá ở mức "Đạt"\n(C)', 'Tổng số vụ việc, yêu cầu phải giải trình trong năm\n(D)',
        'Tỷ lệ số vụ việc, yêu cầu giải trình được đánh giá ở mức "Đạt" trên Tổng số vụ việc, yêu cầu phải giải trình trong năm\n(C/D x 100%)', 'Kết quả xếp loại', 'Ghi chú']
        .map(function (t) { return D.tc(t, 0, { jc: 'center', b: true, sz: sz, v: 'center' }); }), true),
        D.tr([D.tc(String(m.tinh.dat), 0, g), D.tc(String(m.tinh.tong), 0, g), D.tc(tyLeS(m.tinh), 0, g), D.tc(m.tinh.xepLoai, 0, g), D.tc(m.chuaCham ? m.chuaCham + ' vụ việc chưa có điểm' : '', 0, { sz: 22 })])], true) +
      D.p('Ghi chú: C = Tổng 1 + Tổng 3; D = Tổng 2 + Tổng 4. Tổng số vụ việc, yêu cầu phải giải trình trong năm là số vụ việc, yêu cầu giải trình trong năm đáp ứng điều kiện giải trình theo quy định pháp luật và số vụ việc, yêu cầu giải trình từ năm trước chưa đánh giá chuyển sang năm đánh giá hiện tại, không bao gồm các vụ việc, yêu cầu giải trình được chuyển sang năm đánh giá tiếp theo. Tỷ lệ phần trăm được tính đến hai chữ số thập phân sau dấu phẩy, không làm tròn lên để đạt ngưỡng.', { sz: 22, i: true, before: 120, jc: 'both' }) +
      kyBieu(D);
    return D.pack(b);
  }

  /** Dự thảo báo cáo của UBND tỉnh gửi Thanh tra Chính phủ (nội dung theo mục 3.4 Công văn số 3910/TTCP-C.IV). Phần nhận xét để trống cho người soạn. */
  function baoCaoTinh(T) {
    var D = tao(false), than = D.than, hs = hsTinh(T), ds = hs.vuViec, m = gtMau03(ds), m2 = gtMau02(T.donVi, T.vuViec);
    var H = function (t) { return than(t, { b: true, before: 120, keep: true }); };
    var dv = T.donVi || [], so = dv.filter(function (u) { return u.loai !== 'XA'; }), xa = dv.filter(function (u) { return u.loai === 'XA'; });
    var daGui = dv.filter(function (u) { return u.trangThai === 'Đã gửi'; }).length;
    var duoc = ds.filter(function (v) { return gtLoai(v.loai).tinh; }), n968 = duoc.filter(function (v) { return v.boTieuChi === '968'; }).length, khac = {}, tt = 1;
    duoc.forEach(function (v) { if (v.boTieuChi === 'KHAC') khac[v.tenBoTieuChi] = (khac[v.tenBoTieuChi] || 0) + 1; });
    function demXl(rows) {
      var d = function (t) { return rows.filter(function (r) { return r.xepLoai === t; }).length; };
      var k = rows.filter(function (r) { return !r.tong; }).length, c = rows.filter(function (r) { return r.tong && !r.xepLoai; }).length;
      return '"Thực hiện tốt": ' + d('Thực hiện tốt') + ' đơn vị; "Đạt yêu cầu": ' + d('Đạt yêu cầu') + ' đơn vị; "Không đạt yêu cầu": ' + d('Không đạt yêu cầu') + ' đơn vị; không có vụ việc phải đánh giá nên không xếp loại: ' + k + ' đơn vị' +
        (c ? '; chưa xếp loại do còn vụ việc chưa có điểm: ' + c + ' đơn vị' : '') + '.';
    }
    var b = D.tbl([40, 60], [D.tr([
      D.tc([D.p([{ t: 'ỦY BAN NHÂN DÂN', b: true }, { t: '\nTỈNH THANH HÓA', b: true }], { jc: 'center', sz: 26 }), D.p('Số:        /BC-UBND', { jc: 'center', sz: 26, before: 120 })], 0),
      D.tc([D.p([{ t: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', b: true, sz: 26 }, { t: '\nĐộc lập - Tự do - Hạnh phúc', b: true }], { jc: 'center' }),
        D.p('Thanh Hóa, ngày      tháng      năm 2027', { jc: 'center', i: true, before: 120 })], 0)])], false) +
      D.p('BÁO CÁO', { jc: 'center', b: true, before: 240 }) +
      D.p('Kết quả đánh giá hiệu quả thực hiện trách nhiệm giải trình\ntrong thực hiện nhiệm vụ, công vụ năm ' + GT_NAM, { jc: 'center', b: true }) +
      D.p('Kính gửi: Thanh tra Chính phủ.', { jc: 'center', before: 240, after: 240 }) +
      than('Thực hiện Thông tư số 02/2026/TT-TTCP ngày 30/6/2026 của Thanh tra Chính phủ, Công văn số 3910/TTCP-C.IV ngày 21/10/2026 của Thanh tra Chính phủ, Ủy ban nhân dân tỉnh Thanh Hóa báo cáo kết quả đánh giá hiệu quả thực hiện trách nhiệm giải trình trong thực hiện nhiệm vụ, công vụ năm ' + GT_NAM + ' như sau:') +
      H('I. VIỆC LÃNH ĐẠO, CHỈ ĐẠO TỔ CHỨC THỰC HIỆN ĐÁNH GIÁ') +
      than('1. UBND tỉnh ban hành Kế hoạch số 481/KH-UBND ngày 04/12/2026 về đánh giá hiệu quả thực hiện trách nhiệm giải trình trong thực hiện nhiệm vụ, công vụ năm ' + GT_NAM + '; giao Thanh tra tỉnh là cơ quan đầu mối hướng dẫn, đôn đốc, rà soát, kiểm tra và tổng hợp kết quả đánh giá.') +
      than('2. Thanh tra tỉnh ban hành Hướng dẫn số …… ngày ……; ' + CHAM + CHAM) +
      than('3. Số liệu đánh giá được tính ' + KY + '. Có ' + daGui + '/' + dv.length + ' cơ quan, đơn vị gửi kết quả tự đánh giá (' + so.length + ' sở, ban, ngành, đơn vị thuộc UBND tỉnh; ' + xa.length + ' UBND xã, phường), trong đó ' +
        dv.filter(function (u) { return u.trangThai === 'Đã gửi' && gtMau03((T.vuViec || {})[u.ma] || [])['3'] > 0; }).length + ' cơ quan, đơn vị có vụ việc, yêu cầu giải trình được đánh giá.') +
      H('II. CÁC BỘ TIÊU CHÍ ĐƯỢC ÁP DỤNG');
    if (n968) b += than((tt++) + '. Bộ tiêu chí ban hành kèm theo Quyết định số 968/QĐ-TTCP ngày 21/10/2026 của Tổng Thanh tra Chính phủ: ' + n968 + ' vụ việc.');
    Object.keys(khac).forEach(function (t) { b += than((tt++) + '. ' + t + ': ' + khac[t] + ' vụ việc.'); });
    if (tt === 1) b += than('Không có vụ việc, yêu cầu giải trình được đánh giá.');
    b += H('III. KẾT QUẢ ĐÁNH GIÁ') +
      than('1. Tổng số vụ việc, yêu cầu giải trình phát sinh trong năm của UBND tỉnh: ' + m['1'] + ', trong đó:') +
      than('a) Số vụ việc, yêu cầu giải trình trong năm không đáp ứng điều kiện giải trình theo quy định của pháp luật: ' + m['1.1'] + ';') +
      than('b) Số vụ việc, yêu cầu giải trình trong năm đáp ứng điều kiện giải trình theo quy định của pháp luật: ' + m['1.2'] + ', trong đó:') +
      than('- Số vụ việc được giải trình trong năm: ' + m['1.2.1'] + ', gồm: số đã hoàn thành giải trình và chưa được đánh giá theo yêu cầu: ' + m['1.2.1.1'] +
        '; số đã hoàn thành giải trình và đã được đánh giá theo yêu cầu: ' + m['1.2.1.2'] + '; số đến hết ngày 14/12/' + GT_NAM + ' chưa hoàn thành việc giải trình và đã quá hạn giải trình: ' + m['1.2.1.3'] +
        '; số đến hết ngày 14/12/' + GT_NAM + ' chưa hoàn thành việc giải trình và vẫn trong thời hạn giải trình (chuyển sang năm đánh giá tiếp theo): ' + m['1.2.1.4'] + ';') +
      than('- Số vụ việc không được thực hiện giải trình trong năm: ' + m['1.2.2'] + '.') +
      than('2. Số vụ việc, yêu cầu giải trình từ năm trước chưa đánh giá chuyển sang năm đánh giá hiện tại: ' + m['2'] + '.') +
      than('3. Số vụ việc, yêu cầu giải trình được đánh giá: ' + m['3'] + ', trong đó: số vụ việc được đánh giá "Đạt": ' + m['4'] + '; số vụ việc được đánh giá "Không đạt": ' + m['5'] + (m.chuaCham ? '; chưa có điểm: ' + m.chuaCham : '') + '.') +
      than('(Chi tiết tại Mẫu số 03, Mẫu số 04 kèm theo).', { i: true }) +
      H('IV. KẾT QUẢ XẾP LOẠI') +
      than('1. Đối với ' + so.length + ' sở, ban, ngành, đơn vị thuộc UBND tỉnh: ' + demXl(m2.I)) +
      than('2. Đối với ' + xa.length + ' UBND xã, phường: ' + demXl(m2.II)) +
      than('3. Đối với UBND tỉnh: số vụ việc, yêu cầu giải trình được đánh giá ở mức "Đạt" là ' + m2.tinh.dat + ' trên tổng số ' + m2.tinh.tong + ' vụ việc, yêu cầu phải giải trình trong năm' +
        (m2.tinh.tyLe === null ? '; không có vụ việc phải đánh giá nên không xếp loại.' : ', đạt tỷ lệ ' + gtSo2(m2.tinh.tyLe) + '%; xếp loại: "' + (m2.tinh.xepLoai || CHAM) + '".')) +
      than('(Chi tiết tại Mẫu số 02 kèm theo).', { i: true }) +
      H('V. NHẬN XÉT, ĐÁNH GIÁ') +
      than('1. Ưu điểm: ' + CHAM + CHAM) + than('2. Hạn chế, thiếu sót: ' + CHAM + CHAM);
    var kd = ds.filter(function (v) { return gtKetQua(v) === 'Không đạt'; });
    b += than('3. Trách nhiệm của cơ quan, tổ chức, đơn vị, cá nhân có vụ việc, yêu cầu giải trình được đánh giá "Không đạt": ' + (kd.length ? 'có ' + kd.length + ' vụ việc, cụ thể:' : 'không có vụ việc được đánh giá "Không đạt".'));
    if (kd.length) {
      var sz = 24, rows = [D.tr(['TT', 'Mã số', 'Tên vụ việc, yêu cầu giải trình', 'Cơ quan, đơn vị, cá nhân giải trình', 'Điểm', 'Nguyên nhân, trách nhiệm'].map(function (t) { return D.tc(t, 0, { jc: 'center', b: true, sz: sz, v: 'center' }); }), true)];
      kd.forEach(function (v, i) {
        rows.push(D.tr([D.tc(String(i + 1), 0, { sz: sz, jc: 'center' }), D.tc(v.maSo || '', 0, { sz: sz, jc: 'center' }), D.tc(v.ten, 0, { sz: sz }), D.tc(v.chuThe + (v.phan === 'II' && v.noiCongTac ? ' (' + v.noiCongTac + ')' : ''), 0, { sz: sz }),
          D.tc(gtLoai(v.loai).khongDat ? 'Không giải trình' : gtSo2(gtNum(v.diem)), 0, { sz: sz, jc: 'center' }), D.tc('', 0, { sz: sz })]));
      });
      b += D.tbl([6, 15, 31, 22, 10, 16], rows, true);
    }
    b += than('4. Biện pháp xử lý vi phạm quy định pháp luật về thực hiện trách nhiệm giải trình (nếu có): ' + CHAM + CHAM) +
      than('5. Biện pháp khắc phục hạn chế, thiếu sót: ' + CHAM + CHAM) +
      H('VI. KIẾN NGHỊ, ĐỀ XUẤT') + than(CHAM + CHAM) +
      than('Ủy ban nhân dân tỉnh Thanh Hóa báo cáo Thanh tra Chính phủ./.', { before: 120 }) +
      than([{ t: 'Hồ sơ kèm theo: (1) Mẫu số 02; (2) Mẫu số 03; (3) Mẫu số 04; (4) Danh mục tài liệu kiểm chứng theo định dạng điện tử.', i: true }]) +
      D.p('', { before: 200 }) + kyTen(D,
        [D.p([{ t: 'Nơi nhận:', b: true, i: true, sz: 24 }, { t: '\n- Như trên;\n- Chủ tịch, các Phó Chủ tịch UBND tỉnh;\n- Thanh tra tỉnh;\n- Lưu: VT, ….', sz: 22 }])],
        [D.p([{ t: 'TM. ỦY BAN NHÂN DÂN', b: true }], { jc: 'center' })]);
    return D.pack(b);
  }

  /** Tài liệu tham khảo cho người soạn báo cáo: nội dung nhận xét, kiến nghị do các đơn vị tự báo cáo. Không phải văn bản phát hành. */
  function thamKhao(T) {
    var D = tao(false), b = D.p('TỔNG HỢP NỘI DUNG CÁC CƠ QUAN, ĐƠN VỊ TỰ BÁO CÁO', { jc: 'center', b: true }) +
      D.p('(Tài liệu tham khảo phục vụ xây dựng báo cáo của UBND tỉnh)', { jc: 'center', i: true, after: 200 }), n = 0;
    var MUC = [['uuDiem', 'Ưu điểm'], ['hanChe', 'Hạn chế, thiếu sót'], ['trachNhiem', 'Trách nhiệm đối với vụ việc "Không đạt"'], ['xuLy', 'Biện pháp xử lý vi phạm'], ['khacPhuc', 'Biện pháp khắc phục'], ['kienNghi', 'Kiến nghị, đề xuất']];
    (T.donVi || []).forEach(function (u) {
      var k = (T.keKhai || {})[u.ma] || {}, co = MUC.filter(function (x) { return k[x[0]]; });
      if (!co.length) return;
      b += D.than((++n) + '. ' + tenCq(u), { b: true, before: 160, keep: true });
      co.forEach(function (x) { b += D.than(x[1] + ':', { i: true }) + D.doan(k[x[0]]); });
    });
    if (!n) b += D.than('Chưa có cơ quan, đơn vị nào ghi nội dung nhận xét, kiến nghị.');
    return D.pack(b);
  }

  /** Danh sách đơn vị chưa gửi kết quả kèm chuyên viên theo dõi (A4 dọc), xếp theo tên chuyên viên rồi theo thứ tự danh mục đơn vị. */
  function chuaGui(T) {
    var D = tao(false), sz = 26, W = [10, 55, 35];
    var ten = function (s) { return String(s || '').trim().split(/\s+/).pop(); };
    var ds = (T.donVi || []).map(function (u, i) { return { u: u, i: i, cv: String(u.chuyenVien || '').trim() }; }).filter(function (a) { return a.u.trangThai !== 'Đã gửi'; });
    ds.sort(function (a, b) { return (!a.cv - !b.cv) || ten(a.cv).localeCompare(ten(b.cv), 'vi') || a.cv.localeCompare(b.cv, 'vi') || a.i - b.i; });
    var o = function (t, jc, b) { return D.tc([D.p(t, { sz: sz, jc: jc, b: b, before: 40, after: 40 })], 0, { v: 'center' }); };
    var rows = [D.tr([o('TT', 'center', true), o('Cơ quan, đơn vị', 'center', true), o('Chuyên viên theo dõi', 'center', true)], true)];
    ds.forEach(function (a, i) { rows.push(D.tr([o(String(i + 1), 'center'), o(tenCq(a.u)), o(a.cv || 'Chưa phân công')])); });
    return D.pack(D.p('DANH SÁCH CƠ QUAN, ĐƠN VỊ CHƯA GỬI KẾT QUẢ ĐÁNH GIÁ', { jc: 'center', b: true }) +
      D.p('HIỆU QUẢ THỰC HIỆN TRÁCH NHIỆM GIẢI TRÌNH NĂM ' + GT_NAM, { jc: 'center', b: true }) +
      D.p('(' + (T.luc ? 'Số liệu lúc ' + T.luc + '; ' : '') + 'còn ' + ds.length + '/' + (T.donVi || []).length + ' đơn vị chưa gửi)', { jc: 'center', i: true, before: 60, after: 160 }) +
      D.tbl(W, rows, true) + D.p(''));
  }

  function taiVe(bytes, ten) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
    a.download = ten + '.docx';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  var LOAI = { baoCao: [baoCao, 'Bao_cao'], mau03: [mau03, 'Mau_so_03'], mau04: [mau04, 'Mau_so_04'], dmkc: [dmkc, 'Mau_DMKC'] };
  var TINH_LOAI = { mau02: [mau02, 'Mau_so_02'], mau03: [function (T) { return mau03(hsTinh(T)); }, 'Mau_so_03'], mau04: [function (T) { return mau04(hsTinh(T)); }, 'Mau_so_04'],
    dmkc: [function (T) { return dmkc(hsTinh(T)); }, 'Danh_muc_tai_lieu_kiem_chung'], baoCao: [baoCaoTinh, 'Du_thao_Bao_cao_UBND_tinh'], thamKhao: [thamKhao, 'Tong_hop_noi_dung_don_vi_tu_bao_cao'] };
  var api = { _tao: tao, _datMau: function (m) { KM = m || null; }, phieu: phieu, tt02: tt02, hsTinh: hsTinh, tinh: function (loai, T) { return TINH_LOAI[loai][0](T); },
    /** Xuất biểu toàn tỉnh; tamTinh: còn đơn vị chưa chốt kết quả rà soát thì tên tệp ghi "tam_tinh". */
    xuatTinh: function (loai, T, tamTinh) { taiVe(TINH_LOAI[loai][0](T), 'GT' + String(GT_NAM).slice(-2) + '_Thanh_Hoa_' + TINH_LOAI[loai][1] + (tamTinh ? '_tam_tinh' : '')); },
    chuaGui: chuaGui, xuatChuaGui: function (T) { taiVe(chuaGui(T), 'GT' + String(GT_NAM).slice(-2) + '_Don_vi_chua_gui'); },
    xuat: function (loai, hs, doiTuong) {
    var goc = 'GT' + String(GT_NAM).slice(-2) + '.' + hs.donVi.ma;
    if (loai === 'phieu') return taiVe(phieu(hs, doiTuong), (doiTuong.maSo || goc) + '_Phieu_cham_diem');
    if (loai === 'tt02') return taiVe(tt02(hs, doiTuong), goc + '_Mau_TT-02_' + gtKhongDau(tachTen(doiTuong).ten));
    taiVe(LOAI[loai][0](hs), goc + '_' + LOAI[loai][1]);
  } };
  Object.keys(LOAI).forEach(function (k) { api[k] = LOAI[k][0]; });
  if (typeof window !== 'undefined') window.GT_XUAT = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
