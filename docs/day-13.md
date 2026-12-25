# Prompt tiếp tục Miningly · DAY 13

```text
Bắt đầu triển khai DAY 13 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh và remote, đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md, docs/day-12.md và docs/day-13.md. Xem ảnh docs/discount*.webp, docs/method.webp, docs/comparison*.webp và docs/scenarios*.webp. Chạy cả hai trang và rà soát src/App.tsx, src/pages/, src/components/, src/data/, src/domain/, examples/ và tests/.

Mục tiêu DAY 13 là giúp người dùng chỉnh B, tìm giới hạn, sửa hoặc hoàn tác và giải thích kết quả bằng bàn phím trên laptop hoặc thao tác chạm trên điện thoại.

1. Giữ bản sắc UI, landing page, mô hình tính toán và chức năng DAY 01–12. Giữ năm trên URL, lịch A/B độc lập, giả định chung, mốc chuyển, cảnh báo, hoàn tác, dán từ Excel, lưu cục bộ, xuất CSV và bài tập 0% chỉ xem thử. Chỉ dùng dữ liệu giả lập khi thử và chụp ảnh. Không gửi dữ liệu mỏ lên máy chủ.
2. Đi hết luồng chính trước khi sửa. Từ trang chủ, chọn năm, vào Planner, tạo B, chuyển 400.000 tấn từ năm 4 lên năm 1. Đọc chênh lệch NPV, đổi biểu đồ, mở Cách tính, thử bài 0% rồi đóng. Kiểm tra Tab, Shift+Tab, phím mũi tên, Enter, Esc, Ctrl/⌘+Z và thao tác chạm. Tinh chỉnh thứ tự, dấu hiệu và vị trí tiêu điểm, vùng chạm, cuộn trong ngăn và sự liên tục khi quay lại. Giữ phím tắt sửa văn bản trong ô nhập.
3. Thử 600.000 tấn chạm giới hạn rồi 700.000 tấn vượt mỏ 100.000 tấn. Đi theo cảnh báo tới đúng ô của B, sửa và hoàn tác. Thử thêm vượt tuyển, ô đang nhập dở, dán lịch, tải lại và tải CSV. Kiểm tra cả hai hướng màn hình trên mobile, nhất là 360 px, khi nội dung dài, phóng to hoặc chiều cao bị thu hẹp. Không để tiêu điểm, nhãn, đơn vị, cảnh báo hoặc nút chính bị che.
4. Đối chiếu số liệu của An Sơn. Với 400.000 tấn, ΔNPV ở 10% là +2.875.705,21 USD. Thử 0% cho hai NPV cùng bằng 59.480.000 USD. Nếu giảm thêm 200.000 tấn đất đá năm 2 của B thì ΔNPV ở 0% vẫn là +600.000 USD. Bài tập không làm đổi CSV, bản lưu, mốc chuyển hay hoàn tác.
5. Bổ sung kiểm thử hồi quy cho vấn đề phát hiện. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Kiểm tra bản build Chromium bằng bàn phím, chạm, Esc và axe. Xem ảnh desktop 1.440 px, tablet, mobile 390 và 360 px, sửa lỗi và cập nhật tài liệu cùng ảnh. Phân biệt kiểm thử giả lập với kiểm thử trên thiết bị thật. Chuẩn bị kịch bản đo mục tiêu 3 phút cho DAY 14. Ghi nhận sở thích bền vững mới trong AGENTS.md nếu có.

Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo. Cuối phiên báo kết quả, các tương tác đã cải thiện, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 14.
```
