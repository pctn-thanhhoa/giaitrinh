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

/** Bộ tiêu chí áp dụng cho vụ việc (Mục IV Hướng dẫn của Thanh tra tỉnh). */
var GT_BO_TIEU_CHI = [
  { k: '968', t: 'Quyết định số 968/QĐ-TTCP', moTa: 'Vụ việc thuộc lĩnh vực thanh tra, tiếp công dân, giải quyết khiếu nại, tố cáo, phòng, chống tham nhũng, tiêu cực' },
  { k: 'KHAC', t: 'Bộ tiêu chí của bộ, ngành quản lý lĩnh vực', moTa: 'Vụ việc thuộc ngành, lĩnh vực khác: áp dụng Bộ tiêu chí do bộ, cơ quan ngang bộ quản lý ngành, lĩnh vực đó ban hành' },
  { k: 'CHUA', t: 'Bộ, ngành chưa ban hành Bộ tiêu chí', moTa: 'Không chấm điểm, không tự vận dụng Bộ tiêu chí khác; ghi rõ tại ô Ghi chú để Thanh tra tỉnh hướng dẫn' }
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
  if (l.cham && v.boTieuChi === 'CHUA') return '';
  if (gtBlank(v.diem)) return '';
  var d = gtNum(v.diem);
  if (isNaN(d)) return '';
  return d >= 50 ? 'Đạt' : 'Không đạt';
}

/**
 * Kiểm tra, chuẩn hóa danh mục vụ việc do trình duyệt gửi lên. Ném lỗi tiếng Việt nếu không hợp lệ.
 * Mỗi vụ việc: { id, stt, phan: 'I'|'II', ten, chuThe, noiCongTac, loai, boTieuChi: '968'|'KHAC'|'CHUA', tenBoTieuChi, diem, vbDanhGia, ghiChu,
 *   nguoiYeuCau, thoiGianGT, hinhThuc, cham: {mã tiêu chí: điểm} (Bộ tiêu chí 968), chamNhom: {A..E: điểm} (Bộ tiêu chí của bộ, ngành) }
 * Dùng các hàm của gas/03_TieuChi.js.
 */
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
    var l = gtLoai(r.loai);
    if (!l) throw new Error(n + 'chưa chọn loại vụ việc.');
    o.loai = l.v;
    o.ghiChu = s('ghiChu', 1000);
    if (l.lyDo && !o.ghiChu) throw new Error(n + 'vụ việc loại (' + l.v + ') phải ghi rõ lý do tại ô Ghi chú.');
    if (l.tinh) {
      o.boTieuChi = GT_BO_TIEU_CHI.some(function (b) { return b.k === r.boTieuChi; }) ? r.boTieuChi : '';
      if (!o.boTieuChi) throw new Error(n + 'chưa chọn Bộ tiêu chí áp dụng.');
      if (o.boTieuChi === 'CHUA') {
        if (!l.cham) throw new Error(n + 'vụ việc loại (' + l.v + ') chọn Bộ tiêu chí theo quyết định, hành vi phải giải trình; trường hợp "bộ, ngành chưa ban hành Bộ tiêu chí" chỉ áp dụng cho vụ việc loại (2), (4), (7).');
        if (!o.ghiChu) throw new Error(n + 'bộ, ngành chưa ban hành Bộ tiêu chí: ghi rõ lĩnh vực của vụ việc, bộ quản lý lĩnh vực tại ô Ghi chú.');
      }
      if (o.boTieuChi === 'KHAC') {
        o.tenBoTieuChi = s('tenBoTieuChi', 300);
        if (!o.tenBoTieuChi) throw new Error(n + 'chưa ghi tên, số, ngày văn bản ban hành Bộ tiêu chí của bộ, ngành.');
      }
    }
    if (l.daCo) {
      o.vbDanhGia = s('vbDanhGia', 300);
      if (!o.vbDanhGia) throw new Error(n + 'vụ việc loại (3) phải ghi số, ngày văn bản kết quả đánh giá theo yêu cầu.');
    }
    if (l.cham && o.boTieuChi !== 'CHUA') {
      // Cách chấm điểm: bắt buộc chấm từng tiêu chí trên trang; tổng điểm do hệ thống cộng, không nhận tổng điểm gõ tay.
      var c;
      try {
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
 * Số liệu Mẫu số 03 từ danh mục vụ việc. chuaCham: số vụ việc được đánh giá nhưng chưa có kết quả;
 * choHuongDan: trong đó số vụ việc mà bộ, ngành chưa ban hành Bộ tiêu chí (chờ hướng dẫn của Thanh tra tỉnh).
 */
function gtMau03(list) {
  var n = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 }, dat = 0, khongDat = 0, cho = 0;
  (list || []).forEach(function (v) {
    var l = gtLoai(v.loai);
    if (!l) return;
    n[v.loai]++;
    if (l.cham && v.boTieuChi === 'CHUA') cho++;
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
  m.choHuongDan = cho;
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

if (typeof module !== 'undefined') {
  module.exports = {
    GT_NAM: GT_NAM, GT_FILE_MB: GT_FILE_MB, GT_LOAI: GT_LOAI, GT_NGUON: GT_NGUON, GT_TEP_VU_VIEC: GT_TEP_VU_VIEC, GT_TEP_NHAN: GT_TEP_NHAN, GT_TEP_DON_VI: GT_TEP_DON_VI,
    GT_MAU03_DONG: GT_MAU03_DONG, GT_BO_TIEU_CHI: GT_BO_TIEU_CHI, gtLoai: gtLoai, gtNum: gtNum, gtMaSo: gtMaSo, gtTenTep: gtTenTep, gtSttTep: gtSttTep, gtKhongDau: gtKhongDau,
    gtKetQua: gtKetQua, gtCleanVuViec: gtCleanVuViec, gtMau03: gtMau03, gtTyLe: gtTyLe, gtXepLoai: gtXepLoai, gtXepLoaiCaNhan: gtXepLoaiCaNhan,
    gtKhongPhaiDanhGia: gtKhongPhaiDanhGia, gtSo2: gtSo2, gtCleanKeKhai: gtCleanKeKhai
  };
}
