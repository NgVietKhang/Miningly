# Prompt tiếp tục Miningly · DAY 11

```text
Triển khai trực tiếp DAY 11 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh và remote, đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md, docs/day-10.md và docs/day-11.md. Xem ảnh docs/paste*.webp và docs/comparison*.webp, chạy thử hai trang và kiểm tra src/App.tsx, src/pages/, src/components/, src/data/, src/domain/, examples/ và tests/.

Mục tiêu DAY 11 là xuất CSV dùng được trong Excel, để người nhận có thể tính lại NPV và kiểm tra các giới hạn công suất từ chính dữ liệu xuất.

1. Giữ bản sắc UI, trang chủ, dữ liệu giả lập, mô hình và luồng DAY 01–10. Giữ năm trên URL, A/B độc lập, 10 giả định chung, mốc chuyển B, so sánh theo năm, hoàn tác một lần, dán từ Excel, xem trước, kiểm tra lỗi và tự lưu cục bộ. Không gửi dữ liệu mỏ lên máy chủ.
2. Cho tải CSV từ Planner khi chỉ có A và khi có cả A/B. Nêu rõ phạm vi xuất, đơn vị và nguồn dữ liệu. Ghi đủ lịch đầu vào, giả định, kết quả từng năm và tổng, NPV trước thuế và chênh lệch B − A khi có B. Tách năm 0 cho vốn, chỉ tính đóng mỏ một lần ở năm 5. Xuất số gốc trước khi làm tròn hiển thị. Dùng lại mô hình hiện có.
3. Ghi rõ phương án, năm, loại công suất và số tấn vượt. Không cắt sản lượng. Đánh dấu kết quả vượt giới hạn chỉ để tham khảo. Xử lý minh bạch ô đang lỗi để tránh xuất nhầm dữ liệu. Việc xuất không thay đổi lịch, mốc chuyển, hoàn tác, năm xem hay bản lưu. Kiểm tra tên tệp, tiếng Việt, dấu phân cách, dấu thập phân, trích dẫn trường và khả năng đọc trong bảng tính. Nêu cách mở nếu thiết lập vùng khác nhau.
4. Viết Vitest và Playwright, tải tệp thật và đọc lại. Kiểm tra bằng bảng tính có sẵn hoặc công cụ bảng tính tương đương và nêu rõ công cụ đã dùng. Từ CSV tính độc lập PV từng năm rồi cộng cả vốn năm 0 để đối chiếu NPV. Với mẫu An Sơn chuyển 400.000 tấn từ năm 4 lên năm 1, ở 10% NPV A là 17.812.255,75 USD, B là 20.687.960,96 USD, chênh lệch +2.875.705,21 USD. Ở 0%, mỗi bên 59.480.000 USD. Thử 600.000 tấn chạm ngưỡng, 700.000 tấn vượt mỏ 100.000 tấn, một năm không có quặng, sửa giả định, dán lịch và mở lại dự án.
5. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Kiểm tra bản build Chromium bằng bàn phím, chạm, Esc và axe. Xem ảnh desktop 1.440 px, tablet, mobile 390 và 360 px. Sửa lỗi, cập nhật tài liệu, ảnh và ví dụ chỉ với dữ liệu giả lập. Ghi nhận sở thích bền vững mới trong AGENTS.md nếu có. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu từ CSV, giới hạn còn lại, trạng thái Git và tạo prompt DAY 12.
```
