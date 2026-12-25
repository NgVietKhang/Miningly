# DAY 14 · Biên bản tự kiểm tra luồng 3 phút

**Chưa đo với người dùng.** Không có sinh viên hay người làm kế hoạch tham gia phiên này. Đã đi hết luồng trên bản build. Vẫn cần quan sát xem người mới có tự tìm ra giới hạn và giải thích được NPV trong 180 giây hay không. Không có tỷ lệ thành công hoặc thời gian hoàn thành của người dùng để báo cáo.

[Kịch bản và phiếu trống](thu-nghiem-3-phut.md) · [Tự thử](../README.md#tuong-tac) · [Mô hình](mo-hinh.md#gioi-han-chuyen) · [DAY 15](day-15.md)

## Trước khi sửa

Hai lượt tự kiểm tra từng bước trên commit `3b6ad37`. Mỗi lượt bắt đầu ở trang chủ đã tải xong trong một phiên Chromium 156.0.8078.79 mới, thu phóng 100%, dữ liệu An Sơn giả lập. Dùng Playwright điều khiển trình duyệt, dừng để xem từng trạng thái. Các mốc tính bằng giây kể từ khi bắt đầu thao tác, gồm cả thời gian giữa các lệnh. Cột “Giải thích” ghi lúc mở được nội dung so sánh. Không có lời đáp của người thử.

| Lượt kỹ thuật | Planner | Tạo B | Chuyển đúng 400.000 t | Thấy ΔNPV kèm đơn vị | Giải thích | Thử 600.000 t | Cảnh báo 700.000 t và dừng |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| K1 · 1.440 × 900, ngang, bàn phím | 9,7 | 15,1 | 16,0 | 16,0 | 25,7 | 32,2 | 32,7 |
| T1 · 360 × 740, dọc, chạm giả lập và gõ số | 0,6 | 0,8 | 16,5 | 16,6 | 16,8 | 22,3 | 22,7 |

- **K1** dùng Tab và Enter mở mỏ mẫu, tạo B, nhấn → bốn lần. Ở giây 16, viền tiêu điểm cắt qua nhãn 0 và 800.000 tấn. Dùng Shift+Tab năm lần để đến **So sánh theo năm**, Esc để quay lại. Đọc được +2.875.705,21 USD và hai khoản dòng tiền bù nhau. Không cần sửa số hay đổi đơn vị.
- **T1** cố ý gõ `400.000` theo cách hiển thị. Giây 9,9, Enter giữ lỗi. Số tấn cuối cùng hợp lệ là 400 nên ΔNPV chỉ là +2.875,71 USD. Chọn lại toàn bộ và gõ `400000` mới ra +2.875.705,21 USD. Đây là lỗi định dạng được chủ động thử. Chưa có quan sát nào về việc người mới nhầm tấn với triệu tấn hay USD với triệu USD.
- **Cả hai lượt** đã biết đề và đáp án. Không có người hướng dẫn hay trợ giúp bên ngoài. Năm 1 chạm ngưỡng mỏ khi chuyển 600.000 tấn. Ở 700.000 tấn, mỏ vượt 100.000 tấn và tuyển còn 100.000 tấn. Đã thử riêng đường từ cảnh báo đến ô đất đá, sửa và hoàn tác sau mốc dừng.

## Quan sát và kiểm tra lại từng điểm

| Tình huống trên DAY 13 | Thay đổi và kết quả trên `fcac30a` |
| --- | --- |
| T1 sau lượt chính, chạm vạch 400.000 sau khi nhập 412.345 tấn vẫn giữ 412.345. Nhập 900.000 rồi nhấn End vẫn giữ 900.000. | Chọn lại vạch bằng chuột hay chạm, hoặc dùng Home và End, áp dụng đúng vạch. Tab đến thanh vẫn giữ số đã nhập. Hoàn tác trả lại số chính xác. [Viền mới bao quanh cả hai nhãn](transfer.webp). |
| Sai dấu nhóm làm Enter không kết thúc lần nhập. Khi xoay ngang, thông báo có thể nằm dưới màn hình. | Enter đưa lỗi vào vùng nhìn thấy và giữ ô nhập. [Xác nhận bỏ dấu chấm](transfer-360.webp) bằng chạm hoặc Tab và Enter để áp dụng 400.000 tấn. Có thể hoàn tác. Không gợi ý với `1.5`, `1,000` hay `2.000.001` vượt nguồn mẫu. |
| Thanh dừng ở 800.000 tấn, nguồn có 2.000.000 tấn, sau khi chuyển 400.000 tấn mỏ còn 200.000 tấn. Muốn biết tổng có thể chuyển phải cộng lại. | Năm nhận hiện thêm [mức chuyển tối đa](transfer-mobile.webp). Đã thử cả trường hợp tuyển giới hạn, nguồn ít quặng hơn công suất còn trống và năm nhận đã quá tải từ trước. [Cảnh báo trên tablet](transfer-tablet.webp) và [khi xoay ngang](transfer-landscape.webp) vẫn dẫn đến ô đúng năm. |
| Ngăn so sánh liệt kê chênh lệch PV năm 1 và 4. Người đọc phải tự liên hệ hai năm với thời gian chiết khấu. | [Phần đầu ngăn](timing.webp) nêu B nhận 12,72 triệu USD sớm hơn ba năm nên khoản này chịu chiết khấu ít hơn. Thử chiều ngược lại cũng cho lời giải thích đúng hướng. |

**Giả thuyết cần kiểm chứng.** Người mới có thể nhầm vạch cuối thanh với giới hạn mỏ, hoặc đọc mức 600.000 tấn là lượng có thể chuyển thêm. Trong lần thử với người dùng, ghi cách họ tìm và diễn giải hai con số. Sau khi dừng đồng hồ mới hỏi thêm về cách họ đọc hai mức chuyển và điều gì xảy ra ở 0%. Chưa có căn cứ để nói các sửa đổi rút ngắn thời gian học.

## Lượt chạy lại đã biết bài

Cùng trình duyệt, thu phóng, dữ liệu và quy tắc phiên sạch. Bản production của `fcac30a`, Node.js 24.22.3. K2 đi bằng phím. Các lượt T dùng chạm giả lập, gõ `400.000`, chọn nút sửa rồi nhập hai mức tiếp theo. Không dùng điện thoại, tablet hoặc bàn phím ảo thật. Bảng ghi **thời điểm Playwright kiểm tra được từng trạng thái**, tính bằng giây. Lần chạy này đi liên tục có chụp ảnh, khác cách dừng xem từng bước ở K1 và T1. Không so sánh tốc độ hai lần chạy.

| Lượt | Kích thước (px) | Planner | Tạo B | 400.000 t | Thấy ΔNPV kèm đơn vị | Nội dung giải thích | 600.000 t | 700.000 t và dừng |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| K2 | 1.440 × 900 | 1,2 | 2,3 | 3,4 | 3,4 | 4,8 | 7,2 | 8,2 |
| T2 | 768 × 1.024 | 1,0 | 1,4 | 2,5 | 2,5 | 3,0 | 4,3 | 5,2 |
| T3 | 1.024 × 768 | 0,9 | 1,1 | 2,4 | 2,4 | 3,2 | 4,4 | 5,3 |
| T4 | 360 × 740 | 0,9 | 1,2 | 2,6 | 2,6 | 3,4 | 4,7 | 5,6 |
| T5 | 740 × 360 | 0,9 | 1,1 | 2,3 | 2,3 | 2,8 | 4,3 | 5,1 |
| T6 | 390 × 844 | 0,9 | 1,2 | 2,4 | 2,4 | 2,9 | 4,5 | 5,4 |
| T7 | 844 × 390 | 1,0 | 1,2 | 2,3 | 2,4 | 2,9 | 4,3 | 5,4 |

Khi chuẩn bị lượt K2, mã tự động gửi Tab ngay khi URL đổi và mở nhầm ngăn xuất CSV. Đã cho mã đợi nút tạo B hiện ra trước khi đi tiếp bằng Tab, rồi chạy lại từ phiên sạch. Các lượt trong bảng đều hiển thị đúng số và đơn vị, không có bước bị chặn hay cần can thiệp ngoài kịch bản. Đã kiểm tra tràn ngang ở các trạng thái chụp. Sau mốc cuối, chọn cảnh báo, sửa đất đá năm 1 từ 3.200.000 xuống 3.100.000 tấn. Tổng vật liệu về 5.000.000 tấn. Dùng Ctrl+Z hoặc **Về so sánh A/B → Hoàn tác**, tải lại và xác nhận còn 700.000 tấn chuyển cùng cảnh báo. Giảm bóc là phép thử số. Cần kiểm tra trình tự tầng và khả năng tiếp cận quặng trước khi áp dụng.

## Đối chiếu độc lập

Tải 11 CSV từ Chromium 360 × 740. Dùng Python `csv` và `Decimal` đọc đủ 52 dòng × 12 cột mỗi tệp, tính lại doanh thu, chi phí, CF, PV từng năm và hai mức vượt từ đầu vào. So tổng PV với J27, J45 và chênh lệch với J52, làm tròn sau khi cộng. Các giá trị khớp đến cent. Không mở trực tiếp trong Microsoft Excel.

| Lịch B, năm 4 → 1 | Chiết khấu | NPV A (USD) | NPV B (USD) | B − A (USD) | Năm 1 của B |
| --- | ---: | ---: | ---: | ---: | --- |
| 400.000 t | 10% | 17.812.255,75 | 20.687.960,96 | +2.875.705,21 | Mỏ còn 200.000 t |
| 400.000 t | 0% | 59.480.000,00 | 59.480.000,00 | 0,00 | Mỏ còn 200.000 t |
| 400.000 t, giảm bóc năm 2 đi 200.000 t | 10% | 17.812.255,75 | 21.183.828,73 | +3.371.572,98 | Mỏ còn 200.000 t |
| Cùng lịch giảm bóc | 0% | 59.480.000,00 | 60.080.000,00 | +600.000,00 | Mỏ còn 200.000 t |
| 600.000 t | 10% | 17.812.255,75 | 22.125.813,56 | +4.313.557,82 | Mỏ vừa đủ |
| 700.000 t | 10% | 17.812.255,75 | 22.844.739,87 | +5.032.484,12 | Mỏ vượt 100.000 t, chỉ tham khảo |
| 700.000 t, giảm bóc năm 1 đi 100.000 t | 10% | 17.812.255,75 | 23.117.467,14 | +5.305.211,39 | Mỏ vừa đủ |

- Mỗi lịch vẫn có 8 triệu tấn quặng và 50.900 tấn Cu chứa. Với 400.000 tấn, năm 1 và năm 4 của B cùng có 1.600.000 tấn quặng. Chỉ chuyển quặng giữ tổng CF trước thuế ở 59,48 triệu USD. Giảm bóc năm 2 tiết kiệm 200.000 × 3 = 600.000 USD.
- Bốn tệp còn lại trùng từng byte với tệp tương ứng trong bảng. Hai tệp sau bài tập 0% (có và không giảm bóc năm 2) giữ nguyên cả bản lưu. Hai tệp sau hoàn tác rồi tải lại ở 400.000 tấn và sau hoàn tác rồi **Tiếp tục dự án** ở 700.000 tấn giữ nguyên kết quả. Muốn có CSV ở 0% phải đổi **Giả định**.
- Hai tệp xuất khớp từng byte với [mẫu 400.000 tấn ở 10%](../examples/miningly-ab-5y-vi.csv) và [mẫu giảm bóc ở 0%](../examples/miningly-ab-5y-zero-vi.csv). Ở 700.000 tấn, E46 bằng 100000 và E47 bằng 0.

**Kiểm tra repo.** `npm run lint` và `npm run build` thành công. `npm test` qua 164 ca. `npm run test:e2e -- --timeout=90000` qua 162 ca Chromium, gồm [bốn ca mới trên ba cấu hình](../tests/transfer.spec.ts). axe không phát hiện vi phạm trong các kiểm tra đã chạy. Vẫn cần thử bàn phím ảo, trình đọc màn hình và thao tác chạm trên thiết bị thật.
