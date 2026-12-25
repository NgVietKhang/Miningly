# Thử Miningly trong 3 phút

[Tiến độ](../README.md) · [Prompt DAY 14](day-14.md) · [Số chuẩn](mo-hinh.md#4-số-chuẩn-để-đối-chiếu)

**Mục tiêu** là kiểm tra từng người mới có tự tạo được B, tìm ra giới hạn năm 1 và giải thích đúng chênh lệch NPV trong 180 giây. DAY 14 đã tự kiểm tra luồng. Chưa có số đo từ người dùng. Chỉ đọc phần đề bài cho người thử.

## Chuẩn bị

- Nếu có thể, thử riêng với một sinh viên và một người quen lập kế hoạch, đều chưa dùng Miningly. Xin đồng ý trước khi ghi chú. Dùng mã lượt, không ghi tên hay dữ liệu mỏ thật.
- Mỗi lượt mở trang chủ của cùng một bản build trong phiên riêng tư mới, chưa có bản lưu. Đợi tải xong. Không mở hướng dẫn, ảnh đáp án hay Planner trước. Không xóa dự án trong trình duyệt thường dùng.
- Ghi mã commit, trình duyệt, thiết bị thật hay giả lập, kích thước, hướng màn hình, mức thu phóng và cách nhập. Để người thử chọn bàn phím hoặc chạm. Khi lặp lại sau sửa, đánh dấu là lượt đã biết bài.

## Đọc cho người thử

> Bạn có lịch khai thác 5 năm của mỏ đồng An Sơn. Hãy giữ lịch A và tạo B để chuyển 400.000 tấn quặng từ năm 4 lên năm 1. So với A, giá trị hiện tại ròng của B thay đổi bao nhiêu và vì sao? Nếu vẫn giữ lịch bóc đất đá, có thể chuyển tối đa bao nhiêu tấn mà không vượt công suất năm 1? Thử chuyển 700.000 tấn và cho biết giới hạn nào bị vượt, vượt bao nhiêu.

Bắt đầu khi đọc xong và người thử được thao tác trên trang chủ. Bấm mốc theo thứ tự thực tế. Dừng khi người thử hoàn thành cả ba phần và trả lời, hoặc ghi dừng ở giây 180. Không gợi ý trong lượt đo. Nếu cần trợ giúp, ghi giây và lời gợi ý, đánh dấu lượt có hỗ trợ. Cho thử tiếp sau mốc 180 để tìm nguyên nhân. Thời gian đó ghi riêng.

## Phiếu cho từng lượt

| Mốc hoặc thông tin | Ghi nhận |
| --- | --- |
| Mã lượt, nhóm, bản build, thiết bị, cách nhập | |
| Mở Planner, tạo B | … s / … s |
| Chuyển đúng 400.000 tấn, đọc ΔNPV kèm đơn vị | … s / … s |
| Giải thích vì sao có chênh lệch | … s · lời giải thích |
| Tìm mức tối đa, nhận ra cảnh báo ở 700.000 tấn | … s / … s |
| Kết thúc hoặc dừng | … s · tự làm / có hỗ trợ / chưa xong |
| Chỗ dừng lâu, nhầm lẫn, lỗi số liệu, trợ giúp | thao tác, quan sát, thời điểm |
| Kết luận và việc cần kiểm tra lại | đạt / chưa đạt / chưa đo |

## Đáp án dành cho người quan sát

- **Tạo B đúng.** A giữ nguyên. B có 1.600.000 tấn quặng ở cả năm 1 và năm 4. Tổng quặng mỗi lịch vẫn là 8 triệu tấn.
- **Giải thích đúng.** Với chiết khấu 10%/năm, B cao hơn A khoảng 2,88 triệu USD (+2.875.705,21 USD). Cùng 12,72 triệu USD thu sớm hơn ba năm có giá trị hiện tại cao hơn. Chấp nhận số làm tròn theo màn hình và diễn đạt tương đương. Tổng dòng tiền chưa chiết khấu giữ nguyên.
- **Giới hạn đúng.** Có thể chuyển tổng cộng 600.000 tấn. Ở 700.000 tấn, mỏ vượt 100.000 tấn vì tính cả đất đá. Nhà máy tuyển còn 100.000 tấn. Thanh trượt cho phép thử đến 800.000 tấn, cao hơn mức mỏ có thể tiếp nhận trong ví dụ này.
- **Đạt** khi cả ba phần đúng, không trợ giúp và không quá 180 giây. Báo riêng từng lượt. Nếu chỉ tự kiểm tra hoặc chạy Playwright, ghi “chưa đo với người dùng”. Không suy ra tỷ lệ thành công chung từ hai lượt.

Sau khi dừng đồng hồ, hỏi người thử điều gì khiến họ ngập ngừng. Có thể kiểm tra thêm đường từ cảnh báo đến ô cần sửa, quay về so sánh, hoàn tác và dự đoán ở 0%. Ghi riêng nhận xét và giả thuyết cải tiến. Đạt công suất chưa xác nhận có thể tiếp cận quặng theo trình tự khai thác.

**Theo dõi sau DAY 14.** Ghi cách người thử phân biệt tổng mức chuyển với phần có thể chuyển thêm, cách xử lý dấu nhóm và lời giải thích bằng ngôn ngữ của họ. Tách gợi ý có sẵn trong giao diện khỏi trợ giúp của người quan sát. [Biên bản tự kiểm tra và các giả thuyết cần kiểm chứng](kiem-chung-3-phut.md).
