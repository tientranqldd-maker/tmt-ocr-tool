# TMT OCR TOOL — V1.0.1

Công cụ OCR tiếng Việt xử lý tại trình duyệt: PDF văn bản, PDF scan chữ in, ảnh PNG/JPEG/WebP. Không gửi nội dung tài liệu lên API, không cần D1, Apps Script hay dịch vụ AI trả phí. Tài liệu và kết quả chỉ ở bộ nhớ của trình duyệt; có tùy chọn lưu kết quả trong IndexedDB và nút xóa cache. Không dùng thiết bị dùng chung nếu chứa hồ sơ hạn chế truy cập. Không đưa hồ sơ thật lên GitHub.

## Chức năng
- Chọn nhiều file, OCR từng trang hoặc tự nhận biết lớp text đủ dài (heuristic; dùng OCR toàn bộ khi PDF chứa ảnh lẫn chữ).
- PDF.js, Tesseract.js mô hình vie/eng, tiền xử lý grayscale/contrast; DPI 200/300/400, giới hạn 16 triệu pixel mỗi trang.
- QR đơn trên từng trang nếu phát hiện được, không tự mở URL. Không bảo đảm phát hiện nhiều QR.
- Xem trang gốc và văn bản bên cạnh, chọn trang, tải TXT/JSON từng file hoặc JSON gộp, tọa độ chữ và điểm OCR (không phải xác suất chính xác).
- SHA-256 + phiên bản/cấu hình để đọc lại phần lỗi hoặc chưa đọc; cache cục bộ tùy chọn, không lưu file gốc. Dừng sau trang hiện tại. Log không chứa nội dung tài liệu.
- Mỗi file tối đa 100 MB; ảnh bị giới hạn kích thước để giảm tải. Trang quá mờ, chữ viết tay, bảng phức tạp và chữ ký phải kiểm tra bằng tay. V1 chưa tự nhận dạng cấu trúc bảng hoặc tạo PDF searchable; tọa độ chữ là đầu vào cho module tiếp theo. Chưa có lưu Drive tự động và chưa tích hợp các app khác.

## Build/triển khai
Node 22, `npm install`, `npm run check`, `npm run build`. Build sao chép thư viện, WASM và dữ liệu ngôn ngữ từ npm vào `dist/vendor`. Không tải CDN khi nhận dạng. Chạy HTTP localhost hoặc HTTPS; ví dụ `python -m http.server 8000 --directory dist`. Không mở `index.html` bằng file://.

### Cloudflare Workers + Static Assets (Worker hiện có: `tmt-ocr-tool`)

- GitHub: `tientranqldd-maker/tmt-ocr-tool`, nhánh `main`, Public theo lựa chọn của chủ sở hữu. Không tạo repository hoặc Worker mới.
- Settings > Build: root `/`; production branch `main`; preview builds tắt; build command `npm run check && npm run build`; deploy command `npx wrangler deploy`. Node 22 (`NODE_VERSION=22` nếu cần). Cloudflare cài dependencies theo `package.json`; nếu log cho thấy chưa cài, dùng `npm install && npm run check && npm run build`.
- `config.json` là cấu hình duy nhất; `wrangler.json` là file được sinh bằng `npm run config`, kiểm tra đồng nhất trong `npm run check`. Static assets ở `dist/`, không cần Worker JS riêng; `_headers` giữ CSP same-origin.
- Không D1, R2, KV, Cron, Apps Script, token nhúng hoặc API trả phí. Không dùng Drive ở V1. OCR dùng CPU trên thiết bị người dùng.
- Sau build, xác nhận deploy thành công trong Deployments, mở Visit, thử PDF text và PDF scan đã được phép xử lý, kiểm tra log và export. Không coi kiểm thử logic là nghiệm thu OCR. Chưa deploy từ phiên làm việc này.

## Kiểm thử thực tế cần hoàn thành
Dùng tài liệu được phép xử lý, không commit dữ liệu: PDF có text, PDF scan nhiều trang, ảnh nghiêng, QR, hỗn hợp, dừng/tiếp tục, cache, lỗi trang, mobile. Đối chiếu từng trang, đo thời gian, CER/WER, độ chính xác ngày giờ và mã quan trọng. Kiểm thử hồi quy với nguồn gốc bất biến. Cần xác minh runtime thư viện và CSP trên Chrome sau build.

Xem STATUS.md để phân biệt code đã có và phần chưa nghiệm thu.
