# Prompt tiếp tục Miningly · DAY 05

```text
Triển khai trực tiếp DAY 05 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh, remote và đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md và docs/day-05.md. Xem ảnh trong docs/, chạy thử hai trang và kiểm tra src/App.tsx, src/pages/, src/components/, src/data/, src/domain/ và tests/planning.spec.ts.

DAY 01–04 đã có trang chủ với mỏ mẫu, Planner chỉ đọc và mô hình tính toán độc lập với React. NPV trước thuế thuộc cả dự án, dòng tiền thuộc năm đang chọn. Mục tiêu DAY 05 là cho phép sửa bảng 5 năm và các giả định, rồi thấy ngay ảnh hưởng đến sản lượng, chi phí, dòng tiền và NPV.

1. Giữ dữ liệu gốc A và hai tệp mẫu trong examples/ nguyên vẹn. Khởi tạo bản nháp từ A trong bộ nhớ, ghi rõ khi đang xem số đã sửa và cho phép trở về dữ liệu mẫu. Giữ bản nháp khi đổi năm và mở hoặc đóng các ngăn trong Planner. Nêu rõ phạm vi lưu của bản nháp. Giữ luồng chọn năm từ trang chủ, URL, logo và tải lại trang.
2. Cho sửa quặng (t), đất đá bóc (t) và hàm lượng Cu (%) cho từng năm 1–5. Phân biệt ô nhập với kết quả tính. Trên điện thoại, cho sửa năm đang chọn bằng bàn phím số, giữ đủ 5 năm trên biểu đồ. Không thêm năm 0 vào lịch sản lượng.
3. Chuyển “Giả định” thành ngăn chỉnh 10 thông số với đơn vị rõ ràng. Dùng các quy tắc trong docs/mo-hinh.md, nhận dấu phẩy và dấu chấm thập phân cho số lẻ. Báo lỗi tại trường khi trống, sai định dạng, âm hoặc vượt miền hợp lệ. Giữ kết quả hợp lệ gần nhất khi nhập dở. Giá trị 0 hợp lệ phải khác ô trống.
4. Dùng calculateProject với đầu vào hợp lệ, giữ độ chính xác khi tính và chỉ làm tròn lúc hiển thị. Đồng bộ NPV, dòng tiền từng năm, chi phí đóng mỏ, chi tiết vận hành, bảng, biểu đồ và “Cách tính”. Nếu vượt công suất, giữ sản lượng và đánh dấu kết quả để người dùng biết giới hạn. Để phần cảnh báo tương tác, biểu đồ dòng tiền, chuyển quặng, so sánh A/B, dán Excel và tự lưu cho các mốc sau trong README.md.
5. Viết Vitest và Playwright. Mỗi ca bắt đầu từ mẫu A. Tại năm 3, tăng giá đồng từ 8.000 lên 8.500 USD/t Cu, dòng tiền tăng từ 44,00 lên 49,40 triệu USD. Đổi quặng năm 3 thành 1.900.000 tấn ở giá gốc, thu hồi 10.260 tấn Cu và có 41,18 triệu USD dòng tiền. Tăng chi phí tuyển từ 12 lên 13 USD/t quặng, dòng tiền năm 3 còn 42,00 triệu USD. Đổi riêng chiết khấu về 0%, NPV là 59,48 triệu USD và dòng tiền từng năm giữ nguyên. Kiểm tra nhập sai, sửa lại và khôi phục mẫu A với NPV 17,81 triệu USD ở 10%/năm.
6. Giữ bản sắc UI và chức năng DAY 01–04. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Mở bản build trên Chromium, kiểm tra bàn phím, chạm, Esc và ảnh chụp desktop 1.440 px, tablet, mobile 390 và 360 px. Sửa lỗi, cập nhật tài liệu và ảnh, ghi nhận sở thích bền vững mới trong AGENTS.md nếu có. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 06.
```
