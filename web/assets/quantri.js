/* Trang rà soát của Thanh tra tỉnh: theo dõi tiến độ 186 đơn vị, xem hồ sơ (chỉ xem), ghi kết quả rà soát,
 * xuất các biểu tổng hợp toàn tỉnh gửi Thanh tra Chính phủ. Đăng nhập bằng mã quản trị (sheet CAU_HINH, ô B6). */
(function () {
  'use strict';
  var DEMO = /[?&]demo=1/.test(location.search);
  var URL_API = (window.GT_CONFIG || {}).WEB_APP_URL || '';
  var TK = 'gt2026_qt';
  var D = null;          // dữ liệu máy chủ trả về
  var loc = { loai: '', nop: '', rs: '', tim: '' };
  var dang = null;       // đơn vị đang rà soát: { ma, rs: bản đang sửa }
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function khongDau(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function tb(t, kind) { var e = $('#tb'); if (e) e.innerHTML = t ? '<div class="alert ' + (kind || 'info') + '">' + esc(t) + '</div>' : ''; }

  function api(action, payload) {
    var body = Object.assign({ action: action, token: sessionStorage.getItem(TK) }, payload || {});
    var p = DEMO ? window.GT_DEMO_API(body) :
      fetch(URL_API, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' })
        .then(function (r) { if (!r.ok) throw new Error('Lỗi kết nối máy chủ (' + r.status + ').'); return r.json(); });
    return p.then(function (res) {
      if (res && res.hetPhien) { sessionStorage.removeItem(TK); veDangNhap(res.message); throw new Error(res.message); }
      if (!res || !res.success) throw new Error((res && res.message) || 'Có lỗi xảy ra.');
      return res;
    });
  }

  // ---------------- Đăng nhập ----------------
  function veDangNhap(loi) {
    D = null; dang = null;
    $('#app').innerHTML = '<div class="card" style="max-width:460px;margin:30px auto"><h2>Đăng nhập trang rà soát</h2>' +
      '<label>Mã quản trị</label><input type="password" id="txtMa" autocomplete="off" maxlength="40">' +
      '<div class="tools" style="margin-top:12px"><button class="btn" id="btnVao" type="button">Đăng nhập</button>' +
      '<a href="index.html' + (DEMO ? '?demo=1' : '') + '">Về trang của đơn vị</a></div>' +
      '<div id="tb">' + (loi ? '<div class="alert warn">' + esc(loi) + '</div>' : '') + '</div>' +
      '<p class="muted">Trang dành cho công chức Thanh tra tỉnh được giao rà soát, tổng hợp. Cơ quan, đơn vị nộp kết quả tại trang của đơn vị.</p></div>';
    var vao = function () {
      var b = $('#btnVao'); b.disabled = true; tb('Đang đăng nhập...');
      api('qtDangNhap', { maQuanTri: $('#txtMa').value }).then(function (r) { sessionStorage.setItem(TK, r.token); nhan(r); })
        .catch(function (er) { if ($('#btnVao')) { tb(er.message, 'err'); b.disabled = false; } });
    };
    $('#btnVao').addEventListener('click', vao);
    $('#txtMa').addEventListener('keydown', function (e) { if (e.key === 'Enter') vao(); });
  }

  // ---------------- Số liệu ----------------
  function nhan(r) { D = r; D.raSoat = D.raSoat || {}; D.vuViec = D.vuViec || {}; D.keKhai = D.keKhai || {}; D.files = D.files || {}; tinh(); veBang(); }
  function rsCua(ma) { return D.raSoat[ma] || { trangThai: '', vuViec: {} }; }
  /** Tính số liệu từng đơn vị. Điểm chính thức: đã chốt thì lấy điểm sau rà soát, chưa chốt lấy điểm tự chấm (tạm tính). */
  function tinh() {
    D.donVi.forEach(function (u) {
      var ds = D.vuViec[u.ma] || [], rs = rsCua(u.ma), gui = u.trangThai === 'Đã gửi';
      u._ds = gui ? gtApRaSoat(ds, rs) : [];
      u._m = gtMau03(u._ds); u._x = gtXepLoai(u._ds);
      u._cb = gtCanhBao(D.keKhai[u.ma], ds, D.files[u.ma] || {}, u.trangThai);
      u._tep = Object.keys(D.files[u.ma] || {}).reduce(function (s, k) { return s + D.files[u.ma][k].length; }, 0);
      u._rs = gui ? rs.trangThai || '' : '';
    });
  }
  /** Dữ liệu toàn tỉnh để xuất biểu: chỉ gồm vụ việc của đơn vị đã gửi. */
  function toanTinh() {
    var vv = {};
    D.donVi.forEach(function (u) { vv[u.ma] = u._ds; });
    return { donVi: D.donVi, vuViec: vv, files: D.files, keKhai: D.keKhai };
  }
  function tamTinh() { return D.donVi.some(function (u) { return u.trangThai !== 'Đã gửi' || u._rs !== 'CHOT'; }); }
  function locDs() {
    var q = khongDau(loc.tim.trim());
    return D.donVi.filter(function (u) {
      if (loc.loai && (u.loai === 'XA' ? 'XA' : 'SO') !== loc.loai) return false;
      if (loc.nop === 'CO_VV' ? !(u.trangThai === 'Đã gửi' && u._m['3'] > 0) : loc.nop === 'CB' ? !u._cb.length : loc.nop && u.trangThai !== loc.nop) return false;
      if (loc.rs && (loc.rs === 'CHUA' ? !(u.trangThai === 'Đã gửi' && !u._rs) : u._rs !== loc.rs)) return false;
      return !q || khongDau(u.ten + ' ' + u.ma).indexOf(q) >= 0;
    });
  }

  // ---------------- Bảng theo dõi ----------------
  function o(v, t, sel) { return '<option value="' + esc(v) + '"' + (sel === v ? ' selected' : '') + '>' + esc(t) + '</option>'; }
  function veBang() {
    dang = null;
    var dv = D.donVi, dem = function (f) { return dv.filter(f).length; };
    var gui = dem(function (u) { return u.trangThai === 'Đã gửi'; }), nhap = dem(function (u) { return u.trangThai === 'Đang nhập'; }), m2 = gtMau02(dv, toanTinh().vuViec);
    var h = '<div id="tb"></div><div class="card"><div class="o-so">' +
      [['Tổng số đơn vị', dv.length], ['Đã gửi', gui], ['Đang nhập', nhap], ['Chưa gửi', dv.length - gui - nhap],
        ['Có vụ việc được đánh giá', dem(function (u) { return u.trangThai === 'Đã gửi' && u._m['3'] > 0; })], ['Đã chốt rà soát', dem(function (u) { return u._rs === 'CHOT'; })],
        ['Toàn tỉnh: Đạt / phải giải trình', m2.tinh.dat + ' / ' + m2.tinh.tong + (m2.tinh.tyLe === null ? '' : ' (' + gtSo2(m2.tinh.tyLe) + '%)')]]
        .map(function (x) { return '<div><b>' + esc(x[1]) + '</b><span>' + esc(x[0]) + '</span></div>'; }).join('') + '</div>' +
      '<p class="muted" style="margin:8px 0 0">Hạn gửi: ' + esc(D.hanNop) + '. Số liệu lúc ' + esc(D.luc) + '. ' +
      (tamTinh() ? 'Số liệu toàn tỉnh là <b>tạm tính</b>: đơn vị chưa chốt rà soát tính theo điểm tự chấm; đơn vị chưa gửi chưa được tính.' : 'Tất cả đơn vị đã chốt kết quả rà soát.') + '</p></div>';
    h += '<div class="card"><h2>Xuất biểu tổng hợp toàn tỉnh (Word)</h2><div class="tools">' +
      [['mau02', 'Mẫu số 02 - Xếp loại'], ['mau03', 'Mẫu số 03 - Số liệu'], ['mau04', 'Mẫu số 04 - Danh mục vụ việc'], ['dmkc', 'Danh mục tài liệu kiểm chứng'], ['baoCao', 'Dự thảo Báo cáo của UBND tỉnh'], ['thamKhao', 'Nội dung đơn vị tự báo cáo (tham khảo)']]
        .map(function (x) { return '<button class="btn vien nho" type="button" data-xuat="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
      '<button class="btn phu nho" type="button" data-chuagui="1">Danh sách đơn vị chưa gửi (Word)</button>' +
      '<button class="btn phu nho" type="button" data-csv="1">Danh sách đơn vị chưa gửi (CSV)</button>' +
      '<button class="btn phu nho" type="button" data-ghisheet="1">Ghi bảng tiến độ, tổng hợp vào Google Sheet</button></div>' +
      '<p class="muted" style="margin:8px 0 0">Hồ sơ gửi Thanh tra Chính phủ trước ngày 25/01/2027: Báo cáo của UBND tỉnh kèm Mẫu số 02, 03, 04 và danh mục tài liệu kiểm chứng điện tử. Vụ việc do Văn phòng UBND tỉnh thống kê (của UBND tỉnh, Chủ tịch UBND tỉnh) xếp tại Phần I Mẫu số 02.</p></div>';
    h += '<div class="card"><div class="tools">' +
      '<select id="fLoai">' + o('', 'Tất cả đơn vị', loc.loai) + o('SO', 'Sở, ngành, đơn vị thuộc UBND tỉnh', loc.loai) + o('XA', 'UBND xã, phường', loc.loai) + '</select>' +
      '<select id="fNop">' + o('', 'Mọi trạng thái gửi', loc.nop) + o('Đã gửi', 'Đã gửi', loc.nop) + o('Đang nhập', 'Đang nhập', loc.nop) + o('Chưa gửi', 'Chưa gửi', loc.nop) + o('CO_VV', 'Có vụ việc được đánh giá', loc.nop) + o('CB', 'Có cảnh báo', loc.nop) + '</select>' +
      '<select id="fRs">' + o('', 'Mọi trạng thái rà soát', loc.rs) + o('CHUA', 'Đã gửi, chưa rà soát', loc.rs) + GT_RS.filter(function (x) { return x.k; }).map(function (x) { return o(x.k, x.t, loc.rs); }).join('') + '</select>' +
      '<input id="fTim" placeholder="Tìm tên đơn vị" value="' + esc(loc.tim) + '" style="max-width:220px">' +
      '<button class="btn phu nho" type="button" data-tai="1">Tải lại số liệu</button><button class="btn phu nho" type="button" data-thoat="1">Đăng xuất</button></div>' +
      '<div id="bang"></div></div>';
    $('#app').innerHTML = h;
    veDong();
  }
  function veDong() {
    var ds = locDs();
    $('#bang').innerHTML = '<p class="muted" style="margin:8px 0 4px">' + ds.length + ' đơn vị.</p><div style="overflow-x:auto"><table class="tc qt"><tr><th>TT</th><th style="text-align:left">Cơ quan, đơn vị</th><th>Trạng thái gửi</th><th>Vụ việc<br>phát sinh</th><th>Được<br>đánh giá</th><th>Đạt</th><th>Tỷ lệ</th><th>Xếp loại</th><th>Tệp</th>' +
      '<th style="text-align:left;white-space:normal">Cảnh báo</th><th>Rà soát</th><th></th></tr>' + ds.map(function (u, i) {
        var g = u.trangThai === 'Đã gửi', kk = D.keKhai[u.ma] || {};
        return '<tr><td class="so">' + (i + 1) + '</td><td>' + esc(u.ten) + (u.dauMoi ? '<div class="muted">' + esc(u.dauMoi) + (u.dienThoai ? ', ' + esc(u.dienThoai) : '') + '</div>' : '') + '</td>' +
          '<td class="so"><span class="badge ' + (g ? 'ok' : u.trangThai === 'Đang nhập' ? 'warn' : '') + '">' + esc(u.trangThai) + '</span>' + (g && u.nopLuc ? '<div class="muted">' + esc(u.nopLuc) + '</div>' : '') + '</td>' +
          (g ? '<td class="so">' + (u._m['1'] + u._m['2']) + '</td><td class="so">' + u._m['3'] + '</td><td class="so">' + u._m['4'] + '</td><td class="so">' + (u._x.tyLe === null ? '' : gtSo2(u._x.tyLe) + '%') + '</td><td class="so">' +
            esc(u._x.tong ? (u._x.chuaCham ? '' : u._x.xepLoai) : kk.ketQua === 'KHONG' ? 'Không có vụ việc' : 'Không xếp loại') + '</td>' : '<td class="so" colspan="5"></td>') +
          '<td class="so">' + (u._tep || '') + '</td><td style="white-space:normal">' + u._cb.map(esc).join('; ') + '</td>' +
          '<td class="so">' + (g ? '<span class="badge ' + (u._rs === 'CHOT' ? 'ok' : u._rs === 'Y_KIEN' || u._rs === 'CHO_QD' ? 'err' : u._rs ? 'warn' : '') + '" style="white-space:normal">' + esc(gtRs(u._rs).t) + '</span>' : '') + '</td>' +
          '<td class="so"><button class="btn vien nho" type="button" data-xem="' + esc(u.ma) + '">Hồ sơ</button> ' + (g ? '<button class="btn nho" type="button" data-rs="' + esc(u.ma) + '">Rà soát</button>' : '') + '</td></tr>';
      }).join('') + '</table></div>';
  }

  // ---------------- Rà soát một đơn vị ----------------
  function moRaSoat(ma) {
    var u = D.donVi.filter(function (x) { return x.ma === ma; })[0], cu = rsCua(ma), ds = D.vuViec[ma] || [];
    dang = { ma: ma, rs: { trangThai: cu.trangThai || '', ghiChu: cu.ghiChu || '', vuViec: {} } };
    // điểm sau rà soát mặc định bằng điểm tự chấm
    ds.forEach(function (v) {
      if (!gtLoai(v.loai) || !gtLoai(v.loai).cham) return;
      var r = (cu.vuViec || {})[v.id] || {};
      dang.rs.vuViec[v.id] = v.boTieuChi === 'KHAC' ? { chamNhom: Object.assign({}, r.chamNhom || v.chamNhom || {}), lyDo: r.lyDo || '' } : { cham: Object.assign({}, r.cham || v.cham || {}), lyDo: r.lyDo || '' };
    });
    var kk = D.keKhai[ma] || {}, m = gtMau03(ds);
    var h = '<div class="card"><div class="tools"><button class="btn phu nho" type="button" data-ve="1">&larr; Về bảng theo dõi</button>' +
      '<button class="btn vien nho" type="button" data-xem="' + esc(ma) + '">Mở hồ sơ của đơn vị (chỉ xem)</button></div>' +
      '<h2 style="margin-top:10px">Rà soát: ' + esc(u.ten) + '</h2><p class="muted">Gửi lúc ' + esc(u.nopLuc || '') + '. Đầu mối: ' + esc(u.dauMoi || '') + (u.dienThoai ? ', ' + esc(u.dienThoai) : '') +
      '. Kết quả rà soát của đơn vị: ' + (kk.ketQua === 'KHONG' ? 'không có vụ việc phải đánh giá' : 'có vụ việc') + '. Vụ việc phát sinh: ' + (m['1'] + m['2']) + '; được đánh giá: ' + m['3'] + '.</p>' +
      (u._cb.length ? '<div class="alert warn">Cảnh báo: ' + u._cb.map(esc).join('; ') + '.</div>' : '') + '</div>';
    h += '<div class="card"><h2>Danh mục vụ việc và điểm sau rà soát</h2>' + (ds.length ? '' : '<p class="muted">Đơn vị không kê khai vụ việc.</p>');
    ds.forEach(function (v) {
      var l = gtLoai(v.loai) || { t: '' }, fs = (D.files[ma] || {})[v.maSo] || [];
      h += '<details class="vv-rs"' + (l.cham ? ' open' : '') + '><summary><b>' + esc(v.maSo || '') + '</b> - ' + esc(v.ten) + ' <span class="muted">(loại ' + esc(v.loai) + ' - ' + esc(l.t) + ')</span> <span data-tong="' + esc(v.id) + '"></span></summary>' +
        '<p class="muted" style="margin:6px 0">' + (v.phan === 'II' ? 'Cá nhân: ' : 'Cơ quan, đơn vị: ') + esc(v.chuThe) + (v.ngayTiepNhan ? '. Ngày tiếp nhận: ' + esc(v.ngayTiepNhan) : '') +
        (v.boTieuChi === 'KHAC' ? '. Bộ tiêu chí: ' + esc(v.tenBoTieuChi) : v.boTieuChi === '968' ? '. Bộ tiêu chí: Quyết định số 968/QĐ-TTCP' : '') + (v.ghiChu ? '. Ghi chú: ' + esc(v.ghiChu) : '') + (v.vbDanhGia ? '. Văn bản đánh giá: ' + esc(v.vbDanhGia) : '') + '</p>' +
        (fs.length ? '<p style="margin:4px 0">Tệp: ' + fs.map(function (f) { return (f.url ? '<a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.ten) + '</a>' : esc(f.ten)) + (f.moTa ? ' (' + esc(f.moTa) + ')' : ''); }).join('; ') + '</p>' : '<p class="muted" style="margin:4px 0">Chưa có tệp kiểm chứng.</p>');
      if (l.cham) {
        var r = dang.rs.vuViec[v.id], khac = v.boTieuChi === 'KHAC', tcs = khac ? GT_NHOM_KHAC : gtTieuChiLa(gtKieuPhieu(v)), tu = (khac ? v.chamNhom : v.cham) || {}, sau = khac ? r.chamNhom : r.cham;
        h += '<table class="tc"><tr><th style="text-align:left">Tiêu chí</th><th>Tối đa</th><th>Tự chấm</th><th>Sau rà soát</th></tr>' + tcs.map(function (t) {
          return '<tr><td>' + esc(t.ma.replace(/-(TC|CN)$/, '')) + '. ' + esc(t.ten || '') + '</td><td class="so">' + gtSo2(t.toiDa) + '</td><td class="so">' + (typeof tu[t.ma] === 'number' ? gtSo2(tu[t.ma]) : '') + '</td>' +
            '<td class="so"><input class="diem" data-vv="' + esc(v.id) + '" data-tc="' + esc(t.ma) + '" value="' + (sau[t.ma] === undefined ? '' : esc(String(sau[t.ma]).replace('.', ','))) + '"></td></tr>';
        }).join('') + '</table><label>Lý do điều chỉnh điểm (bắt buộc khi điểm sau rà soát khác điểm tự chấm)</label><input data-lydo="' + esc(v.id) + '" maxlength="1000" value="' + esc(r.lyDo) + '">';
      } else if (l.daCo) h += '<p>Điểm theo kết quả đánh giá đã có: <b>' + gtSo2(gtNum(v.diem)) + '</b> (' + esc(gtKetQua(v)) + '). Vụ việc đã được đánh giá theo yêu cầu, không chấm lại; kiểm tra văn bản kết quả đánh giá.</p>';
      h += '</details>';
    });
    h += '</div><div class="card"><h2>Kết luận rà soát</h2>' + (cu.yKien ? '<div class="alert warn"><b>Ý kiến của đơn vị' + (cu.yKienLuc ? ' (' + esc(cu.yKienLuc) + ')' : '') + ':</b><div style="white-space:pre-wrap">' + esc(cu.yKien) + '</div></div>' : '') +
      '<label>Trạng thái</label><select id="rsTt">' + GT_RS.map(function (x) { return o(x.k, x.t, dang.rs.trangThai); }).join('') + '</select>' +
      '<p class="muted" style="margin:6px 0">"Yêu cầu bổ sung, đánh giá lại": đơn vị được sửa, gửi lại. "Đã gửi kết quả rà soát": đơn vị xem điểm sau rà soát, có ý kiến trong 03 ngày làm việc, không sửa được dữ liệu. ' +
      '"Đã chốt": điểm sau rà soát là điểm chính thức dùng cho biểu toàn tỉnh.' + (cu.guiLuc ? ' Kết quả đã gửi lúc ' + esc(cu.guiLuc) + '.' : '') + '</p>' +
      '<label>Nhận xét, yêu cầu (đơn vị xem được)</label><textarea id="rsGhiChu" rows="4" maxlength="4000">' + esc(dang.rs.ghiChu) + '</textarea>' +
      '<div class="tools" style="margin-top:10px"><button class="btn xanhla" type="button" data-luurs="1">Lưu kết quả rà soát</button></div><div id="tb"></div></div>';
    $('#app').innerHTML = h;
    ds.forEach(function (v) { capNhatTong(v); });
    window.scrollTo(0, 0);
  }
  function capNhatTong(v) {
    var e = document.querySelector('[data-tong="' + v.id + '"]'), r = dang.rs.vuViec[v.id];
    if (!e || !r) return;
    var c;
    try { c = v.boTieuChi === 'KHAC' ? gtCleanChamNhom(r.chamNhom) : gtCleanCham(gtKieuPhieu(v), r.cham); } catch (er) { e.innerHTML = '<span class="badge err">' + esc(er.message) + '</span>'; return; }
    e.innerHTML = c.thieu.length ? '<span class="badge warn">chưa đủ điểm sau rà soát</span>' :
      '<span class="badge ' + (c.diem >= 50 ? 'ok' : 'err') + '">Tự chấm ' + gtSo2(gtNum(v.diem)) + ' - sau rà soát ' + gtSo2(c.diem) + ' (' + (c.diem >= 50 ? 'Đạt' : 'Không đạt') + ')</span>';
  }
  function luuRaSoat(b) {
    dang.rs.trangThai = $('#rsTt').value; dang.rs.ghiChu = $('#rsGhiChu').value;
    b.disabled = true; tb('Đang lưu...');
    api('qtLuuRaSoat', { maDonVi: dang.ma, raSoat: dang.rs }).then(function (r) {
      D.raSoat[r.maDonVi] = r.raSoat; tinh(); tb(r.message, 'ok');
    }).catch(function (er) { tb(er.message, 'err'); }).then(function () { b.disabled = false; });
  }

  function csvChuaGui() {
    var ds = D.donVi.filter(function (u) { return u.trangThai !== 'Đã gửi'; });
    var q = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
    var t = '﻿' + ['TT', 'Mã', 'Cơ quan, đơn vị', 'Trạng thái', 'Đầu mối', 'Điện thoại', 'Chuyên viên theo dõi'].map(q).join(',') + '\r\n' +
      ds.map(function (u, i) { return [i + 1, u.ma, u.ten, u.trangThai, u.dauMoi, u.dienThoai ? "'" + u.dienThoai : '', u.chuyenVien].map(q).join(','); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' }));
    a.download = 'GT26_Don_vi_chua_gui.csv'; document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------------- Sự kiện ----------------
  function onClick(e) {
    var t = e.target.closest('button'); if (!t || !D) return;
    var d = t.dataset;
    if (d.xuat) { try { GT_XUAT.xuatTinh(d.xuat, toanTinh(), tamTinh()); } catch (er) { tb(er.message, 'err'); } return; }
    if (d.chuagui) { try { GT_XUAT.xuatChuaGui({ donVi: D.donVi, luc: D.luc }); } catch (er) { tb(er.message, 'err'); } return; }
    if (d.csv) { csvChuaGui(); return; }
    if (d.ghisheet) { t.disabled = true; tb('Đang ghi bảng TIEN_DO, TONG_HOP...'); api('qtGhiSheet', {}).then(function (r) { tb(r.message, 'ok'); }).catch(function (er) { tb(er.message, 'err'); }).then(function () { t.disabled = false; }); return; }
    if (d.xem) { window.open('nop.html?' + (DEMO ? 'demo=1&' : '') + 'qt=' + encodeURIComponent(d.xem)); return; }
    if (d.rs) { moRaSoat(d.rs); return; }
    if (d.ve) { veBang(); return; }
    if (d.luurs) { luuRaSoat(t); return; }
    if (d.tai) { t.disabled = true; api('qtDuLieu', {}).then(nhan).catch(function (er) { tb(er.message, 'err'); t.disabled = false; }); return; }
    if (d.thoat) { api('qtDangXuat', {}).catch(function () {}).then(function () { sessionStorage.removeItem(TK); veDangNhap(); }); }
  }
  function onInput(e) {
    var t = e.target;
    if (t.id === 'fTim') { loc.tim = t.value; veDong(); return; }
    if (!dang) return;
    if (t.dataset.tc) {
      var r = dang.rs.vuViec[t.dataset.vv], v = (D.vuViec[dang.ma] || []).filter(function (x) { return x.id === t.dataset.vv; })[0];
      (r.cham || r.chamNhom)[t.dataset.tc] = t.value;
      capNhatTong(v);
    } else if (t.dataset.lydo) dang.rs.vuViec[t.dataset.lydo].lyDo = t.value;
  }
  function onChange(e) {
    var t = e.target, m = { fLoai: 'loai', fNop: 'nop', fRs: 'rs' }[t.id];
    if (m) { loc[m] = t.value; veDong(); }
  }

  function start() {
    if (DEMO) document.body.insertAdjacentHTML('afterbegin', '<div class="demo-flag">CHẾ ĐỘ THỬ NGHIỆM - dữ liệu chỉ lưu trên trình duyệt này (mã quản trị thử nghiệm: DEMO)</div>');
    var app = $('#app');
    app.addEventListener('click', onClick); app.addEventListener('input', onInput); app.addEventListener('change', onChange);
    if (!sessionStorage.getItem(TK)) { veDangNhap(); return; }
    api('qtDuLieu', {}).then(nhan).catch(function (er) { if (D === null && !$('#txtMa')) veDangNhap(er.message); });
  }
  if (DEMO) {
    var s = document.createElement('script');
    s.src = 'demo/demo-loader.js';
    s.onload = function () { window.GT_DEMO_READY.then(start); };
    document.head.appendChild(s);
  } else start();
})();
