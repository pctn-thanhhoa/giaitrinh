/* Trang nộp kết quả của đơn vị: thông tin đầu mối, kết quả rà soát, Danh mục vụ việc (Mẫu số 04),
 * Mẫu số 03 tự tính, tải tài liệu kiểm chứng, xuất báo cáo và biểu mẫu ra Word. */
(function () {
  'use strict';
  var DEMO = /[?&]demo=1/.test(location.search);
  var MAU = (location.search.match(/[?&]mau=(CO|KHONG)(?![A-Za-z])/) || [])[1] || '';   // xem đơn vị mẫu tham khảo
  var QT = MAU ? '' : (location.search.match(/[?&]qt=([A-Za-z0-9]{2,12})(?![A-Za-z0-9])/) || [])[1] || '';   // Thanh tra tỉnh xem hồ sơ đơn vị (chỉ xem)
  var URL_API = (window.GT_CONFIG || {}).WEB_APP_URL || '';
  var TK = QT ? 'gt2026_qt' : 'gt2026_tk';
  var hs = null;      // hồ sơ máy chủ trả về
  var st = null;      // bản đang sửa: { thongTin, keKhai, vuViec }
  var dirty = false, busy = false;
  var $ = function (s) { return document.querySelector(s); };
  /** Biểu mẫu trống trong bộ Hướng dẫn của Thanh tra tỉnh (thư mục web/bieu-mau). */
  var BIEU_MAU = [['Mau_TT-01.docx', 'Mẫu TT-01'], ['Mau_TT-02.docx', 'Mẫu TT-02'], ['Mau_TT-03.docx', 'Mẫu TT-03'], ['Mau_so_05.docx', 'Mẫu số 05'],
    ['Mau_so_06.docx', 'Mẫu số 06'], ['Mau_so_07.docx', 'Mẫu số 07']];
  /** Văn bản căn cứ (bản PDF trên Google Drive của Thanh tra tỉnh), mở thẻ mới. */
  var VAN_BAN = {
    '968': ['Quyết định số 968/QĐ-TTCP', 'https://drive.google.com/file/d/1WWSnEPo8ObT2bOvoliUGh9_37G32GNQ2/view'],
    '3910': ['Công văn số 3910/TTCP-C.IV', 'https://drive.google.com/file/d/1tgvJbCDf8OeWQvwuJLfOa02LsmAq2evS/view']
  };
  function lkVb(k) {
    var v = VAN_BAN[k];
    return '<a class="lk-vb" href="' + v[1] + '" target="_blank" rel="noopener" title="Xem văn bản (mở thẻ mới)">' + v[0] + '</a>';
  }
  /** Liên kết xem đơn vị mẫu tham khảo (mở thẻ mới để không mất dữ liệu đang nhập); không hiện khi đang xem trang mẫu. */
  function lkMau(m) {
    if (MAU) return '';
    return '<a class="mau-lk" href="nop.html?mau=' + m + '" target="_blank" rel="noopener" title="Mở trong thẻ mới">' +
      (m === 'CO' ? 'Mẫu đơn vị có yêu cầu giải trình' : 'Mẫu đơn vị không có yêu cầu giải trình') + '</a>';
  }
  /** Nút tải biểu mẫu trống (Word) theo tên mẫu, ví dụ 'Mẫu số 05'. */
  function nutMau(ten) {
    var x = BIEU_MAU.filter(function (m) { return m[1] === ten; })[0];
    return x ? '<a class="btn vien nho" href="bieu-mau/' + x[0] + '" download>Tải ' + esc(ten) + ' (trống)</a>' : '';
  }
  /** Hộp hướng dẫn biểu mẫu cuối mỗi nhóm vụ việc ở mục 3. */
  function hdMau(tieuDe, dong) {
    return '<div class="hd-mau"><b>' + tieuDe + '</b><ul>' + dong.map(function (d) {
      return '<li>' + d[0] + (d[1] ? '<div class="tools" style="margin-top:4px">' + d[1].map(nutMau).join('') + '</div>' : '') + '</li>';
    }).join('') + '</ul></div>';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function msg(t, kind) {
    $('#msg').innerHTML = t ? '<span class="badge ' + ({ ok: 'ok', err: 'err', warn: 'warn' }[kind] || 'blue') + '" style="white-space:normal">' + esc(t) + '</span>' : '';
  }
  function veTrangChu() { if (!MAU) sessionStorage.removeItem(TK); location.href = (QT ? 'quantri.html' : 'index.html') + (DEMO ? '?demo=1' : ''); }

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

  /** Kết quả rà soát của Thanh tra tỉnh (đơn vị xem sau khi Thanh tra tỉnh gửi) và ô ghi ý kiến trong 03 ngày làm việc. */
  function raSoatHtml() {
    var rs = hs.raSoat;
    if (!rs || !gtRs(rs.trangThai).hien) return '';
    var h = '<div class="card ra-soat"><h2>Kết quả rà soát, kiểm tra của Thanh tra tỉnh</h2><p><span class="badge ' + (rs.trangThai === 'CHOT' ? 'ok' : 'warn') + '">' + esc(gtRs(rs.trangThai).t) + '</span>' +
      (rs.guiLuc ? ' <span class="muted">Gửi kết quả lúc ' + esc(rs.guiLuc) + '</span>' : '') + '</p>';
    if (rs.ghiChu) h += '<p><b>' + (rs.trangThai === 'BO_SUNG' ? 'Nội dung yêu cầu bổ sung, đánh giá lại' : 'Nhận xét') + ':</b></p><p style="white-space:pre-wrap">' + esc(rs.ghiChu) + '</p>';
    var ds = (hs.vuViec || []).filter(function (v) { return (rs.vuViec || {})[v.id]; });
    if (ds.length) h += '<table class="tc"><tr><th style="text-align:left">Vụ việc</th><th>Điểm tự chấm</th><th>Điểm sau rà soát</th><th>Kết quả</th><th style="text-align:left;white-space:normal">Lý do điều chỉnh</th></tr>' + ds.map(function (v) {
      var r = rs.vuViec[v.id], khac = gtNum(v.diem) !== null && Math.abs(r.diem - gtNum(v.diem)) > 0.004;
      return '<tr><td>' + esc(v.maSo) + ' - ' + esc(v.ten) + '</td><td class="so">' + gtSo2(gtNum(v.diem)) + '</td><td class="so"' + (khac ? ' style="font-weight:700;color:#b91c1c"' : '') + '>' + gtSo2(r.diem) + '</td><td class="so">' +
        (r.diem >= 50 ? 'Đạt' : 'Không đạt') + '</td><td>' + esc(r.lyDo || '') + '</td></tr>';
    }).join('') + '</table>';
    if (rs.trangThai === 'BO_SUNG') h += '<p class="muted">Đơn vị bổ sung tài liệu, sửa dữ liệu theo yêu cầu rồi bấm "Gửi dữ liệu".</p>';
    if (rs.trangThai === 'DA_GUI' || rs.trangThai === 'Y_KIEN') {
      h += '<p class="muted">Trường hợp có ý kiến về điểm sau rà soát, đơn vị ghi ý kiến trong thời hạn 03 ngày làm việc kể từ ngày nhận kết quả rà soát. Không có ý kiến thì điểm sau rà soát là điểm tự đánh giá chính thức.</p>';
      if (QT || MAU) h += rs.yKien ? '<p><b>Ý kiến của đơn vị' + (rs.yKienLuc ? ' (' + esc(rs.yKienLuc) + ')' : '') + ':</b></p><p style="white-space:pre-wrap">' + esc(rs.yKien) + '</p>' : '';
      else h += '<label>Ý kiến của đơn vị' + (rs.yKienLuc ? ' (đã gửi lúc ' + esc(rs.yKienLuc) + ')' : '') + '</label><textarea id="txtYKien" maxlength="4000" rows="3">' + esc(rs.yKien || '') + '</textarea>' +
        '<div class="tools" style="margin-top:6px"><button class="btn nho" type="button" data-ykien="1">Gửi ý kiến</button></div>';
    } else if (rs.yKien) h += '<p><b>Ý kiến của đơn vị:</b></p><p style="white-space:pre-wrap">' + esc(rs.yKien) + '</p>';
    return h + '</div>';
  }

  /** Hồ sơ theo bản đang sửa (dùng để xuất Word và tính Mẫu số 03). */
  /** Văn phòng UBND tỉnh: có thêm nhóm III (vụ việc của UBND tỉnh, Chủ tịch UBND tỉnh). */
  function laVpub() { return !!(hs && hs.donVi && hs.donVi.ma === GT_MA_VPUB); }
  function banNhap() { return { donVi: hs.donVi, keKhai: st.keKhai, vuViec: st.vuViec, files: hs.files || {} }; }
  function dis() { return hs.duocSua ? '' : ' disabled'; }
  /** Danh sách loại vụ việc kèm tên đầy đủ, để đơn vị không phải tra lại Hướng dẫn. */
  function dsLoai(ds) {
    return '<ul class="ds-loai">' + ds.map(function (v) { return '<li>Loại (' + v + ') - ' + esc(gtLoai(v).t) + '</li>'; }).join('') + '</ul>';
  }

  /** Gợi ý tìm gì ở từng nguồn rà soát (mục 1.1 Bước 1 Hướng dẫn), theo khóa của GT_NGUON. */
  var GOI_Y_NGUON = {
    a: 'Tìm văn bản đề nghị giải trình, làm rõ, giải thích về quyết định, hành vi của cơ quan, đơn vị, cá nhân.',
    b: 'Thông báo tiếp nhận, văn bản giao nhiệm vụ; văn bản giải trình, biên bản giải trình trực tiếp đã ban hành.',
    c: 'Chỉ lấy đơn có nội dung đề nghị làm rõ, giải thích.',
    d: 'Trường hợp tổ chức, cá nhân đề nghị giải thích về kết quả giải quyết.',
    dd: 'Tìm vụ việc đã có kết quả đánh giá theo yêu cầu và vụ việc năm trước chưa đánh giá.',
    e: 'Đơn vị trực thuộc rà soát các nguồn tương ứng; cơ quan chủ quản tổng hợp chung.'
  };
  /** Bước 2 mục 2: 03 câu hỏi xác định yêu cầu phải ghi vào Danh mục; trường hợp không ghi, tình huống thường gặp (thu gọn). */
  function hdXacDinh() {
    var li = function (a) { return a.map(function (t) { return '<li>' + t + '</li>'; }).join(''); };
    return '<ol class="hoi">' + li([
      'Có cơ quan, tổ chức, cá nhân đề nghị làm rõ, giải thích về một quyết định, hành vi, bằng văn bản hoặc trình bày trực tiếp đã được ghi lại bằng văn bản, biên bản?',
      'Quyết định, hành vi đó do cơ quan, đơn vị mình (kể cả đơn vị trực thuộc) hoặc cán bộ, công chức, viên chức của mình ban hành, thực hiện khi làm nhiệm vụ, công vụ?',
      'Yêu cầu được tiếp nhận trong thời kỳ ' + esc(String(hs.kySoLieu).replace(' - ', ' đến hết ngày ')) + ', hoặc là vụ việc từ năm trước chưa được đánh giá?']) + '</ol>' +
      '<p class="muted" style="margin:4px 0">Cả 03 câu đều "Có" thì ghi vào Danh mục (mục 3), kể cả yêu cầu không đáp ứng điều kiện giải trình, bị từ chối, chưa giải trình hoặc đang giải trình.</p>' +
      '<details class="hd"><summary>Trường hợp không ghi và tình huống thường gặp</summary><div>' +
      '<p><b>Không ghi vào Danh mục</b> (trừ khi có nội dung đề nghị làm rõ, giải thích đã được tiếp nhận, xử lý theo thủ tục giải trình):</p><ul>' + li([
        'Đơn khiếu nại, tố cáo, phản ánh, kiến nghị đã xử lý theo pháp luật về khiếu nại, tố cáo, tiếp công dân, xử lý phản ánh, kiến nghị.',
        'Yêu cầu cung cấp thông tin theo pháp luật về tiếp cận thông tin; đề nghị hướng dẫn thủ tục hành chính.',
        'Văn bản chỉ đạo, yêu cầu báo cáo của cấp trên; yêu cầu báo cáo, giải trình trong hoạt động thanh tra, kiểm tra, kiểm toán, giám sát, chất vấn.']) + '</ul>' +
      '<p><b>Tình huống thường gặp:</b></p><ul>' + li([
        'Vụ việc do đơn vị trực thuộc giải trình: ghi vào Danh mục của cơ quan chủ quản; đơn vị trực thuộc không báo cáo riêng.',
        'Một yêu cầu liên quan nhiều cơ quan, đơn vị: chỉ cơ quan được yêu cầu giải trình (chủ trì) ghi.',
        'Cùng một người yêu cầu giải trình lại hoặc bổ sung về việc đã, đang giải trình: không ghi thành vụ việc mới.',
        'Yêu cầu gửi đến cơ quan, đơn vị ghi tại nhóm I; yêu cầu gửi đích danh cá nhân ghi tại nhóm II; mỗi yêu cầu chỉ ghi một nơi.',
        'Vụ việc đã được đánh giá theo yêu cầu trong năm 2026: vẫn ghi, không chấm lại, dùng kết quả đã có.',
        'Cá nhân có vụ việc đã chuyển công tác, nghỉ hưu, thôi việc: cơ quan, đơn vị cũ ghi vào Danh mục.',
        'Chưa chắc chắn có phải ghi hay không: trao đổi với Thanh tra tỉnh (Phòng Nghiệp vụ 4) trước khi lập Danh mục.']) + '</ul></div></details>';
  }
  /** Mục 3: 07 câu hỏi phân loại vụ việc (Bước 2 Hướng dẫn), thu gọn. */
  function hdPhanLoai() {
    var r = [
      ['Vụ việc từ năm trước chưa được đánh giá, chuyển sang năm nay?', 'Loại (7)', 'Có'],
      ['Yêu cầu không đáp ứng điều kiện giải trình theo quy định?', 'Loại (1), ghi rõ lý do', 'Không'],
      ['Đã hoàn tất giải trình và đã được đánh giá theo yêu cầu của cơ quan, tổ chức, cá nhân có thẩm quyền?', 'Loại (3)', 'Dùng điểm đã có'],
      ['Đã hoàn tất giải trình nhưng chưa được đánh giá theo yêu cầu?', 'Loại (2)', 'Có'],
      ['Chưa hoàn thành giải trình nhưng còn trong thời hạn giải trình?', 'Loại (6), chuyển sang năm 2027', 'Không'],
      ['Đã quá hạn; đã thực hiện một phần việc giải trình nhưng chưa hoàn thành?', 'Loại (4)', 'Có'],
      ['Đã quá hạn mà không ban hành văn bản giải trình và không tổ chức giải trình trực tiếp?', 'Loại (5)', 'Không chấm, tính "Không đạt"']];
    return '<details class="hd"><summary>Cách xác định loại vụ việc (07 câu hỏi)</summary><div>' +
      '<p>Căn cứ tình trạng giải trình đến hết ngày 14/12/2026, trả lời lần lượt và dừng ở câu đầu tiên có câu trả lời "Đúng":</p>' +
      '<table class="bang-hd"><thead><tr><th>TT</th><th>Câu hỏi</th><th>Xếp loại</th><th>Chấm điểm</th></tr></thead><tbody>' +
      r.map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>' + x[0] + '</td><td><b>' + x[1] + '</b></td><td>' + x[2] + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p>Loại (1) và loại (6) không tính vào tổng số vụ việc phải giải trình. Chỉ loại (2), (4), (7) phải chấm điểm, lập phiếu chấm điểm mới.</p></div></details>';
  }

  // ---------------- Dựng trang ----------------
  function render() {
    $('#tenDonVi').textContent = hs.donVi.ten;
    var tt = hs.donVi.trangThai, k = st.keKhai;
    var h = '';
    if (!hs.duocSua) h += '<div class="alert warn">' + esc(hs.lyDoKhoa) + '</div>';
    h += raSoatHtml();
    h += '<div class="card"><div class="tools"><span class="badge ' + (tt === 'Đã gửi' ? 'ok' : tt === 'Đang nhập' ? 'warn' : '') + '">' + esc(tt) + (hs.donVi.nopLuc ? ' lúc ' + esc(hs.donVi.nopLuc) : '') + '</span>' +
      '<span class="muted">Thời kỳ số liệu: ' + esc(hs.kySoLieu) + '. Hạn gửi: ' + esc(hs.hanNop) + '. Trước hạn, đơn vị sửa và gửi lại bao nhiêu lần cũng được.</span></div>' +
      '</div>';

    h += '<div class="card"><h2>1. Công chức đầu mối</h2><div class="grid">' +
      '<div><label>Họ và tên <span class="req">*</span></label><input data-tt="dauMoi" maxlength="100" value="' + esc(st.thongTin.dauMoi) + '"' + dis() + '></div>' +
      '<div><label>Chức vụ <span class="req">*</span></label><input data-tt="chucVu" maxlength="100" value="' + esc(st.thongTin.chucVu) + '"' + dis() + '></div>' +
      '<div><label>Điện thoại công vụ <span class="req">*</span></label><input data-tt="dienThoai" maxlength="30" value="' + esc(st.thongTin.dienThoai) + '"' + dis() + '></div></div></div>';

    h += '<div class="card"><h2>2. Kết quả rà soát vụ việc, yêu cầu giải trình</h2>' +
      '<p class="muted"><b>Bắt buộc</b> rà soát toàn bộ các vụ việc, yêu cầu giải trình phát sinh trong thời kỳ ' + esc(String(hs.kySoLieu).replace(' - ', ' đến hết ngày ')) +
      ' và vụ việc từ năm trước chưa đánh giá chuyển sang, theo 03 bước dưới đây.</p>' +
      '<div class="buoc">Bước 1. Rà soát các nguồn thông tin <span class="muted">(đánh dấu nguồn đã rà soát)</span></div><div class="nguon">' +
      GT_NGUON.map(function (n) { return '<label><input type="checkbox" data-nguon="' + n.k + '"' + (k.nguon[n.k] ? ' checked' : '') + dis() + '><span>' + esc(n.t) +
        '<span class="goi-y">' + esc(GOI_Y_NGUON[n.k] || '') + '</span></span></label>'; }).join('') + '</div>' +
      '<div class="buoc">Bước 2. Xác định yêu cầu phải ghi vào Danh mục <span class="muted">(trả lời 03 câu hỏi với từng yêu cầu tìm được)</span></div>' + hdXacDinh() +
      '<div class="buoc">Bước 3. Kết luận</div>' +
      '<div class="chon">' +
      '<label class="' + (k.ketQua === 'KHONG' ? 'on' : '') + '"><input type="radio" name="kq" value="KHONG"' + (k.ketQua === 'KHONG' ? ' checked' : '') + dis() + '><span><b>Không có vụ việc phải đánh giá</b><br>' +
      '<span class="muted">Không phát sinh vụ việc, yêu cầu giải trình; hoặc chỉ có vụ việc thuộc các loại sau:' + dsLoai([1, 6]) + '</span><span class="tiep">Việc tiếp theo: ghi vụ việc loại (1), (6) (nếu có) vào mục 3; lập Mẫu số 03, Mẫu số 04 và báo cáo; không chấm điểm, không xếp loại.</span>' + lkMau('KHONG') + '</span></label>' +
      '<label class="' + (k.ketQua === 'CO' ? 'on' : '') + '"><input type="radio" name="kq" value="CO"' + (k.ketQua === 'CO' ? ' checked' : '') + dis() + '><span><b>Có vụ việc phải đánh giá</b><br>' +
      '<span class="muted">Có ít nhất một vụ việc thuộc các loại sau:' + dsLoai([2, 3, 4, 5, 7]) + '</span><span class="tiep">Việc tiếp theo: ghi toàn bộ vụ việc vào mục 3; chấm điểm vụ việc loại (2), (4), (7); tải tài liệu kiểm chứng; lập báo cáo.</span>' + lkMau('CO') + '</span></label></div>' +
      (laVpub() ? '<p class="muted" style="margin:6px 0 0">Lựa chọn này tính chung cho vụ việc của Văn phòng UBND tỉnh và vụ việc của UBND tỉnh, Chủ tịch UBND tỉnh (nhóm III mục 3).</p>' : '') +
      '<div id="huongDanKq"></div></div>';

    h += '<div class="card"><h2>3. Danh mục vụ việc, yêu cầu giải trình (Mẫu số 04)</h2>' + hdPhanLoai() + '<div id="dmHd"></div>' +
      '<div class="nhom2">I. Vụ việc cơ quan, tổ chức, đơn vị phải giải trình</div><div id="dsI"></div>' +
      (hs.duocSua ? '<button class="btn vien nho" type="button" data-them="I">+ Thêm vụ việc của cơ quan, đơn vị</button>' : '') +
      hdMau('Biểu mẫu cho vụ việc của cơ quan, đơn vị', [
        ['Mỗi vụ việc loại (2), (4), (7) lập 01 <b>phiếu chấm điểm</b>: <b>Mẫu TT-03</b> (' + lkVb('968') + ') nếu áp dụng Bộ tiêu chí tại Quyết định số 968/QĐ-TTCP; <b>Mẫu số 07</b> (' + lkVb('3910') + ') nếu áp dụng Bộ tiêu chí khác. ' +
          'Cách làm: chấm điểm ngay trong vụ việc → bấm "Tải phiếu chấm điểm (Word) để ký" (phiếu đã điền sẵn điểm) → ký → lưu PDF → tải lên tại chính vụ việc đó, loại tệp "Phiếu chấm điểm". ' +
          'Mẫu trống dưới đây chỉ dùng khi đơn vị muốn tự lập phiếu.', ['Mẫu TT-03', 'Mẫu số 07']]]) +
      '<div class="nhom2">II. Vụ việc của cá nhân</div><div id="dsII"></div>' +
      (hs.duocSua ? '<button class="btn vien nho" type="button" data-them="II">+ Thêm vụ việc của cá nhân</button>' : '') +
      hdMau('Biểu mẫu cho vụ việc của cá nhân', [
        ['Mỗi vụ việc loại (2), (4), (7) lập 01 <b>phiếu chấm điểm</b>: <b>Mẫu TT-01</b> (' + lkVb('968') + ') nếu áp dụng Bộ tiêu chí tại Quyết định số 968/QĐ-TTCP; <b>Mẫu số 06</b> (' + lkVb('3910') + ') nếu áp dụng Bộ tiêu chí khác. ' +
          'Cách làm như vụ việc của cơ quan, đơn vị: chấm điểm trong vụ việc → tải phiếu đã điền sẵn → ký → tải PDF lên tại vụ việc.', ['Mẫu TT-01', 'Mẫu số 06']],
        ['Mỗi cá nhân có vụ việc lập 01 <b>báo cáo tổng hợp của cá nhân</b>: <b>Mẫu TT-02</b> (' + lkVb('968') + ') nếu áp dụng Bộ tiêu chí tại Quyết định số 968/QĐ-TTCP; <b>Mẫu số 05</b> (' + lkVb('3910') + ') nếu áp dụng Bộ tiêu chí khác. ' +
          'Hệ thống lập sẵn Mẫu TT-02 từ dữ liệu đã nhập (nút tên từng cá nhân tại mục 6). Cá nhân ký, lưu PDF, tải lên tại mục 7, loại "Báo cáo tổng hợp của cá nhân".', ['Mẫu TT-02', 'Mẫu số 05']]]) +
      (laVpub() ? '<div class="nhom2">III. Vụ việc UBND tỉnh, Chủ tịch UBND tỉnh là chủ thể được yêu cầu giải trình (Văn phòng UBND tỉnh thống kê, đánh giá)</div>' +
        '<p class="muted">Vụ việc của UBND tỉnh chấm theo phiếu của cơ quan (Mẫu TT-03 hoặc Mẫu số 07); vụ việc của Chủ tịch UBND tỉnh chấm theo phiếu của cá nhân (Mẫu TT-01 hoặc Mẫu số 06), có báo cáo Mẫu TT-02. ' +
        'Phiếu chấm điểm, báo cáo xuất từ trang có ô xác nhận của Văn phòng UBND tỉnh. Kết quả được tổng hợp chung vào Mẫu số 03, xếp loại của Văn phòng UBND tỉnh.</p><div id="hdIII"></div><div id="dsIII"></div>' +
        (hs.duocSua ? '<button class="btn vien nho" type="button" data-them="UBT_I">+ Thêm vụ việc của UBND tỉnh</button> <button class="btn vien nho" type="button" data-them="UBT_II">+ Thêm vụ việc của Chủ tịch UBND tỉnh</button>' : '') : '') + '</div>';

    h += '<div class="card"><h2 id="m03Td">4. Biểu tổng hợp số liệu (Mẫu số 03)</h2><p class="muted">Hệ thống tự tính từ Danh mục vụ việc; đơn vị không nhập. Cột "Số liệu" là số vụ việc, không phải điểm.</p><div id="m03"></div></div>';

    h += '<div class="card"><h2>5. Nội dung báo cáo</h2><div id="bcBox"></div></div>';

    h += '<div class="card"><h2>6. Xuất báo cáo, biểu mẫu để ký số</h2>' +
      '<p class="muted">Tệp Word lập theo dữ liệu đang hiển thị trên trang. Đơn vị kiểm tra, ghi số, ngày, ký số, rồi tải bản đã ký (PDF) lên tại mục 7.</p><div class="tools">' +
      '<button class="btn" type="button" data-xuat="baoCao">Báo cáo</button><button class="btn" type="button" data-xuat="mau03">Mẫu số 03</button>' +
      '<button class="btn" type="button" data-xuat="mau04">Mẫu số 04</button>' +
      '<button class="btn vien" type="button" data-xuat="dmkc" id="btnDmkc">Danh mục tài liệu kiểm chứng (Mẫu DMKC)</button></div>' +
      '<div id="xuatCn"></div>' +
      '<p class="muted" style="margin-top:10px">Phiếu chấm điểm (Mẫu TT-01, TT-03, số 06, số 07) tải tại từng vụ việc ở mục 3; mẫu trống và hướng dẫn ở cuối mỗi nhóm vụ việc của mục 3.</p></div>';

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
      '<li>Ghi thông tin đầu mối (mục 1), đánh dấu nguồn đã rà soát (mục 2). ' + (laVpub() ?
        'Nếu có vụ việc loại (1) hoặc (6), kể cả vụ việc của UBND tỉnh, Chủ tịch UBND tỉnh, thì thống kê tại mục 3 (nhóm I, II hoặc III) và ghi rõ lý do; nếu không phát sinh thì để trống mục 3.</li>' :
        'Nếu có vụ việc loại (1) hoặc (6) thì thống kê tại mục 3 và ghi rõ lý do; nếu không phát sinh thì để trống mục 3.</li>') +
      '<li>Bấm "Gửi dữ liệu".</li>' +
      '<li>Tại mục 6 tải Báo cáo, Mẫu số 03, Mẫu số 04 do hệ thống lập sẵn; trình Thủ trưởng ký số; tải bản đã ký lên mục 7 và gửi qua hệ thống quản lý văn bản về Thanh tra tỉnh trước ngày 25/12/2026.</li></ol>' +
      'Không phải chấm điểm, không xếp loại, không lập phiếu chấm điểm, không gửi tài liệu kiểm chứng.</div>' :
      k.ketQua === 'CO' ? '<div class="alert info">Đơn vị có vụ việc phải đánh giá thực hiện:<ol>' +
        '<li>Thống kê toàn bộ vụ việc tại mục 3 (kể cả loại 1 và 6); với vụ việc loại (2), (4), (7) chấm điểm từng tiêu chí ngay tại vụ việc, hệ thống tự cộng điểm.</li>' +
        '<li>Bấm "Gửi dữ liệu" để được cấp mã số vụ việc.</li>' +
        '<li>Tại từng vụ việc: tải tài liệu kiểm chứng lên; bấm "Tải phiếu chấm điểm (Word)" để lấy phiếu đã điền sẵn, ký, rồi tải bản đã ký (PDF) lên.</li>' +
        '<li>Tại mục 6 tải Báo cáo, Mẫu số 03, Mẫu số 04, báo cáo của cá nhân (Mẫu TT-02), Danh mục tài liệu kiểm chứng do hệ thống lập; ký số và tải lên mục 7.</li></ol></div>' : '';
    $('#dmHd').innerHTML = (khong && !khongDg ? '<div class="alert err">Danh mục có vụ việc loại (2), (3), (4), (5) hoặc (7) nên đơn vị thuộc trường hợp "Có vụ việc phải đánh giá". Chọn lại tại mục 2.</div>' : '') +
      '<p class="muted">Thống kê mọi vụ việc, yêu cầu giải trình đã rà soát, kể cả loại (1) và (6). Mã số vụ việc do hệ thống cấp khi gửi dữ liệu và không thay đổi.</p>';
    if ($('#hdIII')) $('#hdIII').innerHTML = khong && !gtKhongPhaiDanhGia(ds.filter(function (v) { return v.ubt; })) ?
      '<div class="alert err">Nhóm III có vụ việc loại (2), (3), (4), (5) hoặc (7) nên Văn phòng UBND tỉnh thuộc trường hợp "Có vụ việc phải đánh giá". Chọn lại tại mục 2.</div>' : '';
    var rows = GT_MAU03_DONG.map(function (d) {
      return '<tr class="' + (d[0].length <= 1 ? 'c1' : '') + '"><td>' + d[0] + '</td><td>' + esc(d[1]) + '</td><td class="so">' + m[d[0]] + '</td></tr>';
    }).join('');
    $('#m03Td').textContent = '4. Biểu tổng hợp số liệu (Mẫu số 03)' + (x.tong ? ' và xếp loại' : '');
    var xl = !x.tong ? '<div class="alert info"><b>Các số 0 trong biểu là số vụ việc, không phải điểm.</b> Đơn vị không có vụ việc được đánh giá nên không chấm điểm, không thuộc trường hợp xếp loại; không ghi "0 điểm" hay "Không đạt yêu cầu".</div>' :
      m.chuaCham ? '<div class="alert warn">Còn ' + m.chuaCham + ' vụ việc được đánh giá chưa chấm đủ điểm nên chưa xếp loại được. Số vụ việc "Đạt" cộng "Không đạt" phải bằng chỉ tiêu (3).</div>' :
      '<div class="alert ok">Tỷ lệ vụ việc "Đạt": ' + x.dat + '/' + x.tong + ' = <b>' + gtSo2(x.tyLe) + '%</b>. Xếp loại cơ quan, đơn vị: <b>' + esc(x.xepLoai) + '</b> (kết quả tự đánh giá, chưa qua rà soát của Thanh tra tỉnh).</div>';
    var cn = gtXepLoaiCaNhan(ds);
    if (cn.length) xl += '<table class="dc"><tr><th>Cá nhân</th><th>Đạt / Tổng số</th><th>Tỷ lệ</th><th>Xếp loại</th></tr>' + cn.map(function (c) {
      return '<tr><td>' + esc(c.ten) + '</td><td>' + c.dat + '/' + c.tong + '</td><td>' + gtSo2(c.tyLe) + '%</td><td>' + (c.chuaCham ? 'Chưa xếp loại' : esc(c.xepLoai)) + '</td></tr>';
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
    $('#xuatCn').innerHTML = cn.length ? '<div class="tools" style="margin-top:8px"><span class="muted">Báo cáo tổng hợp của cá nhân (Mẫu TT-02):</span>' + cn.map(function (c) {
      return '<button class="btn vien nho" type="button" data-xuattt02="' + esc(c.ten) + '">' + esc(String(c.ten).split(',')[0]) + '</button>';
    }).join('') + '</div>' : '';
    $('#btnGui').innerHTML = (dirty ? '<span class="dirty-dot"></span>' : '') + 'Gửi dữ liệu';
  }

  function renderDs() {
    ['I', 'II', 'III'].forEach(function (ph) {
      var o = $('#ds' + ph); if (!o) return;
      var l = st.vuViec.filter(function (v) { return ph === 'III' ? v.ubt : !v.ubt && v.phan === ph; });
      o.innerHTML = l.length ? l.map(vvHtml).join('') : '<p class="muted">Chưa có vụ việc.</p>';
    });
  }

  function vvHtml(v) {
    var l = gtLoai(v.loai), kq = gtKetQua(v), caNhan = v.phan === 'II', d = dis();
    var inp = function (key, nhanO, max, req, rong, goiY) {
      return '<div' + (rong ? ' class="rong"' : '') + '><label>' + nhanO + (req ? ' <span class="req">*</span>' : '') + '</label><input data-vv="' + key + '" maxlength="' + max +
        '" placeholder="' + esc(goiY || '') + '" value="' + esc(v[key] == null ? '' : v[key]) + '"' + d + '></div>';
    };
    var b = '<div class="vv-grid">' + inp('ten', 'Tên vụ việc, yêu cầu giải trình', 400, true, true, 'Chỉ nêu ngắn gọn tên vụ việc') +
      inp('chuThe', caNhan ? 'Họ tên, chức vụ cá nhân được yêu cầu giải trình' : 'Cơ quan, tổ chức, đơn vị được yêu cầu giải trình', 200, true, false,
        v.ubt && caNhan ? 'Ví dụ: Nguyễn Văn A, Chủ tịch UBND tỉnh' : '') +
      (caNhan ? inp('noiCongTac', 'Cơ quan, đơn vị nơi cá nhân công tác', 200) : '') +
      '<div class="rong"><label>Loại vụ việc <span class="req">*</span></label><select data-vv="loai"' + d + '><option value="">-- Chọn loại vụ việc --</option>' +
      GT_LOAI.map(function (x) { return '<option value="' + x.v + '"' + (l && l.v === x.v ? ' selected' : '') + '>(' + x.v + ') ' + esc(x.t) + '</option>'; }).join('') + '</select>' +
      (l ? '' : '<div class="goi-y">Chưa rõ loại: xem "Cách xác định loại vụ việc (07 câu hỏi)" ở đầu mục 3.</div>') + '</div>';
    if (l && l.tinh) {
      if (!v.boTieuChi) v.boTieuChi = '968';   // mặc định Bộ tiêu chí tại Quyết định số 968/QĐ-TTCP
      var bo = GT_BO_TIEU_CHI, chon = bo.filter(function (x) { return x.k === v.boTieuChi; })[0];
      b += '<div class="rong"><label>Bộ tiêu chí áp dụng <span class="req">*</span> <span class="muted">(xác định theo lĩnh vực của quyết định, hành vi phải giải trình, không theo tên cơ quan)</span></label>' +
        '<select data-vv="boTieuChi"' + d + '>' + bo.map(function (x) {
          return '<option value="' + x.k + '"' + (x === chon ? ' selected' : '') + '>' + esc(x.t) + ' - ' + esc(x.moTa) + '</option>';
        }).join('') + '</select>' + (chon ? '<div class="muted" style="margin-top:3px">' + esc(chon.moTa) + '.</div>' : '') + '</div>' +
        (v.boTieuChi === 'KHAC' ? inp('tenBoTieuChi', 'Tên Bộ tiêu chí áp dụng (số, ngày văn bản ban hành)', 300, true, true,
          'Ví dụ: Quyết định số 2403/QĐ-BTP ngày 01/11/2026 của Bộ trưởng Bộ Tư pháp; bộ, ngành chưa ban hành thì ghi: Khung tiêu chí tại Thông tư số 02/2026/TT-TTCP') : '');
    }
    if (l && l.daCo) b += inp('diem', 'Điểm theo kết quả đánh giá đã có', 6, false, false, 'Ví dụ: 71,5');
    if (l && l.cham) b += inp('ngayTiepNhan', 'Ngày tiếp nhận yêu cầu giải trình', 10, true, false, 'Ví dụ: 15/07/2026') +
      (gtSoNoiDung(v) ? '<div class="rong muted">Yêu cầu tiếp nhận ' + (gtSoNoiDung(v) === 4 ? 'trước ngày 01/7/2026: đánh giá theo 04 nội dung giải trình (mục III Công văn số 3910/TTCP-C.IV).' :
        'từ ngày 01/7/2026: đánh giá theo 06 nội dung giải trình (mục III Công văn số 3910/TTCP-C.IV).') + '</div>' : '');
    if (l && l.cham && v.boTieuChi === '968') b += inp('nguoiYeuCau', 'Cơ quan, tổ chức, cá nhân yêu cầu giải trình', 300, true) +
      inp('thoiGianGT', 'Thời gian thực hiện việc giải trình (tháng, năm)', 60, true, false, 'Ví dụ: 08/2026') +
      '<div><label>Hình thức giải trình <span class="req">*</span></label><select data-vv="hinhThuc"' + d + '><option value="">-- Chọn --</option>' +
      GT_HINH_THUC.map(function (x) { return '<option' + (v.hinhThuc === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>';
    if (l && l.daCo) b += inp('vbDanhGia', 'Số, ngày văn bản kết quả đánh giá theo yêu cầu', 300, true);
    if (l) b += inp('ghiChu', l.lyDo ? 'Lý do (' + (l.v === 1 ? 'không đáp ứng điều kiện giải trình' : l.v === 5 ? 'không thực hiện giải trình trong năm' : 'chuyển sang năm 2027') + ')' :
      'Ghi chú', 1000, !!l.lyDo, true);
    b += '</div>';
    if (l && l.khongDat) b += '<p class="muted">Vụ việc loại (5) không chấm điểm, kết quả "Không đạt".</p>';
    if (l && l.cham && v.boTieuChi) b += chamHtml(v);
    else if (l && l.cham) b += '<p class="muted" style="margin-top:8px">Chọn Bộ tiêu chí áp dụng để chấm điểm.</p>';
    if (l && (l.cham || l.daCo)) b += tepVvHtml(v);
    if (hs.duocSua) b += '<div style="margin-top:10px"><button class="btn do nho" type="button" data-xoavv="1">Bỏ vụ việc này</button></div>';
    return '<details class="vv2" data-id="' + esc(v.id) + '"' + (v.__mo ? ' open' : '') + '><summary><span class="ma">' + esc(v.maSo || 'Chưa có mã số') + '</span>' +
      '<span class="ten">' + esc(v.ten || '(chưa ghi tên vụ việc)') + '</span>' +
      (l ? '<span class="badge blue">Loại (' + l.v + ')</span>' : '<span class="badge err">Chưa chọn loại</span>') +
      '<span data-kq="1">' + kqHtml(v) + '</span></summary><div class="vv2-body">' + b + '</div></details>';
  }

  function kqHtml(v) {
    var l = gtLoai(v.loai), kq = gtKetQua(v), coDiem = kq && !l.khongDat;
    return kq ? '<span class="badge ' + (kq === 'Đạt' ? 'ok' : 'err') + '">' + (coDiem ? gtSo2(gtNum(v.diem)) + ' điểm - ' : '') + kq + '</span>' :
      l && l.tinh ? '<span class="badge warn">' + (l.cham ? 'Chưa chấm đủ điểm' : 'Chưa có điểm') + '</span>' : '';
  }

  // ---------------- Chấm điểm theo tiêu chí ----------------
  /** Điểm đã nhập hợp lệ, dạng số: { mã tiêu chí: điểm }. */
  function chamSo(v) {
    var khac = v.boTieuChi === 'KHAC', c = (khac ? v.chamNhom : v.cham) || {}, out = {};
    (khac ? GT_NHOM_KHAC : gtTieuChiLa(gtKieuPhieu(v))).forEach(function (t) {
      if (gtBlank(c[t.ma])) return;
      var n = gtNum(c[t.ma]);
      if (!isNaN(n) && n >= 0 && n <= t.toiDa) out[t.ma] = gtTron2(n);
    });
    return out;
  }
  /** Tổng điểm của vụ việc phải chấm điểm do hệ thống cộng; chưa chấm đủ thì để trống. */
  function tinhDiem(v) {
    var l = gtLoai(v.loai);
    if (!l || !l.cham) return;
    if (v.boTieuChi !== '968' && v.boTieuChi !== 'KHAC') { v.diem = ''; return; }
    try {
      var c = v.boTieuChi === 'KHAC' ? gtCleanChamNhom(v.chamNhom) : gtCleanCham(gtKieuPhieu(v), v.cham);
      v.diem = c.thieu.length ? '' : c.diem;
    } catch (e) { v.diem = ''; }
  }
  function tongHtml(v, ma) {
    if (ma === 'TONG') return gtBlank(v.diem) ? '' : gtSo2(gtNum(v.diem));
    var kieu = gtKieuPhieu(v), t = GT_TIEU_CHI[kieu].filter(function (x) { return x.ma === ma; })[0];
    var d = t ? gtDiemDong(kieu, t, chamSo(v)) : null;
    return d === null ? '' : gtSo2(d);
  }
  function tenMauPhieu(v) {
    var cn = gtKieuPhieu(v) === 'CN';
    return v.boTieuChi === 'KHAC' ? (cn ? 'Mẫu số 06' : 'Mẫu số 07') : (cn ? 'Mẫu TT-01' : 'Mẫu TT-03');
  }
  function chamHtml(v) {
    var khac = v.boTieuChi === 'KHAC', kieu = gtKieuPhieu(v), d = dis(), c = (khac ? v.chamNhom : v.cham) || {};
    var daCham = Object.keys(c).some(function (k) { return !gtBlank(c[k]); });
    var o = function (t) {
      return '<input class="diem" inputmode="decimal" data-cham="' + esc(t.ma) + '" data-max="' + t.toiDa + '" maxlength="6" value="' +
        esc(gtBlank(c[t.ma]) ? '' : String(c[t.ma]).replace('.', ',')) + '"' + d + '>';
    };
    var td = function (n) { return String(n).replace('.', ','); };
    var h = '<div class="cham"><b>Chấm điểm theo ' + tenMauPhieu(v) + '</b>';
    if (!daCham && !gtBlank(v.diem)) h += '<div class="alert warn">Vụ việc này trước đây đã ghi tổng điểm ' + esc(gtSo2(gtNum(v.diem))) +
      '. Nay phải chấm điểm theo từng ' + (khac ? 'nhóm tiêu chí' : 'tiêu chí') + ' dưới đây; hệ thống tự cộng tổng điểm.</div>';
    h += '<p class="muted">' + (khac ? 'Ghi tổng điểm tự chấm của từng nhóm tiêu chí theo phiếu chấm điểm lập theo Bộ tiêu chí của bộ, ngành. Hệ thống tự cộng tổng điểm.' :
      'Ghi điểm tự chấm của từng tiêu chí (bấm "Cách tính điểm" để xem cách tính và tài liệu kiểm chứng). Hệ thống tự cộng điểm, không nhập tổng điểm.') + '</p>' +
      '<table class="tc"><tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Điểm tự chấm</th></tr>';
    if (khac) h += GT_NHOM_KHAC.map(function (t) { return '<tr><td>' + t.ma + '. ' + esc(t.ten) + '</td><td class="so">' + t.toiDa + '</td><td class="so">' + o(t) + '</td></tr>'; }).join('');
    else h += GT_TIEU_CHI[kieu].map(function (t) {
      if (!t.cachTinh) return '<tr class="cha"><td>' + esc(t.ma + '. ' + t.ten) + '</td><td class="so">' + td(t.toiDa) + '</td><td class="so" data-tong="' + esc(t.ma) + '">' + tongHtml(v, t.ma) + '</td></tr>';
      return '<tr><td>' + esc(t.ma + '. ' + t.ten) + '<details class="cach"><summary>Cách tính điểm</summary><div>' + esc(t.cachTinh) + '</div>' +
        '<div><b>Tài liệu, số liệu phục vụ đánh giá:</b> ' + esc(t.taiLieu) + '</div></details></td><td class="so">' + td(t.toiDa) + '</td><td class="so">' + o(t) + '</td></tr>';
    }).join('');
    h += '<tr class="cha"><td>TỔNG ĐIỂM ĐÁNH GIÁ</td><td class="so">100</td><td class="so" data-tong="TONG">' + tongHtml(v, 'TONG') + '</td></tr></table>' +
      '<div class="tools" style="margin-top:8px"><button class="btn nho" type="button" data-xuatphieu="1">Tải phiếu chấm điểm ' + tenMauPhieu(v) + ' (Word) để ký</button>' + nutMau(tenMauPhieu(v)) +
      '<span class="muted">' + (khac ? 'Tệp Word là khung phiếu đã điền điểm theo nhóm; đơn vị ghi tiếp các tiêu chí thành phần theo Bộ tiêu chí của bộ, ngành. ' :
        'Phiếu điền sẵn điểm và danh sách tài liệu kiểm chứng đã tải lên. ') + 'Ký xong, lưu PDF và tải lên bên dưới (loại tệp "Phiếu chấm điểm").</span></div>';
    return h + '</div>';
  }

  function tepHtml(fs) {
    return fs.length ? '<ul>' + fs.map(function (f) {
      return '<li><span>' + (f.url ? '<a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.ten) + '</a>' : esc(f.ten)) + (f.moTa ? ' - ' + esc(f.moTa) : '') + ' <span class="muted">(' + esc(f.kb) + ' KB, ' + esc(f.thoiGian) + ')</span></span>' +
        (hs.duocSua ? '<button class="btn do nho" type="button" data-xoatep="' + esc(f.fileId) + '">Xóa</button>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="muted">Chưa có tệp.</p>';
  }

  /** Khóa hàng chờ tải tệp của vụ việc: mã số nếu đã có, nếu chưa thì theo id (tệp được tải lên ngay sau khi gửi dữ liệu). */
  function khoaCho(v) { return v.maSo || 'id:' + v.id; }
  function tepVvHtml(v) {
    var h = '<div class="files"><b>Tải lên phiếu chấm điểm (đã ký) và tài liệu kiểm chứng</b>', k = khoaCho(v);
    if (v.maSo) h += '<div data-tep="' + esc(v.maSo) + '">' + tepHtml((hs.files || {})[v.maSo] || []) + '</div>';
    var ghi = '<p class="muted">Có thể gộp toàn bộ hồ sơ của vụ việc vào một tệp PDF (loại "Hồ sơ vụ việc / tài liệu dùng cho nhiều tiêu chí"); không bắt buộc tách theo từng tiêu chí.' +
      (v.maSo ? '' : ' Vụ việc chưa có mã số: tệp đã chọn được tải lên ngay sau khi bấm "Gửi dữ liệu".') + '</p>';
    if (hs.duocSua) h += ghi +
      '<div class="up"><div><label>Chọn một hoặc nhiều tệp PDF</label><input type="file" accept="application/pdf,.pdf" multiple data-chon="' + esc(k) + '"></div></div>' +
      '<div data-cho="' + esc(k) + '">' + choHtml(k) + '</div>';
    else if (MAU) h += ghi + '<div class="up"><div><label>Chọn một hoặc nhiều tệp PDF</label><input type="file" disabled></div></div>' +
      '<p class="muted"><i>Trang mẫu chỉ để xem. Trên trang của đơn vị: chấm điểm, bấm "Tải phiếu chấm điểm (Word) để ký", ký rồi chuyển sang PDF; chọn tệp phiếu và tài liệu kiểm chứng tại ô này, ghi tên tài liệu, bấm "Tải lên".</i></p>';
    return h + '</div>';
  }

  /** Tệp đã chọn, chờ tải lên: { mã số vụ việc: [{ file, loai, moTa }] }. */
  var CHO = {};
  function choHtml(maSo) {
    var l = CHO[maSo] || [];
    if (!l.length) return '';
    var chuaMa = /^id:/.test(maSo);
    return '<table class="cho"><tr><th>Tệp đã chọn</th><th>Loại tệp</th><th>Tên tài liệu (tên loại, số, ngày, cơ quan ban hành)</th></tr>' + l.map(function (x, i) {
      return '<tr><td>' + esc(x.file.name) + ' <span class="muted">(' + Math.max(1, Math.round(x.file.size / 1024)) + ' KB)</span></td>' +
        '<td><select data-choi="' + i + '" data-chok="loai">' + GT_TEP_VU_VIEC.map(function (k) {
          return '<option value="' + k + '"' + (x.loai === k ? ' selected' : '') + '>' + (GT_TEP_NHAN[k] ? esc(GT_TEP_NHAN[k]) : 'Tài liệu kiểm chứng tiêu chí ' + k) + '</option>';
        }).join('') + '</select></td>' +
        '<td><input data-choi="' + i + '" data-chok="moTa" maxlength="300" placeholder="Ví dụ: Văn bản giải trình số …, ngày … của …" value="' + esc(x.moTa) + '"></td></tr>';
    }).join('') + '</table><div class="tools" style="margin-top:6px"><button class="btn nho" type="button" data-tailen="' + esc(maSo) + '">' + (chuaMa ? 'Gửi dữ liệu và tải lên ' : 'Tải lên ') + l.length + ' tệp</button>' +
      '<button class="btn phu nho" type="button" data-bochon="' + esc(maSo) + '">Bỏ chọn</button></div>';
  }
  function veCho(maSo) {
    document.querySelectorAll('[data-cho]').forEach(function (b) { if (b.dataset.cho === maSo) b.innerHTML = choHtml(maSo); });
  }
  function thieuMoTa(k) {
    var thieu = (CHO[k] || []).filter(function (x) { return x.loai !== 'PHIEU' && !x.moTa.trim(); });
    if (thieu.length) msg('Ghi tên tài liệu (tên loại, số, ngày, cơ quan ban hành) cho tệp "' + thieu[0].file.name + '".', 'warn');
    return thieu.length > 0;
  }
  /** Sau khi gửi dữ liệu: chuyển tệp chờ của vụ việc mới sang mã số vừa cấp và tải lên. */
  function taiChoSauGui() {
    Object.keys(CHO).forEach(function (k) {
      if (!/^id:/.test(k) || !(CHO[k] || []).length) return;
      var v = st.vuViec.filter(function (x) { return 'id:' + x.id === k; })[0];
      if (!v || !v.maSo) return;
      CHO[v.maSo] = (CHO[v.maSo] || []).concat(CHO[k]); delete CHO[k];
      veCho(v.maSo);
      if (!thieuMoTa(v.maSo)) taiLenCho(v.maSo, { disabled: false });
    });
  }
  function taiLenCho(maSo, nut) {
    var l = CHO[maSo] || [], maxB = GT_FILE_MB * 1024 * 1024, chain = Promise.resolve(), conLai = [];
    if (/^id:/.test(maSo)) { if (!thieuMoTa(maSo)) gui(); return; }
    if (thieuMoTa(maSo)) return;
    nut.disabled = true;
    l.forEach(function (x) {
      chain = chain.then(function () {
        if (!/\.pdf$/i.test(x.file.name)) { msg('Bỏ qua "' + x.file.name + '": chỉ nhận tệp PDF.', 'warn'); return; }
        if (x.file.size > maxB) { msg('Bỏ qua "' + x.file.name + '": vượt quá ' + GT_FILE_MB + ' MB.', 'warn'); return; }
        msg('Đang tải lên "' + x.file.name + '"...');
        return readB64(x.file).then(function (b64) { return api('taiLen', { maSo: maSo, loaiTep: x.loai, moTa: x.loai === 'PHIEU' && !x.moTa.trim() ? 'Phiếu chấm điểm (đã ký)' : x.moTa.trim(), tenFile: x.file.name, base64: b64 }); })
          .then(function (r) { capNhatTep(r); msg(r.message, 'ok'); })
          .catch(function (er) { conLai.push(x); msg('Lỗi tải lên "' + x.file.name + '": ' + er.message, 'err'); });
      });
    });
    chain.then(function () {
      CHO[maSo] = conLai; veCho(maSo);
      document.querySelectorAll('[data-chon]').forEach(function (i) { if (i.dataset.chon === maSo) i.value = ''; });
    });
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
    if (t.dataset.choi) {
      var bc = t.closest('[data-cho]'), xc = bc && (CHO[bc.dataset.cho] || [])[Number(t.dataset.choi)];
      if (xc) xc[t.dataset.chok] = t.value;
      return;
    }
    if (t.dataset.cham) {
      var vc = vvCua(t); if (!vc) return;
      var khoa = vc.boTieuChi === 'KHAC' ? 'chamNhom' : 'cham', so = gtNum(t.value);
      vc[khoa] = vc[khoa] || {};
      vc[khoa][t.dataset.cham] = t.value;
      t.classList.toggle('sai', t.value.trim() !== '' && (isNaN(so) || so < 0 || so > Number(t.dataset.max)));
      tinhDiem(vc); dirty = true;
      var dc = t.closest('details.vv2');
      dc.querySelectorAll('[data-tong]').forEach(function (o) { o.textContent = tongHtml(vc, o.dataset.tong); });
      dc.querySelector('[data-kq]').innerHTML = kqHtml(vc);
      renderPhu(true);
      return;
    }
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
      if (t.dataset.vv !== 'hinhThuc') { tinhDiem(v); veLaiVv(v); }
      danhDau(); return;
    }
    if (t.dataset.chon) {
      var ms = t.dataset.chon, cu = CHO[ms] = CHO[ms] || [];
      Array.prototype.slice.call(t.files || []).forEach(function (file) {
        cu.push({ file: file, loai: /phi[eếê]u/i.test(file.name) ? 'PHIEU' : 'CHUNG', moTa: '' });
      });
      t.value = '';
      veCho(ms); return;
    }
    if (t.dataset.up) onUpload(t);
  }

  function onClick(e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.them) {
      var ph = t.dataset.them, ubt = ph.indexOf('UBT_') === 0;
      if (ubt) ph = ph.slice(4);
      var vm = { id: 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), phan: ph, ten: '', chuThe: ph === 'I' ? hs.donVi.ten : '',
        noiCongTac: ph === 'II' ? hs.donVi.ten : '', loai: '', boTieuChi: '968', ghiChu: '', __mo: true };
      if (ubt) { vm.ubt = true; vm.chuThe = ph === 'I' ? 'UBND tỉnh' : ''; vm.noiCongTac = ph === 'II' ? 'UBND tỉnh' : ''; }
      st.vuViec.push(vm);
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
    if (t.dataset.tailen) { taiLenCho(t.dataset.tailen, t); return; }
    if (t.dataset.ykien) {
      var nd = ($('#txtYKien') || {}).value || '';
      if (!nd.trim()) { msg('Ghi nội dung ý kiến.', 'warn'); return; }
      t.disabled = true;
      api('yKien', { noiDung: nd }).then(function (r) { hs.raSoat = r.raSoat; render(); msg(r.message, 'ok'); }).catch(function (er) { msg(er.message, 'err'); t.disabled = false; });
      return;
    }
    if (t.dataset.bochon) { CHO[t.dataset.bochon] = []; veCho(t.dataset.bochon); return; }
    if (t.dataset.xuatphieu || t.dataset.xuattt02) {
      try {
        var bn = banNhap();
        if (t.dataset.xuatphieu) {
          var vp = vvCua(t); if (!vp) return;
          if (gtBlank(vp.diem)) msg('Vụ việc chưa chấm đủ điểm các tiêu chí; phiếu tải về còn ô trống.', 'warn');
          else if (!vp.maSo) msg('Vụ việc chưa có mã số. Bấm "Gửi dữ liệu" để được cấp mã số rồi tải lại phiếu.', 'warn');
          else msg(dirty ? 'Đã xuất phiếu theo dữ liệu trên trang, trong đó có nội dung chưa gửi. Nhớ bấm "Gửi dữ liệu".' : 'Đã xuất phiếu chấm điểm.', dirty ? 'warn' : 'ok');
          window.GT_XUAT.xuat('phieu', bn, vp);
        } else {
          window.GT_XUAT.xuat('tt02', bn, t.dataset.xuattt02);
          msg('Đã xuất báo cáo tổng hợp của cá nhân (Mẫu TT-02).', 'ok');
        }
      } catch (er) { msg('Không xuất được tệp: ' + er.message, 'err'); }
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
      taiChoSauGui();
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

  /** Thanh tra tỉnh mở hồ sơ một đơn vị từ trang rà soát: cùng giao diện đơn vị thấy, chỉ xem. */
  function startQt() {
    document.body.insertAdjacentHTML('afterbegin', '<div class="mau-flag">CHẾ ĐỘ XEM CỦA THANH TRA TỈNH - chỉ xem, không sửa dữ liệu của đơn vị</div>');
    var app = $('#app');
    app.addEventListener('input', onInput);
    app.addEventListener('change', onChange);
    app.addEventListener('click', onClick);
    $('#btnGui').classList.add('hidden');
    $('#btnThoat').textContent = 'Đóng';
    $('#btnThoat').addEventListener('click', function () { window.close(); location.href = 'quantri.html' + (DEMO ? '?demo=1' : ''); });
    if (!sessionStorage.getItem(TK)) { location.href = 'quantri.html' + (DEMO ? '?demo=1' : ''); return; }
    api('qtHoSo', { maDonVi: QT }).then(nhan).catch(function (er) { app.innerHTML = '<div class="alert err">' + esc(er.message) + '</div>'; });
  }

  function start() {
    if (MAU) { startMau(); return; }
    if (QT) { if (DEMO) document.body.insertAdjacentHTML('afterbegin', '<div class="demo-flag">CHẾ ĐỘ THỬ NGHIỆM</div>'); startQt(); return; }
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
