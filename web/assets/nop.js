/* Trang nộp kết quả của đơn vị: thông tin đầu mối, kết quả rà soát, Danh mục vụ việc (Mẫu số 04),
 * Mẫu số 03 tự tính, tải tài liệu kiểm chứng, xuất báo cáo và biểu mẫu ra Word. */
(function () {
  'use strict';
  var DEMO = /[?&]demo=1/.test(location.search);
  var MAU = (location.search.match(/[?&]mau=(CO|KHONG)(?![A-Za-z])/) || [])[1] || '';   // xem đơn vị mẫu tham khảo
  var URL_API = (window.GT_CONFIG || {}).WEB_APP_URL || '';
  var TK = 'gt2026_tk';
  var hs = null;      // hồ sơ máy chủ trả về
  var st = null;      // bản đang sửa: { thongTin, keKhai, vuViec }
  var dirty = false, busy = false;
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function msg(t, kind) {
    $('#msg').innerHTML = t ? '<span class="badge ' + ({ ok: 'ok', err: 'err', warn: 'warn' }[kind] || 'blue') + '" style="white-space:normal">' + esc(t) + '</span>' : '';
  }
  function veTrangChu() { if (!MAU) sessionStorage.removeItem(TK); location.href = 'index.html' + (DEMO ? '?demo=1' : ''); }

  function api(action, payload) {
    var body = Object.assign({ action: action, token: sessionStorage.getItem(TK) }, payload || {});
    var p = DEMO ? window.GT_DEMO_API(body) :
      fetch(URL_API, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' })
        .then(function (r) { if (!r.ok) throw new Error('Lỗi kết nối máy chủ (' + r.status + ').'); return r.json(); });
    return p.then(function (res) {
      if (res && res.hetPhien) { dirty = false; veTrangChu(); throw new Error(res.message); }
      if (!res || !res.success) throw new Error((res && res.message) || 'Có lỗi xảy ra.');
      return res;
    });
  }

  function nhan(h) {
    hs = h;
    st = { thongTin: { dauMoi: h.donVi.dauMoi || '', chucVu: h.donVi.chucVu || '', dienThoai: h.donVi.dienThoai || '' },
      keKhai: JSON.parse(JSON.stringify(h.keKhai || {})), vuViec: JSON.parse(JSON.stringify(h.vuViec || [])) };
    st.keKhai.nguon = st.keKhai.nguon || {};
    dirty = false;
    render();
  }

  /** Hồ sơ theo bản đang sửa (dùng để xuất Word và tính Mẫu số 03). */
  function banNhap() { return { donVi: hs.donVi, keKhai: st.keKhai, vuViec: st.vuViec, files: hs.files || {} }; }
  function dis() { return hs.duocSua ? '' : ' disabled'; }

  // ---------------- Dựng trang ----------------
  function render() {
    $('#tenDonVi').textContent = hs.donVi.ten;
    var tt = hs.donVi.trangThai, k = st.keKhai;
    var h = '';
    if (!hs.duocSua) h += '<div class="alert warn">' + esc(hs.lyDoKhoa) + '</div>';
    h += '<div class="card"><div class="tools"><span class="badge ' + (tt === 'Đã gửi' ? 'ok' : tt === 'Đang nhập' ? 'warn' : '') + '">' + esc(tt) + (hs.donVi.nopLuc ? ' lúc ' + esc(hs.donVi.nopLuc) : '') + '</span>' +
      '<span class="muted">Thời kỳ số liệu: ' + esc(hs.kySoLieu) + '. Hạn gửi: ' + esc(hs.hanNop) + '. Trước hạn, đơn vị sửa và gửi lại bao nhiêu lần cũng được.</span></div>' +
      '</div>';

    h += '<div class="card"><h2>1. Công chức đầu mối</h2><div class="grid">' +
      '<div><label>Họ và tên <span class="req">*</span></label><input data-tt="dauMoi" maxlength="100" value="' + esc(st.thongTin.dauMoi) + '"' + dis() + '></div>' +
      '<div><label>Chức vụ <span class="req">*</span></label><input data-tt="chucVu" maxlength="100" value="' + esc(st.thongTin.chucVu) + '"' + dis() + '></div>' +
      '<div><label>Điện thoại công vụ <span class="req">*</span></label><input data-tt="dienThoai" maxlength="30" value="' + esc(st.thongTin.dienThoai) + '"' + dis() + '></div></div></div>';

    h += '<div class="card"><h2>2. Kết quả rà soát vụ việc, yêu cầu giải trình</h2>' +
      '<p class="muted"><b>Bắt buộc</b> rà soát toàn bộ các vụ việc, yêu cầu giải trình phát sinh trong thời kỳ ' + esc(String(hs.kySoLieu).replace(' - ', ' đến hết ngày ')) +
      ' và vụ việc từ năm trước chưa đánh giá chuyển sang. Đánh dấu các nguồn thông tin đã rà soát:</p><div class="nguon">' +
      GT_NGUON.map(function (n) { return '<label><input type="checkbox" data-nguon="' + n.k + '"' + (k.nguon[n.k] ? ' checked' : '') + dis() + '> ' + esc(n.t) + '</label>'; }).join('') + '</div>' +
      '<div class="chon">' +
      '<label class="' + (k.ketQua === 'KHONG' ? 'on' : '') + '"><input type="radio" name="kq" value="KHONG"' + (k.ketQua === 'KHONG' ? ' checked' : '') + dis() + '><span><b>Không có vụ việc phải đánh giá</b><br>' +
      '<span class="muted">Không phát sinh vụ việc, yêu cầu giải trình; hoặc chỉ có vụ việc không đáp ứng điều kiện giải trình (loại 1), vụ việc còn trong thời hạn chuyển sang năm 2027 (loại 6).</span></span></label>' +
      '<label class="' + (k.ketQua === 'CO' ? 'on' : '') + '"><input type="radio" name="kq" value="CO"' + (k.ketQua === 'CO' ? ' checked' : '') + dis() + '><span><b>Có vụ việc phải đánh giá</b><br>' +
      '<span class="muted">Có ít nhất một vụ việc loại (2), (3), (4), (5) hoặc (7).</span></span></label></div>' +
      '<div id="huongDanKq"></div></div>';

    h += '<div class="card"><h2>3. Danh mục vụ việc, yêu cầu giải trình (Mẫu số 04)</h2><div id="dmHd"></div>' +
      '<div class="nhom2">I. Vụ việc cơ quan, tổ chức, đơn vị phải giải trình</div><div id="dsI"></div>' +
      (hs.duocSua ? '<button class="btn vien nho" type="button" data-them="I">+ Thêm vụ việc của cơ quan, đơn vị</button>' : '') +
      '<div class="nhom2">II. Vụ việc của cá nhân</div><div id="dsII"></div>' +
      (hs.duocSua ? '<button class="btn vien nho" type="button" data-them="II">+ Thêm vụ việc của cá nhân</button>' : '') + '</div>';

    h += '<div class="card"><h2 id="m03Td">4. Biểu tổng hợp số liệu (Mẫu số 03)</h2><p class="muted">Hệ thống tự tính từ Danh mục vụ việc; đơn vị không nhập. Cột "Số liệu" là số vụ việc, không phải điểm.</p><div id="m03"></div></div>';

    h += '<div class="card"><h2>5. Nội dung báo cáo</h2><div id="bcBox"></div></div>';

    h += '<div class="card"><h2>6. Xuất báo cáo, biểu mẫu để ký số</h2>' +
      '<p class="muted">Tệp Word lập theo dữ liệu đang hiển thị trên trang. Đơn vị kiểm tra, ghi số, ngày, ký số, rồi tải bản đã ký (PDF) lên tại mục 7.</p><div class="tools">' +
      '<button class="btn" type="button" data-xuat="baoCao">Báo cáo</button><button class="btn" type="button" data-xuat="mau03">Mẫu số 03</button>' +
      '<button class="btn" type="button" data-xuat="mau04">Mẫu số 04</button>' +
      '<button class="btn vien" type="button" data-xuat="dmkc" id="btnDmkc">Danh mục tài liệu kiểm chứng (Mẫu DMKC)</button></div></div>';

    h += '<div class="card"><h2>7. Tải lên báo cáo, biểu mẫu đã ký</h2><p class="muted">Chỉ nhận tệp PDF, mỗi tệp không quá ' + GT_FILE_MB + ' MB. Hệ thống tự đặt lại tên tệp.</p><div id="tepDv"></div></div>';

    $('#app').innerHTML = h;
    $('#bar').classList.remove('hidden');
    $('#btnGui').classList.toggle('hidden', !hs.duocSua);
    renderDs(); renderPhu(); renderTepDv();
  }

  /** Các phần thay đổi theo kết quả rà soát và danh mục. Không dựng lại ô đang nhập. */
  function renderPhu(giuBaoCao) {
    var k = st.keKhai, ds = st.vuViec, m = gtMau03(ds), x = gtXepLoai(ds), khong = k.ketQua === 'KHONG', khongDg = gtKhongPhaiDanhGia(ds);
    $('#huongDanKq').innerHTML = khong ?
      '<div class="nhan-manh">Đơn vị không có vụ việc phải đánh giá thực hiện 03 việc:<ol>' +
      '<li>Ghi thông tin đầu mối (mục 1), đánh dấu nguồn đã rà soát (mục 2). Nếu có vụ việc loại (1) hoặc (6) thì thống kê tại mục 3 và ghi rõ lý do; nếu không phát sinh thì để trống mục 3.</li>' +
      '<li>Bấm "Gửi dữ liệu".</li>' +
      '<li>Tại mục 6 tải Báo cáo, Mẫu số 03, Mẫu số 04 do hệ thống lập sẵn; trình Thủ trưởng ký số; tải bản đã ký lên mục 7 và gửi qua hệ thống quản lý văn bản về Thanh tra tỉnh trước ngày 25/12/2026.</li></ol>' +
      'Không phải chấm điểm, không xếp loại, không lập phiếu chấm điểm, không gửi tài liệu kiểm chứng.</div>' :
      k.ketQua === 'CO' ? '<div class="alert info">Thống kê toàn bộ vụ việc tại mục 3 (kể cả loại 1 và 6), ghi điểm tự chấm theo phiếu chấm điểm đã ký; bấm "Gửi dữ liệu" để được cấp mã số vụ việc; ' +
        'sau đó tải phiếu chấm điểm và tài liệu kiểm chứng theo từng vụ việc.</div>' : '';
    $('#dmHd').innerHTML = (khong && !khongDg ? '<div class="alert err">Danh mục có vụ việc loại (2), (3), (4), (5) hoặc (7) nên đơn vị thuộc trường hợp "Có vụ việc phải đánh giá". Chọn lại tại mục 2.</div>' : '') +
      '<p class="muted">Thống kê mọi vụ việc, yêu cầu giải trình đã rà soát, kể cả loại (1) và (6). Mã số vụ việc do hệ thống cấp khi gửi dữ liệu và không thay đổi.</p>';
    var rows = GT_MAU03_DONG.map(function (d) {
      return '<tr class="' + (d[0].length <= 1 ? 'c1' : '') + '"><td>' + d[0] + '</td><td>' + esc(d[1]) + '</td><td class="so">' + m[d[0]] + '</td></tr>';
    }).join('');
    $('#m03Td').textContent = '4. Biểu tổng hợp số liệu (Mẫu số 03)' + (x.tong ? ' và xếp loại' : '');
    var xl = !x.tong ? '<div class="alert info"><b>Các số 0 trong biểu là số vụ việc, không phải điểm.</b> Đơn vị không có vụ việc được đánh giá nên không chấm điểm, không thuộc trường hợp xếp loại; không ghi "0 điểm" hay "Không đạt yêu cầu".</div>' :
      m.chuaCham ? '<div class="alert warn">Còn ' + m.chuaCham + ' vụ việc được đánh giá chưa ghi điểm nên chưa xếp loại được. Số vụ việc "Đạt" cộng "Không đạt" phải bằng chỉ tiêu (3).</div>' :
      '<div class="alert ok">Tỷ lệ vụ việc "Đạt": ' + x.dat + '/' + x.tong + ' = <b>' + gtSo2(x.tyLe) + '%</b>. Xếp loại cơ quan, đơn vị: <b>' + esc(x.xepLoai) + '</b> (kết quả tự đánh giá, chưa qua rà soát của Thanh tra tỉnh).</div>';
    var cn = gtXepLoaiCaNhan(ds);
    if (cn.length) xl += '<table class="dc"><tr><th>Cá nhân</th><th>Đạt / Tổng số</th><th>Tỷ lệ</th><th>Xếp loại</th></tr>' + cn.map(function (c) {
      return '<tr><td>' + esc(c.ten) + '</td><td>' + c.dat + '/' + c.tong + '</td><td>' + gtSo2(c.tyLe) + '%</td><td>' + (c.chuaCham ? 'Chưa đủ điểm' : esc(c.xepLoai)) + '</td></tr>';
    }).join('') + '</table>';
    $('#m03').innerHTML = '<table class="m03"><tr><th>TT</th><th>Nội dung</th><th>Số liệu</th></tr>' + rows + '</table>' + xl;

    var box = $('#bcBox'), kieu = khongDg ? 'K' : 'C';
    if (!giuBaoCao || box.dataset.kieu !== kieu) {
      var ta = function (key, nhanO, goiY) {
        return '<div class="field"><label>' + nhanO + '</label><textarea data-kk="' + key + '" maxlength="4000" placeholder="' + esc(goiY || '') + '"' + dis() + '>' + esc(k[key] || '') + '</textarea></div>';
      };
      box.dataset.kieu = kieu;
      box.innerHTML = khongDg ?
        '<p class="muted">Báo cáo của đơn vị không có vụ việc phải đánh giá do hệ thống lập từ mục 2, 3. Hai ô dưới đây không bắt buộc.</p>' +
        ta('chiDao', 'Bổ sung về việc tổ chức rà soát (phạm vi rà soát, đơn vị trực thuộc đã rà soát)') + ta('kienNghi', 'Kiến nghị, đề xuất (nếu có)') :
        '<p class="muted">Nội dung các ô dưới đây được đưa vào báo cáo; có thể để trống và hoàn thiện trên tệp Word.</p>' +
        ta('chiDao', 'I. Công tác lãnh đạo, chỉ đạo tổ chức thực hiện đánh giá', 'Việc quán triệt, triển khai; phân công lãnh đạo, bộ phận, công chức đầu mối; giao cá nhân tự đánh giá; phạm vi rà soát') +
        ta('uuDiem', 'V.1. Ưu điểm') + ta('hanChe', 'V.2. Hạn chế, thiếu sót') + ta('trachNhiem', 'V.3. Trách nhiệm của cơ quan, đơn vị, cá nhân có vụ việc được đánh giá "Không đạt"') +
        ta('xuLy', 'V.4. Biện pháp xử lý vi phạm (nếu có)') + ta('khacPhuc', 'V.5. Biện pháp khắc phục hạn chế, thiếu sót') + ta('kienNghi', 'VI. Kiến nghị, đề xuất (nếu có)');
    }
    $('#btnDmkc').classList.toggle('hidden', khongDg);
    $('#btnGui').innerHTML = (dirty ? '<span class="dirty-dot"></span>' : '') + 'Gửi dữ liệu';
  }

  function renderDs() {
    ['I', 'II'].forEach(function (ph) {
      var l = st.vuViec.filter(function (v) { return v.phan === ph; });
      $('#ds' + ph).innerHTML = l.length ? l.map(vvHtml).join('') : '<p class="muted">Chưa có vụ việc.</p>';
    });
  }

  function vvHtml(v) {
    var l = gtLoai(v.loai), kq = gtKetQua(v), caNhan = v.phan === 'II', d = dis();
    var inp = function (key, nhanO, max, req, rong, goiY) {
      return '<div' + (rong ? ' class="rong"' : '') + '><label>' + nhanO + (req ? ' <span class="req">*</span>' : '') + '</label><input data-vv="' + key + '" maxlength="' + max +
        '" placeholder="' + esc(goiY || '') + '" value="' + esc(v[key] == null ? '' : v[key]) + '"' + d + '></div>';
    };
    var b = '<div class="vv-grid">' + inp('ten', 'Tên vụ việc, yêu cầu giải trình', 400, true, true, 'Chỉ nêu ngắn gọn tên vụ việc') +
      inp('chuThe', caNhan ? 'Họ tên, chức vụ cá nhân được yêu cầu giải trình' : 'Cơ quan, tổ chức, đơn vị được yêu cầu giải trình', 200, true) +
      (caNhan ? inp('noiCongTac', 'Cơ quan, đơn vị nơi cá nhân công tác', 200) : '') +
      '<div class="rong"><label>Loại vụ việc <span class="req">*</span></label><select data-vv="loai"' + d + '><option value="">-- Chọn loại vụ việc --</option>' +
      GT_LOAI.map(function (x) { return '<option value="' + x.v + '"' + (l && l.v === x.v ? ' selected' : '') + '>(' + x.v + ') ' + esc(x.t) + '</option>'; }).join('') + '</select></div>';
    if (l && l.tinh) b += '<div><label>Bộ tiêu chí áp dụng</label><select data-vv="boTieuChi"' + d + '><option value="968">Quyết định số 968/QĐ-TTCP</option>' +
      '<option value="KHAC"' + (v.boTieuChi === 'KHAC' ? ' selected' : '') + '>Bộ tiêu chí của bộ, ngành</option></select></div>' +
      (v.boTieuChi === 'KHAC' ? inp('tenBoTieuChi', 'Tên, số, ngày văn bản ban hành Bộ tiêu chí', 300, true) : '');
    if (l && (l.cham || l.daCo)) b += inp('diem', l.daCo ? 'Điểm theo kết quả đánh giá đã có' : 'Điểm tự chấm (0 - 100)', 6, false, false, 'Ví dụ: 71,5');
    if (l && l.daCo) b += inp('vbDanhGia', 'Số, ngày văn bản kết quả đánh giá theo yêu cầu', 300, true);
    if (l) b += inp('ghiChu', l.lyDo ? 'Lý do (' + (l.v === 1 ? 'không đáp ứng điều kiện giải trình' : l.v === 5 ? 'không thực hiện giải trình trong năm' : 'chuyển sang năm 2027') + ')' : 'Ghi chú', 1000, !!l.lyDo, true);
    b += '</div>';
    if (l && l.khongDat) b += '<p class="muted">Vụ việc loại (5) không chấm điểm, kết quả "Không đạt".</p>';
    if (l && (l.cham || l.daCo)) b += tepVvHtml(v);
    if (hs.duocSua) b += '<div style="margin-top:10px"><button class="btn do nho" type="button" data-xoavv="1">Bỏ vụ việc này</button></div>';
    return '<details class="vv2" data-id="' + esc(v.id) + '"' + (v.__mo ? ' open' : '') + '><summary><span class="ma">' + esc(v.maSo || 'Chưa có mã số') + '</span>' +
      '<span class="ten">' + esc(v.ten || '(chưa ghi tên vụ việc)') + '</span>' +
      (l ? '<span class="badge blue">Loại (' + l.v + ')</span>' : '<span class="badge err">Chưa chọn loại</span>') +
      '<span data-kq="1">' + kqHtml(v) + '</span></summary><div class="vv2-body">' + b + '</div></details>';
  }

  function kqHtml(v) {
    var l = gtLoai(v.loai), kq = gtKetQua(v);
    return kq ? '<span class="badge ' + (kq === 'Đạt' ? 'ok' : 'err') + '">' + kq + '</span>' : l && l.tinh ? '<span class="badge warn">Chưa có điểm</span>' : '';
  }

  function tepHtml(fs) {
    return fs.length ? '<ul>' + fs.map(function (f) {
      return '<li><span>' + (f.url ? '<a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.ten) + '</a>' : esc(f.ten)) + (f.moTa ? ' - ' + esc(f.moTa) : '') + ' <span class="muted">(' + esc(f.kb) + ' KB, ' + esc(f.thoiGian) + ')</span></span>' +
        (hs.duocSua ? '<button class="btn do nho" type="button" data-xoatep="' + esc(f.fileId) + '">Xóa</button>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="muted">Chưa có tệp.</p>';
  }

  function tepVvHtml(v) {
    var h = '<div class="files"><b>Phiếu chấm điểm và tài liệu kiểm chứng</b>';
    if (!v.maSo) return h + '<p class="muted">Bấm "Gửi dữ liệu" để hệ thống cấp mã số vụ việc, sau đó tải tệp lên.</p></div>';
    h += '<div data-tep="' + esc(v.maSo) + '">' + tepHtml((hs.files || {})[v.maSo] || []) + '</div>';
    if (hs.duocSua) h += '<div class="up"><div><label>Loại tệp</label><select data-loaitep="1">' + GT_TEP_VU_VIEC.map(function (k) {
      return '<option value="' + k + '">' + (GT_TEP_NHAN[k] ? esc(GT_TEP_NHAN[k]) : 'Tài liệu kiểm chứng tiêu chí ' + k) + '</option>';
    }).join('') + '</select></div>' +
      '<div style="flex:1;min-width:220px"><label>Tên tài liệu (tên loại, số, ngày, cơ quan ban hành)</label><input data-mota="1" maxlength="300" placeholder="Ví dụ: Văn bản giải trình số …, ngày … của …"></div>' +
      '<div><label>Chọn tệp PDF</label><input type="file" accept="application/pdf,.pdf" multiple data-up="' + esc(v.maSo) + '"></div></div>';
    return h + '</div>';
  }

  function renderTepDv() {
    var fs = (hs.files || {}).DON_VI || [];
    var h = '<div data-tep="DON_VI">' + tepHtml(fs) + '</div>';
    if (hs.duocSua) h += '<div class="up"><div><label>Loại văn bản</label><select data-loaitep="1">' +
      GT_TEP_DON_VI.map(function (x) { return '<option value="' + x.k + '">' + esc(x.t) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>Chọn tệp PDF</label><input type="file" accept="application/pdf,.pdf" multiple data-up="DON_VI"></div></div>';
    $('#tepDv').innerHTML = h;
  }

  // ---------------- Thao tác ----------------
  function danhDau() { dirty = true; renderPhu(true); }
  function vvCua(el) { var d = el.closest('details.vv2'); return d ? st.vuViec.filter(function (v) { return v.id === d.dataset.id; })[0] : null; }
  function veLaiVv(v) {
    var d = document.querySelector('details.vv2[data-id="' + v.id + '"]');
    if (!d) return;
    v.__mo = d.open;
    var tmp = document.createElement('div');
    tmp.innerHTML = vvHtml(v);
    d.replaceWith(tmp.firstChild);
  }

  function onInput(e) {
    var t = e.target;
    if (t.dataset.tt) { st.thongTin[t.dataset.tt] = t.value; dirty = true; return; }
    if (t.dataset.kk) { st.keKhai[t.dataset.kk] = t.value; dirty = true; return; }
    if (t.dataset.vv && t.tagName === 'INPUT') {
      var v = vvCua(t); if (!v) return;
      v[t.dataset.vv] = t.value; dirty = true;
      var d = t.closest('details');
      if (t.dataset.vv === 'ten') d.querySelector('summary .ten').textContent = t.value || '(chưa ghi tên vụ việc)';
      if (t.dataset.vv === 'diem') { d.querySelector('[data-kq]').innerHTML = kqHtml(v); renderPhu(true); }
    }
  }

  function onChange(e) {
    var t = e.target;
    if (t.dataset.nguon) {
      if (t.checked) st.keKhai.nguon[t.dataset.nguon] = true; else delete st.keKhai.nguon[t.dataset.nguon];
      danhDau(); return;
    }
    if (t.name === 'kq') {
      st.keKhai.ketQua = t.value;
      document.querySelectorAll('.chon label').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); });
      danhDau(); return;
    }
    if (t.dataset.vv && t.tagName === 'SELECT') {
      var v = vvCua(t); if (!v) return;
      if (t.dataset.vv === 'loai') v.loai = Number(t.value) || ''; else v[t.dataset.vv] = t.value;
      veLaiVv(v); danhDau(); return;
    }
    if (t.dataset.up) onUpload(t);
  }

  function onClick(e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.them) {
      var ph = t.dataset.them;
      st.vuViec.push({ id: 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), phan: ph, ten: '', chuThe: ph === 'I' ? hs.donVi.ten : '',
        noiCongTac: ph === 'II' ? hs.donVi.ten : '', loai: '', boTieuChi: '968', ghiChu: '', __mo: true });
      docMo(); renderDs(); danhDau(); return;
    }
    if (t.dataset.xoavv) {
      var v = vvCua(t); if (!v) return;
      if (v.maSo && ((hs.files || {})[v.maSo] || []).length) { msg('Vụ việc ' + v.maSo + ' còn tệp. Xóa hết tệp của vụ việc trước khi bỏ.', 'warn'); return; }
      if (t.dataset.xoavv === '1') { t.dataset.xoavv = '2'; t.textContent = 'Bấm lần nữa để xác nhận bỏ'; return; }
      st.vuViec = st.vuViec.filter(function (x) { return x !== v; });
      docMo(); renderDs(); danhDau(); return;
    }
    if (t.dataset.xoatep) {
      if (t.dataset.chac !== '1') { t.dataset.chac = '1'; t.textContent = 'Xác nhận xóa'; return; }
      t.disabled = true;
      api('xoaFile', { fileId: t.dataset.xoatep }).then(function (r) { capNhatTep(r); msg(r.message, 'ok'); }).catch(function (er) { msg(er.message, 'err'); t.disabled = false; });
      return;
    }
    if (t.dataset.xuat) {
      var b = banNhap();
      b.vuViec = b.vuViec.filter(function (x) { return gtLoai(x.loai); });
      try {
        window.GT_XUAT.xuat(t.dataset.xuat, b);
        msg(dirty ? 'Tệp Word lập theo dữ liệu trên trang, trong đó có nội dung chưa gửi. Nhớ bấm "Gửi dữ liệu".' : 'Đã xuất tệp Word.', dirty ? 'warn' : 'ok');
      } catch (er) { msg('Không xuất được tệp: ' + er.message, 'err'); }
    }
  }

  /** Ghi nhớ vụ việc đang mở trước khi dựng lại danh sách. */
  function docMo() {
    st.vuViec.forEach(function (v) {
      var d = document.querySelector('details.vv2[data-id="' + v.id + '"]');
      if (d) v.__mo = d.open;
    });
  }

  function capNhatTep(r) {
    hs.files = hs.files || {};
    hs.files[r.maSo] = r.files;
    document.querySelectorAll('[data-tep]').forEach(function (box) { if (box.dataset.tep === r.maSo) box.innerHTML = tepHtml(r.files); });
  }

  function readB64(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result).split(',')[1]); };
      r.onerror = function () { reject(new Error('Không đọc được tệp.')); };
      r.readAsDataURL(file);
    });
  }

  function onUpload(input) {
    var maSo = input.dataset.up, box = input.closest('.up'), files = Array.prototype.slice.call(input.files || []);
    var loaiTep = box.querySelector('[data-loaitep]').value, moTaEl = box.querySelector('[data-mota]'), moTa = moTaEl ? moTaEl.value.trim() : '';
    var maxB = GT_FILE_MB * 1024 * 1024, chain = Promise.resolve();
    files.forEach(function (file) {
      chain = chain.then(function () {
        if (!/\.pdf$/i.test(file.name)) { msg('Bỏ qua "' + file.name + '": chỉ nhận tệp PDF.', 'warn'); return; }
        if (file.size > maxB) { msg('Bỏ qua "' + file.name + '": vượt quá ' + GT_FILE_MB + ' MB.', 'warn'); return; }
        msg('Đang tải lên "' + file.name + '"...');
        return readB64(file).then(function (b64) { return api('taiLen', { maSo: maSo, loaiTep: loaiTep, moTa: moTa, tenFile: file.name, base64: b64 }); })
          .then(function (r) { capNhatTep(r); msg(r.message, 'ok'); })
          .catch(function (er) { msg('Lỗi tải lên "' + file.name + '": ' + er.message, 'err'); });
      });
    });
    chain.then(function () { input.value = ''; if (moTaEl) moTaEl.value = ''; });
  }

  function gui() {
    if (busy) return;
    var ds = st.vuViec.map(function (v) { var o = Object.assign({}, v); delete o.__mo; delete o.maSo; return o; })
      .sort(function (a, b) { return (a.phan > b.phan) - (a.phan < b.phan); });
    try {
      if (!st.thongTin.dauMoi.trim() || !st.thongTin.chucVu.trim() || !st.thongTin.dienThoai.trim()) throw new Error('Ghi đủ họ tên, chức vụ, số điện thoại công vụ của công chức đầu mối (mục 1).');
      gtCleanVuViec(ds);
      if (st.keKhai.ketQua === 'KHONG' && !gtKhongPhaiDanhGia(ds)) throw new Error('Danh mục có vụ việc phải đánh giá. Chọn lại kết quả rà soát tại mục 2.');
      if (st.keKhai.ketQua === 'CO' && gtKhongPhaiDanhGia(ds)) throw new Error('Đơn vị chọn "Có vụ việc phải đánh giá" nhưng Danh mục chưa có vụ việc loại (2), (3), (4), (5) hoặc (7).');
      if (st.keKhai.ketQua && !Object.keys(st.keKhai.nguon).length) throw new Error('Đánh dấu các nguồn thông tin đã rà soát (mục 2).');
    } catch (er) { msg(er.message, 'err'); return; }
    busy = true; $('#btnGui').disabled = true; msg('Đang gửi dữ liệu...');
    docMo();
    var mo = {};
    st.vuViec.forEach(function (v) { if (v.__mo) mo[v.id] = true; });
    api('luu', { thongTin: st.thongTin, keKhai: st.keKhai, vuViec: ds }).then(function (r) {
      nhan(r);
      st.vuViec.forEach(function (v) { if (mo[v.id]) v.__mo = true; });
      renderDs();
      msg(r.message, st.keKhai.ketQua ? 'ok' : 'warn');
    }).catch(function (er) { msg(er.message, 'err'); }).then(function () { busy = false; $('#btnGui').disabled = false; });
  }

  function startMau() {
    document.body.insertAdjacentHTML('afterbegin', '<div class="mau-flag">ĐƠN VỊ MẪU THAM KHẢO - bấm vào tên tệp để mở tệp PDF mẫu</div>');
    var app = $('#app');
    app.addEventListener('input', onInput);
    app.addEventListener('change', onChange);
    app.addEventListener('click', onClick);
    $('#btnThoat').textContent = 'Quay lại trang đăng nhập';
    $('#btnThoat').addEventListener('click', function () { location.href = 'index.html' + (DEMO ? '?demo=1' : ''); });
    var s = document.createElement('script');
    var pb = location.search.match(/[?&]v=([0-9a-f]+)/);
    s.src = 'mau/mau-du-lieu.js' + (pb ? '?v=' + pb[1] : '');
    s.onload = function () {
      var h = JSON.parse(JSON.stringify(window.GT_MAU[MAU]));
      h.duocSua = false;
      h.lyDoKhoa = 'Đây là đơn vị mẫu để tham khảo cách ghi, không sửa, không gửi được. Đơn vị đăng nhập bằng mã truy cập của mình để kê khai.';
      nhan(h);
    };
    s.onerror = function () { app.innerHTML = '<div class="alert err">Không tải được dữ liệu mẫu.</div>'; };
    document.head.appendChild(s);
  }

  function start() {
    if (MAU) { startMau(); return; }
    if (DEMO) document.body.insertAdjacentHTML('afterbegin', '<div class="demo-flag">CHẾ ĐỘ THỬ NGHIỆM - dữ liệu chỉ lưu trên trình duyệt này, không gửi về máy chủ</div>');
    if (!sessionStorage.getItem(TK)) { veTrangChu(); return; }
    var app = $('#app');
    app.addEventListener('input', onInput);
    app.addEventListener('change', onChange);
    app.addEventListener('click', onClick);
    $('#btnGui').addEventListener('click', gui);
    $('#btnThoat').addEventListener('click', function () {
      var b = $('#btnThoat');
      if (dirty && b.dataset.chac !== '1') { b.dataset.chac = '1'; msg('Có nội dung chưa gửi. Bấm "Đăng xuất" lần nữa để thoát mà không gửi.', 'warn'); return; }
      dirty = false;
      api('dangXuat', {}).catch(function () {}).then(veTrangChu);
    });
    window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
    api('hoSo', {}).then(nhan).catch(function (er) { app.innerHTML = '<div class="alert err">' + esc(er.message) + '</div>'; });
  }

  if (DEMO) {
    var s = document.createElement('script');
    s.src = 'demo/demo-loader.js';
    s.onload = function () { window.GT_DEMO_READY.then(start); };
    document.head.appendChild(s);
  } else {
    document.addEventListener('DOMContentLoaded', start);
  }
})();
