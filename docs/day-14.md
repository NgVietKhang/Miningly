# Prompt tiếp tục Miningly · DAY 14

```text
Triển khai DAY 14 của Miningly trên phiên bản mới nhất của main.

Đọc toàn bộ AGENTS.md trước. Kiểm tra git status -sb, nhánh và remote, đồng bộ với origin/main theo quy định repo. Đọc README.md, docs/mo-hinh.md, docs/day-13.md, docs/day-14.md và docs/thu-nghiem-3-phut.md. Xem docs/interaction*.webp và tests/interactions.spec.ts. Chạy trang chủ và Planner từ bản build.

Mục tiêu DAY 14 là đo xem người mới có thể tạo B, tìm giới hạn năm 1 và giải thích chênh lệch NPV trong 3 phút hay không.

1. Dùng kịch bản trong docs/thu-nghiem-3-phut.md với một sinh viên và một người quen lập kế hoạch nếu có người tham gia. Mỗi lượt dùng phiên sạch và dữ liệu An Sơn giả lập. Không liên hệ người khác, gửi dữ liệu hay công khai bản demo khi chưa được phép. Nếu chưa có người tham gia, tự chạy từng bước bằng bàn phím và chạm giả lập, ghi rõ chưa kiểm chứng với người dùng. Không dùng thời gian tự động để kết luận đạt mục tiêu.
2. Ghi mốc thời gian, thao tác bị kẹt, sự trợ giúp, nhầm đơn vị và kết quả theo từng lượt. Tách quan sát khỏi giả thuyết. Ưu tiên sửa lỗi làm sai kết quả, mất dữ liệu hoặc chặn luồng. Kiểm tra lại từng lỗi, giữ bản sắc giao diện và chức năng DAY 01–13.
3. Kiểm chứng chuyển 400.000 tấn từ năm 4 lên năm 1, ΔNPV ở 10% là +2.875.705,21 USD. Ở 0%, hai NPV cùng bằng 59.480.000 USD. Nếu B giảm thêm 200.000 tấn đất đá năm 2 thì ΔNPV ở 0% là +600.000 USD. Thử 600.000 và 700.000 tấn, sửa qua cảnh báo, hoàn tác, lưu, mở lại và đối chiếu CSV. Giữ nguyên mô hình và nhắc giới hạn về tiếp cận quặng.
4. Bổ sung kiểm thử hồi quy cho lỗi phát hiện. Chạy npm run lint, npm test, npm run build và npm run test:e2e. Kiểm tra Chromium, axe, bàn phím, tablet và mobile 360/390 px cả hai hướng. Phân biệt thiết bị thật với giả lập. Cập nhật README, biên bản đã ẩn danh, tài liệu và ảnh liên quan.
5. Xem diff, tự commit, hợp nhất, push và xác minh origin/main theo AGENTS.md. Cuối phiên báo mức độ kiểm chứng mục tiêu 3 phút, vấn đề đã sửa, số liệu, giới hạn còn lại, trạng thái Git và tạo prompt DAY 15 cho kiểm tra phát hành demo.
```
