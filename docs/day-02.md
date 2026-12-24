# Prompt tiếp tục Miningly · DAY 02

```text
Triển khai trực tiếp DAY 02 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước, kiểm tra git status -sb và remote, sau đó đọc README.md, docs/mo-hinh.md, xem docs/miningly.png và giao diện hiện tại. Kiểm tra hai tệp trong examples/, src/domain/production.ts, src/data/sample.test.ts và cách Planner đang dùng kết quả.

DAY 01 đã có React + TypeScript + Vite, landing page và Planner chỉ đọc. Chọn năm ở trang chủ rồi mở /planner?year=3 phải giữ năm, đồng bộ bảng, biểu đồ và phần giải thích. Bảo toàn luồng này.

Mục tiêu DAY 02 là hoàn thiện phép tính sản lượng và kinh tế vận hành từng năm của phương án A.

1. Mở rộng các hàm thuần trong src/domain/, độc lập với React và không sửa đầu vào. Tính tổng vật liệu, hệ số bóc theo khối lượng, Cu chứa trong quặng, Cu thu hồi, doanh thu, chi phí khai thác, tuyển, cố định và tổng chi phí vận hành. Dùng đầy đủ độ chính xác. Chỉ làm tròn khi hiển thị. Không lặp phép tính trong component.
2. Dùng đơn vị theo docs/mo-hinh.md. Khi không có quặng, hệ số bóc không xác định, hiển thị “—”. Chi phí cố định vẫn phát sinh trong năm vận hành. Phân biệt sản lượng khai thác với lượng quặng đưa vào tuyển. Chưa gộp vốn đầu tư, đóng mỏ, dòng tiền, NPV, kiểm tra quá tải hoặc chuyển quặng vào phần tính này.
3. Viết Vitest cho 5 năm mẫu, năm chỉ bóc đất đá, năm hàm lượng bằng 0 và trường hợp thực thu 0% hoặc 100%. Đối chiếu năm 1 với 4.400.000 t vật liệu, hệ số bóc 3,2/1,2 t/t, 7.800 t Cu chứa, 7.020 t Cu thu hồi, doanh thu 56,16 triệu USD và chi phí vận hành 31,60 triệu USD. Nếu chỉ bóc 1 triệu tấn đất đá thì doanh thu bằng 0 và chi phí vận hành là 7 triệu USD. Giữ số chuẩn độc lập để phát hiện sai công thức.
4. Tích hợp kết quả vào phần chi tiết năm và “Cách tính” trong Planner. Thay số theo năm đang chọn, ghi rõ đơn vị và dữ liệu giả lập. Giữ bố cục gọn, dễ đọc, kiểm tra bằng bàn phím và thao tác chạm. Chưa cần chế độ chỉnh sửa hoặc phương án B.
5. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Mở bản build trên Chromium ở desktop, tablet và mobile, xem ảnh chụp rồi chủ động sửa lỗi. Cập nhật README.md, ghi nhận sở thích bền vững mới trong AGENTS.md nếu có, tự commit, hợp nhất, push và xác minh origin/main theo hướng dẫn repo.

Cuối phiên báo phần đã hoàn thành, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 03.
```
