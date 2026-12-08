# Tình trạng V1.0.1 — 08/12/2026

- Đã chuẩn bị code V1.0.0 cho Cloudflare Workers + Static Assets, giữ nguyên chức năng OCR hiện có.
- Thêm config.json, sinh wrangler.json, khóa nhánh triển khai theo cấu hình dashboard main, kiểm tra giới hạn asset 25 MiB/file và 20.000 file, Node 22, lệnh deploy, hướng dẫn và kiểm thử cấu hình.
- Worker tmt-ocr-tool đã được người dùng tạo; ảnh dashboard cho thấy build thất bại. Chưa đọc log chi tiết Cloudflare.
- GitHub đích: tientranqldd-maker/tmt-ocr-tool, main; lần kiểm tra trước khi khởi tạo repo Public và trống, có quyền ghi. Chủ sở hữu chọn giữ Public; đã khởi tạo main. Chỉ đưa mã nguồn công cụ không chứa hồ sơ, bí mật hoặc cấu hình nội bộ lên repo. Không tạo repo/Worker khác, không tự đổi quyền hiển thị.
- npm registry không truy cập được (EAI_AGAIN); chưa cài dependencies, chưa tạo package-lock hoặc build thực với thư viện WASM, chưa kiểm thử OCR trình duyệt/PDF thực, chưa deploy. Wrangler chọn dải 4.x tương thích, cần xác minh phiên bản thực tế khi cài.
- Kiểm thử logic chạy lại ngày 08/12/2026: 7/7 đạt. Chưa triển khai cấu trúc bảng, chữ viết tay, searchable PDF, Drive cache hoặc chuẩn hóa nghiệp vụ. Không dùng hạ tầng trả phí.
