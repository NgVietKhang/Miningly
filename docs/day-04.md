# Prompt tiếp tục Miningly · DAY 04

```text
Triển khai trực tiếp DAY 04 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước, kiểm tra git status -sb, nhánh và remote, đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md và docs/day-04.md. Xem docs/miningly.png, docs/landing.webp, docs/planner.webp và chạy thử hai trang hiện tại. Kiểm tra src/App.tsx, src/pages/, src/components/, src/styles/base.css, src/domain/production.ts và tests/planning.spec.ts.

DAY 01–03 đã có landing page, Planner chỉ đọc và các hàm thuần tính sản lượng, chi phí, dòng tiền, NPV, công suất và chuyển quặng. Mục tiêu DAY 04 là hoàn thiện nhận diện chung và bố cục Planner để người dùng phân biệt kết quả toàn dự án với kết quả của năm đang chọn.

1. Giữ bản sắc bản đồ tầng khai thác và sổ tính kỹ sư mỏ. Rà soát hai trang để thống nhất logo, kiểu chữ, đơn vị, khoảng cách, màu xanh rừng, cam đồng, vân đất đá, đường đồng mức và trạng thái bàn phím. Giữ hình mỏ và các điểm tương tác trên landing page. Dùng docs/miningly.png làm tham chiếu cho bố cục, giữ đúng dữ liệu phương án gốc A.
2. Trong Planner chỉ đọc, làm rõ NPV trước thuế của cả phương án A, mức chiết khấu và dòng tiền của năm đang chọn. Dùng project.npvUsd, project.assumptions và selected.cashFlowUsd từ calculateProject. Chỉ định dạng số khi hiển thị. Giữ năm 0 ngoài bảng và biểu đồ sản lượng. Phân biệt chi phí đóng mỏ năm 5 với chi phí vận hành.
3. Kiểm tra luồng chọn năm 3 từ trang chủ → /planner?year=3 → chọn năm 4 → năm 5. Dòng tiền lần lượt là 44,00, 52,40 và 8,40 triệu USD. Năm 5 trừ thêm 8,00 triệu USD đóng mỏ. NPV toàn mỏ vẫn là 17,81 triệu USD ở mức chiết khấu 10%/năm. Giữ đồng bộ biểu đồ, bảng, chi tiết chi phí, “Cách tính”, “Giả định”, tải lại trang và quay về qua logo.
4. Ưu tiên bố cục dễ đọc ở 390 và 1.440 px, kiểm tra thêm tablet và màn hình 360 px. Giữ đủ 5 năm trên biểu đồ, hỗ trợ bàn phím, chạm và đóng hộp thoại bằng Esc. Chưa mở chỉnh sửa, biểu đồ dòng tiền, thanh chuyển quặng hay so sánh A/B. Không thêm nút chưa hoạt động.
5. Bổ sung Playwright kiểm tra số theo năm và NPV toàn dự án. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Mở bản build trên Chromium, xem ảnh desktop, tablet, mobile và sửa lỗi nếu có. Cập nhật README.md, ảnh giao diện đã thay đổi và tài liệu liên quan. Ghi vào AGENTS.md nếu có sở thích bền vững mới. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 05.
```
