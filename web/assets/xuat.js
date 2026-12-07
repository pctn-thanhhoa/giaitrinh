/* Xuất báo cáo, Mẫu số 03, Mẫu số 04, Danh mục tài liệu kiểm chứng ra tệp Word (.docx) ngay trên trình duyệt.
 * Tệp do trình duyệt tự dựng (Open XML), không gửi dữ liệu ra ngoài. Dùng các hàm thuần của gas/02_Logic.js. */
(function () {
  'use strict';
  function x(s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /** Bộ dựng văn bản. ngang = true: A4 ngang. */
  function tao(ngang) {
    var RONG = ngang ? 14570 : 9071;
    function run(r, o) {
      if (typeof r === 'string') r = { t: r };
      var b = r.b === undefined ? o.b : r.b, i = r.i === undefined ? o.i : r.i, sz = r.sz || o.sz;
      var pr = (b ? '<w:b/>' : '') + (i ? '<w:i/>' : '') + (sz ? '<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/>' : '') + (r.sup ? '<w:vertAlign w:val="superscript"/>' : '');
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

  /** Phần đầu báo cáo: tên cơ quan, quốc hiệu, tiêu ngữ, địa danh ngày tháng. */
  function dauVanBan(D, hs) {
    var trai = laXa(hs) ? [{ t: 'ỦY BAN NHÂN DÂN', b: true }, { t: '\n' + tenDv(hs).toUpperCase(), b: true }] : [{ t: 'UBND TỈNH THANH HÓA' }, { t: '\n' + tenDv(hs).toUpperCase(), b: true }];
    return D.tbl([40, 60], [D.tr([
      D.tc([D.p(trai, { jc: 'center', sz: 26 }), D.p('Số:        /BC-' + CHAM, { jc: 'center', sz: 26, before: 120 })], 3628),
      D.tc([D.p([{ t: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', b: true, sz: 26 }, { t: '\nĐộc lập - Tự do - Hạnh phúc', b: true }], { jc: 'center' }),
        D.p(CHAM + ', ngày      tháng      năm 2026', { jc: 'center', i: true, before: 120 })], 5443)
    ])], false);
  }

  function kyTen(D, trai, phai) {
    return D.tbl([50, 50], [D.tr([D.tc(trai, 0, {}), D.tc(phai, 0, { jc: 'center' })])], false);
  }

  function kyBieu(D) {
    return D.p('', { before: 200 }) + D.tbl([50, 50], [D.tr([
      D.tc([D.p([{ t: 'Người lập biểu', b: true }, { t: '\n(Ký, ghi rõ họ tên, chức vụ, đơn vị)', i: true, sz: 24 }], { jc: 'center' })], 0),
      D.tc([D.p([{ t: 'Thủ trưởng cơ quan, đơn vị', b: true }, { t: '\n(Ký số, ghi rõ họ tên, chức vụ)', i: true, sz: 24 }], { jc: 'center' })], 0)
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
      var n968 = duoc.filter(function (v) { return v.boTieuChi !== 'KHAC'; }).length, khac = {}, tt = 1;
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
      [D.p([{ t: 'Nơi nhận:', b: true, i: true, sz: 24 }, { t: '\n- UBND tỉnh (qua Thanh tra tỉnh);\n- Lưu: VT, ….', sz: 22 }])],
      [D.p([{ t: 'THỦ TRƯỞNG CƠ QUAN, ĐƠN VỊ', b: true }, { t: '\n(Ký số, ghi rõ họ tên)', i: true, sz: 24 }], { jc: 'center' })]);
    return D.pack(b);
  }

  function dauBieu(D, mau, kem, tieuDe, hs) {
    return D.p(mau, { jc: 'right', b: true }) + D.p(kem, { jc: 'right', i: true, sz: 24 }) +
      tieuDe.map(function (t, i) { return D.p(t, { jc: 'center', b: true, before: i ? 0 : 160 }); }).join('') +
      D.p('NĂM ' + GT_NAM, { jc: 'center', b: true }) +
      D.p('(Kèm theo Báo cáo số …… ngày …… của ' + coQuan(hs) + ')', { jc: 'center', i: true }) +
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

  function taiVe(bytes, ten) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
    a.download = ten + '.docx';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  var LOAI = { baoCao: [baoCao, 'Bao_cao'], mau03: [mau03, 'Mau_so_03'], mau04: [mau04, 'Mau_so_04'], dmkc: [dmkc, 'Mau_DMKC'] };
  var api = { _tao: tao, xuat: function (loai, hs) { taiVe(LOAI[loai][0](hs), 'GT' + String(GT_NAM).slice(-2) + '.' + hs.donVi.ma + '_' + LOAI[loai][1]); } };
  Object.keys(LOAI).forEach(function (k) { api[k] = LOAI[k][0]; });
  if (typeof window !== 'undefined') window.GT_XUAT = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
