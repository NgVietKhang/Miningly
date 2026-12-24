# Prompt tiếp tục Miningly · DAY 07

```text
Triển khai trực tiếp DAY 07 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh và remote, đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md và docs/day-07.md. Xem ảnh trong docs/, chạy thử hai trang và kiểm tra src/App.tsx, src/pages/, src/components/, src/data/, src/domain/ và tests/.

Mục tiêu DAY 07 là đi từ dòng tiền năm 1 đến NPV trước thuế của cả dự án, giải thích được vì sao đổi chiết khấu làm NPV đổi dù sản lượng và dòng tiền từng năm giữ nguyên.

1. Giữ bản sắc UI và toàn bộ luồng DAY 01–06. Giữ hai tệp mẫu trong examples/, bản nháp trong bộ nhớ, 15 ô lịch, 10 giả định, lỗi tại ô, số hợp lệ gần nhất, khôi phục mẫu A, năm đang chọn và URL. Giữ hai ngưỡng công suất và thao tác chọn cảnh báo đến đúng ô trên desktop lẫn mobile.
2. Trong Planner, cho chuyển giữa Sản lượng và Dòng tiền. Giữ thứ tự năm 1–5 và đồng bộ năm giữa biểu đồ, chi tiết, bảng và URL. Biểu đồ dòng tiền trước thuế cần có đơn vị, đường 0, phân biệt tiền vào, tiền ra và giá trị 0 bằng dấu, chữ và hình dạng. Thể hiện riêng vốn đầu tư ở năm 0, không đưa năm 0 vào lịch sản lượng hoặc ô nhập 5 năm. Chuyển chế độ hay mở phần giải thích vẫn giữ bản nháp, năm đã chọn và cảnh báo.
3. Cho mở giải thích từ NPV. Dùng dữ liệu đang xem để trình bày CF, tỷ lệ chiết khấu, cách quy về hiện tại (PV) và đóng góp từng năm 0–5. Cho thấy chi phí đóng mỏ trừ một lần ở năm 5. Dùng yearZero, cashFlowUsd, presentValueUsd, totalCashFlowUsd và npvUsd từ calculateProject, chỉ làm tròn khi hiển thị. Giải thích ngắn bằng tiếng Việt, ghi rõ trước thuế và chỉ tham khảo khi vượt công suất. Đóng bằng Esc và trả tiêu điểm về nút mở.
4. Viết Vitest và Playwright. Mỗi ca bắt đầu từ A. Đối chiếu dòng tiền năm 0–5 lần lượt là −120,00, 24,56, 50,12, 44,00, 52,40 và 8,40 triệu USD. Ở 10%/năm, PV năm 1 xấp xỉ 22,33 triệu USD và NPV là 17.812.255,75 USD. Đổi riêng chiết khấu về 0%, NPV là 59,48 triệu USD và các dòng tiền giữ nguyên. Thử hàm lượng Cu năm 1 bằng 0% để thấy dòng tiền −31,60 triệu USD. Kiểm tra cả dòng tiền bằng 0, đổi năm, nhập sai, sửa, khôi phục, chuyển chế độ và điều hướng từ cảnh báo.
5. Để chuyển quặng, so sánh A/B, dán Excel, tự lưu và xuất CSV cho các mốc sau trong README.md.
6. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Mở bản build trên Chromium, kiểm tra bàn phím, chạm, Esc, khả năng tiếp cận và ảnh chụp desktop 1.440 px, tablet, mobile 390 và 360 px. Sửa lỗi, cập nhật tài liệu và ảnh. Ghi nhận sở thích bền vững mới trong AGENTS.md nếu có. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 08.
```
