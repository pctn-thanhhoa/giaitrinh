/**
 * Bộ tiêu chí đánh giá hiệu quả thực hiện trách nhiệm giải trình (Quyết định số 968/QĐ-TTCP ngày 21/10/2026):
 * TC - Mẫu TT-03 (cơ quan, tổ chức, đơn vị); CN - Mẫu TT-01 (cá nhân). Dùng chung cho máy chủ, trình duyệt, kiểm thử.
 * Tệp do tools/tao-tieu-chi.js sinh ra từ biểu mẫu trong bộ Hướng dẫn, không sửa tay.
 * Mỗi dòng: ma, ten, toiDa; dòng có cachTinh là tiêu chí chấm điểm, dòng không có là tiêu chí cha (điểm = tổng tiêu chí con).
 */
var GT_TIEU_CHI = {
 "TC": [
  {
   "ma": "A",
   "ten": "TÍNH ĐẦY ĐỦ, CHÍNH XÁC, KỊP THỜI CỦA VIỆC THỰC HIỆN GIẢI TRÌNH",
   "toiDa": 30
  },
  {
   "ma": "A.1",
   "ten": "Giải trình đầy đủ căn cứ pháp lý, đúng thẩm quyền, nội dung, phương thức thực hiện, mục đích, lý do, trách nhiệm của cơ quan, tổ chức, đơn vị, cá nhân có liên quan trong ban hành quyết định, thực hiện hành vi",
   "toiDa": 15
  },
  {
   "ma": "A.1.1",
   "ten": "Giải trình đầy đủ căn cứ pháp lý của việc ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "(Số căn cứ pháp lý được nêu đầy đủ, phù hợp / Tổng số căn cứ pháp lý phải nêu) x 2.",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; hồ sơ nhiệm vụ, công vụ."
  },
  {
   "ma": "A.1.2",
   "ten": "Giải trình rõ, đúng về thẩm quyền ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "- Giải trình rõ và đúng về thẩm quyền: được tính 2 điểm;\n- Trong nội dung giải trình còn có điểm chưa rõ hoặc chưa đúng về thẩm quyền: được tính 1 điểm;\n- Không rõ hoặc không đúng về thẩm quyền: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản quy định chức năng, nhiệm vụ, quyền hạn; văn bản phân công, phân cấp hoặc ủy quyền có liên quan."
  },
  {
   "ma": "A.1.3",
   "ten": "Giải trình đúng phương thức thực hiện, trình tự, thủ tục ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "- Nêu và chứng minh đúng phương thức thực hiện: được tính 1 điểm;\n- Giải trình rõ, đúng trình tự, thủ tục ban hành quyết định, hành vi: được tính 1 điểm;\n- Nêu đúng phương thức thực hiện nhưng chứng minh còn chưa rõ: được tính 0,5 điểm;\n- Trong nội dung giải trình còn có điểm chưa rõ hoặc chưa đúng về trình tự, thủ tục ban hành quyết định, hành vi: được tính 0,5 điểm;\n- Giải thích không rõ, không đúng hoặc giải thích không phù hợp về phương thức thực hiện; giải trình không rõ, không đúng trình tự, thủ tục ban hành quyết định, hành vi: được tính 0 điểm.\n(Lưu ý: Đối với vụ việc, yêu cầu giải trình được tiếp nhận trước ngày 01/7/2026, nội dung về phương thức thực hiện của tiêu chí A.1.3 được tính điểm tối đa (1 điểm))",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; quy trình, phương thức thực hiện nhiệm vụ, công vụ; quy định về trình tự, thủ tục thực hiện nhiệm vụ, công vụ được giải trình; hồ sơ chứng minh phương thức thực tế đã thực hiện; hồ sơ chứng minh bước đã thực hiện."
  },
  {
   "ma": "A.1.4",
   "ten": "Giải trình rõ, đúng mục đích, lý do của việc ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "- Nêu rõ, đúng mục đích: được tính 1 điểm;\n- Nêu rõ, đúng lý do: được tính 1 điểm;\n- Nội dung chung chung hoặc không phù hợp đối với từng thành phần: được tính 0 điểm.\n(Lưu ý: Đối với vụ việc, yêu cầu giải trình được tiếp nhận trước ngày 01/7/2026, tiêu chí A.1.4 được tính điểm tối đa (2 điểm))",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản giao nhiệm vụ xác định mục đích, lý do thực hiện; hồ sơ, tài liệu thực hiện."
  },
  {
   "ma": "A.1.5",
   "ten": "Giải trình rõ, đúng trách nhiệm của cơ quan, tổ chức, đơn vị, cá nhân có liên quan trong ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "(Số nội dung trách nhiệm được giải trình đầy đủ, đúng chủ thể / Tổng số nội dung trách nhiệm phải giải trình) x 2.\nTrường hợp không có trách nhiệm của cơ quan, tổ chức, đơn vị, cá nhân có liên quan trong ban hành quyết định, hành vi: được tính 2 điểm.\n(Lưu ý: Đối với vụ việc, yêu cầu giải trình được tiếp nhận trước ngày 01/7/2026, tiêu chí A.1.5 được tính điểm tối đa (2 điểm))",
   "taiLieu": "Văn bản yêu cầu giải trình; văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản quy định chức năng, nhiệm vụ, quyền hạn; quy chế làm việc, văn bản phân công, phân cấp hoặc ủy quyền."
  },
  {
   "ma": "A.1.6",
   "ten": "Giải trình đầy đủ nội dung yêu cầu phải giải trình",
   "toiDa": 5,
   "cachTinh": "(Số vấn đề được giải trình đầy đủ, đúng yêu cầu / Tổng số vấn đề phải giải trình) x 5.",
   "taiLieu": "Văn bản yêu cầu giải trình; văn bản giải trình và tài liệu kèm theo; biên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "A.2",
   "ten": "Thông tin, tài liệu, dữ liệu, số liệu giải trình chính xác, phù hợp với quy định pháp luật, thống nhất với hồ sơ nhiệm vụ, công vụ",
   "toiDa": 7,
   "cachTinh": "- Không có sai sót về thông tin, tài liệu, dữ liệu, số liệu trong giải trình: được tính 7 điểm.\n- Có sai sót về thông tin, tài liệu, dữ liệu hoặc số liệu trong giải trình nhưng không làm thay đổi bản chất vấn đề và đã đính chính: được tính 4 điểm.\n- Có sai sót về thông tin, tài liệu, dữ liệu hoặc số liệu trong giải trình làm thay đổi bản chất vấn đề: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; hồ sơ nhiệm vụ, công vụ; tài liệu, dữ liệu nguồn; kết quả kiểm tra, đối chiếu hoặc xác nhận số liệu (nếu có); văn bản đính chính (nếu có).\nNguồn dữ liệu cần có đủ căn cứ pháp luật và đúng thẩm quyền."
  },
  {
   "ma": "A.3",
   "ten": "Giải trình kịp thời, đúng hạn theo quy định",
   "toiDa": 8,
   "cachTinh": "- Trường hợp giải trình bằng văn bản:\nHoàn thành trước hoặc đúng thời hạn: được tính 8 điểm;\nĐược gia hạn, tạm đình chỉ đúng thẩm quyền, có nêu rõ lý do và hoàn thành theo thời gian được gia hạn: được tính 8 điểm;\nQuá thời hạn và không thuộc các trường hợp nêu trên: được tính 0 điểm.\n- Trường hợp giải trình trực tiếp:\nGiải trình xong trong buổi làm việc trực tiếp đầu tiên, không phát sinh buổi làm việc tiếp theo: được tính 8 điểm;\nGiải trình trong buổi làm việc trực tiếp đầu tiên, phát sinh buổi làm việc từ thứ hai và giải trình xong trong buổi thứ hai: được tính 4 điểm;\nPhát sinh buổi làm việc từ thứ ba trở đi: được tính 0 điểm.\nLưu ý: Không tính buổi làm việc phát sinh thêm do người yêu cầu giải trình đề nghị bổ sung nội dung giải trình hoặc chưa cung cấp đủ thông tin theo yêu cầu của người giải trình.",
   "taiLieu": "- Trường hợp giải trình bằng văn bản: Sổ/dữ liệu theo dõi yêu cầu giải trình; văn bản yêu cầu; văn bản giải trình; văn bản báo cáo lý do gia hạn/tạm đình chỉ và thời hạn hoàn thành; thông báo gia hạn/quyết định tạm đình chỉ việc giải trình của cấp có thẩm quyền (nếu có).\nBiên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "B",
   "ten": "MỨC ĐỘ TUÂN THỦ TRÌNH TỰ, THỦ TỤC GIẢI TRÌNH",
   "toiDa": 20
  },
  {
   "ma": "B.1",
   "ten": "Tiếp nhận và thông báo tiếp nhận đúng hạn yêu cầu giải trình",
   "toiDa": 4,
   "cachTinh": "- Trường hợp giải trình bằng văn bản:\nYêu cầu giải trình được tiếp nhận, thông báo tiếp nhận đúng hạn theo quy định: được tính 4 điểm.\nYêu cầu giải trình được thông báo tiếp nhận không đúng hạn theo quy định: được tính 2 điểm.\nKhông có thông báo tiếp nhận: được tính 0 điểm.\n- Trường hợp giải trình trực tiếp: có văn bản ghi nhận yêu cầu theo quy định được tính 4 điểm. Không có văn bản ghi nhận yêu cầu theo quy định được tính 0 điểm.",
   "taiLieu": "Sổ/dữ liệu tiếp nhận yêu cầu giải trình; phiếu chuyển, phân loại, văn bản giao nhiệm vụ giải trình; văn bản thông báo tiếp nhận yêu cầu giải trình.\nBiên bản làm việc, văn bản ghi nhận yêu cầu trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "B.2-TC",
   "ten": "Phân công đúng thẩm quyền đơn vị, cá nhân chủ trì, phối hợp; kiểm tra, đôn đốc việc thực hiện giải trình",
   "toiDa": 3
  },
  {
   "ma": "B.2.1-TC",
   "ten": "Phân công đúng thẩm quyền đơn vị, cá nhân chủ trì, phối hợp",
   "toiDa": 1.5,
   "cachTinh": "- Có phân công rõ, đúng thẩm quyền đơn vị, cá nhân chủ trì, phối hợp: được tính 1,5 điểm. Trường hợp đơn vị, cá nhân trực tiếp thực hiện giải trình và không phát sinh yêu cầu phối hợp: được tính 1,5 điểm.\n- Không phân công rõ, đúng thẩm quyền đơn vị, cá nhân chủ trì, phối hợp trong khi nhiệm vụ cần phối hợp thực hiện: được tính 0 điểm.",
   "taiLieu": "Văn bản giao nhiệm vụ giải trình, phiếu chuyển, bút phê hoặc dữ liệu điện tử thể hiện phân công; quy chế làm việc; văn bản quy định thẩm quyền liên quan.\nBiên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "B.2.2-TC",
   "ten": "Kiểm tra, đôn đốc việc thực hiện giải trình",
   "toiDa": 1.5,
   "cachTinh": "- Có kiểm tra, đôn đốc: được tính 1,5 điểm.\n- Có kiểm tra, đôn đốc nhưng không kịp thời: được tính 1 điểm.\n- Không kiểm tra, đôn đốc: được tính 0 điểm.",
   "taiLieu": "Văn bản giao nhiệm vụ giải trình, phiếu chuyển, bút phê hoặc dữ liệu điện tử thể hiện phân công; quy chế làm việc; văn bản quy định thẩm quyền liên quan.\nBiên bản làm việc trong trường hợp giải trình trực tiếp.\nVăn bản đôn đốc, thông báo nhắc nhở, lịch kiểm tra, văn bản kết quả kiểm tra hoặc văn bản phê bình do chậm trễ."
  },
  {
   "ma": "B.3",
   "ten": "Thực hiện đúng hình thức và các bước: thu thập, xác minh thông tin có liên quan; làm việc trực tiếp khi cần thiết; tạm đình chỉ, đình chỉ việc giải trình (nếu có)",
   "toiDa": 5,
   "cachTinh": "- Thực hiện đúng hình thức và các bước: được tính 5 điểm.\n- Thực hiện thiếu một bước hoặc một nội dung bắt buộc: được tính 2,5 điểm.\n- Thực hiện không đúng hình thức và hai bước bắt buộc trở lên: được tính 0 điểm.",
   "taiLieu": "Văn bản thể hiện việc thu thập, xác minh thông tin có liên quan; biên bản làm việc trực tiếp; các phiếu trình/báo cáo đề xuất về tạm đình chỉ, đình chỉ (nếu có); văn bản của cấp có thẩm quyền về tạm đình chỉ, đình chỉ (nếu có)."
  },
  {
   "ma": "B.4",
   "ten": "Báo cáo người đứng đầu cơ quan, tổ chức, đơn vị về việc thực hiện giải trình",
   "toiDa": 3,
   "cachTinh": "- Có báo cáo người đứng đầu và nội dung báo cáo được chấp thuận ngay hoặc sau lần yêu cầu bổ sung, làm rõ thứ nhất: được tính 3 điểm.\n- Có báo cáo nhưng vẫn tiếp tục được yêu cầu bổ sung, làm rõ từ lần thứ hai trở đi: được tính 1 điểm.\n- Không báo cáo người đứng đầu về kết quả thực hiện giải trình: được tính 0 điểm.",
   "taiLieu": "Báo cáo, phiếu trình, văn bản điện tử hoặc tài liệu khác thể hiện việc báo cáo người đứng đầu về việc thực hiện giải trình, nội dung giải trình; hồ sơ giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản hoặc ý kiến yêu cầu báo cáo, làm rõ thêm của người đứng đầu (nếu có)."
  },
  {
   "ma": "B.5",
   "ten": "Ban hành, gửi văn bản giải trình đến người yêu cầu giải trình theo quy định",
   "toiDa": 5,
   "cachTinh": "- Trường hợp giải trình bằng văn bản:\nVăn bản giải trình được ban hành và gửi đến người yêu cầu giải trình đúng quy định: được tính 5 điểm.\nVăn bản giải trình đã ban hành nhưng gửi đến người yêu cầu giải trình chậm muộn: được tính 2 điểm.\nVăn bản giải trình đã ban hành nhưng không gửi đến người yêu cầu giải trình theo quy định: được tính 0 điểm.\nKhông ban hành văn bản giải trình: được tính 0 điểm.\n- Trường hợp giải trình trực tiếp:\nCó lập biên bản làm việc trực tiếp đúng hình thức, đủ nội dung theo quy định: được tính 5 điểm.\nKhông lập biên bản làm việc trực tiếp: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản hoặc tài liệu khác thể hiện việc gửi văn bản giải trình theo quy định; văn bản hoặc ý kiến phản hồi của cơ quan, tổ chức, cá nhân có yêu cầu giải trình (nếu có)."
  },
  {
   "ma": "C",
   "ten": "MỨC ĐỘ CÔNG KHAI, MINH BẠCH TRONG GIẢI TRÌNH",
   "toiDa": 15
  },
  {
   "ma": "C.1",
   "ten": "Cung cấp đầy đủ thông tin, tài liệu, dữ liệu có liên quan cho cơ quan, tổ chức, cá nhân có yêu cầu giải trình theo quy định của pháp luật",
   "toiDa": 10,
   "cachTinh": "(Số thông tin, tài liệu, dữ liệu có liên quan đã cung cấp đầy đủ, đúng quy định / Tổng số thông tin, tài liệu, dữ liệu có liên quan phải cung cấp theo quy định) x 10.\nTrường hợp việc cung cấp thông tin, tài liệu, dữ liệu vi phạm quy định pháp luật về bảo vệ bí mật nhà nước: được tính 0 điểm.\nTrường hợp không phải cung cấp thông tin, tài liệu, dữ liệu liên quan theo quy định pháp luật hoặc không có thông tin, tài liệu, dữ liệu liên quan phải cung cấp theo quy định pháp luật, tính điểm tối đa (10 điểm).",
   "taiLieu": "Văn bản cung cấp thông tin, tài liệu, dữ liệu; tài liệu chứng minh thời điểm, phạm vi, hình thức và đối tượng được cung cấp thông tin, tài liệu, dữ liệu.\nBiên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "C.2",
   "ten": "Cung cấp kết quả giải trình theo quy định của pháp luật",
   "toiDa": 5,
   "cachTinh": "- Kết quả giải trình được cung cấp đúng đối tượng có thẩm quyền, hình thức và thời hạn theo quy định: được tính 5 điểm.\n- Kết quả giải trình được cung cấp đáp ứng hai trong ba yêu cầu nêu trên: được tính 3 điểm.\n- Kết quả giải trình được cung cấp đáp ứng một trong ba yêu cầu nêu trên: được tính 1 điểm.\n- Kết quả giải trình được cung cấp không đáp ứng yêu cầu nào nêu trên: được tính 0 điểm.\n- Việc cung cấp kết quả giải trình vi phạm quy định pháp luật về bảo vệ bí mật nhà nước: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình; tài liệu chứng minh đối tượng, hình thức và thời điểm cung cấp kết quả giải trình theo quy định của pháp luật.\nBiên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "D",
   "ten": "MỨC ĐỘ ĐÁP ỨNG YÊU CẦU CỦA CƠ QUAN, TỔ CHỨC, CÁ NHÂN CÓ YÊU CẦU GIẢI TRÌNH",
   "toiDa": 25
  },
  {
   "ma": "D.1",
   "ten": "Phản hồi, giải thích có căn cứ hoặc tiếp thu nội dung có căn cứ đối với ý kiến của cơ quan, tổ chức, cá nhân có yêu cầu giải trình trong quá trình giải trình",
   "toiDa": 8,
   "cachTinh": "- Phản hồi, giải thích có căn cứ hoặc tiếp thu nội dung có căn cứ: được tính 8 điểm.\n- Phản hồi, giải thích nhưng không rõ hết căn cứ: được tính 4 điểm.\n- Không phản hồi, giải thích hoặc phản hồi, giải thích không có căn cứ hoặc không tiếp thu ý kiến có căn cứ: được tính 0 điểm.\nLưu ý: Trường hợp cơ quan, tổ chức, cá nhân có yêu cầu giải trình không có ý kiến trong quá trình giải trình: được tính điểm tối đa (8 điểm).",
   "taiLieu": "Văn bản/tài liệu minh chứng sự phản hồi, giải thích hoặc tiếp thu ý kiến có căn cứ; biên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "D.2",
   "ten": "Văn bản giải trình/biên bản làm việc giải trình trực tiếp rõ ràng, dễ hiểu, làm rõ vấn đề trọng tâm thuộc yêu cầu giải trình",
   "toiDa": 8,
   "cachTinh": "- Văn bản giải trình/biên bản làm việc giải trình trực tiếp rõ ràng, dễ hiểu, làm rõ vấn đề trọng tâm thuộc yêu cầu giải trình: được tính 8 điểm.\n- Văn bản giải trình/biên bản làm việc giải trình trực tiếp còn có điểm chưa rõ ràng, chưa dễ hiểu, chưa rõ vấn đề trọng tâm thuộc yêu cầu giải trình: được tính 4 điểm.\n- Văn bản giải trình/biên bản làm việc giải trình trực tiếp không rõ ràng, dễ hiểu, không làm rõ vấn đề trọng tâm thuộc yêu cầu giải trình: được tính 0 điểm.",
   "taiLieu": "Văn bản yêu cầu giải trình; văn bản giải trình và các tài liệu minh chứng kèm theo; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản hoặc ý kiến phản hồi của cơ quan, tổ chức, cá nhân có yêu cầu giải trình (nếu có)."
  },
  {
   "ma": "D.3",
   "ten": "Cơ quan, tổ chức, cá nhân đã thực hiện giải trình và không có yêu cầu giải trình lại, không phát sinh phản ánh, khiếu nại, tố cáo sau giải trình hoặc có phát sinh nhưng không có căn cứ để xem xét giải quyết, có phát sinh nhưng đã được giải quyết và kết luận không có vi phạm",
   "toiDa": 9,
   "cachTinh": "- Đã thực hiện xong việc giải trình và không có yêu cầu giải trình lại, không phát sinh phản ánh, khiếu nại, tố cáo sau giải trình: được tính 9 điểm.\n- Đã thực hiện xong việc giải trình và có yêu cầu giải trình lại hoặc phát sinh phản ánh, khiếu nại, tố cáo sau giải trình nhưng không có căn cứ để xem xét, giải quyết: được tính 9 điểm.\n- Đã thực hiện xong việc giải trình nhưng có yêu cầu giải trình lại hoặc phát sinh phản ánh, khiếu nại, tố cáo được cơ quan có thẩm quyền thụ lý giải quyết liên quan đến việc giải trình:\n+ trường hợp kết luận không có vi phạm: được tính 9 điểm.\n+ trường hợp kết luận có vi phạm: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình và các tài liệu minh chứng kèm theo; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản yêu cầu giải trình lại (nếu có); văn bản hoặc ý kiến phản hồi của cơ quan, tổ chức, cá nhân có yêu cầu giải trình (nếu có); văn bản phản ánh, đơn khiếu nại hoặc tố cáo phát sinh (nếu có); văn bản về việc phản ánh, khiếu nại, tố cáo không có căn cứ giải quyết; văn bản thụ lý giải quyết khiếu nại, tố cáo phát sinh của cơ quan có thẩm quyền (nếu có); văn bản thông báo kết quả giải quyết phản ánh; quyết định giải quyết khiếu nại; kết luận nội dung tố cáo (nếu có)."
  },
  {
   "ma": "Đ",
   "ten": "VIỆC XỬ LÝ VI PHẠM TRONG THỰC HIỆN TRÁCH NHIỆM GIẢI TRÌNH",
   "toiDa": 10
  },
  {
   "ma": "Đ.1",
   "ten": "Xử lý hoặc kiến nghị cấp có thẩm quyền xử lý đầy đủ, đúng quy định của pháp luật đối với các hành vi vi phạm về trách nhiệm giải trình",
   "toiDa": 7,
   "cachTinh": "(Số hành vi vi phạm đã được xác định, đến hạn xử lý được xử lý hoặc kiến nghị đầy đủ, đúng thẩm quyền / Tổng số hành vi vi phạm đã được xác định, đến hạn phải xử lý hoặc kiến nghị) x 7.\nLưu ý: Trường hợp không có vi phạm, thiếu sót trong thực hiện trách nhiệm giải trình thì tiêu chí này được tính 7 điểm.",
   "taiLieu": "Văn bản, hồ sơ xác định hành vi vi phạm; danh mục từng hành vi thuộc trách nhiệm xử lý hoặc kiến nghị của tổ chức, ghi rõ chủ thể vi phạm; quyết định xử lý hoặc văn bản kiến nghị xử lý kèm tài liệu chứng minh."
  },
  {
   "ma": "Đ.2",
   "ten": "Chỉ đạo thực hiện khắc phục hậu quả",
   "toiDa": 3,
   "cachTinh": "- Có chỉ đạo khắc phục hậu quả: được tính 3 điểm;\n- Có chỉ đạo khắc phục hậu quả nhưng chậm muộn: được tính 1,5 điểm.\n- Không chỉ đạo khắc phục hậu quả: được tính 0 điểm.\nLưu ý: Trường hợp không có vi phạm, thiếu sót, hậu quả trong thực hiện trách nhiệm giải trình thì tiêu chí này được tính 3 điểm.",
   "taiLieu": "Văn bản, hồ sơ xác định trách nhiệm cần xử lý và hậu quả cần khắc phục; văn bản chỉ đạo, quyết định, thông báo kết luận hoặc ý kiến chỉ đạo được ghi nhận hợp lệ của người có thẩm quyền."
  }
 ],
 "CN": [
  {
   "ma": "A",
   "ten": "TÍNH ĐẦY ĐỦ, CHÍNH XÁC, KỊP THỜI CỦA VIỆC THỰC HIỆN GIẢI TRÌNH",
   "toiDa": 30
  },
  {
   "ma": "A.1",
   "ten": "Giải trình đầy đủ căn cứ pháp lý, đúng thẩm quyền, nội dung, phương thức thực hiện, mục đích, lý do, trách nhiệm của cơ quan, tổ chức, đơn vị, cá nhân có liên quan trong ban hành quyết định, thực hiện hành vi",
   "toiDa": 15
  },
  {
   "ma": "A.1.1",
   "ten": "Giải trình đầy đủ căn cứ pháp lý của việc ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "(Số căn cứ pháp lý được nêu đầy đủ, phù hợp / Tổng số căn cứ pháp lý phải nêu) x 2.",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; hồ sơ nhiệm vụ, công vụ."
  },
  {
   "ma": "A.1.2",
   "ten": "Giải trình rõ, đúng về thẩm quyền ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "- Giải trình rõ và đúng về thẩm quyền: được tính 2 điểm;\n- Trong nội dung giải trình còn có điểm chưa rõ hoặc chưa đúng về thẩm quyền: được tính 1 điểm;\n- Không rõ hoặc không đúng về thẩm quyền: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản quy định chức năng, nhiệm vụ, quyền hạn; văn bản phân công, phân cấp hoặc ủy quyền có liên quan."
  },
  {
   "ma": "A.1.3",
   "ten": "Giải trình đúng phương thức thực hiện, trình tự, thủ tục ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "- Nêu và chứng minh đúng phương thức thực hiện: được tính 1 điểm;\n- Giải trình rõ, đúng trình tự, thủ tục ban hành quyết định, hành vi: được tính 1 điểm;\n- Nêu đúng phương thức thực hiện nhưng chứng minh còn chưa rõ: được tính 0,5 điểm;\n- Trong nội dung giải trình còn có điểm chưa rõ hoặc chưa đúng về trình tự, thủ tục ban hành quyết định, hành vi: được tính 0,5 điểm;\n- Giải thích không rõ, không đúng hoặc giải thích không phù hợp về phương thức thực hiện; giải trình không rõ, không đúng trình tự, thủ tục ban hành quyết định, hành vi: được tính 0 điểm.\n(Lưu ý: Đối với vụ việc, yêu cầu giải trình được tiếp nhận trước ngày 01/7/2026, nội dung về phương thức thực hiện của tiêu chí A.1.3 được tính điểm tối đa (1 điểm))",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; quy trình, phương thức thực hiện nhiệm vụ, công vụ; quy định về trình tự, thủ tục thực hiện nhiệm vụ, công vụ được giải trình; hồ sơ chứng minh phương thức thực tế đã thực hiện; hồ sơ chứng minh bước đã thực hiện."
  },
  {
   "ma": "A.1.4",
   "ten": "Giải trình rõ, đúng mục đích, lý do của việc ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "- Nêu rõ, đúng mục đích: được tính 1 điểm;\n- Nêu rõ, đúng lý do: được tính 1 điểm;\n- Nội dung chung chung hoặc không phù hợp đối với từng thành phần: được tính 0 điểm.\n(Lưu ý: Đối với vụ việc, yêu cầu giải trình được tiếp nhận trước ngày 01/7/2026, tiêu chí A.1.4 được tính điểm tối đa (2 điểm))",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản giao nhiệm vụ xác định mục đích, lý do thực hiện; hồ sơ, tài liệu thực hiện."
  },
  {
   "ma": "A.1.5",
   "ten": "Giải trình rõ, đúng trách nhiệm của cơ quan, tổ chức, đơn vị, cá nhân có liên quan trong ban hành quyết định, hành vi",
   "toiDa": 2,
   "cachTinh": "(Số nội dung trách nhiệm được giải trình đầy đủ, đúng chủ thể / Tổng số nội dung trách nhiệm phải giải trình) x 2.\nTrường hợp không có trách nhiệm của cơ quan, tổ chức, đơn vị, cá nhân có liên quan trong ban hành quyết định, hành vi: được tính 2 điểm.\n(Lưu ý: Đối với vụ việc, yêu cầu giải trình được tiếp nhận trước ngày 01/7/2026, tiêu chí A.1.5 được tính điểm tối đa (2 điểm))",
   "taiLieu": "Văn bản yêu cầu giải trình; văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản quy định chức năng, nhiệm vụ, quyền hạn; quy chế làm việc, văn bản phân công, phân cấp hoặc ủy quyền."
  },
  {
   "ma": "A.1.6",
   "ten": "Giải trình đầy đủ nội dung yêu cầu phải giải trình",
   "toiDa": 5,
   "cachTinh": "(Số vấn đề được giải trình đầy đủ, đúng yêu cầu / Tổng số vấn đề phải giải trình) x 5.",
   "taiLieu": "Văn bản yêu cầu giải trình; văn bản giải trình và tài liệu kèm theo; biên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "A.2",
   "ten": "Thông tin, tài liệu, dữ liệu, số liệu giải trình chính xác, phù hợp với quy định pháp luật, thống nhất với hồ sơ nhiệm vụ, công vụ",
   "toiDa": 7,
   "cachTinh": "- Không có sai sót về thông tin, tài liệu, dữ liệu, số liệu trong giải trình: được tính 7 điểm.\n- Có sai sót về thông tin, tài liệu, dữ liệu hoặc số liệu trong giải trình nhưng không làm thay đổi bản chất vấn đề và đã đính chính: được tính 4 điểm.\n- Có sai sót về thông tin, tài liệu, dữ liệu hoặc số liệu trong giải trình làm thay đổi bản chất vấn đề: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; hồ sơ nhiệm vụ, công vụ; tài liệu, dữ liệu nguồn; kết quả kiểm tra, đối chiếu hoặc xác nhận số liệu (nếu có); văn bản đính chính (nếu có).\nNguồn dữ liệu cần có đủ căn cứ pháp luật và đúng thẩm quyền."
  },
  {
   "ma": "A.3",
   "ten": "Giải trình kịp thời, đúng hạn theo quy định",
   "toiDa": 8,
   "cachTinh": "- Trường hợp giải trình bằng văn bản:\nHoàn thành trước hoặc đúng thời hạn: được tính 8 điểm;\nĐược gia hạn, tạm đình chỉ đúng thẩm quyền, có nêu rõ lý do và hoàn thành theo thời gian được gia hạn: được tính 8 điểm;\nQuá thời hạn và không thuộc các trường hợp nêu trên: được tính 0 điểm.\n- Trường hợp giải trình trực tiếp:\nGiải trình xong trong buổi làm việc trực tiếp đầu tiên, không phát sinh buổi làm việc tiếp theo: được tính 8 điểm;\nGiải trình trong buổi làm việc trực tiếp đầu tiên, phát sinh buổi làm việc từ thứ hai và giải trình xong trong buổi thứ hai: được tính 4 điểm;\nPhát sinh buổi làm việc từ thứ ba trở đi: được tính 0 điểm.\nLưu ý: Không tính buổi làm việc phát sinh thêm do người yêu cầu giải trình đề nghị bổ sung nội dung giải trình hoặc chưa cung cấp đủ thông tin theo yêu cầu của người giải trình.",
   "taiLieu": "- Trường hợp giải trình bằng văn bản: Sổ/dữ liệu theo dõi yêu cầu giải trình; văn bản yêu cầu; văn bản giải trình; văn bản báo cáo lý do gia hạn/tạm đình chỉ và thời hạn hoàn thành; thông báo gia hạn/quyết định tạm đình chỉ việc giải trình của cấp có thẩm quyền (nếu có).\nBiên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "B",
   "ten": "MỨC ĐỘ TUÂN THỦ TRÌNH TỰ, THỦ TỤC GIẢI TRÌNH",
   "toiDa": 20
  },
  {
   "ma": "B.1",
   "ten": "Tiếp nhận và thông báo tiếp nhận đúng hạn yêu cầu giải trình",
   "toiDa": 4,
   "cachTinh": "- Trường hợp giải trình bằng văn bản:\nYêu cầu giải trình được tiếp nhận, thông báo tiếp nhận đúng hạn theo quy định: được tính 4 điểm.\nYêu cầu giải trình được thông báo tiếp nhận không đúng hạn theo quy định: được tính 2 điểm.\nKhông có thông báo tiếp nhận: được tính 0 điểm.\n- Trường hợp giải trình trực tiếp: có văn bản ghi nhận yêu cầu theo quy định được tính 4 điểm. Không có văn bản ghi nhận yêu cầu theo quy định được tính 0 điểm.",
   "taiLieu": "Sổ/dữ liệu tiếp nhận yêu cầu giải trình; phiếu chuyển, phân loại, văn bản giao nhiệm vụ giải trình; văn bản thông báo tiếp nhận yêu cầu giải trình.\nBiên bản làm việc, văn bản ghi nhận yêu cầu trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "B.2-CN",
   "ten": "Thực hiện giải trình theo đúng thẩm quyền, đúng phân công",
   "toiDa": 3,
   "cachTinh": "- Thực hiện giải trình đúng thẩm quyền, đúng vai trò được phân công (chủ trì/phối hợp): được tính 3 điểm.\n- Thực hiện giải trình đúng thẩm quyền nhưng thiếu sự phối hợp giữa người được giao chủ trì và người được giao phối hợp (trường hợp phát sinh yêu cầu phối hợp): được tính 1,5 điểm.\n- Không thực hiện giải trình đúng thẩm quyền, đúng vai trò được phân công (chủ trì hoặc phối hợp): được tính 0 điểm.",
   "taiLieu": "Văn bản giao nhiệm vụ giải trình, phiếu chuyển, bút phê hoặc dữ liệu điện tử thể hiện phân công; quy chế làm việc; văn bản quy định thẩm quyền liên quan.\nBiên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "B.3",
   "ten": "Thực hiện đúng hình thức và các bước: thu thập, xác minh thông tin có liên quan; làm việc trực tiếp khi cần thiết; tạm đình chỉ, đình chỉ việc giải trình (nếu có)",
   "toiDa": 5,
   "cachTinh": "- Thực hiện đúng hình thức và các bước: được tính 5 điểm.\n- Thực hiện thiếu một bước hoặc một nội dung bắt buộc: được tính 2,5 điểm.\n- Thực hiện không đúng hình thức và hai bước bắt buộc trở lên: được tính 0 điểm.",
   "taiLieu": "Văn bản thể hiện việc thu thập, xác minh thông tin có liên quan; biên bản làm việc trực tiếp; các phiếu trình/báo cáo đề xuất về tạm đình chỉ, đình chỉ (nếu có); văn bản của cấp có thẩm quyền về tạm đình chỉ, đình chỉ (nếu có)."
  },
  {
   "ma": "B.4",
   "ten": "Báo cáo người đứng đầu cơ quan, tổ chức, đơn vị về việc thực hiện giải trình",
   "toiDa": 3,
   "cachTinh": "- Có báo cáo người đứng đầu và nội dung báo cáo được chấp thuận ngay hoặc sau lần yêu cầu bổ sung, làm rõ thứ nhất: được tính 3 điểm.\n- Có báo cáo nhưng vẫn tiếp tục được yêu cầu bổ sung, làm rõ từ lần thứ hai trở đi: được tính 1 điểm.\n- Không báo cáo người đứng đầu về kết quả thực hiện giải trình: được tính 0 điểm.",
   "taiLieu": "Báo cáo, phiếu trình, văn bản điện tử hoặc tài liệu khác thể hiện việc báo cáo người đứng đầu về việc thực hiện giải trình, nội dung giải trình; hồ sơ giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản hoặc ý kiến yêu cầu báo cáo, làm rõ thêm của người đứng đầu (nếu có)."
  },
  {
   "ma": "B.5",
   "ten": "Ban hành, gửi văn bản giải trình đến người yêu cầu giải trình theo quy định",
   "toiDa": 5,
   "cachTinh": "- Trường hợp giải trình bằng văn bản:\nVăn bản giải trình được ban hành và gửi đến người yêu cầu giải trình đúng quy định: được tính 5 điểm.\nVăn bản giải trình đã ban hành nhưng gửi đến người yêu cầu giải trình chậm muộn: được tính 2 điểm.\nVăn bản giải trình đã ban hành nhưng không gửi đến người yêu cầu giải trình theo quy định: được tính 0 điểm.\nKhông ban hành văn bản giải trình: được tính 0 điểm.\n- Trường hợp giải trình trực tiếp:\nCó lập biên bản làm việc trực tiếp đúng hình thức, đủ nội dung theo quy định: được tính 5 điểm.\nKhông lập biên bản làm việc trực tiếp: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản hoặc tài liệu khác thể hiện việc gửi văn bản giải trình theo quy định; văn bản hoặc ý kiến phản hồi của cơ quan, tổ chức, cá nhân có yêu cầu giải trình (nếu có)."
  },
  {
   "ma": "C",
   "ten": "MỨC ĐỘ CÔNG KHAI, MINH BẠCH TRONG GIẢI TRÌNH",
   "toiDa": 15
  },
  {
   "ma": "C.1",
   "ten": "Cung cấp đầy đủ thông tin, tài liệu, dữ liệu có liên quan cho cơ quan, tổ chức, cá nhân có yêu cầu giải trình theo quy định của pháp luật",
   "toiDa": 10,
   "cachTinh": "(Số thông tin, tài liệu, dữ liệu có liên quan đã cung cấp đầy đủ, đúng quy định / Tổng số thông tin, tài liệu, dữ liệu có liên quan phải cung cấp theo quy định) x 10.\nTrường hợp việc cung cấp thông tin, tài liệu, dữ liệu vi phạm quy định pháp luật về bảo vệ bí mật nhà nước: được tính 0 điểm.\nTrường hợp không phải cung cấp thông tin, tài liệu, dữ liệu liên quan theo quy định pháp luật hoặc không có thông tin, tài liệu, dữ liệu liên quan phải cung cấp theo quy định pháp luật, tính điểm tối đa (10 điểm).",
   "taiLieu": "Văn bản cung cấp thông tin, tài liệu, dữ liệu; tài liệu chứng minh thời điểm, phạm vi, hình thức và đối tượng được cung cấp thông tin, tài liệu, dữ liệu.\nBiên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "C.2",
   "ten": "Cung cấp kết quả giải trình theo quy định của pháp luật",
   "toiDa": 5,
   "cachTinh": "- Kết quả giải trình được cung cấp đúng đối tượng có thẩm quyền, hình thức và thời hạn theo quy định: được tính 5 điểm.\n- Kết quả giải trình được cung cấp đáp ứng hai trong ba yêu cầu nêu trên: được tính 3 điểm.\n- Kết quả giải trình được cung cấp đáp ứng một trong ba yêu cầu nêu trên: được tính 1 điểm.\n- Kết quả giải trình được cung cấp không đáp ứng yêu cầu nào nêu trên: được tính 0 điểm.\n- Việc cung cấp kết quả giải trình vi phạm quy định pháp luật về bảo vệ bí mật nhà nước: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình; tài liệu chứng minh đối tượng, hình thức và thời điểm cung cấp kết quả giải trình theo quy định của pháp luật.\nBiên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "D",
   "ten": "MỨC ĐỘ ĐÁP ỨNG YÊU CẦU CỦA CƠ QUAN, TỔ CHỨC, CÁ NHÂN CÓ YÊU CẦU GIẢI TRÌNH",
   "toiDa": 25
  },
  {
   "ma": "D.1",
   "ten": "Phản hồi, giải thích có căn cứ hoặc tiếp thu nội dung có căn cứ đối với ý kiến của cơ quan, tổ chức, cá nhân có yêu cầu giải trình trong quá trình giải trình",
   "toiDa": 8,
   "cachTinh": "- Phản hồi, giải thích có căn cứ hoặc tiếp thu nội dung có căn cứ: được tính 8 điểm.\n- Phản hồi, giải thích nhưng không rõ hết căn cứ: được tính 4 điểm.\n- Không phản hồi, giải thích hoặc phản hồi, giải thích không có căn cứ hoặc không tiếp thu ý kiến có căn cứ: được tính 0 điểm.\nLưu ý: Trường hợp cơ quan, tổ chức, cá nhân có yêu cầu giải trình không có ý kiến trong quá trình giải trình: được tính điểm tối đa (8 điểm).",
   "taiLieu": "Văn bản/tài liệu minh chứng sự phản hồi, giải thích hoặc tiếp thu ý kiến có căn cứ; biên bản làm việc trong trường hợp giải trình trực tiếp."
  },
  {
   "ma": "D.2",
   "ten": "Văn bản giải trình/biên bản làm việc giải trình trực tiếp rõ ràng, dễ hiểu, làm rõ vấn đề trọng tâm thuộc yêu cầu giải trình",
   "toiDa": 8,
   "cachTinh": "- Văn bản giải trình/biên bản làm việc giải trình trực tiếp rõ ràng, dễ hiểu, làm rõ vấn đề trọng tâm thuộc yêu cầu giải trình: được tính 8 điểm.\n- Văn bản giải trình/biên bản làm việc giải trình trực tiếp còn có điểm chưa rõ ràng, chưa dễ hiểu, chưa rõ vấn đề trọng tâm thuộc yêu cầu giải trình: được tính 4 điểm.\n- Văn bản giải trình/biên bản làm việc giải trình trực tiếp không rõ ràng, dễ hiểu, không làm rõ vấn đề trọng tâm thuộc yêu cầu giải trình: được tính 0 điểm.",
   "taiLieu": "Văn bản yêu cầu giải trình; văn bản giải trình và các tài liệu minh chứng kèm theo; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản hoặc ý kiến phản hồi của cơ quan, tổ chức, cá nhân có yêu cầu giải trình (nếu có)."
  },
  {
   "ma": "D.3",
   "ten": "Cơ quan, tổ chức, cá nhân đã thực hiện giải trình và không có yêu cầu giải trình lại, không phát sinh phản ánh, khiếu nại, tố cáo sau giải trình hoặc có phát sinh nhưng không có căn cứ để xem xét giải quyết, có phát sinh nhưng đã được giải quyết và kết luận không có vi phạm",
   "toiDa": 9,
   "cachTinh": "- Đã thực hiện xong việc giải trình và không có yêu cầu giải trình lại, không phát sinh phản ánh, khiếu nại, tố cáo sau giải trình: được tính 9 điểm.\n- Đã thực hiện xong việc giải trình và có yêu cầu giải trình lại hoặc phát sinh phản ánh, khiếu nại, tố cáo sau giải trình nhưng không có căn cứ để xem xét, giải quyết: được tính 9 điểm.\n- Đã thực hiện xong việc giải trình nhưng có yêu cầu giải trình lại hoặc phát sinh phản ánh, khiếu nại, tố cáo được cơ quan có thẩm quyền thụ lý giải quyết liên quan đến việc giải trình:\n+ trường hợp kết luận không có vi phạm: được tính 9 điểm.\n+ trường hợp kết luận có vi phạm: được tính 0 điểm.",
   "taiLieu": "Văn bản giải trình và các tài liệu minh chứng kèm theo; biên bản làm việc trong trường hợp giải trình trực tiếp; văn bản yêu cầu giải trình lại (nếu có); văn bản hoặc ý kiến phản hồi của cơ quan, tổ chức, cá nhân có yêu cầu giải trình (nếu có); văn bản phản ánh, đơn khiếu nại hoặc tố cáo phát sinh (nếu có); văn bản về việc phản ánh, khiếu nại, tố cáo không có căn cứ giải quyết; văn bản thụ lý giải quyết khiếu nại, tố cáo phát sinh của cơ quan có thẩm quyền (nếu có); văn bản thông báo kết quả giải quyết phản ánh; quyết định giải quyết khiếu nại; kết luận nội dung tố cáo (nếu có)."
  },
  {
   "ma": "E",
   "ten": "VIỆC XỬ LÝ VI PHẠM TRONG THỰC HIỆN TRÁCH NHIỆM GIẢI TRÌNH",
   "toiDa": 10
  },
  {
   "ma": "E.1",
   "ten": "Tự phát hiện, báo cáo kịp thời dấu hiệu vi phạm, thiếu sót trong thực hiện giải trình",
   "toiDa": 6,
   "cachTinh": "- Tự phát hiện, báo cáo rõ ràng, trung thực, kịp thời dấu hiệu vi phạm, thiếu sót trong phạm vi được giao; không che giấu thông tin, không cung cấp thông tin sai lệch: được tính 6 điểm;\n- Không kịp thời báo cáo dấu hiệu vi phạm, thiếu sót: được tính 0 điểm.\nLưu ý: Trường hợp không có vi phạm, thiếu sót trong thực hiện trách nhiệm giải trình thì tiêu chí này được tính 6 điểm.",
   "taiLieu": "Báo cáo của cá nhân về dấu hiệu vi phạm, thiếu sót do cá nhân tự phát hiện kèm tài liệu xác nhận việc trình người có thẩm quyền; văn bản, tài liệu liên quan."
  },
  {
   "ma": "E.2",
   "ten": "Chủ động kiến nghị biện pháp xử lý và thực hiện cam kết, việc khắc phục hậu quả, chỉ đạo của cấp có thẩm quyền sau giải trình",
   "toiDa": 4,
   "cachTinh": "- Chủ động đề xuất, kiến nghị cấp có thẩm quyền biện pháp xử lý đối với các hành vi vi phạm, thiếu sót về trách nhiệm giải trình: được tính 2 điểm.\n- Chủ động thực hiện cam kết, việc khắc phục hậu quả, chỉ đạo có thẩm quyền: được tính 2 điểm.\n- Không chủ động đề xuất, kiến nghị cấp có thẩm quyền biện pháp xử lý nhưng có chủ động thực hiện việc khắc phục hậu quả theo chỉ đạo của cấp có thẩm quyền: được tính 2 điểm.\n- Chủ động đề xuất, kiến nghị cấp có thẩm quyền biện pháp xử lý nhưng không chủ động thực hiện việc khắc phục hậu quả theo chỉ đạo của cấp có thẩm quyền: được tính 2 điểm.\n- Không chủ động đề xuất, kiến nghị cấp có thẩm quyền biện pháp xử lý, không chủ động thực hiện cam kết, việc khắc phục hậu quả, chỉ đạo của cấp có thẩm quyền: được tính 0 điểm.\nLưu ý: Trường hợp không có vi phạm, thiếu sót, hậu quả trong thực hiện trách nhiệm giải trình thì tiêu chí này được tính 4 điểm.",
   "taiLieu": "Văn bản đề xuất hoặc dự thảo văn bản chỉ đạo do cá nhân tham mưu, kèm tài liệu xác nhận việc trình người có thẩm quyền; bản cam kết hoặc văn bản xác định nội dung, thời hạn phải khắc phục; hồ sơ chứng minh kết quả thực hiện."
  }
 ]
};

/** Nhóm tiêu chí của Bộ tiêu chí do bộ, ngành ban hành (Mẫu số 06, 07 Công văn số 3910/TTCP-C.IV): chỉ nhập điểm theo nhóm. */
var GT_NHOM_KHAC = [
  { ma: 'A', ten: 'Tính đầy đủ, chính xác, kịp thời của việc thực hiện giải trình', toiDa: 30 },
  { ma: 'B', ten: 'Mức độ tuân thủ trình tự, thủ tục giải trình', toiDa: 20 },
  { ma: 'C', ten: 'Mức độ công khai, minh bạch trong giải trình', toiDa: 15 },
  { ma: 'D', ten: 'Mức độ đáp ứng yêu cầu của cơ quan, tổ chức, cá nhân có yêu cầu giải trình', toiDa: 25 },
  { ma: 'E', ten: 'Việc xử lý vi phạm trong thực hiện trách nhiệm giải trình', toiDa: 10 }
];

var GT_HINH_THUC = ['Trực tiếp', 'Văn bản giấy', 'Văn bản điện tử', 'Kết hợp các hình thức'];

/** Kiểu phiếu của vụ việc: 'TC' (Phần I - cơ quan, đơn vị) hoặc 'CN' (Phần II - cá nhân). */
function gtKieuPhieu(v) { return v && v.phan === 'II' ? 'CN' : 'TC'; }

function gtTron2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

/** Các tiêu chí chấm điểm (không gồm tiêu chí cha). */
function gtTieuChiLa(kieu) { return GT_TIEU_CHI[kieu].filter(function (t) { return t.cachTinh; }); }

/** Điểm của một dòng: tiêu chí chấm điểm lấy trực tiếp; tiêu chí cha = tổng tiêu chí con. Chưa đủ điểm con -> null. */
function gtDiemDong(kieu, t, cham) {
  cham = cham || {};
  if (t.cachTinh) return typeof cham[t.ma] === 'number' ? cham[t.ma] : null;
  var tien = t.ma.replace(/-(TC|CN)$/, '') + '.', s = 0, du = true;
  gtTieuChiLa(kieu).forEach(function (c) {
    if (c.ma.indexOf(tien) !== 0) return;
    if (typeof cham[c.ma] === 'number') s += cham[c.ma]; else du = false;
  });
  return du ? gtTron2(s) : null;
}

/**
 * Kiểm tra, chuẩn hóa điểm từng tiêu chí của một phiếu. Trả về { cham: {ma: điểm}, diem: tổng điểm, thieu: [mã chưa chấm] }.
 * Điểm ngoài khoảng 0..điểm tối đa thì ném lỗi.
 */
function gtCleanCham(kieu, cham) {
  cham = cham || {};
  var out = {}, thieu = [], tong = 0;
  gtTieuChiLa(kieu).forEach(function (t) {
    var v = cham[t.ma];
    if (v === undefined || v === null || String(v).trim() === '') { thieu.push(t.ma); return; }
    var d = gtNum(v);
    if (isNaN(d) || d < 0 || d > t.toiDa) throw new Error('điểm tiêu chí ' + t.ma + ' phải là số từ 0 đến ' + String(t.toiDa).replace('.', ',') + '.');
    out[t.ma] = gtTron2(d); tong += out[t.ma];
  });
  return { cham: out, diem: gtTron2(tong), thieu: thieu };
}

/** Điểm theo nhóm A-E của Bộ tiêu chí do bộ, ngành ban hành. */
function gtCleanChamNhom(cham) {
  cham = cham || {};
  var out = {}, thieu = [], tong = 0;
  GT_NHOM_KHAC.forEach(function (t) {
    var v = cham[t.ma];
    if (v === undefined || v === null || String(v).trim() === '') { thieu.push(t.ma); return; }
    var d = gtNum(v);
    if (isNaN(d) || d < 0 || d > t.toiDa) throw new Error('điểm nhóm ' + t.ma + ' phải là số từ 0 đến ' + t.toiDa + '.');
    out[t.ma] = gtTron2(d); tong += out[t.ma];
  });
  return { cham: out, diem: gtTron2(tong), thieu: thieu };
}

if (typeof module !== 'undefined') {
  module.exports = { GT_TIEU_CHI: GT_TIEU_CHI, GT_NHOM_KHAC: GT_NHOM_KHAC, GT_HINH_THUC: GT_HINH_THUC, gtKieuPhieu: gtKieuPhieu, gtTron2: gtTron2,
    gtTieuChiLa: gtTieuChiLa, gtDiemDong: gtDiemDong, gtCleanCham: gtCleanCham, gtCleanChamNhom: gtCleanChamNhom };
}
