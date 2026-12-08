# Tình trạng V1.0.1 — 08/12/2026

- Đã chuẩn bị code V1.0.0 cho Cloudflare Workers + Static Assets, giữ nguyên chức năng OCR hiện có.
- Thêm config.json, sinh wrangler.json, khóa nhánh triển khai theo cấu hình dashboard main, kiểm tra giới hạn asset 25 MiB/file và 20.000 file, Node 22, lệnh deploy, hướng dẫn và kiểm thử cấu hình.
- Worker tmt-ocr-tool đã được người dùng tạo; ảnh dashboard cho thấy build thất bại. Chưa đọc log chi tiết Cloudflare.
- GitHub đích: tientranqldd-maker/tmt-ocr-tool, main; lần kiểm tra trước khi khởi tạo repo Public và trống, có quyền ghi. Chủ sở hữu chọn giữ Public; đã khởi tạo main. Chỉ đưa mã nguồn công cụ không chứa hồ sơ, bí mật hoặc cấu hình nội bộ lên repo. Không tạo repo/Worker khác, không tự đổi quyền hiển thị.
- npm registry không truy cập được (EAI_AGAIN); chưa cài dependencies, chưa tạo package-lock hoặc build thực với thư viện WASM, chưa kiểm thử OCR trình duyệt/PDF thực, chưa deploy. Wrangler chọn dải 4.x tương thích, cần xác minh phiên bản thực tế khi cài.
- Kiểm thử logic chạy lại ngày 08/12/2026: 7/7 đạt. Chưa triển khai cấu trúc bảng, chữ viết tay, searchable PDF, Drive cache hoặc chuẩn hóa nghiệp vụ. Không dùng hạ tầng trả phí.

## Cập nhật kiểm tra thực tế — 08/12/2026

- Commit ứng dụng `3bd4235a9ef2ed2126846628d5ed574cde2d29d0` đã được đưa lên main. Build đầu tiên cài đủ dependencies nhưng cấu hình Build command = None, bỏ qua tạo dist. Người dùng đã điều chỉnh cấu hình; giao diện V1.0.1 sau đó đã chạy trên Worker chính thức, có kết quả đọc tài liệu thực tế.
- Bằng chứng từ ảnh giao diện và log người dùng cung cấp: 1 tài liệu, 4/4 trang có trạng thái ok, 0 lỗi thực thi, tổng 21.617 ms. Thời gian từng trang: 948, 791, 18532, 1157 ms. Trang 1 xác nhận dùng lớp văn bản PDF; log chưa ghi method từng trang nên chưa kết luận trang nào chạy OCR ảnh.
- Phát hiện lớp văn bản PDF có lỗi khoảng trắng xen giữa ký tự; cần đánh giá chất lượng nhận dạng, không đồng nhất trạng thái ok với độ chính xác. Chưa đo CER/WER hoặc đối chiếu toàn bộ kết quả với bản gốc. Cần so sánh chế độ tự động và OCR toàn bộ trên cùng tài liệu; nâng cấp kiểm tra chất lượng text layer, phục hồi từ/dòng theo tọa độ, log method/phase và hỗ trợ OCR lại từng trang. Giữ nguyên chức năng đang chạy; chưa sửa code trong lượt ghi nhận này.
- Không lưu tên tài liệu, nội dung, ảnh nguồn hay thông tin nghiệp vụ lên repo Public. Chỉ ghi số liệu kỹ thuật tổng hợp. Vẫn chưa xác minh toàn bộ chức năng cache, QR, xuất file, PDF scan thuần ảnh hoặc bảng biểu phức tạp.

## PRO V2.0.0 — 08/12/2026

- Nâng cấp trực tiếp repository và Worker hiện có; không thay đổi cấu hình Cloudflare, không thêm dependency, dịch vụ AI, backend, D1, R2, Cron hay API trả phí.
- Phục hồi lớp chữ PDF dựa vào tọa độ glyph; đánh giá dấu hiệu tách ký tự, ký tự lỗi và mật độ chữ trước khi chọn PDF text hoặc OCR. PRO thử thêm tiền xử lý thay thế nếu kết quả đầu có điểm thấp, giữ kết quả tốt hơn theo heuristic. Không tự sửa chính tả hoặc suy đoán dữ liệu.
- OCR lại trang đang chọn với xoay 0/90/180/270 độ; giữ kết quả trước nếu lần đọc lại lỗi hoặc trắng bất thường. Phóng to trang; hiệu chỉnh văn bản có lưu riêng chữ nhận dạng gốc; tìm kiếm trên các trang đã đọc; xuất DOCX văn bản, TXT, JSON và TSV bố cục gần đúng theo tọa độ. TSV bảo vệ ô có dạng công thức. Không coi TSV là bảng đã được xác minh.
- Nhật ký có phương thức PDF text/OCR, thời lượng, điểm nhận dạng, số lượt và mã đánh giá chất lượng. Cache phiên bản mới tách cache V1; không xóa dữ liệu V1. Không lưu nội dung hồ sơ thật vào repo Public.
- Kiểm tra cục bộ ngày 08/12/2026: npm run check thành công, 15/15 test logic đạt; DOCX kiểm tra CRC ZIP và XML hợp lệ. Kiểm thử Chromium bị chặn truy cập localhost (ERR_BLOCKED_BY_ADMINISTRATOR), chưa xác minh luồng giao diện/OCR thực tế trên PRO. Chưa build với dependencies hoặc xác nhận deploy PRO. Không suy diễn độ chính xác OCR từ test logic.
- Chưa triển khai tự nhận dạng bảng theo ô phức tạp, searchable PDF giữ bố cục gốc, tự deskew góc nhỏ, chữ viết tay, Drive hoặc chuẩn hóa nghiệp vụ. Xuất DOCX chỉ văn bản có phân trang, không tái tạo bảng/bố cục gốc. Cần đối chiếu OCR trên PDF thật trước nghiệm thu.

## PRO V2.0.0 — kiểm tra thực tế lần 1, 08/12/2026

- Log người dùng lúc 19:45–19:47 (UTC+7), version 2.0.0, xác nhận phiên bản PRO đã thực thi trên thiết bị. Hai bản log được dán giống hệt nhau; chỉ tính một bản, gồm 8 sự kiện: 5 read-page ok và 3 read-document done, không lỗi. 2 mã tài liệu, 3 trang phân biệt, 5 lượt đọc trang; tổng thời gian 3 lượt tài liệu 41.997 ms, không tính khoảng nghỉ giữa lượt.
- Tài liệu 1: 1 trang PDF text 3.682 ms; tổng 4.046 ms. Tài liệu 2 lần đầu: PDF text 2.016 ms, OCR 6.748 ms (89 điểm), tổng 9.083 ms. Tài liệu 2 đọc lại: OCR 22.639 ms (91 điểm) và 5.889 ms (89 điểm), tổng 28.868 ms. Đọc kết hợp giảm 68,5% thời gian so với OCR toàn bộ trong mẫu này (3,18 lần nhanh hơn theo tỷ lệ thời gian); không suy rộng sang mọi tài liệu.
- Ba lượt OCR đều dùng một lần nhận dạng, điểm trung bình 89,67/100, quality reasons rỗng. Điểm confidence không phải tỷ lệ chữ đúng. Chưa có bản gốc và văn bản xuất để đo CER/WER, xác minh lỗi tách ký tự đã hết hay độ chính xác tên, mã và số liệu. Chưa có bằng chứng về OCR bổ sung, OCR lại riêng trang, xuất Word/TSV, cache, QR hoặc lô nhiều file.
- Rà code hiện hành: OCRSession tạo mới mỗi lần bấm đọc và đóng worker sau lượt; trong lượt tái sử dụng worker cùng ngôn ngữ. Chi phí khởi tạo có thể góp phần vào trang OCR đầu chậm; chưa có thời gian tách riêng từng pha để chứng minh. Đề xuất đo init, render, preprocess, recognize, QR, cache riêng; cân nhắc giữ worker khi app mở và không hoạt động quá lâu, giải phóng khi đổi ngôn ngữ hoặc lỗi. Chưa sửa code hoặc tăng phiên bản; ưu tiên nghiệm thu chất lượng trên tài liệu được phép xử lý.
- Chỉ lưu số liệu kỹ thuật tổng hợp, không lưu nội dung/tên hồ sơ thật, không tạo hạ tầng mới.
