# Prompt tiếp tục Miningly · DAY 12

```text
Triển khai trực tiếp DAY 12 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh và remote, đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md, docs/day-11.md và docs/day-12.md. Xem ảnh docs/npv.webp, docs/comparison*.webp và docs/export*.webp. Chạy thử hai trang và xem src/App.tsx, src/pages/, src/components/, src/data/, src/domain/, examples/ và tests/.

Mục tiêu DAY 12 là giúp người mới hiểu các chỉ số ngay trong Planner và tự kiểm chứng vì sao chênh lệch NPV có thể thay đổi khi đưa chiết khấu về 0%.

1. Giữ bản sắc UI, trang chủ, mô hình, số liệu giả lập và các luồng DAY 01–11. Giữ năm trên URL, hai lịch A/B độc lập, giả định chung, mốc chuyển B, cảnh báo công suất, hoàn tác, dán lịch, lưu cục bộ và xuất CSV. Không gửi dữ liệu mỏ lên máy chủ.
2. Rà soát Cách tính, Giải thích NPV và So sánh theo năm trước khi bổ sung nội dung. Giải thích ngắn bằng tiếng Việt, kèm thuật ngữ tiếng Anh hữu ích, đơn vị, công thức và ví dụ thay số từ phương án, năm và giả định đang mở. Ưu tiên hệ số bóc, Cu chứa và thu hồi, hai công suất, dòng tiền trước thuế, PV, NPV và B − A. Tận dụng ngăn hiện có, giữ màn hình chính gọn và đưa tiêu điểm về nơi mở khi đóng.
3. Tạo bài tập ngắn để người mới dự đoán, thử chiết khấu 0% và đối chiếu trước/sau. Dùng dữ liệu đang mở, hướng dẫn khi chỉ có A. Giữ quyền quyết định thay đổi dữ liệu cho người dùng. Có đường quay lại mức chiết khấu ban đầu, không tự ghi đè dự án hay mất lần chuyển khi chỉ xem hoặc hủy. Nêu rõ khi đang dùng số hợp lệ gần nhất, khi vượt ngưỡng và khi hai lịch có tổng dòng tiền khác nhau.
4. Với mẫu An Sơn chuyển 400.000 tấn từ năm 4 lên năm 1, ở 10% NPV A là 17.812.255,75 USD, B là 20.687.960,96 USD. Giải thích vì sao thu sớm 12,72 triệu USD làm NPV tăng 2.875.705,21 USD. Ở 0%, mỗi bên 59.480.000 USD. Thử thêm giảm riêng 200.000 tấn đất đá năm 2 của B để thấy ΔNPV ở 0% vẫn là +600.000 USD. Không kết luận hai NPV luôn bằng nhau khi chiết khấu bằng 0. Nhắc giới hạn của giả định giữ nguyên hoặc giảm lịch bóc đất đá.
5. Viết Vitest và Playwright cho bài tập và các trường hợp biên, kể cả dữ liệu đã dán, không có quặng, dòng tiền âm, chạm và vượt công suất. Đối chiếu CSV và trạng thái sau khi mở lại. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Kiểm tra bản build Chromium bằng bàn phím, chạm, Esc và axe. Xem ảnh desktop 1.440 px, tablet, mobile 390 và 360 px. Sửa lỗi, cập nhật tài liệu, ảnh và ví dụ chỉ với dữ liệu giả lập. Ghi nhận sở thích bền vững mới trong AGENTS.md nếu có. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo quy định repo.

Cuối phiên báo kết quả, số liệu đối chiếu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 13.
```
