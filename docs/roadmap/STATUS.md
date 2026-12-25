# Miningly · Tiến độ qua các phiên

**Tiếp theo — P01** · [Mở prompt](PROMPTS.md#p01) · [Đọc phạm vi](PHASES.md) · [Quy tắc bàn giao](README.md)

**Mốc gốc** — DAY 15, `68b4e70`. Đã chuẩn bị kế hoạch, kiểm tra hai đường dẫn public và tính các số tham chiếu trên dữ liệu giả lập. Chưa thay UI hay triển khai tính năng của P01–P20.

| Phase | Đầu ra | Trạng thái | Bằng chứng cần ghi |
| --- | --- | --- | --- |
| [P01](PROMPTS.md#p01) | Bảo vệ kết quả trước khi đổi ngôn ngữ | Tiếp theo | Mở lại B ở năm 3, giữ đúng ΔNPV +2,875,705.21 USD. |
| [P02](PROMPTS.md#p02) | Báo cáo tiếng Anh cho Excel | Chưa làm | Tính lại NPV và công suất từ hai tệp tải thật. |
| [P03](PROMPTS.md#p03) | Chuyển toàn bộ giao diện sang tiếng Anh | Chưa làm | Toàn bộ đường đi, gồm 404 và lỗi lưu, dùng tiếng Anh. |
| [P04](PROMPTS.md#p04) | Biến GitHub thành tài liệu kiểm chứng | Chưa làm | Thử được 400k, 0% và 700k từ README tiếng Anh. |
| [P05](PROMPTS.md#p05) | Cho người mới thử ngay trên trang chủ | Chưa làm | Mở demo 700k thấy quá tải. Bản lưu cá nhân nguyên vẹn. |
| [P06](PROMPTS.md#p06) | Portfolio đầu tiên và câu chuyện người làm | Chưa làm | Có bài ngắn, giới hạn, bằng chứng và liên kết thử mẫu. |
| [P07](PROMPTS.md#p07) | Tìm lần chuyển quặng tốt nhất | Chưa làm | Y4 → Y1 ở 10%, Y5 → Y1 ở 5%, giữ A ở 0%. |
| [P08](PROMPTS.md#p08) | Giải thích vì sao một phương án thắng | Chưa làm | Giải thích chênh lệch 60,174.73 USD giữa hai lựa chọn. |
| [P09](PROMPTS.md#p09) | Áp dụng vào B và hoàn tác | Chưa làm | Hoàn tác khôi phục cả trường hợp ban đầu chỉ có A. |
| [P10](PROMPTS.md#p10) | Tìm khi nào quyết định đổi chiều | Chưa làm | Nhìn thấy đổi hạng tại khoảng 6.6452% và ca NPV âm. |
| [P11](PROMPTS.md#p11) | Kiểm chứng độc lập và tái lập | Chưa làm | Một lệnh kiểm chứng đúng đến cent và phát hiện sai lệch. |
| [P12](PROMPTS.md#p12) | Hoàn thiện bài phân tích chính | Chưa làm | Một bài chính dẫn được tới demo, dữ liệu, mã và giới hạn. |
| [P13](PROMPTS.md#p13) | Kiểm tra độc lập và chốt bản có thể gửi | Chưa làm | Có URL đã kiểm tra, bản in và gói chạy cục bộ. |
| [P14](PROMPTS.md#p14) | Thử với người mới và khóa phạm vi | Chưa làm | Chốt bản ổn định, lời giới thiệu ngắn và trạng thái kiểm chứng. |
| [P15](PROMPTS.md#p15) | Mô hình hóa quan hệ bóc đất và tiếp cận quặng | Tùy chọn | Kiểm tra đúng 5 gói, 3 năm và hai quan hệ trước sau. |
| [P16](PROMPTS.md#p16) | So quy tắc đơn giản với lời giải chính xác | Tùy chọn | Hai lịch đạt. Chênh lệch PV 462,058.60 USD ở 10%. |
| [P17](PROMPTS.md#p17) | Cho thấy quặng nào đã tiếp cận được | Tùy chọn | Năm 2 chỉ một lịch tiếp cận được H ngay đầu năm. |
| [P18](PROMPTS.md#p18) | Định lượng giá trị của điều kiện tiếp cận | Tùy chọn | Giải thích được phần giá trị tăng do nới ràng buộc. |
| [P19](PROMPTS.md#p19) | Bài phân tích thứ hai và phần đối chiếu | Tùy chọn | Hai bài riêng, phân biệt NPV dự án và PV đóng góp. |
| [P20](PROMPTS.md#p20) | Phát hành mở rộng và kế hoạch bảo trì | Tùy chọn | Cả hai nghiên cứu tái lập được và URL cũ vẫn dùng được. |

## Cập nhật trước khi kết thúc

- Đổi trạng thái dòng đã làm thành **Đã kiểm tra**, **Đang làm**, **Bị chặn** hoặc **Hoãn**. Thay cột bằng chứng bằng đường dẫn tệp, test hoặc URL có thật. Sửa cả mục “Tiếp theo” và liên kết đầu trang.
- Ghi một mục ngắn bên dưới gồm mã phase, quyết định, lệnh đã chạy, kết quả, phần chưa kiểm chứng và lý do nếu chuyển thứ tự. Không đưa dữ liệu riêng lên repo.
- Chỉ chuyển tiếp khi đầu ra tương ứng đã đạt. Không giả định commit lên main đồng nghĩa triển khai thành công. Báo revision và tình trạng remote cuối cùng trong phản hồi.
- Kết thúc bằng một khối prompt từ [danh sách](PROMPTS.md). Nếu đang chặn, ghi cụ thể cách tiếp tục cùng phase. Khi kết thúc P14, giữ bản ổn định và chỉ cung cấp prompt P15 cho lần mở rộng sau. Sau P20 dùng prompt bảo trì.

## Nhật ký kiểm chứng

**Phát hành cần theo dõi** — [Run trên main](https://github.com/NgVietKhang/Miningly/actions/runs/51808318575) đạt build nhưng deploy bị chặn bởi chính sách chỉ cho phép nhánh `gh-pages`. P01 đối chiếu lại và ghi phương án. Không chặn kiểm thử cục bộ.

**Lập kế hoạch** — Kiểm tra trang chủ và Planner năm 3 trên GitHub Pages, cả hai tải được. Đối chiếu [hai bài toán](EXPERIMENT.md) bằng phép tính độc lập, chưa có thuật toán tìm kiếm hoặc lab trong sản phẩm. Chưa đo thử với người dùng mới.
