# Prompt tiếp tục Miningly · DAY 06

```text
Triển khai trực tiếp DAY 06 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh và remote, đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md và docs/day-06.md. Xem ảnh trong docs/, chạy thử hai trang và kiểm tra src/App.tsx, src/pages/, src/components/, src/data/, src/domain/ và tests/.

DAY 01–05 đã có trang chủ, Planner 5 năm, bản nháp từ mẫu A, ngăn 10 giả định, biểu đồ sản lượng và thông báo vượt công suất. Mục tiêu DAY 06 là giúp người dùng thấy ngay năm nào quá tải, vì sao và đến đúng ô để thử sửa.

1. Giữ bản sắc UI và toàn bộ luồng DAY 01–05. Giữ dữ liệu mẫu A và hai tệp trong examples/ nguyên vẹn, bản nháp trong bộ nhớ, lỗi tại ô, số hợp lệ gần nhất, khôi phục mẫu, URL và năm đang chọn. Dùng calculateProject và capacityViolations của mô hình hiện có, không nhân đôi công thức trong React.
2. Hoàn thiện biểu đồ 5 năm. Phân biệt công suất mỏ (quặng cộng đất đá) và công suất nhà máy tuyển (chỉ quặng), dùng đúng giả định đang nhập. Cho thấy mức sử dụng và số tấn còn trống, vừa chạm ngưỡng hoặc vượt ngưỡng. Giữ cam đồng cho quặng, sọc xanh xám cho đất đá, có chú thích, ký hiệu và chữ để đọc được khi không phân biệt màu. Xử lý cả cột bằng 0 và giới hạn trùng nhau. Không đưa năm 0 vào biểu đồ.
3. Đánh dấu các năm quá tải trên biểu đồ, trong bảng và trên kết quả liên quan. Nêu rõ năm, loại công suất, số tấn vượt và đơn vị. Một năm có thể vượt cả hai ngưỡng. Chọn cảnh báo phải đồng bộ năm, URL và đưa tiêu điểm đến ô phù hợp trong bảng, kể cả trên điện thoại. Với mỏ, cho biết cả quặng lẫn đất đá đều ảnh hưởng. Giữ nguyên sản lượng và ghi rõ kết quả tài chính chỉ để tham khảo khi vượt ngưỡng. Sửa đúng phải gỡ cảnh báo tương ứng ngay.
4. Viết Vitest và Playwright. Mỗi ca bắt đầu từ A. Năm 2 vừa đạt 5.000.000 t vật liệu, năm 3 và 4 vừa đạt 2.000.000 t quặng, không cảnh báo. Nhập tay năm 1 với 1.900.000 t quặng và 3.200.000 t đất đá, chỉ vượt mỏ 100.000 t. Đổi thành 2.100.000 t quặng và 2.400.000 t đất đá, chỉ vượt tuyển 100.000 t. Với 2.100.000 t quặng và 3.200.000 t đất đá, vượt mỏ 300.000 t và tuyển 100.000 t. Từ mẫu A, hạ hai công suất xuống 4.800.000 và 1.700.000 t/năm, kiểm tra đủ 4 vi phạm ở năm 2–4 và NPV vẫn là 17,81 triệu USD. Kiểm tra chuyển tiêu điểm từ cảnh báo, sửa, khôi phục và giữ số hợp lệ khi nhập sai.
5. Để biểu đồ dòng tiền, giải thích NPV chi tiết, chuyển quặng, so sánh A/B, dán Excel, tự lưu và xuất CSV cho các mốc tiếp theo trong README.md.
6. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Mở bản build trên Chromium, kiểm tra bàn phím, thao tác chạm, Esc, khả năng tiếp cận và ảnh chụp ở desktop 1.440 px, tablet, mobile 390 và 360 px. Sửa lỗi, cập nhật tài liệu và ảnh. Ghi nhận sở thích bền vững mới trong AGENTS.md nếu có. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 07.
```
