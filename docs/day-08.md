# Prompt tiếp tục Miningly · DAY 08

```text
Triển khai trực tiếp DAY 08 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh và remote, đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md và docs/day-08.md. Xem ảnh trong docs/, chạy thử hai trang, kiểm tra src/App.tsx, src/pages/, src/components/, src/data/, src/domain/ và tests/.

Mục tiêu DAY 08 là giữ phương án A làm gốc, tạo B và chuyển quặng từ năm 4 lên năm 1 để thấy tác động của việc thu tiền sớm hơn và giới hạn công suất mỏ.

1. Giữ bản sắc UI và các luồng DAY 01–07. Giữ nguyên dữ liệu giả lập trong examples/ và mô hình tính. Đồng bộ năm giữa URL, bảng, chi tiết và cả hai biểu đồ. Giữ năm 0 riêng, giải thích NPV trên phương án đang xem, cảnh báo công suất dẫn đến đúng ô, lỗi tại ô và số hợp lệ gần nhất. Bản nháp vẫn trong bộ nhớ.
2. Cho sao chép lịch A thành B, chuyển qua lại và trả B về A. Luôn hiển thị rõ đang xem hoặc sửa phương án nào. Sửa B không làm thay đổi lịch A. Dùng chung 10 giả định để cả hai phương án cập nhật cùng lúc. Phân biệt trả B về A với khôi phục mẫu ban đầu. Khi sửa lịch bằng tay, cho biết tổng quặng hoặc đồng chứa có thay đổi so với A hay không.
3. Trên B, cho chuyển quặng bằng thanh trượt và nhập chính xác số nguyên tấn. Bắt đầu với năm 4 → năm 1, khoảng thử 0–800.000 tấn, bước trượt 100.000 tấn. Dùng transferOre, oreTotals và compareProjects. Tính lại từ lịch trước thao tác, tránh cộng dồn khi kéo hoặc đổi số. Giữ lịch đất đá, phối trộn hàm lượng theo khối lượng và bảo toàn tấn quặng lẫn đồng chứa. Giữ số chưa làm tròn khi tính. Nhập sai hoặc vượt nguồn phải giữ kết quả hợp lệ gần nhất.
4. Hiện NPV trước thuế của A, B và chênh lệch B − A. Cho đọc thay đổi ở hai năm trên biểu đồ và bảng. Nếu vượt công suất, giữ sản lượng và ghi rõ kết quả chỉ để tham khảo. Nhắc rằng giữ nguyên lịch bóc đất đá là giả định học tập.
5. Viết Vitest và Playwright. Từ mẫu A, chuyển 400.000 tấn thì B có 1,60 triệu tấn quặng ở mỗi năm 1 và 4. Dòng tiền hai năm lần lượt là 37,28 và 39,68 triệu USD. Cả hai phương án vẫn có 8 triệu tấn quặng, 50.900 tấn Cu chứa và tổng dòng tiền 59,48 triệu USD. Ở 10%/năm, NPV tăng từ 17.812.255,75 lên 20.687.960,96 USD, chênh +2.875.705,21 USD. Ở 0%, chênh lệch bằng 0. Thử chuyển 0, 600.000 và 700.000 tấn. Năm 1 chạm công suất mỏ ở 600.000 và vượt mỏ 100.000 tấn ở 700.000, vẫn đạt công suất tuyển. Kiểm tra kéo qua lại, nhập chính xác, sửa lỗi, giữ A, trả B về A và khôi phục mẫu.
6. Để bảng so sánh chi tiết, hoàn tác, dán Excel, lưu cục bộ và xuất CSV cho các mốc sau trong README.md.
7. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Kiểm tra bản build trên Chromium bằng bàn phím, chạm, Esc và axe. Xem ảnh desktop 1.440 px, tablet, mobile 390 và 360 px. Sửa lỗi, cập nhật tài liệu và ảnh. Ghi nhận sở thích bền vững mới trong AGENTS.md nếu có. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 09.
```
