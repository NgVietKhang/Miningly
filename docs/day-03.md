# Prompt tiếp tục Miningly · DAY 03

```text
Triển khai trực tiếp DAY 03 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước, kiểm tra git status -sb, nhánh và remote, sau đó đọc README.md, docs/mo-hinh.md và docs/day-03.md. Xem docs/miningly.png, giao diện hiện tại, hai tệp trong examples/, src/domain/, src/data/sample.test.ts và cách App truyền kết quả cho Planner.

DAY 02 đã có production cho từng năm và calculateProject cho lịch 5 năm. Dùng lại kết quả đầy đủ độ chính xác. Giữ nguyên dữ liệu mẫu, bản sắc UI, luồng chọn năm từ landing page tới /planner?year=3, bảng, biểu đồ, chi tiết chi phí, “Cách tính” và “Giả định”.

Mục tiêu DAY 03 là hoàn thiện các hàm thuần trong src/domain/ cho dòng tiền trước thuế, NPV, công suất và chuyển quặng. Không phụ thuộc React, không sửa đầu vào, chỉ làm tròn khi hiển thị.

1. Tính dòng tiền năm 0 bằng âm vốn đầu tư. Năm 1–5 lấy doanh thu trừ chi phí vận hành, trừ thêm chi phí đóng mỏ đúng một lần ở cuối năm 5. Tính giá trị hiện tại từng năm, NPV và chênh lệch B − A với cùng giả định. Dùng USD, tấn hệ mét và đổi phần trăm sang tỷ lệ đúng một lần.
2. Kiểm tra riêng tổng vật liệu so với công suất mỏ và quặng so với công suất tuyển. Bằng ngưỡng là đạt. Trả về năm, loại công suất và số tấn vượt cho từng vi phạm, kể cả khi cùng vượt cả hai. Giữ nguyên sản lượng để có thể đối chiếu kết quả.
3. Chuyển quặng trên bản sao của lịch gốc. Giữ nguyên đất đá và hàm lượng nguồn, tính hàm lượng đích theo khối lượng. Xử lý đích không có quặng, chuyển 0 tấn và chuyển hết nguồn. Từ chối năm không hợp lệ, trùng nguồn và đích, số tấn sai định dạng, âm hoặc vượt nguồn. Giữ bản hợp lệ gần nhất và kiểm tra bảo toàn tổng quặng lẫn đồng chứa.
4. Viết Vitest đối chiếu độc lập toàn bộ ca chuẩn trong docs/mo-hinh.md. Với 400.000 tấn từ năm 4 sang năm 1 và chiết khấu 10%, NPV A là 17.812.255,75 USD, B là 20.687.960,96 USD, chênh 2.875.705,21 USD. Ở 0%, cả hai bằng 59.480.000 USD. Kiểm tra mốc 600.000 và 700.000 tấn, ca chỉ vượt công suất tuyển, phối trộn 300.000 tấn năm 2 sang năm 1 đạt 0,66% Cu, năm chỉ bóc đất đá và năm hàm lượng 0%.
5. Giữ Planner chỉ đọc trong mốc này. Kiểm chứng phương án B bằng test. Để phần chỉnh sửa, thanh chuyển quặng, biểu đồ dòng tiền và so sánh A/B cho các mốc UI trong README.md.
6. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Mở bản build trên Chromium ở desktop, tablet và mobile, xem ảnh chụp và sửa lỗi nếu có. Cập nhật README.md và tài liệu mô hình, ghi nhận sở thích bền vững mới trong AGENTS.md nếu có. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 04.
```
