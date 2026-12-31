/* Chế độ thử nghiệm (?demo=1): nạp danh mục đơn vị và phần lõi của máy chủ (thư mục gas/), giả lập API trên trình duyệt.
 * Dữ liệu lưu ở localStorage của trình duyệt. Không gửi gì ra ngoài; tệp tải lên chỉ ghi nhận tên, không lưu nội dung. */
(function () {
  var base = (document.currentScript && document.currentScript.src || '').replace(/web\/demo\/demo-loader\.js.*$/, '');
  function load(src) {
    return new Promise(function (res, rej) {
      if (src === 'gas/02_Logic.js' && typeof gtMau03 === 'function') return res();
      var s = document.createElement('script');
      s.src = base + src; s.onload = res; s.onerror = function () { rej(new Error('Không nạp được ' + src)); };
      document.head.appendChild(s);
    });
  }
  window.GT_DEMO_READY = load('gas/01_Units.js').then(function () { return load('gas/02_Logic.js'); }).then(function () { return typeof gtCleanCham === 'function' ? null : load('gas/03_TieuChi.js'); }).then(function () { window.GT_DEMO_API = demoApi; });

  var DB = 'gt2026_demo_db';
  function db() {
    var d;
    try { d = JSON.parse(localStorage.getItem(DB)); } catch (e) { d = null; }
    d = d || {};
    ['units', 'kk', 'vv', 'files', 'rs'].forEach(function (k) { d[k] = d[k] || {}; });
    return d;
  }
  function put(d) { localStorage.setItem(DB, JSON.stringify(d)); }
  function now() { return new Date().toLocaleString('vi-VN'); }
  function unitOf(ma) { return GT_UNITS_SEED.filter(function (u) { return u.ma === ma; })[0]; }

  function rsDonVi(d, ma) {
    var rs = d.rs[ma];
    if (!rs || !gtRs(rs.trangThai).hien) return null;
    var o = Object.assign({}, rs);
    if (rs.trangThai === 'BO_SUNG') o.vuViec = {};
    return o;
  }
  function qtDuLieu(d) {
    return { success: true, nam: '2026', hanNop: '25/12/2026', hanKhoa: '31/12/2099 23:59', luc: now(), vuViec: d.vv, keKhai: d.kk, files: d.files, raSoat: d.rs,
      donVi: GT_UNITS_SEED.map(function (u) { var i = d.units[u.ma] || {}; return { ma: u.ma, ten: u.ten, loai: u.loai, nhom: u.nhom, trangThai: i.trangThai || 'Chưa gửi', nopLuc: i.nopLuc || '', dauMoi: i.dauMoi || '', chucVu: i.chucVu || '', dienThoai: i.dienThoai || '', chuyenVien: 'Chuyên viên ' + (u.loai === 'SO' ? 'A' : 'B') }; }) };
  }
  function qt(d, req) {
    if (req.action === 'qtDangNhap') {
      if (String(req.maQuanTri).toUpperCase() !== 'DEMO') return { success: false, message: 'Mã quản trị không đúng (thử nghiệm: DEMO).' };
      var r = qtDuLieu(d); r.token = 'demo-qt'; return r;
    }
    if (req.token !== 'demo-qt') return { success: false, hetPhien: true, message: 'Phiên làm việc đã hết hạn, vui lòng đăng nhập lại.' };
    if (req.action === 'qtDuLieu') return qtDuLieu(d);
    if (req.action === 'qtDangXuat') return { success: true };
    if (req.action === 'qtGhiSheet') return { success: true, message: 'Thử nghiệm: không ghi Google Sheet.' };
    if (req.action === 'qtHoSo') { var h = hoSo(d, req.maDonVi); h.duocSua = false; h.lyDoKhoa = 'Chế độ xem của Thanh tra tỉnh: chỉ xem, không sửa dữ liệu của đơn vị.'; h.raSoat = d.rs[req.maDonVi] || null; return h; }
    if (req.action === 'qtLuuRaSoat') {
      var ma = req.maDonVi, list = d.vv[ma] || [], rs = gtCleanRaSoat(list, req.raSoat), cu = d.rs[ma] || {}, k = gtRs(rs.trangThai).khoa;
      if (k && (d.units[ma] || {}).trangThai !== 'Đã gửi') throw new Error('Đơn vị chưa gửi dữ liệu nên chưa gửi, chốt kết quả rà soát được.');
      if (rs.trangThai === 'BO_SUNG' && !rs.ghiChu) throw new Error('Ghi nội dung yêu cầu bổ sung, đánh giá lại tại ô Nhận xét, yêu cầu.');
      var thieu = list.filter(function (v) { return gtLoai(v.loai) && gtLoai(v.loai).cham && !rs.vuViec[v.id]; });
      if (k && thieu.length) throw new Error('Còn ' + thieu.length + ' vụ việc chưa ghi điểm sau rà soát.');
      rs.capNhatLuc = now();
      rs.guiLuc = rs.trangThai === 'DA_GUI' && cu.trangThai !== 'DA_GUI' ? rs.capNhatLuc : (k ? (cu.guiLuc || rs.capNhatLuc) : '');
      if (cu.yKien) { rs.yKien = cu.yKien; rs.yKienLuc = cu.yKienLuc || ''; }
      d.rs[ma] = rs; put(d);
      return { success: true, message: 'Đã lưu kết quả rà soát: ' + gtRs(rs.trangThai).t + '.', maDonVi: ma, raSoat: rs };
    }
    return { success: false, message: 'Thao tác không hợp lệ.' };
  }

  function hoSo(d, ma) {
    var u = unitOf(ma), i = d.units[ma] || {}, khoa = d.rs[ma] && gtRs(d.rs[ma].trangThai).khoa;
    return { success: true, raSoat: rsDonVi(d, ma),
      donVi: { ma: u.ma, ten: u.ten, loai: u.loai, trangThai: i.trangThai || 'Chưa gửi', nopLuc: i.nopLuc || '', dauMoi: i.dauMoi || '', chucVu: i.chucVu || '', dienThoai: i.dienThoai || '' },
      duocSua: !khoa, lyDoKhoa: khoa ? 'Thanh tra tỉnh đã gửi kết quả rà soát (' + gtRs(d.rs[ma].trangThai).t + '). Đơn vị chỉ xem và xuất biểu được.' : '', hanNop: '25/12/2026', kySoLieu: '15/12/2025 - 14/12/2026', nam: '2026',
      keKhai: d.kk[ma] || { ketQua: '', nguon: {} }, vuViec: d.vv[ma] || [], files: d.files[ma] || {} };
  }

  function demoApi(req) { return new Promise(function (resolve) { setTimeout(function () { resolve(handle(req)); }, 200); }); }

  function handle(req) {
    try {
      var d = db();
      if (req.action === 'danhMuc') return { success: true, nam: '2026', kySoLieu: '15/12/2025 - 14/12/2026', hanNop: '25/12/2026', moNhap: true,
        donVi: GT_UNITS_SEED.map(function (u) { return { ma: u.ma, ten: u.ten, nhom: u.nhom, loai: u.loai }; }) };
      if (req.action === 'dangNhap') {
        if (String(req.maTruyCap).toUpperCase() !== 'DEMO') return { success: false, message: 'Mã truy cập không đúng (thử nghiệm: DEMO).' };
        var r = hoSo(d, req.maDonVi); r.token = 'demo:' + req.maDonVi; return r;
      }
      if (/^qt/.test(req.action || '')) return qt(d, req);
      var ma = String(req.token || '').replace('demo:', '');
      if (!unitOf(ma)) return { success: false, hetPhien: true, message: 'Phiên làm việc đã hết hạn, vui lòng đăng nhập lại.' };
      if (req.action === 'hoSo') return hoSo(d, ma);
      if (req.action === 'dangXuat') return { success: true };
      if (req.action === 'yKien') {
        var rk = d.rs[ma];
        if (!rk || (rk.trangThai !== 'DA_GUI' && rk.trangThai !== 'Y_KIEN')) throw new Error('Chưa có kết quả rà soát để ghi ý kiến, hoặc kết quả đã chốt.');
        rk.yKien = String(req.noiDung || '').trim(); rk.yKienLuc = now(); rk.trangThai = 'Y_KIEN'; put(d);
        var hk = hoSo(d, ma); hk.message = 'Đã gửi ý kiến lúc ' + rk.yKienLuc + '.'; return hk;
      }
      if (/^(luu|taiLen|xoaFile)$/.test(req.action) && d.rs[ma] && gtRs(d.rs[ma].trangThai).khoa) throw new Error('Thanh tra tỉnh đã gửi kết quả rà soát, không sửa được dữ liệu.');
      if (req.action === 'luu') {
        var kk = gtCleanKeKhai(req.keKhai), list = gtCleanVuViec(req.vuViec || []);
        if (kk.ketQua === 'KHONG' && !gtKhongPhaiDanhGia(list)) throw new Error('Danh mục có vụ việc phải đánh giá. Chọn lại kết quả rà soát.');
        var cu = {}, i = d.units[ma] = d.units[ma] || {}, max = i.sttMax || 0;
        (d.vv[ma] || []).forEach(function (v) { cu[v.id] = v; max = Math.max(max, v.stt); });
        list.sort(function (a, b) { return (a.phan > b.phan) - (a.phan < b.phan); });
        list.forEach(function (v) { v.stt = cu[v.id] ? cu[v.id].stt : ++max; v.maSo = gtMaSo(ma, v.stt); });
        Object.keys(cu).forEach(function (id) {
          if (!list.some(function (v) { return v.id === id; }) && ((d.files[ma] || {})[cu[id].maSo] || []).length)
            throw new Error('Vụ việc ' + cu[id].maSo + ' còn tệp kiểm chứng. Xóa hết tệp trước khi bỏ khỏi Danh mục.');
        });
        list.sort(function (a, b) { return a.stt - b.stt; });
        d.vv[ma] = list; d.kk[ma] = kk;
        Object.assign(i, { dauMoi: req.thongTin.dauMoi, chucVu: req.thongTin.chucVu, dienThoai: req.thongTin.dienThoai, sttMax: max,
          trangThai: kk.ketQua ? 'Đã gửi' : 'Đang nhập', nopLuc: kk.ketQua ? now() : '' });
        put(d);
        var h = hoSo(d, ma);
        h.message = kk.ketQua ? 'Đã gửi dữ liệu lúc ' + now() + ' (thử nghiệm).' : 'Đã lưu. Đơn vị chưa chọn kết quả rà soát nên trạng thái là "Đang nhập".';
        return h;
      }
      var f = d.files[ma] = d.files[ma] || {};
      if (req.action === 'taiLen') {
        var goc = req.maSo === 'DON_VI' ? 'GT26.' + ma : req.maSo, l = f[req.maSo] = f[req.maSo] || [];
        var ten = gtTenTep(goc, req.loaiTep, gtSttTep(goc, req.loaiTep, l.map(function (x) { return x.ten; })));
        l.push({ fileId: 'demo' + Date.now() + Math.random().toString(36).slice(2, 6), ten: ten, loaiTep: req.loaiTep,
          kb: Math.round(req.base64.length * 0.75 / 1024), thoiGian: now(), tenGoc: req.tenFile, moTa: req.moTa || '' });
        put(d);
        return { success: true, message: 'Đã tải lên ' + ten + ' (thử nghiệm, không lưu nội dung tệp).', maSo: req.maSo, files: l };
      }
      if (req.action === 'xoaFile') {
        var k2 = '';
        Object.keys(f).forEach(function (k) { f[k] = f[k].filter(function (x) { if (x.fileId === req.fileId) k2 = k; return x.fileId !== req.fileId; }); });
        put(d);
        return { success: true, message: 'Đã xóa tệp.', maSo: k2, files: f[k2] || [] };
      }
      return { success: false, message: 'Thao tác không hợp lệ.' };
    } catch (e) { return { success: false, message: e.message }; }
  }
})();
