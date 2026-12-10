/**
 * Phần lõi dùng chung cho máy chủ (Apps Script), trình duyệt và kiểm thử: phân loại vụ việc, Mẫu số 03, xếp loại,
 * mã số vụ việc, tên tệp kiểm chứng. Chỉ gồm hàm thuần, không gọi dịch vụ Google.
 * Căn cứ: Kế hoạch số 481/KH-UBND ngày 04/12/2026 của UBND tỉnh; Công văn số 3910/TTCP-C.IV (Mẫu số 03, 04);
 * Quyết định số 968/QĐ-TTCP; Hướng dẫn của Thanh tra tỉnh.
 */

var GT_NAM = 2026;
var GT_FILE_MB = 20;

/** 07 loại vụ việc theo chú thích 4 Mẫu số 04. cham: lập phiếu chấm điểm trong đợt định kỳ; tinh: tính vào tổng số phải giải trình. */
var GT_LOAI = [
  { v: 1, t: 'Không đáp ứng điều kiện giải trình', chiTieu: '1.1', cham: false, tinh: false, lyDo: true },
  { v: 2, t: 'Đã hoàn tất giải trình, chưa được đánh giá theo yêu cầu', chiTieu: '1.2.1.1', cham: true, tinh: true },
  { v: 3, t: 'Đã hoàn tất giải trình và đã được đánh giá theo yêu cầu', chiTieu: '1.2.1.2', cham: false, tinh: true, daCo: true },
  { v: 4, t: 'Chưa hoàn thành giải trình, đã quá hạn', chiTieu: '1.2.1.3', cham: true, tinh: true },
  { v: 5, t: 'Không được thực hiện giải trình trong năm', chiTieu: '1.2.2', cham: false, tinh: true, lyDo: true, khongDat: true },
  { v: 6, t: 'Chưa hoàn thành giải trình, còn trong thời hạn (chuyển sang năm 2027)', chiTieu: '1.2.1.4', cham: false, tinh: false, lyDo: true },
  { v: 7, t: 'Từ năm trước chưa đánh giá chuyển sang', chiTieu: '2', cham: true, tinh: true }
];

/** Nguồn thông tin rà soát (khoản 1 Mục II Hướng dẫn). */
var GT_NGUON = [
  { k: 'a', t: 'Sổ, phần mềm quản lý văn bản đến' },
  { k: 'b', t: 'Hồ sơ tiếp nhận, giao nhiệm vụ giải trình; văn bản giải trình, biên bản làm việc giải trình trực tiếp' },
  { k: 'c', t: 'Sổ tiếp công dân, sổ xử lý đơn; hồ sơ giải quyết khiếu nại, tố cáo, phản ánh, kiến nghị' },
  { k: 'd', t: 'Hồ sơ giải quyết thủ tục hành chính tại bộ phận một cửa, Trung tâm Phục vụ hành chính công' },
  { k: 'dd', t: 'Hồ sơ vụ việc đã được đánh giá theo yêu cầu trong năm 2026; Danh mục, kết quả đánh giá năm trước' },
  { k: 'e', t: 'Kết quả rà soát của các đơn vị trực thuộc' }
];

/** Loại tệp của một vụ việc (đặt tên tệp theo mã số vụ việc và mã tiêu chí). */
var GT_TEP_VU_VIEC = ['PHIEU', 'CHUNG', 'A.1', 'A.2', 'A.3', 'B.1', 'B.2', 'B.3', 'B.4', 'B.5', 'C.1', 'C.2', 'D.1', 'D.2', 'D.3', 'Đ.1', 'Đ.2', 'E.1', 'E.2'];
var GT_TEP_NHAN = { PHIEU: 'Phiếu chấm điểm (đã ký)', CHUNG: 'Hồ sơ vụ việc / tài liệu dùng cho nhiều tiêu chí' };
/** Tệp của đơn vị (không gắn vụ việc). */
var GT_TEP_DON_VI = [
  { k: 'BAOCAO', t: 'Báo cáo của cơ quan, đơn vị (bản đã ký)' },
  { k: 'MAU03', t: 'Mẫu số 03 (bản đã ký)' },
  { k: 'MAU04', t: 'Mẫu số 04 (bản đã ký)' },
  { k: 'CANHAN', t: 'Báo cáo tổng hợp của cá nhân (Mẫu TT-02 hoặc Mẫu số 05, bản đã ký)' },
  { k: 'DMKC', t: 'Danh mục tài liệu kiểm chứng (bản đã ký)' }
];

/** "15/7/2026" -> Date; không hợp lệ trả về null. */
function gtNgay(s) {
  var m = String(s || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  var d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return d.getDate() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && Number(m[3]) >= 2000 && Number(m[3]) <= 2100 ? d : null;
}
/** Số nội dung giải trình phải đánh giá theo ngày tiếp nhận: 4 (trước 01/7/2026) hoặc 6; chưa có ngày trả về 0. */
function gtSoNoiDung(v) {
  var d = gtNgay(v && v.ngayTiepNhan);
  return !d ? 0 : d < new Date(2026, 6, 1) ? 4 : 6;
}

/** Bộ tiêu chí áp dụng cho vụ việc (Mục IV Hướng dẫn của Thanh tra tỉnh). */
var GT_BO_TIEU_CHI = [
  { k: '968', t: 'Quyết định số 968/QĐ-TTCP', moTa: 'Vụ việc thuộc lĩnh vực thanh tra, tiếp công dân, giải quyết khiếu nại, tố cáo, phòng, chống tham nhũng, tiêu cực' },
  { k: 'KHAC', t: 'Bộ tiêu chí khác', moTa: 'Vụ việc thuộc ngành, lĩnh vực khác: chấm điểm 05 nhóm tiêu chí theo Mẫu số 06 (cá nhân), Mẫu số 07 (cơ quan, tổ chức, đơn vị)' }
];

/** Các ô văn bản của phần kê khai, báo cáo. */
var GT_KE_KHAI_TEXT = ['chiDao', 'uuDiem', 'hanChe', 'trachNhiem', 'xuLy', 'khacPhuc', 'kienNghi'];

function gtLoai(v) {
  for (var i = 0; i < GT_LOAI.length; i++) if (GT_LOAI[i].v === Number(v)) return GT_LOAI[i];
  return null;
}

function gtBlank(v) { return v === undefined || v === null || String(v).trim() === ''; }

/** "71,5" hoặc "71.5" -> 71.5; không hợp lệ -> NaN. */
function gtNum(v) {
  if (typeof v === 'number') return v;
  var s = String(v == null ? '' : v).trim().replace(/\s/g, '').replace(',', '.');
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

/** Mã số vụ việc: GT26.[Mã đơn vị].[Số thứ tự 3 chữ số]. */
function gtMaSo(maDonVi, stt) {
  return 'GT' + String(GT_NAM).slice(-2) + '.' + maDonVi + '.' + ('00' + stt).slice(-3);
}

/** Tên tệp kiểm chứng: GT26.STC.005-A.1.pdf; tệp thứ hai trở đi thêm _2, _3. */
function gtTenTep(maSo, loaiTep, soThu) {
  return maSo + '-' + loaiTep + (soThu > 1 ? '_' + soThu : '') + '.pdf';
}

/** Số thứ tự tiếp theo của tệp cùng loại, căn cứ tên các tệp đang có. */
function gtSttTep(maSo, loaiTep, tenDangCo) {
  var goc = maSo + '-' + loaiTep, max = 0;
  (tenDangCo || []).forEach(function (t) {
    t = String(t).replace(/\.pdf$/i, '');
    if (t === goc) max = Math.max(max, 1);
    else if (t.indexOf(goc + '_') === 0 && /^\d+$/.test(t.slice(goc.length + 1))) max = Math.max(max, Number(t.slice(goc.length + 1)));
  });
  return max + 1;
}

/** Tên không dấu để đặt tên thư mục. */
function gtKhongDau(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

/** Kết quả một vụ việc: 'Đạt' | 'Không đạt' | '' (chưa có điểm hoặc không thuộc diện đánh giá). */
function gtKetQua(v) {
  var l = gtLoai(v.loai);
  if (!l || !l.tinh) return '';
  if (l.khongDat) return 'Không đạt';
  if (gtBlank(v.diem)) return '';
  var d = gtNum(v.diem);
  if (isNaN(d)) return '';
  return d >= 50 ? 'Đạt' : 'Không đạt';
}

/**
 * Kiểm tra, chuẩn hóa danh mục vụ việc do trình duyệt gửi lên. Ném lỗi tiếng Việt nếu không hợp lệ.
 * Mỗi vụ việc: { id, stt, phan: 'I'|'II', ten, chuThe, noiCongTac, loai, boTieuChi: '968'|'KHAC', tenBoTieuChi, diem, vbDanhGia, ghiChu,
 *   nguoiYeuCau, thoiGianGT, hinhThuc, cham: {mã tiêu chí: điểm} (Bộ tiêu chí 968), chamNhom: {A..E: điểm} (Bộ tiêu chí của bộ, ngành) }
 * Dùng các hàm của gas/03_TieuChi.js.
 */
/** Mã đơn vị được thống kê vụ việc của UBND tỉnh, Chủ tịch UBND tỉnh (nhóm III mục 3 trang nộp). */
var GT_MA_VPUB = 'VPUB';

function gtCleanVuViec(list) {
  if (!Array.isArray(list)) throw new Error('Danh mục vụ việc không hợp lệ.');
  if (list.length > 300) throw new Error('Danh mục vượt quá 300 vụ việc. Liên hệ Thanh tra tỉnh.');
  var ids = {};
  return list.map(function (r, i) {
    r = r || {};
    var n = 'Vụ việc thứ ' + (i + 1) + ': ';
    var s = function (k, max) { return String(r[k] == null ? '' : r[k]).trim().slice(0, max); };
    var o = { id: s('id', 40), phan: r.phan === 'II' ? 'II' : 'I', ten: s('ten', 400), chuThe: s('chuThe', 200) };
    if (!/^[A-Za-z0-9_-]{6,40}$/.test(o.id) || ids[o.id]) throw new Error(n + 'mã định danh không hợp lệ.');
    ids[o.id] = true;
    if (Number(r.stt) > 0) o.stt = Math.floor(Number(r.stt));
    if (!o.ten) throw new Error(n + 'chưa ghi tên vụ việc, yêu cầu giải trình.');
    if (!o.chuThe) throw new Error(n + (o.phan === 'II' ? 'chưa ghi họ tên, chức vụ cá nhân được yêu cầu giải trình.' : 'chưa ghi tên cơ quan, đơn vị được yêu cầu giải trình.'));
    if (o.phan === 'II') o.noiCongTac = s('noiCongTac', 200);
    // Vụ việc UBND tỉnh, Chủ tịch UBND tỉnh là chủ thể được yêu cầu giải trình (Văn phòng UBND tỉnh thống kê, đánh giá; xếp loại gộp vào Văn phòng UBND tỉnh)
    if (r.ubt === true || r.ubt === 1 || r.ubt === '1') o.ubt = true;
    var l = gtLoai(r.loai);
    if (!l) throw new Error(n + 'chưa chọn loại vụ việc.');
    o.loai = l.v;
    o.ghiChu = s('ghiChu', 1000);
    if (l.lyDo && !o.ghiChu) throw new Error(n + 'vụ việc loại (' + l.v + ') phải ghi rõ lý do tại ô Ghi chú.');
    if (l.tinh) {
      o.boTieuChi = GT_BO_TIEU_CHI.some(function (b) { return b.k === r.boTieuChi; }) ? r.boTieuChi : '';
      if (!o.boTieuChi) throw new Error(n + 'chưa chọn Bộ tiêu chí áp dụng.');
      if (o.boTieuChi === 'KHAC') {
        o.tenBoTieuChi = s('tenBoTieuChi', 300);
        if (!o.tenBoTieuChi) throw new Error(n + 'chưa ghi tên Bộ tiêu chí áp dụng (số, ngày văn bản ban hành Bộ tiêu chí của bộ, ngành; bộ, ngành chưa ban hành thì ghi "Khung tiêu chí tại Thông tư số 02/2026/TT-TTCP").');
      }
    }
    if (l.daCo) {
      o.vbDanhGia = s('vbDanhGia', 300);
      if (!o.vbDanhGia) throw new Error(n + 'vụ việc loại (3) phải ghi số, ngày văn bản kết quả đánh giá theo yêu cầu.');
    }
    if (l.cham) {
      // Cách chấm điểm: bắt buộc chấm từng tiêu chí trên trang; tổng điểm do hệ thống cộng, không nhận tổng điểm gõ tay.
      var c;
      try {
        // Ngày tiếp nhận yêu cầu giải trình: trước 01/7/2026 đánh giá theo 04 nội dung, từ 01/7/2026 theo 06 nội dung (mục III Công văn số 3910/TTCP-C.IV)
        o.ngayTiepNhan = s('ngayTiepNhan', 10);
        if (!gtNgay(o.ngayTiepNhan)) throw new Error('chưa ghi ngày tiếp nhận yêu cầu giải trình (dạng ngày/tháng/năm, ví dụ 15/07/2026).');
        if (o.boTieuChi === 'KHAC') {
          c = gtCleanChamNhom(r.chamNhom);
          if (c.thieu.length) throw new Error('chưa ghi điểm nhóm tiêu chí ' + c.thieu.join(', ') + '.');
          o.chamNhom = c.cham;
        } else {
          o.nguoiYeuCau = s('nguoiYeuCau', 300); o.thoiGianGT = s('thoiGianGT', 60); o.hinhThuc = s('hinhThuc', 60);
          if (!o.nguoiYeuCau) throw new Error('chưa ghi cơ quan, tổ chức, cá nhân yêu cầu giải trình.');
          if (!o.thoiGianGT) throw new Error('chưa ghi thời gian thực hiện việc giải trình (tháng, năm).');
          if (!o.hinhThuc) throw new Error('chưa chọn hình thức giải trình.');
          c = gtCleanCham(gtKieuPhieu(o), r.cham);
          if (c.thieu.length) throw new Error('chưa chấm điểm ' + (c.thieu.length > 4 ? c.thieu.length + ' tiêu chí' : 'tiêu chí ' + c.thieu.join(', ')) + '. Mở mục "Chấm điểm" của vụ việc để chấm đủ các tiêu chí.');
          o.cham = c.cham;
        }
      } catch (e) { throw new Error(n + e.message); }
      o.diem = c.diem;
    } else if (l.daCo && !gtBlank(r.diem)) {
      var d = gtNum(r.diem);
      if (isNaN(d) || d < 0 || d > 100) throw new Error(n + 'điểm phải là số từ 0 đến 100.');
      o.diem = Math.round(d * 100) / 100;
    }
    return o;
  });
}

/**
 * Số liệu Mẫu số 03 từ danh mục vụ việc. chuaCham: số vụ việc được đánh giá nhưng chưa có điểm.
 */
function gtMau03(list) {
  var n = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 }, dat = 0, khongDat = 0;
  (list || []).forEach(function (v) {
    var l = gtLoai(v.loai);
    if (!l) return;
    n[v.loai]++;
    var kq = gtKetQua(v);
    if (kq === 'Đạt') dat++; else if (kq === 'Không đạt') khongDat++;
  });
  var m = {
    '1.1': n[1], '1.2.1.1': n[2], '1.2.1.2': n[3], '1.2.1.3': n[4], '1.2.1.4': n[6], '1.2.2': n[5], '2': n[7]
  };
  m['1.2.1'] = n[2] + n[3] + n[4] + n[6];
  m['1.2'] = m['1.2.1'] + n[5];
  m['1'] = m['1.1'] + m['1.2'];
  m['3'] = m['1.2'] - m['1.2.1.4'] + m['2'];
  m['4'] = dat; m['5'] = khongDat;
  m.chuaCham = m['3'] - dat - khongDat;
  return m;
}

/** Các dòng của Mẫu số 03 theo đúng thứ tự biểu. */
var GT_MAU03_DONG = [
  ['1', 'Tổng số vụ việc, yêu cầu giải trình phát sinh trong năm'],
  ['1.1', 'Số vụ việc, yêu cầu giải trình trong năm không đáp ứng điều kiện giải trình theo quy định của pháp luật'],
  ['1.2', 'Số vụ việc, yêu cầu giải trình trong năm đáp ứng điều kiện giải trình theo quy định của pháp luật [(1.2) = (1.2.1) + (1.2.2)]'],
  ['1.2.1', 'Số vụ việc, yêu cầu giải trình được giải trình trong năm [(1.2.1) = (1.2.1.1) + (1.2.1.2) + (1.2.1.3) + (1.2.1.4)]'],
  ['1.2.1.1', 'Số vụ việc, yêu cầu giải trình trong năm đáp ứng điều kiện giải trình theo quy định của pháp luật đã hoàn thành giải trình và chưa được đánh giá theo yêu cầu'],
  ['1.2.1.2', 'Số vụ việc, yêu cầu giải trình trong năm đáp ứng điều kiện giải trình theo quy định của pháp luật đã hoàn thành giải trình và đã được đánh giá theo yêu cầu'],
  ['1.2.1.3', 'Số vụ việc, yêu cầu giải trình trong năm đáp ứng điều kiện giải trình theo quy định của pháp luật nhưng đến hết ngày 14 tháng 12 của năm đánh giá chưa hoàn thành việc giải trình và đã quá hạn giải trình theo quy định'],
  ['1.2.1.4', 'Số vụ việc, yêu cầu giải trình trong năm đáp ứng điều kiện giải trình theo quy định của pháp luật nhưng đến hết ngày 14 tháng 12 của năm đánh giá chưa hoàn thành việc giải trình và vẫn trong thời hạn giải trình theo quy định (chuyển sang năm đánh giá tiếp theo)'],
  ['1.2.2', 'Số vụ việc, yêu cầu giải trình không được thực hiện giải trình trong năm'],
  ['2', 'Số vụ việc, yêu cầu giải trình từ năm trước chưa đánh giá chuyển sang năm đánh giá hiện tại'],
  ['3', 'Tổng số vụ việc, yêu cầu giải trình được đánh giá (định kỳ và theo yêu cầu) [(1.2) − (1.2.1.4) + (2)]'],
  ['4', 'Số vụ việc, yêu cầu giải trình được đánh giá "Đạt"'],
  ['5', 'Số vụ việc, yêu cầu giải trình được đánh giá "Không đạt"']
];

/** Tỷ lệ phần trăm đến hai chữ số thập phân, không làm tròn lên. */
function gtTyLe(dat, tong) {
  if (!tong) return null;
  return Math.floor(dat * 10000 / tong) / 100;
}

/**
 * Xếp loại theo tỷ lệ vụ việc "Đạt" trên tổng số vụ việc phải giải trình trong năm.
 * Trả về { dat, tong, tyLe, xepLoai, chuaCham }; tong = 0 thì không xếp loại (xepLoai = '').
 */
function gtXepLoai(list) {
  var m = gtMau03(list), tong = m['3'], tl = gtTyLe(m['4'], tong);
  var xl = tl === null ? '' : tl > 80 ? 'Thực hiện tốt' : tl >= 50 ? 'Đạt yêu cầu' : 'Không đạt yêu cầu';
  return { dat: m['4'], tong: tong, tyLe: tl, xepLoai: xl, chuaCham: m.chuaCham };
}

/** Xếp loại từng cá nhân (Phần II Danh mục), gom theo họ tên, chức vụ đã ghi. */
function gtXepLoaiCaNhan(list) {
  var nhom = {}, thuTu = [];
  (list || []).forEach(function (v) {
    if (v.phan !== 'II') return;
    var k = String(v.chuThe || '').trim().toLowerCase();
    if (!nhom[k]) { nhom[k] = { ten: v.chuThe, ds: [] }; thuTu.push(k); }
    nhom[k].ds.push(v);
  });
  return thuTu.map(function (k) { var x = gtXepLoai(nhom[k].ds); x.ten = nhom[k].ten; return x; }).filter(function (x) { return x.tong > 0; });
}

/** Đơn vị không có vụ việc phải đánh giá: danh mục trống hoặc chỉ gồm loại (1), (6). */
function gtKhongPhaiDanhGia(list) {
  return gtMau03(list)['3'] === 0;
}

/** Số có dấu phẩy thập phân kiểu Việt Nam, đủ hai chữ số: 71.4 -> "71,40". */
function gtSo2(n) {
  return n === null || n === undefined || n === '' ? '' : Number(n).toFixed(2).replace('.', ',');
}

/** Kiểm tra, chuẩn hóa phần kê khai rà soát. */
function gtCleanKeKhai(k) {
  k = k || {};
  var o = { ketQua: k.ketQua === 'CO' ? 'CO' : k.ketQua === 'KHONG' ? 'KHONG' : '', nguon: {} };
  GT_NGUON.forEach(function (n) { if (k.nguon && k.nguon[n.k]) o.nguon[n.k] = true; });
  GT_KE_KHAI_TEXT.forEach(function (f) { var s = String(k[f] == null ? '' : k[f]).trim().slice(0, 4000); if (s) o[f] = s; });
  return o;
}

// ---------------- Rà soát của Thanh tra tỉnh và tổng hợp toàn tỉnh ----------------

/** Trạng thái rà soát hồ sơ của một đơn vị (mục IV.4 Kế hoạch số 481/KH-UBND). khoa: đơn vị không sửa được dữ liệu; hien: đơn vị xem được kết quả. */
var GT_RS = [
  { k: '', t: 'Chưa rà soát' },
  { k: 'BO_SUNG', t: 'Yêu cầu bổ sung, đánh giá lại', hien: true },
  { k: 'DA_GUI', t: 'Đã gửi kết quả rà soát', hien: true, khoa: true },
  { k: 'Y_KIEN', t: 'Đơn vị có ý kiến', hien: true, khoa: true },
  { k: 'CHO_QD', t: 'Chờ Chủ tịch UBND tỉnh quyết định', hien: true, khoa: true },
  { k: 'CHOT', t: 'Đã chốt kết quả chính thức', hien: true, khoa: true }
];
function gtRs(k) { return GT_RS.filter(function (x) { return x.k === (k || ''); })[0] || GT_RS[0]; }

/**
 * Kiểm tra, chuẩn hóa kết quả rà soát của một đơn vị.
 * raw: { trangThai, ghiChu, vuViec: { <id vụ việc>: { cham | chamNhom, lyDo } } }.
 * Chỉ vụ việc loại (2), (4), (7) có điểm sau rà soát; loại (3) dùng kết quả đã có, loại (5) không chấm điểm.
 * Điểm sau rà soát khác điểm tự chấm thì phải ghi lý do.
 */
function gtCleanRaSoat(list, raw) {
  raw = raw || {};
  var o = { trangThai: gtRs(raw.trangThai).k, ghiChu: String(raw.ghiChu == null ? '' : raw.ghiChu).trim().slice(0, 4000), vuViec: {} };
  (list || []).forEach(function (v) {
    var l = gtLoai(v.loai), r = (raw.vuViec || {})[v.id];
    if (!l || !l.cham || !r) return;
    var n = 'Vụ việc ' + (v.maSo || v.ten) + ': ', c, e = { lyDo: String(r.lyDo == null ? '' : r.lyDo).trim().slice(0, 1000) };
    if (v.boTieuChi === 'KHAC') {
      if (!r.chamNhom) return;
      try { c = gtCleanChamNhom(r.chamNhom); } catch (er) { throw new Error(n + er.message); }
      if (c.thieu.length) throw new Error(n + 'chưa ghi đủ điểm sau rà soát của các nhóm tiêu chí.');
      e.chamNhom = c.cham;
    } else {
      if (!r.cham) return;
      try { c = gtCleanCham(gtKieuPhieu(v), r.cham); } catch (er) { throw new Error(n + er.message); }
      if (c.thieu.length) throw new Error(n + 'chưa ghi đủ điểm sau rà soát (' + c.thieu.length + ' tiêu chí).');
      e.cham = c.cham;
    }
    e.diem = c.diem;
    if (gtNum(v.diem) !== null && Math.abs(c.diem - gtNum(v.diem)) > 0.004 && !e.lyDo) throw new Error(n + 'điểm sau rà soát (' + gtSo2(c.diem) + ') khác điểm tự chấm (' + gtSo2(gtNum(v.diem)) + '), phải ghi lý do điều chỉnh.');
    o.vuViec[v.id] = e;
  });
  return o;
}

/**
 * Danh mục vụ việc theo kết quả chính thức: khi hồ sơ đã chốt, điểm của vụ việc là điểm sau rà soát (diemTu giữ điểm tự chấm).
 * Chưa chốt thì giữ nguyên điểm tự chấm.
 */
function gtApRaSoat(list, rs) {
  if (!rs || rs.trangThai !== 'CHOT') return list || [];
  return (list || []).map(function (v) {
    var r = (rs.vuViec || {})[v.id];
    if (!r || r.diem === undefined) return v;
    var o = Object.assign({}, v);
    o.diemTu = v.diem; o.diem = r.diem;
    if (r.cham) o.cham = r.cham;
    if (r.chamNhom) o.chamNhom = r.chamNhom;
    return o;
  });
}

function gtXepLoaiTheoTyLe(tl) { return tl === null ? '' : tl > 80 ? 'Thực hiện tốt' : tl >= 50 ? 'Đạt yêu cầu' : 'Không đạt yêu cầu'; }

/**
 * Số liệu Mẫu số 02 (Công văn số 3910/TTCP-C.IV): xếp loại từng sở, ngành (Phần I), từng xã, phường (Phần II) và UBND tỉnh (Phần III).
 * units: [{ ma, ten, loai: 'SO'|'XA' }]; vv: { mã đơn vị: danh mục vụ việc (đã áp điểm chính thức) }.
 * UBND tỉnh: C = Tổng 1 + Tổng 3, D = Tổng 2 + Tổng 4 (tính trên tổng số vụ việc, không lấy trung bình các đơn vị).
 */
function gtMau02(units, vv) {
  var o = { I: [], II: [], tong: { I: { dat: 0, tong: 0 }, II: { dat: 0, tong: 0 } }, chuaCham: 0 };
  (units || []).forEach(function (u) {
    var x = gtXepLoai((vv || {})[u.ma] || []), p = u.loai === 'XA' ? 'II' : 'I';
    o[p].push({ ma: u.ma, ten: u.ten, dat: x.dat, tong: x.tong, tyLe: x.tyLe, xepLoai: x.chuaCham ? '' : x.xepLoai, chuaCham: x.chuaCham });
    o.tong[p].dat += x.dat; o.tong[p].tong += x.tong; o.chuaCham += x.chuaCham;
  });
  var C = o.tong.I.dat + o.tong.II.dat, D = o.tong.I.tong + o.tong.II.tong, tl = gtTyLe(C, D);
  o.tinh = { dat: C, tong: D, tyLe: tl, xepLoai: o.chuaCham ? '' : gtXepLoaiTheoTyLe(tl) };
  return o;
}

/** Cảnh báo hồ sơ của một đơn vị để Thanh tra tỉnh đôn đốc, rà soát. files: { mã số: [{ loaiTep }] }. */
function gtCanhBao(keKhai, list, files, trangThai) {
  var cb = [], m = gtMau03(list || []);
  keKhai = keKhai || {}; files = files || {};
  if (trangThai !== 'Đã gửi') { if ((list || []).length || keKhai.ketQua) cb.push('Đang nhập, chưa gửi'); return cb; }
  if (m.chuaCham) cb.push(m.chuaCham + ' vụ việc chưa có điểm');
  var thieuPhieu = 0, thieuTl = 0;
  (list || []).forEach(function (v) {
    var l = gtLoai(v.loai), fs = files[v.maSo] || [];
    if (!l) return;
    if (l.cham && !fs.some(function (f) { return f.loaiTep === 'PHIEU'; })) thieuPhieu++;
    if ((l.cham || l.daCo) && !fs.some(function (f) { return f.loaiTep !== 'PHIEU'; })) thieuTl++;
  });
  if (thieuPhieu) cb.push(thieuPhieu + ' vụ việc thiếu phiếu chấm điểm đã ký');
  if (thieuTl) cb.push(thieuTl + ' vụ việc chưa có tài liệu kiểm chứng');
  var dv = files.DON_VI || [];
  if (!dv.some(function (f) { return f.loaiTep === 'BAOCAO'; })) cb.push('Thiếu báo cáo đã ký');
  return cb;
}

if (typeof module !== 'undefined') {
  module.exports = {
    gtNgay: gtNgay, gtSoNoiDung: gtSoNoiDung, GT_RS: GT_RS, gtRs: gtRs, gtCleanRaSoat: gtCleanRaSoat, gtApRaSoat: gtApRaSoat, gtXepLoaiTheoTyLe: gtXepLoaiTheoTyLe, gtMau02: gtMau02, gtCanhBao: gtCanhBao,
    GT_NAM: GT_NAM, GT_FILE_MB: GT_FILE_MB, GT_LOAI: GT_LOAI, GT_NGUON: GT_NGUON, GT_TEP_VU_VIEC: GT_TEP_VU_VIEC, GT_TEP_NHAN: GT_TEP_NHAN, GT_TEP_DON_VI: GT_TEP_DON_VI,
    GT_MAU03_DONG: GT_MAU03_DONG, GT_BO_TIEU_CHI: GT_BO_TIEU_CHI, gtLoai: gtLoai, gtNum: gtNum, gtMaSo: gtMaSo, gtTenTep: gtTenTep, gtSttTep: gtSttTep, gtKhongDau: gtKhongDau,
    gtKetQua: gtKetQua, gtCleanVuViec: gtCleanVuViec, gtMau03: gtMau03, gtTyLe: gtTyLe, gtXepLoai: gtXepLoai, gtXepLoaiCaNhan: gtXepLoaiCaNhan,
    gtKhongPhaiDanhGia: gtKhongPhaiDanhGia, gtSo2: gtSo2, gtCleanKeKhai: gtCleanKeKhai
  };
}
