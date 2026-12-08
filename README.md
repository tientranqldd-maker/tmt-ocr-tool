# TMT OCR TOOL PRO — V3.0.0

Công cụ OCR tiếng Việt xử lý tại trình duyệt: PDF văn bản, PDF scan chữ in, ảnh PNG/JPEG/WebP. Không gửi nội dung tài liệu lên API, không cần D1, Apps Script hay dịch vụ AI trả phí. Tài liệu và kết quả chỉ ở bộ nhớ của trình duyệt; có tùy chọn lưu kết quả trong IndexedDB và nút xóa cache. Không dùng thiết bị dùng chung nếu chứa hồ sơ hạn chế truy cập. Không đưa hồ sơ thật lên GitHub.

## Chức năng
- Chọn nhiều file, OCR từng trang hoặc tự nhận biết lớp text đủ dài (heuristic; dùng OCR toàn bộ khi PDF chứa ảnh lẫn chữ).
- PDF.js, Tesseract.js mô hình vie/eng, tiền xử lý grayscale/contrast; DPI 200/300/400, giới hạn 16 triệu pixel mỗi trang.
- QR đơn trên từng trang nếu phát hiện được, không tự mở URL. Không bảo đảm phát hiện nhiều QR.
- Xem trang gốc và văn bản bên cạnh, chọn trang, tải TXT/JSON từng file hoặc JSON gộp, tọa độ chữ và điểm OCR (không phải xác suất chính xác).
- SHA-256 + phiên bản/cấu hình để đọc lại phần lỗi hoặc chưa đọc; cache cục bộ tùy chọn, không lưu file gốc. Dừng sau trang hiện tại. Log không chứa nội dung tài liệu.
- Mỗi file tối đa 100 MB; ảnh bị giới hạn kích thước để giảm tải. Trang quá mờ, chữ viết tay, bảng phức tạp và chữ ký phải kiểm tra bằng tay. PRO hỗ trợ xuất TSV theo tọa độ gần đúng, chưa tự nhận dạng cấu trúc bảng theo ô hoặc tạo PDF searchable; tọa độ chữ là đầu vào cho module tiếp theo. Chưa có lưu Drive tự động và chưa tích hợp các app khác.

## Build/triển khai
Node 22, `npm install`, `npm run check`, `npm run build`. Build sao chép thư viện, WASM và dữ liệu ngôn ngữ từ npm vào `dist/vendor`. Không tải CDN khi nhận dạng. Chạy HTTP localhost hoặc HTTPS; ví dụ `python -m http.server 8000 --directory dist`. Không mở `index.html` bằng file://.

### Cloudflare Workers + Static Assets (Worker hiện có: `tmt-ocr-tool`)

- GitHub: `tientranqldd-maker/tmt-ocr-tool`, nhánh `main`, Public theo lựa chọn của chủ sở hữu. Không tạo repository hoặc Worker mới.
- Settings > Build: root `/`; production branch `main`; preview builds tắt; build command `npm run check && npm run build`; deploy command `npx wrangler deploy`. Node 22 (`NODE_VERSION=22` nếu cần). Cloudflare cài dependencies theo `package.json`; nếu log cho thấy chưa cài, dùng `npm install && npm run check && npm run build`.
- `config.json` là cấu hình duy nhất; `wrangler.json` là file được sinh bằng `npm run config`, kiểm tra đồng nhất trong `npm run check`. Static assets ở `dist/`, không cần Worker JS riêng; `_headers` giữ CSP same-origin.
- Không D1, R2, KV, Cron, Apps Script, token nhúng hoặc API trả phí. Không dùng Drive ở V1. OCR dùng CPU trên thiết bị người dùng.
- Sau build, xác nhận deploy thành công trong Deployments, mở Visit, thử PDF text và PDF scan đã được phép xử lý, kiểm tra log và export. Không coi kiểm thử logic là nghiệm thu OCR. Xem STATUS.md để biết trạng thái deploy và kiểm thử từng phiên bản.

## Kiểm thử thực tế cần hoàn thành
Dùng tài liệu được phép xử lý, không commit dữ liệu: PDF có text, PDF scan nhiều trang, ảnh nghiêng, QR, hỗn hợp, dừng/tiếp tục, cache, lỗi trang, mobile. Đối chiếu từng trang, đo thời gian, CER/WER, độ chính xác ngày giờ và mã quan trọng. Kiểm thử hồi quy với nguồn gốc bất biến. Cần xác minh runtime thư viện và CSP trên Chrome sau build.

Xem STATUS.md để phân biệt code đã có và phần chưa nghiệm thu.

## Chức năng PRO
- Chế độ PRO mặc định: phục hồi glyph liền kề dựa trên khoảng cách; kiểm tra lớp chữ lỗi và tự chuyển OCR ảnh khi cần. OCR ảnh có thể chạy thêm một lượt tiền xử lý đen trắng Otsu hoặc tăng tương phản; chọn kết quả theo điểm và dấu hiệu lỗi, không bảo đảm chính xác tuyệt đối.
- Chọn trang, xoay, thu phóng, OCR lại riêng trang; lần lỗi giữ kết quả cũ. Hiệu chỉnh thủ công và bấm Lưu bản hiệu chỉnh; JSON giữ text gốc và editedText riêng; TXT/Word/sao chép dùng văn bản hiệu chỉnh đã lưu. Tìm nội dung trên mọi tài liệu đã đọc. Cache được tách theo phiên bản để tránh dùng kết quả chất lượng cũ.
- Word `.docx` là văn bản có phân trang, Times New Roman, có đánh dấu trang chưa đọc; không phải bản sao bố cục PDF. TSV dựng hàng và khoảng cách cột theo tọa độ, không khẳng định là bảng biểu chính xác; các ô có dạng công thức được thêm dấu nháy an toàn khi mở bảng tính.
- Không thêm hạ tầng, thư viện hoặc dịch vụ trả phí. Kiểm tra chất lượng nghiệp vụ bằng tài liệu được phép xử lý; xem STATUS.md về giới hạn đã xác minh.

## V3.0.0 — nhận dạng và kiểm tra chất lượng
- Chế độ PRO mặc định vẫn sử dụng PDF.js/Tesseract; chọn PaddleOCR AI hoặc Đối chiếu nhiều bộ đọc khi cần. PaddleOCR dùng PP-OCRv6 Small (SDK tùy chọn), WASM CPU. Build có thể bỏ qua Paddle nếu không tải/đóng gói được tài nguyên; ứng dụng ghi trạng thái unavailable, dùng Tesseract dự phòng. Không thay đổi build/deploy command hiện có.
- Build tải mô hình ONNX công khai và đóng gói tài nguyên cùng origin, kiểm tra mỗi file không quá 25 MiB. Không tải tài liệu người dùng lên máy chủ. Xem trạng thái PaddleOCR ngay dưới bộ chọn cấu hình và log từng trang để xác nhận phương thức thực tế.
- Chỉnh nghiêng tự động chỉ áp dụng khi ước lượng có đủ căn cứ. Mở Đối chiếu bộ đọc và đo độ chính xác, xem và chọn kết quả nguồn khác, nhập văn bản chuẩn đã kiểm tra từ bản gốc, đo CER/WER rồi xuất báo cáo số liệu JSON. CER/WER chuẩn hóa NFC và khoảng trắng, giữ dấu, chữ hoa/thường và chuỗi số; điểm confidence và mức khác biệt giữa bộ đọc không phải độ chính xác thật. Văn bản chuẩn chỉ ở textarea của trang hiện hành, không xuất ra báo cáo đo hoặc log.
- Tái sử dụng phiên OCR khi đọc liên tiếp, giải phóng sau 90 giây idle. Log có thời gian từng pha, phương thức thực tế và lỗi nguồn bổ sung. Chưa nghiệm thu runtime PaddleOCR, chưa có benchmark tài liệu thật V3; xem STATUS.md. Chưa có cấu trúc bảng/Excel theo ô, searchable PDF, GPU, hay xác minh chữ viết tay.
