# Prompt tiếp tục Miningly · DAY 10

```text
Triển khai trực tiếp DAY 10 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh và remote, đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md, docs/day-09.md và docs/day-10.md. Xem ảnh docs/comparison*.webp, chạy thử hai trang và kiểm tra src/App.tsx, src/pages/, src/components/, src/data/, src/domain/, examples/ và tests/.

Mục tiêu DAY 10 là dán lịch 5 năm từ Excel, chỉ áp dụng bảng hợp lệ sau khi xem trước và tự lưu một dự án trong trình duyệt để mở lại mà không mất A/B.

1. Giữ bản sắc UI, dữ liệu giả lập, mô hình tính và luồng DAY 01–09. Giữ năm trên URL đồng bộ với chi tiết, bảng, biểu đồ và ngăn giải thích. Giữ lịch A/B độc lập, 10 giả định chung, chuyển quặng từ mốc trước lần thử, lỗi tại ô cùng số hợp lệ gần nhất, so sánh theo năm, cảnh báo công suất và hoàn tác một lần.
2. Cho dán 5 dòng từ Excel, cột cách nhau bằng tab theo thứ tự year, ore_t, waste_t, cu_grade_pct. Cho xem ví dụ và đơn vị, hỗ trợ cả có và không có hàng tên cột. Nhận 0,65 và 0.65 cho hàm lượng. Kiểm tra đủ năm 1–5 không trùng, số nguyên tấn không âm, hàm lượng 0–100%, ô trống, sai số cột, giá trị không hữu hạn hoặc định dạng mơ hồ. Báo dòng, cột, nguyên nhân và cách sửa. Dùng lại quy tắc kiểm tra của dự án.
3. Cho xem trước lịch và cảnh báo với giả định đang dùng, nêu rõ phương án đích. Dán sai, hủy hoặc Esc giữ nguyên dự án và mốc hoàn tác. Chỉ thay lịch khi xác nhận bảng hợp lệ. Không tự cắt sản lượng vượt công suất. Giữ phương án còn lại và giả định. Khi thay B, đặt lại mốc chuyển theo lịch mới. Hoàn tác cả lần áp dụng trong một bước.
4. Tự lưu cục bộ một dự án bằng JSON có phiên bản. Giữ đủ dữ liệu hợp lệ để khôi phục hai lịch, giả định, phương án đang xem và lần chuyển B mà không cộng dồn. Không lưu kết quả đã làm tròn. Kiểm tra dữ liệu khi đọc, tránh ghi đè bản tốt bằng ô sai hoặc bảng xem trước. Xử lý dữ liệu hỏng, phiên bản lạ, hết dung lượng và trình duyệt chặn lưu. Hiển thị trạng thái lưu trung thực. Nêu rõ cách khôi phục mẫu và giới hạn lưu trên thiết bị. Không gửi dữ liệu mỏ lên máy chủ. Phân biệt dữ liệu người dùng với mỏ mẫu giả lập.
5. Viết Vitest và Playwright. Dán mẫu từ examples/miningly-cu-5y.csv dưới dạng bảng tab, thử lỗi và hủy, áp dụng rồi hoàn tác. Tạo B chuyển 400.000 tấn từ năm 4 lên năm 1, tải lại, đối chiếu chênh lệch NPV +2.875.705,21 USD ở 10% và 0 USD ở 0%. Thử lại 600.000 và 700.000 tấn sau khi tải lại để kiểm tra mốc, ngưỡng và cảnh báo. Kiểm tra sửa giả định, dữ liệu lưu lỗi và khôi phục mẫu. Cập nhật các kiểm thử cũ phụ thuộc vào việc tải lại sẽ xóa bản nháp.
6. Để xuất CSV cho DAY 11. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Kiểm tra bản build Chromium bằng bàn phím, chạm, Esc và axe. Xem ảnh desktop 1.440 px, tablet, mobile 390 và 360 px. Sửa lỗi, cập nhật tài liệu và ảnh chỉ với dữ liệu giả lập. Ghi nhận sở thích bền vững mới trong AGENTS.md nếu có. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 11.
```
