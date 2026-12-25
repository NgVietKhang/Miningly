# Prompt tiếp tục Miningly · DAY 09

```text
Triển khai trực tiếp DAY 09 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh, remote và đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md, docs/day-08.md và docs/day-09.md. Xem ảnh docs/scenarios*.webp, chạy thử hai trang, kiểm tra src/App.tsx, src/pages/, src/components/, src/data/, src/domain/ và tests/.

Mục tiêu DAY 09 là giúp người dùng đọc được vì sao NPV thay đổi giữa A và B theo từng năm và hoàn tác lần sửa gần nhất.

1. Giữ bản sắc UI, dữ liệu giả lập trong examples/, mô hình tính và luồng DAY 01–08. Giữ lịch A/B độc lập, 10 giả định dùng chung, thanh chuyển và ô số chính xác, lỗi tại ô cùng số hợp lệ gần nhất. Giữ năm trên URL đồng bộ với bảng, chi tiết, giải thích và cả hai biểu đồ. Bản nháp vẫn trong bộ nhớ.
2. Khi đã có B, cho mở bảng so sánh chi tiết theo năm. Đọc rõ A, B và B − A cho quặng, đất đá, đồng chứa, dòng tiền trước thuế và giá trị hiện tại (PV). Giữ năm 0 riêng cho vốn. Cho đối chiếu các tổng và chênh lệch NPV từ số chưa làm tròn. Phân biệt thay đổi thời điểm với thay đổi tổng lượng khi sửa tay. Dùng lại compareProjects, oreTotals và kết quả mô hình. Ghi rõ đơn vị, dấu, phương án và năm vượt từng công suất. Giữ kết quả vượt ngưỡng chỉ để tham khảo. Có thể chọn đúng năm và phương án để kiểm tra lại.
3. Thêm hoàn tác lần sửa gần nhất cho lịch, giả định chung và chuyển quặng. Một lần kéo hoặc một lần nhập là một thao tác. Đừng tạo nhiều bước theo từng sự kiện hoặc từng chữ số. Khôi phục đúng lịch, giả định, mốc chuyển và kết quả. Việc xem năm, chuyển biểu đồ, xem A/B hoặc mở ngăn không ghi đè lần sửa. Nêu rõ cách xử lý nhập sai, tạo B, trả B về A và khôi phục mẫu. Giữ chức năng hoàn tác văn bản khi đang gõ.
4. Viết Vitest và Playwright. Từ mẫu A, chuyển 400.000 tấn năm 4 → 1. Quặng B − A năm 1 và 4 lần lượt là +400.000 và −400.000 tấn, dòng tiền tương ứng +12,72 và −12,72 triệu USD. Hai bên cùng 8 triệu tấn quặng, 50.900 tấn Cu chứa, tổng dòng tiền 59,48 triệu USD. Tổng chênh lệch PV bằng +2.875.705,21 USD ở 10% và bằng 0 ở 0%. Thử 600.000 tấn chạm ngưỡng, 700.000 tấn vượt mỏ 100.000 tấn. Thử sửa tay làm đổi tổng, sửa giả định, nhập sai và hoàn tác sau khi đổi năm hoặc phương án.
5. Hoãn dán Excel, lưu cục bộ và xuất CSV đến DAY 10–11 theo README.md.
6. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Kiểm tra bản build Chromium bằng bàn phím, chạm, Esc và axe. Xem ảnh desktop 1.440 px, tablet, mobile 390 và 360 px. Sửa lỗi, cập nhật tài liệu và ảnh. Ghi nhận sở thích bền vững mới trong AGENTS.md nếu có. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 10.
```
