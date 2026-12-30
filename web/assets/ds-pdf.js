/* Trang rà soát: xuất PDF danh sách đơn vị chưa gửi đủ hồ sơ (A4 dọc). Cách dựng theo PACA 2026 (phieu.js, donDocPdf).
 * Vẽ từng trang bằng phông Times New Roman của máy (200 điểm/inch, thang xám) rồi đóng vào PDF bằng pdf-lib (chỉ nạp khi bấm nút).
 * Trang là hình nên không phải nhúng phông tiếng Việt; chữ trong tệp không bôi đen, sao chép được.
 * window.GT_DS_PDF.xuat(ds, luc) với ds = GT_XUAT.dsChuaGui(...) -> Promise. */
(function () {
  'use strict';
  var napLib = null, DIA_CHI = 'https://pctn-thanhhoa.github.io/giaitrinh/web/';
  function thuVien() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    if (!napLib) {
      napLib = new Promise(function (ok, ko) {
        var s = document.createElement('script');
        s.src = 'assets/vendor/pdf-lib.min.js?v=1.17.1';
        s.onload = function () { ok(window.PDFLib); };
        s.onerror = function () { napLib = null; s.remove(); ko(new Error('Không nạp được công cụ tạo tệp PDF, kiểm tra kết nối mạng rồi bấm lại.')); };
        document.head.appendChild(s);
      });
    }
    return napLib;
  }

  /** Vẽ các trang của danh sách; trả về { trang: mảng canvas, lk: khung địa chỉ trang nộp ở trang 1 [x, y trên, rộng, cao] }. */
  function veTrang(ds, luc) {
    var R = 595.28, C = 841.89, TRAI = 85.05, PHAI = 42.5, TREN = 56.7, DUOI = 56.7, RONG_IN = R - TRAI - PHAI, TL = 200 / 72, CO = 14, DONG = 17, LE = 4.5;
    var W = [30, 168, RONG_IN - 337, 139], TIEU_DE = ['TT', 'Cơ quan, đơn vị', 'Trạng thái', 'Chuyên viên theo dõi'];
    var trang = [], lk = null, g, y;
    function font(o) { g.font = (o.i ? 'italic ' : '') + (o.b ? 'bold ' : '') + (o.sz || CO) + 'px "Times New Roman", "Liberation Serif", Tinos, serif'; }
    function trangMoi() {
      var c = document.createElement('canvas');
      c.width = Math.round(R * TL); c.height = Math.round(C * TL);
      g = c.getContext('2d', { willReadFrequently: true });
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.scale(TL, TL); g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineWidth = 0.5; g.textBaseline = 'alphabetic';
      trang.push(c); y = TREN;
      if (trang.length > 1) { font({ sz: 13 }); var s = String(trang.length); g.fillText(s, (R - g.measureText(s).width) / 2, 40); }
    }
    /** Ngắt dòng theo bề rộng: mảng dòng { t, rong }. */
    function ngat(t, rong, o) {
      var ds = [''];
      font(o);
      String(t).split(/\s+/).filter(Boolean).forEach(function (tu) {
        var i = ds.length - 1, moi = ds[i] ? ds[i] + ' ' + tu : tu;
        if (ds[i] && g.measureText(moi).width > rong) ds.push(tu); else ds[i] = moi;
      });
      return ds.map(function (s) { return { t: s, rong: g.measureText(s).width }; });
    }
    function ve(dong, x, y0, rong, o) {
      font(o);
      dong.forEach(function (d, i) { g.fillText(d.t, x + (o.giua ? (rong - d.rong) / 2 : 0), y0 + i * DONG + 13); });
    }
    function doan(t, o) {
      var dong = ngat(t, RONG_IN, o);
      ve(dong, TRAI, y, RONG_IN, o);
      dong.forEach(function (d, i) { // gạch chân địa chỉ, ghi lại vị trí để đặt liên kết
        var k = d.t.indexOf(DIA_CHI);
        if (k < 0) return;
        lk = [TRAI + g.measureText(d.t.slice(0, k)).width, y + i * DONG, g.measureText(DIA_CHI).width, DONG];
        g.fillRect(lk[0], lk[1] + 15, lk[2], 0.6);
      });
      y += dong.length * DONG + (o.sau || 0);
    }
    function dongBang(o, dau) {
      var cot = o.map(function (t, i) { return ngat(t, W[i] - 2 * LE, { b: dau }); });
      var cao = Math.max.apply(null, cot.map(function (c) { return c.length; })) * DONG + 4;
      if (!dau && y + cao > C - DUOI) { trangMoi(); dongBang(TIEU_DE, true); }
      var x = TRAI;
      cot.forEach(function (c, i) {
        if (dau) { g.fillStyle = '#eee'; g.fillRect(x, y, W[i], cao); g.fillStyle = '#000'; }
        g.strokeRect(x, y, W[i], cao);
        ve(c, x + LE, y + (cao - c.length * DONG) / 2, W[i] - 2 * LE, { b: dau, giua: dau || i === 0 });
        x += W[i];
      });
      y += cao;
    }
    trangMoi();
    doan('DANH SÁCH CƠ QUAN, ĐƠN VỊ', { b: true, giua: true });
    doan('CHƯA GỬI ĐỦ HỒ SƠ KẾT QUẢ ĐÁNH GIÁ HIỆU QUẢ', { b: true, giua: true });
    doan('THỰC HIỆN TRÁCH NHIỆM GIẢI TRÌNH NĂM ' + GT_NAM, { b: true, giua: true });
    doan('(Số liệu lúc ' + luc + ')', { i: true, giua: true, sz: 13, sau: 8 });
    doan('Tổng số: ' + ds.dong.length + '/' + ds.tong + ' đơn vị, trong đó:', { sau: 1 });
    doan('- Chưa gửi: ' + (ds.chuaGui + ds.dangNhap) + ' đơn vị' + (ds.dangNhap ? ' (' + ds.dangNhap + ' đơn vị đang nhập)' : '') + ';', { sau: 1 });
    doan('- Đã gửi, chưa tải báo cáo, biểu mẫu đã ký tại mục 7 trang nộp: ' + ds.chuaTai + ' đơn vị.', { sau: 4 });
    doan('Đề nghị các cơ quan, đơn vị có tên trong danh sách truy cập ' + DIA_CHI + ' để thực hiện cập nhật, bổ sung.', { b: true, sau: 8 });
    dongBang(TIEU_DE, true);
    ds.dong.forEach(function (d, i) { dongBang([String(i + 1), d.ten, d.trangThai, d.chuyenVien]); });
    return { trang: trang, lk: lk };
  }

  /** Dựng tệp PDF -> Promise<Uint8Array>. */
  function pdf(ds, luc) {
    return thuVien().then(function (L) {
      var v = veTrang(ds, luc);
      return L.PDFDocument.create().then(function (doc) {
        doc.setTitle('Danh sách đơn vị chưa gửi đủ hồ sơ kết quả đánh giá trách nhiệm giải trình năm ' + GT_NAM);
        v.trang.forEach(function (c, n) {
          var px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, xam = new Uint8Array(c.width * c.height);
          for (var i = 0; i < xam.length; i++) xam[i] = px[i * 4 + 1];
          var anh = doc.context.register(doc.context.flateStream(xam, { Type: 'XObject', Subtype: 'Image', Width: c.width, Height: c.height, ColorSpace: 'DeviceGray', BitsPerComponent: 8 }));
          var pg = doc.addPage([595.28, 841.89]);
          pg.node.setXObject(L.PDFName.of('Trang'), anh);
          pg.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(595.28, 0, 0, 841.89, 0, 0), L.drawObject('Trang'), L.popGraphicsState());
          if (n === 0 && v.lk) pg.node.set(L.PDFName.of('Annots'), doc.context.obj([doc.context.register(doc.context.obj({ Type: 'Annot', Subtype: 'Link', Border: [0, 0, 0],
            Rect: [v.lk[0], 841.89 - v.lk[1] - v.lk[3], v.lk[0] + v.lk[2], 841.89 - v.lk[1]], A: { Type: 'Action', S: 'URI', URI: L.PDFString.of(DIA_CHI) } }))]));
        });
        return doc.save();
      });
    });
  }

  /** Dựng và tải tệp về máy, tên tệp có ngày xuất. */
  function xuat(ds, luc) {
    return pdf(ds, luc).then(function (b) {
      var d = new Date(), hai = function (n) { return (n < 10 ? '0' : '') + n; }, a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([b], { type: 'application/pdf' }));
      a.download = 'GT' + String(GT_NAM).slice(-2) + '_Don_vi_chua_gui_' + hai(d.getDate()) + '.' + hai(d.getMonth() + 1) + '.' + d.getFullYear() + '.pdf';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    });
  }

  window.GT_DS_PDF = { pdf: pdf, xuat: xuat };
})();
