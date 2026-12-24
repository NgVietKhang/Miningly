# Mô hình sản lượng và dòng tiền 5 năm

[Quay lại kế hoạch](../README.md) · [Bảng nhập mẫu](../examples/miningly-cu-5y.csv) · [Giả định mẫu JSON](../examples/miningly-cu-assumptions.json)

Mỏ đồng An Sơn là ví dụ giả lập dùng để học và sàng lọc ý tưởng. Mục tiêu là tách ảnh hưởng của **thời điểm khai thác** khỏi ảnh hưởng của tổng lượng quặng. Hai phương án dùng chung giả định kinh tế để có thể so sánh trực tiếp.

## 1. Dữ liệu

Bảng đầu vào có một dòng cho mỗi năm vận hành từ 1 đến 5. Năm 0 được tạo riêng từ vốn đầu tư ban đầu. Dùng tấn hệ mét, USD theo giá cố định và tỷ lệ phần trăm. Khi tính, chia giá trị phần trăm cho 100 đúng một lần.

| Cột CSV | Ý nghĩa | Kiểm tra |
| --- | --- | --- |
| `year` | Năm khai thác | Đủ 1–5, không trùng năm |
| `ore_t` | Quặng khai thác và đưa vào tuyển trong năm, t | Số nguyên ≥ 0 |
| `waste_t` | Đất đá bóc, t | Số nguyên ≥ 0 |
| `cu_grade_pct` | Hàm lượng Cu trung bình trong quặng, % | Từ 0 đến 100. Giá trị `0.65` nghĩa là 0,65% |

**Quy ước nhập.** CSV mẫu dùng dấu phẩy ngăn cột, dấu chấm thập phân và không có dấu nhóm hàng nghìn. Khi dán từ Excel, tách cột bằng tab, nhận cả `0,65` và `0.65` cho hàm lượng. Báo lỗi cho ô trống, giá trị không hữu hạn hay định dạng mơ hồ. Hiện bản xem trước để người dùng kiểm tra rồi mới thay bảng đang dùng.

| Giả định chung cho A và B | Giá trị mẫu |
| --- | ---: |
| Công suất mỏ, quặng + đất đá | 5.000.000 t/năm |
| Công suất nhà máy tuyển, chỉ tính quặng | 2.000.000 t/năm |
| Thực thu Cu qua tuyển | 90% |
| Giá bán đồng thu hồi | 8.000 USD/t Cu |
| Khai thác quặng và đất đá | 3 USD/t vật liệu |
| Tuyển quặng | 12 USD/t quặng |
| Chi phí cố định | 4 triệu USD/năm vận hành |
| Vốn đầu tư ban đầu | 120 triệu USD tại năm 0 |
| Chi phí đóng mỏ | 8 triệu USD cuối năm 5 |
| Tỷ lệ chiết khấu thực | 10%/năm |

Trong tệp JSON, hậu tố `_pct` biểu thị phần trăm, ví dụ `90` nghĩa là 90%. Các khoản tiền dùng USD, khối lượng dùng tấn. Dùng chung tệp này cho ví dụ trên trang chủ và công cụ để tránh lệch giả định.

Hai công suất phải dương. Các khoản chi, giá và tỷ lệ chiết khấu nhập số không âm, thực thu trong khoảng 0–100%. Đây là giới hạn nhập cho mô hình học tập. Lưu số đầy đủ, chỉ làm tròn để hiển thị.

## 2. Phép tính

Với mỗi năm `t` từ 1 đến 5, gọi `O` là tấn quặng, `W` là tấn đất đá. Hàm lượng `g` và thực thu `R` đều đã đổi sang tỷ lệ thập phân.

| Kết quả | Công thức |
| --- | --- |
| Tổng lượng khai thác | `M = O + W` (t) |
| Hệ số bóc theo khối lượng (stripping ratio) | `W / O` (t/t). Nếu O = 0, trả về `null` và hiển thị “—” |
| Đồng chứa trong quặng | `C = O × g` (t Cu) |
| Đồng thu hồi | `Cu = C × R` (t Cu) |
| Doanh thu | `Cu × giá bán` (USD) |
| Chi phí khai thác | `M × đơn giá khai thác` (USD) |
| Chi phí tuyển | `O × đơn giá tuyển` (USD) |
| Chi phí cố định | Mức cố định (USD/năm), kể cả năm không có quặng |
| Chi phí vận hành | Khai thác + tuyển + cố định (USD), chưa gồm vốn đầu tư và đóng mỏ |
| Dòng tiền trước thuế | `CF₀ = −vốn đầu tư`. Với năm 1–5, lấy doanh thu trừ chi phí vận hành và trừ thêm chi phí đóng mỏ ở năm 5 |
| Giá trị hiện tại ròng | `NPV = CF₀ + Σ[t=1…5] CFₜ / (1 + r)ᵗ`, với r là tỷ lệ chiết khấu dạng thập phân |
| Chênh lệch | `ΔNPV = NPV(B) − NPV(A)` với cùng r. Tính trước khi làm tròn |

**Tính tay năm 1 của A.** Khai thác 1.200.000 tấn quặng và bóc 3.200.000 tấn đất đá, tổng cộng 4.400.000 tấn vật liệu. Hệ số bóc là 3.200.000 / 1.200.000 ≈ 2,67 t/t. Quặng chứa 1.200.000 × 0,0065 = 7.800 tấn Cu. Thu hồi 7.800 × 0,90 = 7.020 tấn Cu, bán với giá 8.000 USD/t Cu được 56,16 triệu USD. Chi phí vận hành là 13,20 triệu USD khai thác + 14,40 triệu USD tuyển + 4 triệu USD cố định = 31,60 triệu USD. Dòng tiền còn 24,56 triệu USD. Giá trị hiện tại của riêng năm này là 24,56 / 1,10 ≈ 22,33 triệu USD.

**Phạm vi DAY 02.** [Hàm tính](../src/domain/production.ts) dừng ở chi phí vận hành. [Kiểm thử phương án A](../src/data/sample.test.ts) đối chiếu từng năm và tổng 5 năm với 50.900 tấn Cu chứa, 45.810 tấn Cu thu hồi, doanh thu 366,48 triệu USD và chi phí vận hành 179 triệu USD. Dòng tiền, NPV, chuyển quặng và kiểm tra công suất là phần của [DAY 03](day-03.md).

## 3. Chuyển quặng và kiểm tra công suất

- Sao chép A sang B. Với mỗi lần dùng thanh trượt, tính lại từ trạng thái trước thao tác để tránh cộng dồn mỗi lần kéo. Nhập tay vào B không làm thay đổi A. Sửa giả định chung cập nhật cả hai.
- Chọn năm nguồn và đích khác nhau. Chuyển `x` tấn, với `0 ≤ x ≤ O_nguồn`. Quặng chuyển đi mang hàm lượng trung bình của nguồn. Giữ nguyên lịch đất đá. Hàm lượng mới ở đích là `(O_đích × g_đích + x × g_nguồn) / (O_đích + x)`. Khi mẫu số bằng 0, giữ nguyên giá trị cũ. Nguồn giữ nguyên hàm lượng.
- Sau thao tác, đối chiếu tổng tấn quặng và tổng đồng chứa `Σ(O × g)` trước và sau. Khi sửa tay trực tiếp, hiển thị chênh lệch hai tổng để người dùng biết cơ sở so sánh đã thay đổi.
- Kiểm tra riêng `M > công suất mỏ` và `O > công suất tuyển`. Bằng ngưỡng là đạt. Với mỗi lỗi, nêu năm, loại công suất và số tấn vượt. Nếu vượt ngưỡng, giữ số liệu giả định để tham khảo nhưng đánh dấu rõ trên kết quả và bản xuất. Không tự cắt sản lượng.
- Ví dụ cố định năm 4 → năm 1 dùng thanh trượt 0–800.000 tấn, bước 100.000 tấn. 800.000 tấn là khoảng trống nhà máy năm 1. Mỏ chỉ còn 600.000 tấn công suất, nên có thể quan sát khi nào mỏ quá tải.

## 4. Số chuẩn để đối chiếu

Kịch bản B chuyển 400.000 tấn từ năm 4 sang năm 1. Hai năm cùng có hàm lượng 0,65% Cu. Các dòng tiền dưới đây tính bằng triệu USD, dấu âm là tiền ra.

| Năm | Quặng A (triệu t) | Đất đá (triệu t) | Quặng B (triệu t) | Dòng tiền A | Dòng tiền B |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 | — | — | — | −120,00 | −120,00 |
| 1 | 1,20 | 3,20 | 1,60 | 24,56 | 37,28 |
| 2 | 1,80 | 3,20 | 1,80 | 50,12 | 50,12 |
| 3 | 2,00 | 2,80 | 2,00 | 44,00 | 44,00 |
| 4 | 2,00 | 2,40 | 1,60 | 52,40 | 39,68 |
| 5 | 1,00 | 1,40 | 1,00 | 8,40 | 8,40 |
| **Tổng** | **8,00** | **13,00** | **8,00** | **59,48** | **59,48** |

Cả hai thu hồi 45.810 tấn Cu. Với 10%, NPV của A là **17.812.255,75 USD**, B là **20.687.960,96 USD**. Chênh lệch **2.875.705,21 USD** đến từ việc nhận 12,72 triệu USD sớm hơn ba năm. Có thể kiểm tra riêng bằng `12.720.000 × (1 / 1,1 − 1 / 1,1⁴)`.

| Ca kiểm thử độc lập | Kết quả mong đợi |
| --- | --- |
| B là bản sao A, chuyển 0 tấn | ΔNPV = 0, số liệu từng năm trùng nhau |
| B chuyển 400.000 tấn như trên, r = 0% | NPV mỗi phương án bằng 59,48 triệu USD, ΔNPV = 0 |
| B chuyển 600.000 tấn từ năm 4 sang năm 1 | Năm 1 đạt đúng 5 triệu tấn vật liệu, không cảnh báo vượt ngưỡng |
| B chuyển 700.000 tấn cùng chiều | Năm 1 vượt công suất mỏ 100.000 tấn. Quặng 1,9 triệu tấn vẫn đạt giới hạn tuyển |
| Nhập 2,1 triệu tấn quặng và 2,4 triệu tấn đất đá | Chỉ vượt công suất tuyển 100.000 tấn |
| Chuyển 300.000 tấn từ năm 2 sang năm 1 của A trên một bản sao mới | Hàm lượng năm 1 thành 0,66%, tổng lượng đồng chứa không đổi |
| Năm 1 có 0 tấn quặng và 1 triệu tấn đất đá | Hệ số bóc “—”, doanh thu 0, dòng tiền −7 triệu USD |
| Hàm lượng năm 1 bằng 0, khối lượng giữ nguyên như A | Đồng thu hồi 0, dòng tiền −31,60 triệu USD |
| Chuyển nhiều hơn lượng có ở nguồn hoặc nhập số âm | Báo lỗi tại trường nhập, không ghi đè bản hợp lệ gần nhất |

## 5. Giới hạn khi diễn giải

Mô hình giả định toàn bộ quặng khai thác được tuyển ngay trong năm, toàn bộ Cu thu hồi được thanh toán theo một giá, các dòng tiền vận hành phát sinh cuối năm. Chưa mô phỏng tồn kho, thuế, phí tài nguyên, luyện kim ngoài khâu tuyển, vốn duy trì hay vốn lưu động.

Đưa quặng lên năm sớm hơn mà giữ nguyên lịch bóc đất đá là một **giả định để học và thử độ nhạy**. Đạt hai ngưỡng công suất vẫn cần kiểm tra khả năng tiếp cận thân quặng, trình tự tầng, bóc đất đá tiên quyết, địa kỹ thuật và thiết bị trước khi áp dụng tại mỏ. NPV ở đây là ước tính sơ bộ trước thuế.
