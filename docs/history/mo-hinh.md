> DAY 01–15 archive · Vietnamese interface and historical instructions. [Current English guide](../../README.md)

# Mô hình sản lượng và dòng tiền 5 năm

[Quay lại kế hoạch](README.md) · [Bảng nhập mẫu](../../examples/miningly-cu-5y.csv) · [Giả định mẫu JSON](../../examples/miningly-cu-assumptions.json)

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
| Giá trị hiện tại từng năm | `PV₀ = CF₀`. Với năm 1–5, `PVₜ = CFₜ / (1 + r)ᵗ`, trong đó `r = discount_rate_pct / 100` |
| Giá trị hiện tại ròng | `NPV = CF₀ + Σ[t=1…5] CFₜ / (1 + r)ᵗ`, với r là tỷ lệ chiết khấu dạng thập phân |
| Chênh lệch | `ΔNPV = NPV(B) − NPV(A)` với cùng r. Tính trước khi làm tròn |

**Tính tay năm 1 của A.** Khai thác 1.200.000 tấn quặng và bóc 3.200.000 tấn đất đá, tổng cộng 4.400.000 tấn vật liệu. Hệ số bóc là 3.200.000 / 1.200.000 ≈ 2,67 t/t. Quặng chứa 1.200.000 × 0,0065 = 7.800 tấn Cu. Thu hồi 7.800 × 0,90 = 7.020 tấn Cu, bán với giá 8.000 USD/t Cu được 56,16 triệu USD. Chi phí vận hành là 13,20 triệu USD khai thác + 14,40 triệu USD tuyển + 4 triệu USD cố định = 31,60 triệu USD. Dòng tiền còn 24,56 triệu USD. Giá trị hiện tại của riêng năm này là 24,56 / 1,10 ≈ 22,33 triệu USD.

**Đối chiếu 5 năm của A.** [Kiểm thử dữ liệu mẫu](../../src/data/sample.test.ts) xác nhận 50.900 tấn Cu chứa, 45.810 tấn Cu thu hồi, doanh thu 366,48 triệu USD và chi phí vận hành 179 triệu USD. Cuối năm 5, dòng tiền là 39,60 − 23,20 − 8,00 = 8,40 triệu USD. Cộng cả năm 0, tổng dòng tiền chưa chiết khấu là −120 + 366,48 − 179 − 8 = 59,48 triệu USD.

**Kết quả DAY 03.** [`calculateProject`](../../src/domain/production.ts) nhận lịch và giả định đã kiểm tra. `yearZero` chứa khoản đầu tư ban đầu. `schedule` vẫn có đúng 5 năm vận hành, mỗi năm thêm `closureCostUsd`, `cashFlowUsd` và `presentValueUsd`. Cả `totalCashFlowUsd` và `npvUsd` đều tính từ năm 0. `compareProjects(A, lịchB)` dùng giả định của A cho cả hai lịch và trả về `a`, `b`, `deltaNpvUsd`. [Vitest](../../src/domain/project.test.ts) đối chiếu cả hai lịch với bảng ở mục 4.

**Hiển thị DAY 04.** [Planner](../../src/pages/Planner.tsx) lấy NPV toàn dự án từ `project.npvUsd` và mức chiết khấu từ `project.assumptions.discount_rate_pct`. Khi chọn một năm, phần chi tiết đọc `cashFlowUsd` và `closureCostUsd` của đúng năm đó. [Bảng 5 năm](../../src/components/Schedule.tsx) dùng cùng kết quả. Các khoản tiền trên màn hình chính được chia cho 1.000.000 và làm tròn đến hai chữ số thập phân khi hiển thị. “Cách tính” dùng USD để đối chiếu.

Ví dụ, năm 3 có dòng tiền 44,00 triệu USD và năm 4 có 52,40 triệu USD. Chọn năm 5 sẽ thấy riêng 23,20 triệu USD vận hành và 8,00 triệu USD đóng mỏ, còn 8,40 triệu USD dòng tiền. NPV trước thuế vẫn là 17,81 triệu USD ở 10%/năm vì lịch khai thác và giả định của A giữ nguyên. Năm 0 được tính vào NPV nhưng không có trong bảng và biểu đồ sản lượng.

### Bản nháp trong Planner từ DAY 05

[Trình sửa](../../src/data/draft.ts) sao chép lịch và 10 giả định từ A trong bộ nhớ. Mỗi lần nhập hợp lệ thay đúng một giá trị đầu vào rồi Planner gọi `calculateProject`. Biểu đồ, bảng, chi tiết năm, “Cách tính” và ngăn giả định đọc cùng kết quả. Đổi năm chỉ đổi phần chi tiết. Từ DAY 10, khi mở lại Planner, [bản lưu](#luu-du-an) cung cấp đầu vào hợp lệ gần nhất. URL chỉ lưu năm.

- Nhập quặng và đất đá bằng số nguyên tấn, không có dấu nhóm. Các trường khác cho phép một dấu thập phân, ví dụ `0,625` hoặc `0.625` cho hàm lượng 0,625%. Khi rời ô, số hợp lệ hiển thị theo định dạng Việt Nam. Không dùng số hiển thị để tính tiếp.
- Ô trống, số âm, chuỗi nhập dở như `0,`, ký hiệu mũ, định dạng lẫn dấu hoặc giá trị ngoài miền có báo lỗi riêng. Giới hạn số nhập ở `Number.MAX_SAFE_INTEGER` để tránh mất độ chính xác của phần nguyên. Chiết khấu có thể bằng 0 và không bị giới hạn ở 100% như hàm lượng và thực thu. Hai công suất luôn phải dương.
- Chuỗi đang sửa và giá trị hợp lệ gần nhất của mỗi ô được giữ riêng. Nếu ô giá lỗi, các thay đổi hợp lệ khác vẫn tính theo giá hợp lệ gần nhất. Nút **Khôi phục mẫu A** xóa cả lỗi, đặt lại lịch và giả định. Có thể xem kết quả vượt công suất để học, với cảnh báo và sản lượng giữ nguyên.

**Đối chiếu năm 3** với từng thay đổi độc lập từ A, tính bằng USD. Xem [kiểm thử bản nháp](../../src/data/draft.test.ts) và [kiểm thử trình duyệt](../../tests/editing.spec.ts).

| Ca | Dòng tiền năm 3 | NPV dự án |
| --- | --- | ---: |
| Giá đồng 8.500 USD/t Cu | 10.800 × 8.500 − 42.400.000 = 49.400.000 | 35.278.624,16 |
| Quặng năm 3 còn 1.900.000 t | 10.260 × 8.000 − 40.900.000 = 41.180.000 | 15.693.548,01 |
| Đơn giá tuyển 13 USD/t quặng | 86.400.000 − (14.400.000 + 26.000.000 + 4.000.000) = 42.000.000 | 11.744.165,51 |
| Chiết khấu 0% | 44.000.000, giữ nguyên dòng tiền cả 5 năm | 59.480.000,00 |

Giá đồng và đơn giá tuyển áp dụng cho cả 5 năm. Khi chỉ sửa quặng năm 3, đồng thu hồi là 1.900.000 × 0,60% × 90% = 10.260 t Cu. Riêng dòng tiền năm 3 thay đổi nên NPV giảm 2.820.000 / 1,1³ USD. Nhập tay không tự phân bổ phần quặng giảm sang năm khác.

<a id="dong-tien"></a>

### Đọc dòng tiền và NPV từ DAY 07

[Biểu đồ dòng tiền trước thuế](../cash-flow.webp) đặt vốn đầu tư `yearZero` và 5 năm trong `schedule` trên cùng một thang đo. Cột đặc dấu + là tiền vào ròng. Cột kẻ sọc dấu − là tiền ra ròng. Hình thoi trên đường 0 chỉ năm có dòng tiền bằng 0. Năm 0 không có sản lượng và không chọn được như năm vận hành. Chỉnh vốn ở **Giả định**.

**Mẫu A ở 10%/năm**, tính bằng triệu USD. Mỗi dòng dùng `cashFlowUsd` và `presentValueUsd` do `calculateProject` trả về.

| Năm | Dòng tiền trước thuế (CF) | Quy về năm 0 | Giá trị hiện tại (PV) |
| --- | ---: | --- | ---: |
| 0 | −120,00 | Chi ngay | −120,00 |
| 1 | 24,56 | 24,56 ÷ 1,10 | 22,33 |
| 2 | 50,12 | 50,12 ÷ 1,10² | 41,42 |
| 3 | 44,00 | 44,00 ÷ 1,10³ | 33,06 |
| 4 | 52,40 | 52,40 ÷ 1,10⁴ | 35,79 |
| 5 | 8,40 | 8,40 ÷ 1,10⁵ | 5,22 |
| **Tổng** | **59,48** | **NPV trước thuế** | **17,81** |

[Giải thích NPV](../npv.webp) dùng `totalCashFlowUsd` và `npvUsd` cho hai tổng, **tính trước khi làm tròn**. Nếu cộng các PV đã làm tròn trong bảng sẽ được 17,82 triệu USD. Cộng các PV gốc rồi làm tròn đến cent cho kết quả **17.812.255,75 USD**. Cả hai tổng đã bao gồm vốn năm 0 và chi phí đóng mỏ cuối năm 5.

**Thử từng thay đổi độc lập từ A.**

- Chiết khấu 0% làm mẫu số của từng PV bằng 1. PV năm 1 tăng từ 22,33 lên 24,56 triệu USD. Tổng PV bằng tổng CF là 59,48 triệu USD. Khối lượng khai thác, doanh thu và các khoản chi đều giữ nguyên.
- Hàm lượng Cu năm 1 bằng 0% làm doanh thu năm đó bằng 0. CF năm 1 là −31,60 triệu USD và PV ở 10% là khoảng −28,73 triệu USD.
- Chi phí đóng mỏ 16.400.000 USD làm CF năm 5 bằng 39,60 − 23,20 − 16,40 = 0 triệu USD. Các năm trước giữ nguyên. Khi vốn ban đầu bằng 0, cả CF và PV năm 0 hiển thị 0,00.

[Vitest](../../src/components/cashFlow.test.ts) và [Playwright](../../tests/cash-flow.spec.ts) kiểm tra các ca trên. Nhãn cột dùng ký hiệu khoa học khi số quá lớn hoặc làm tròn sẽ che mất dấu của khoản tiền nhỏ. Khi nhập sai, phần giải thích dùng số hợp lệ gần nhất của ô đó. Nếu vượt công suất, kết quả chỉ để tham khảo và sản lượng vẫn giữ nguyên.

## 3. Chuyển quặng và kiểm tra công suất

<a id="phuong-an"></a>

### Phương án A và B từ DAY 08

[Planner](../../src/pages/Planner.tsx) khởi đầu với một bản nháp A nếu chưa có dự án đã lưu. **Tạo B từ A** sao chép 5 dòng đầu vào hợp lệ gần nhất của A. A và B có lịch, chuỗi nhập và lỗi tại ô riêng. Chọn phương án nào thì bảng sửa lịch đó. Sửa A sau khi tạo B sẽ thay đổi mốc đối chiếu, B vẫn giữ lịch của mình. Trong cả hai trường hợp, [trình quản lý phương án](../../src/data/scenarios.ts) chỉ lưu một bộ 10 giả định chung, kể cả khi đang nhập dở.

- **Thử chuyển trên B.** Lưu lịch trước lần thử. Mỗi số tấn mới đưa vào `transferOre` cùng lịch này. Ví dụ, kéo 400.000 rồi 600.000 tấn từ năm 4 lên năm 1 cho 1.800.000 tấn quặng ở năm 1. Trả về 0 hoặc đổi cặp năm sẽ bỏ lần chuyển đang thử. Đổi năm xem trên biểu đồ, chuyển A/B hoặc sửa giả định vẫn giữ lần chuyển.
- **Nhập chính xác.** Chỉ nhập chữ số liền. Thanh trượt dừng ở bội số 100.000 tấn lớn nhất không vượt 800.000 tấn và lượng ở nguồn. Nếu nguồn dưới 100.000 tấn, dùng ô số. Nếu nhập `412345`, nút trượt nằm ở vạch gần nhất nhưng phép tính dùng đủ 412.345 tấn. Số trống, âm, lẻ, quá lớn hoặc vượt nguồn giữ kết quả hợp lệ gần nhất và báo lỗi cạnh ô.
- **Sửa bảng B.** Khi một giá trị thực sự thay đổi, lịch sau khi sửa trở thành mốc mới và số tấn chuyển về 0. Ô lỗi trong lịch B cần sửa trước khi dùng lại công cụ chuyển. Hai tổng ngay trên bảng dùng `oreTotals` của lịch hiện tại. Chênh lệch tính bằng B trừ A, cùng dung sai cho tổng Cu như phép chuyển. Thay đổi đất đá có thể làm đổi NPV ngay cả khi hai tổng này bằng nhau.
- **Đối chiếu.** `compareProjects` tính hai NPV và chênh lệch từ số gốc. Với ví dụ mục 4, lấy 20,69 trừ 17,81 cho 2,88 triệu USD theo số hiển thị. Chênh lệch tính trước khi làm tròn là 2.875.705,21 USD đến cent. Nếu một trong hai lịch vượt công suất, kết quả so sánh chỉ để tham khảo. Chọn phương án tương ứng để xem từng cảnh báo và đến ô cần kiểm tra.
- **Đặt lại.** Trả B về A sao chép lại lịch A hiện tại, giữ giả định chung và chọn lại cặp 4 → 1 ở 0 tấn. Khôi phục mẫu A xóa B và khôi phục cả lịch lẫn giả định mẫu. Cả hai thao tác giữ năm trên URL. Khôi phục mẫu A cũng xóa bản lưu cục bộ.

[Xem giao diện](../scenarios.webp) · [Kiểm thử trạng thái](../../src/data/scenarios.test.ts) · [Kiểm thử trình duyệt](../../tests/scenarios.spec.ts)

<a id="so-sanh"></a>

### Đối chiếu A/B và hoàn tác từ DAY 09

[So sánh theo năm](../comparison.webp) dùng `compareSchedules` trong [scenarios.ts](../../src/data/scenarios.ts). Hàm ghép các dòng của hai kết quả `compareProjects` theo năm. Với mỗi chỉ tiêu, lấy **B trừ A**. Dấu + nghĩa là B lớn hơn A, dấu − nghĩa là B nhỏ hơn A. Quặng và đất đá tính bằng tấn, đồng chứa bằng tấn Cu. Tổng quặng và đồng chứa dùng `oreTotals` với cùng dung sai Cu như phép chuyển. Đất đá cộng riêng cho 5 năm. Năm 0 chỉ có vốn đầu tư, cùng giá trị cho A và B.

Với cùng tỷ lệ chiết khấu thực `r`, mỗi năm có `ΔCFₜ = CFₜ(B) − CFₜ(A)` và `ΔPVₜ = PVₜ(B) − PVₜ(A) = ΔCFₜ / (1 + r)ᵗ`. **Tổng ΔPV từ năm 0 đến năm 5 bằng ΔNPV**. Lấy tổng CF, NPV và ΔNPV trực tiếp từ mô hình trước khi định dạng. Ngăn hiển thị tiền theo triệu USD, thêm số đến cent cho NPV. Chênh lệch tiền nhỏ hơn nửa cent hiển thị là 0. Dùng ký hiệu khoa học khi số quá lớn hoặc số nhỏ có thể mất dấu do làm tròn.

**Chuyển 400.000 tấn năm 4 → 1 ở 10%/năm.** Các năm 0, 2, 3 và 5 không đổi. Chi phí đóng mỏ vẫn nằm trong CF năm 5 của cả hai lịch.

| Năm | ΔQuặng (t) | ΔĐất đá (t) | ΔCu chứa (t Cu) | ΔCF (USD) | ΔPV (USD) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | +400.000 | 0 | +2.600 | +12.720.000 | +11.563.636,36 |
| 4 | −400.000 | 0 | −2.600 | −12.720.000 | −8.687.931,15 |
| **Tổng** | **0** | **0** | **0** | **0** | **+2.875.705,21** |

Trong bảng triệu USD, cộng +11,56 và −8,69 chỉ được +2,87 vì từng dòng đã làm tròn. Tính trên số gốc rồi làm tròn tổng cho **+2,88 triệu USD**. Nếu hạ chiết khấu về 0%, ΔPV từng năm bằng ΔCF và ΔNPV bằng 0. [Vitest](../../src/data/comparison.test.ts) đối chiếu cả hai tỷ lệ.

**Khi sửa tay**, ngăn liệt kê các tổng đã đổi. Chẳng hạn, từ B vừa chuyển 400.000 tấn, giảm đất đá năm 2 đi 200.000 tấn. Tổng quặng và Cu giữ nguyên, nhưng chi phí khai thác giảm 600.000 USD, làm tổng CF tăng 600.000 USD. Khi đó chênh lệch NPV phản ánh cả thay đổi chi phí. Giảm lượng bóc cần được kiểm tra về khả năng tiếp cận quặng.

**Kiểm tra lại.** Chọn năm trong ngăn để đổi năm trên URL, bảng, cả hai biểu đồ và chi tiết. **Xem A** hoặc **Xem B** đưa đến ô quặng của lịch tương ứng. Mỗi [cảnh báo](../comparison-360.webp) ghi phương án, năm, loại công suất và số tấn vượt, dẫn tới ô đất đá cho mỏ hoặc ô quặng cho tuyển. Kết quả khi vượt chỉ để tham khảo. Esc đóng ngăn và đưa tiêu điểm về nút mở.

**[Hoàn tác](../../src/data/history.ts)** giữ một bản trạng thái trước lần sửa gần nhất trong bộ nhớ. [Kiểm thử Chromium](../../tests/comparison.spec.ts) bao gồm các thao tác sau.

- Từ lần thay đổi đầu tiên trong một ô đến khi rời ô là một lần nhập. Enter ở ô hợp lệ kết thúc lần nhập. Một lần kéo thanh trượt qua nhiều giá trị là một thao tác. Đổi năm nguồn hoặc đích là một thao tác riêng vì sẽ đặt lại lần chuyển.
- Nhập sai vẫn giữ số hợp lệ gần nhất và được tính là một lần sửa. Hoàn tác khôi phục cả chuỗi nhập, lỗi có từ trước, giá trị hợp lệ, lịch, giả định và mốc chuyển. Các kết quả tính lại từ đó. Ctrl+Z hoặc ⌘Z khi gõ vẫn do trình duyệt xử lý.
- Xem năm khác, đổi A/B, chuyển biểu đồ hoặc mở ngăn giữ mốc hoàn tác. Khi hoàn tác, năm, phương án và biểu đồ đang xem vẫn giữ nguyên. Không có bước làm lại.
- **Trả B về A** và áp dụng bảng dán có thể hoàn tác. **Tạo B từ A**, **Khôi phục mẫu A**, tải lại trang hoặc rời Planner xóa mốc hoàn tác.

<a id="luu-du-an"></a>

### Dán từ Excel và tự lưu từ DAY 10

**Đọc bảng.** [Bộ đọc](../../src/data/paste.ts) nhận văn bản với bốn cột cách nhau bằng Tab, theo đúng thứ tự ở mục 1. Hàng đầu có thể là `year`, `ore_t`, `waste_t`, `cu_grade_pct`. Các dòng có thể dùng LF hoặc CRLF và có thể có một dấu xuống dòng cuối. Đếm dòng và cột từ 1, kể cả hàng tiêu đề. Dấu Tab cuối dòng là một ô trống. Kiểm tra năm nguyên 1–5, mỗi năm đúng một lần, rồi sắp xếp tăng dần. [Quy tắc nhập số](../../src/data/draft.ts) cũng áp dụng cho bảng dán. Chuyển các ô trong Excel sang dạng số thuần trước khi sao chép. Ví dụ, điền `0,65` cho 0,65% Cu, bỏ ký hiệu % và dấu tách hàng nghìn.

**Xem trước.** [Ngăn dán](../../src/components/PasteSchedule.tsx) dùng `calculateProject` với lịch sắp áp dụng và 10 giả định chung hợp lệ gần nhất. Bảng sai hiện [vị trí và cách sửa](../paste-360.webp), không cho áp dụng. Vượt công suất vẫn cho áp dụng. Ví dụ, với giả định mẫu và riêng quặng năm 1 tăng từ 1.200.000 lên 2.100.000 tấn, dòng tiền năm 1 tăng từ 24,56 lên 53,18 triệu USD. [NPV trước thuế](../paste.webp) tăng thêm 28.620.000 / 1,10 USD, đạt 43.830.437,56 USD. Cả mỏ và nhà máy đều quá tải nên chỉ dùng kết quả này để tham khảo.

**Áp dụng.** Chỉ thay 5 dòng của phương án đang xem và xóa lỗi thuộc lịch đó. Giữ nguyên năm, lịch kia và giả định chung, kể cả chuỗi giả định nhập dở. Dán vào B giữ cặp năm và đặt lần chuyển về 0 trên lịch mới. Dán vào A không đổi mốc chuyển B. Hoàn tác khôi phục toàn bộ lần áp dụng, kể cả lỗi và mốc chuyển trước đó. Xem trước, Hủy và Esc không thay đổi dự án hay mốc hoàn tác.

**Một bản lưu cục bộ.** [Planner](../../src/data/usePlanner.ts) ghi khóa `miningly.project` trong `localStorage` khi dữ liệu hợp lệ thay đổi. [JSON phiên bản 1](../../src/data/storage.ts) gồm lịch A, 10 giả định, phương án đang xem, dấu nhận biết nguồn Excel cho từng phương án và, nếu đã tạo B, lịch B trước lần chuyển cùng năm nguồn, năm đích và số tấn. Khi mở lại, kiểm tra các trường và gọi `transferOre` một lần từ mốc B. Các kết quả được tính lại từ số gốc. Không lưu văn bản dán, ô sai, lịch sử hoàn tác, kết quả hay lựa chọn biểu đồ. URL chỉ chọn năm.

- Thử chuyển 400.000 tấn từ năm 4 lên năm 1 rồi tải lại. Với lịch mẫu, năm 1 vẫn có 1.600.000 tấn quặng. Nhập 600.000 rồi 700.000 tấn vẫn tính từ 1.200.000 tấn ban đầu. Đối chiếu chênh lệch NPV ở 10% và 0% theo mục 4.
- Khi dữ liệu hỏng, phiên bản chưa hỗ trợ hoặc không đọc được bộ nhớ, Planner mở mẫu A và tạm ngừng ghi. **Khôi phục mẫu A** chủ động xóa bản cũ, lịch B và mọi chỉnh sửa. Nếu ghi bị chặn hoặc hết chỗ, Planner báo chưa lưu và tiếp tục tính trong bộ nhớ. Tải lại chỉ lấy được bản đã lưu thành công.
- Dữ liệu không gửi lên máy chủ. Chỉ dùng được trong cùng trình duyệt và cùng địa chỉ trang (giao thức, máy chủ và cổng). Các tab cùng dùng một khóa, lần ghi sau cùng sẽ thay bản trước. Nên chỉnh trong một tab và giữ bảng nguồn riêng. Xóa dữ liệu trang hoặc đóng phiên riêng tư có thể làm mất bản lưu.

[Vitest bảng dán](../../src/data/paste.test.ts) · [Vitest bản lưu](../../src/data/storage.test.ts) · [Kiểm tra trên Chromium](../../tests/paste.spec.ts)

<a id="xuat-csv"></a>

### Xuất CSV và tính lại độc lập từ DAY 11

[Ngăn xuất](../export.webp) lấy kết quả hiện hành từ `calculateProject` hoặc `compareSchedules`. [Bộ xuất](../../src/data/export.ts) chỉ ghi số và nhãn cố định, không đưa văn bản người dùng dán hoặc chuỗi nhập dở vào CSV. Tệp được tạo cục bộ từ dữ liệu đang mở kể cả khi trình duyệt chặn lưu. Khi có lỗi ở A, B, số tấn chuyển hoặc giả định chung, ngăn liệt kê nơi cần sửa và tạm ẩn nút tải. Lỗi ở lịch đang ẩn cũng cần sửa vì tệp chứa cả hai lịch. Việc tải không ghi vào lịch sử hay bộ nhớ dự án.

**P02 · English CSV.** The filename identifies the schedules (`a` or `ab`), horizon (`5y`) and format. The [decimal-point report](../../examples/miningly-ab-5y-decimal-point.csv) uses commas between columns by default. The [decimal-comma report](../../examples/miningly-ab-5y-decimal-comma.csv) uses semicolons. Both preserve UTF-8 BOM, CRLF and unrounded values without grouping. Fields containing the delimiter, quotes or line breaks are quoted, with internal quotes doubled. Excel typically retains 15 significant digits. Round monetary totals only after summing.

The [0% transfer](../../examples/miningly-ab-5y-zero-decimal-point.csv) and its [decimal-comma equivalent](../../examples/miningly-ab-5y-zero-decimal-comma.csv) keep waste fixed, so J52 is zero. See the [Excel import steps](README.md#xuat-csv). The screenshot above and the [original report](../../examples/miningly-ab-5y-vi.csv) document DAY 15.

**Đọc tệp mẫu A/B.** Đặt tiêu đề ở dòng 1. Cột A–C ghi phương án hoặc giả định chung, chỉ tiêu và đơn vị. D–I lần lượt là năm 0–5. J là giá trị một giả định hoặc tổng của chỉ tiêu cộng được. K ghi nguồn ban đầu của từng lịch, kể cả sau khi sửa tay hoặc chuyển quặng. L ghi trạng thái công suất của cả phương án. Khi có vi phạm ở một trong hai lịch, phần B − A cũng kèm cảnh báo. Ô trống nghĩa là không áp dụng hoặc không xác định, chẳng hạn hệ số bóc khi không có quặng. Số 0 là một giá trị thực.

| Dòng A | Dòng B | Cách kiểm tra |
| --- | --- | --- |
| 2–11 | Dùng chung | J2 và J3 là giới hạn mỏ và tuyển. J4 là thực thu Cu, J5–J8 là giá và chi phí. J9 là vốn ban đầu, J10 là đóng mỏ, J11 là chiết khấu theo %/năm. |
| 12–18 | 30–36 | Quặng, đất đá, hàm lượng Cu, tổng khai thác, hệ số bóc, Cu chứa và Cu thu hồi. Năm 1, kiểm tra Cu thu hồi của A bằng `=E12*E14/100*$J$4/100`. |
| 19–25 | 37–43 | Doanh thu, ba thành phần chi phí, chi phí vận hành, vốn và đóng mỏ. Chi phí ghi số không âm. Năm 5 của A có `=I19-I23-I25`, còn 8.400.000 USD. |
| 26–27 | 44–45 | CF và PV trước thuế. D26 bằng −J9. J26 là tổng CF cả 6 năm. J27 là NPV. |
| 28–29 | 46–47 | Số tấn vượt theo năm. Ở B năm 1, kiểm tra mỏ bằng `=MAX(0;E30+E31-$J$2)` và tuyển bằng `=MAX(0;E30-$J$3)`. |

Tệp riêng A dừng ở dòng 29. Khi có B, dòng 48–52 lần lượt là chênh lệch quặng, đất đá, Cu chứa, CF và PV. J52 là ΔNPV. Ví dụ, chuyển 600.000 tấn cho E30 + E31 bằng 5.000.000 tấn, E46 bằng 0. Chuyển 700.000 tấn cho E46 bằng 100.000 và E47 vẫn bằng 0. Dòng tiền vẫn tính đủ 1.900.000 tấn quặng năm 1 của B.

**Tính độc lập trong Excel.** Nhập vào vùng trống dưới bảng, giữ nguyên thứ tự các dòng. Nếu Excel dùng dấu phẩy giữa các đối số hàm, thay dấu chấm phẩy trong công thức bằng dấu phẩy.

1. Điền dãy số 0, 1, 2, 3, 4, 5 ở D54:I54. Với A, nhập `=D26/(1+$J$11/100)^D$54` tại D55. Với B, nhập `=D44/(1+$J$11/100)^D$54` tại D56. Kéo cả hai công thức sang cột I. Năm 0 có số mũ 0 nên vốn không bị chiết khấu.
2. Nhập `=SUM(D55:I55)` tại J55, kéo xuống J56. Tính `=J56-J55` tại J57. So với J27, J45 và J52. Có thể kiểm tra chéo A bằng `=D26+NPV($J$11/100;E26:I26)` vì hàm NPV xem giá trị đầu tiên là khoản tiền **cuối năm 1**.
3. Đặt J11 thành 0 trong bản sao để thử. Các công thức mới cho PV bằng CF. Các ô gốc trong CSV là số tại lúc xuất, nên cần xuất lại ở 0% trong Planner nếu muốn so sánh với kết quả mới.

**Kết quả đối chiếu.** Đã đọc tệp tải từ Chromium bằng bộ đọc CSV chuẩn của Python, kiểm tra đủ 12 cột và xác nhận hai kiểu dấu cho cùng dữ liệu mẫu. Dùng `Decimal` tính lại từ đầu vào, kể cả khi dán lịch có năm không quặng, sửa giá đồng và chiết khấu. Trên Chromium 360 px, sau khi trang tải xong, đã thử chặn lưu và ngắt mạng. Tệp vẫn tải được từ dữ liệu đang mở, với nguồn A từ mẫu và B từ Excel. Trong công cụ bảng tính `@oai/artifact-tool`, đã nhập tệp dấu chấm, chuyển vùng số sang kiểu số và tính hai cách từ CF như trên. Chưa thử trực tiếp trong Microsoft Excel.

| Chiết khấu | A (USD) | B chuyển 400.000 tấn từ năm 4 lên 1 (USD) | B − A (USD) |
| --- | ---: | ---: | ---: |
| 10% | 17.812.255,75 | 20.687.960,96 | +2.875.705,21 |
| 0% | 59.480.000,00 | 59.480.000,00 | 0,00 |

[Vitest](../../src/data/export.test.ts) tính lại dòng tiền từ khối lượng, hàm lượng, giá và chi phí trong CSV. [Playwright](../../tests/export.spec.ts) tải và đọc tệp thật, tính PV từ CF và chiết khấu rồi so với từng năm và NPV của hai lịch. [Hướng dẫn mở trong Excel](README.md#xuat-csv).

<a id="chiet-khau"></a>

### Dự đoán rồi thử chiết khấu 0% từ DAY 12

**Đọc một năm.** [Cách tính](../method.webp) dùng kết quả của năm và phương án đang xem. Với năm 1 của A, hệ số bóc (stripping ratio) là 2,67 t đất đá/t quặng. Hai giới hạn có cùng đơn vị t/năm nhưng khối lượng dùng để tính khác nhau. Mỏ dùng 4.400.000 / 5.000.000 = 88%, nhà máy dùng 1.200.000 / 2.000.000 = 60%. Trong 7.800 t Cu chứa, 7.020 t Cu thu hồi tạo doanh thu. CF cuối năm là 24.560.000 USD. Ở 10%, PV của CF đó là 22.327.272,73 USD. Mở **Giải thích NPV** để xem các PV còn lại, kể cả vốn năm 0.

**Thử trên lịch hiện tại.** [Bài tập](../../src/components/DiscountExercise.tsx) nằm trong ngăn NPV và ngăn so sánh. Chọn dự đoán rồi bấm **Thử chiết khấu 0%**. [Phép đối chiếu](../../src/data/discount.ts) dùng kết quả đã tính từ số gốc. Vì `(1 + 0)ᵗ = 1`, mỗi PV bằng CF và NPV ở 0% bằng `totalCashFlowUsd`, đã gồm vốn năm 0 và đóng mỏ cuối năm 5.

- **Chỉ có A** thì so NPV ở 0% với NPV tại mức tham chiếu. Nếu các dòng tiền vận hành đều âm, đưa chiết khấu về 0% có thể làm NPV giảm. Ví dụ, chỉ đặt lượng quặng cả 5 năm về 0, giữ lịch bóc mẫu. Tổng CF bằng −120 − 13 × 3 − 5 × 4 − 8 = **−187 triệu USD**.
- **Có cả A và B** thì dự đoán dấu của `ΔNPV ở 0% = tổng CF(B) − tổng CF(A)`. B cao hơn, bằng hoặc thấp hơn A tùy hai tổng. Xét chênh lệch trên số gốc trước khi định dạng, coi chênh lệch nhỏ hơn nửa cent là 0 như trong bảng so sánh.
- **Mức tham chiếu** là chiết khấu đang dùng. Nếu đã bằng 0%, chỉ trong bài tập, gọi lại `calculateProject` ở 10% cho từng lịch để có mốc minh họa. Giữ nguyên mọi đầu vào khác. Mở, gấp, thử, làm lại hoặc đóng ngăn đều giữ dự án, bản lưu, mốc chuyển và hoàn tác. Nút **Quay lại** ẩn đáp án để dự đoán lại. Khi đóng ngăn, tiêu điểm về nút mở và dự đoán được xóa.
- **Ô nhập dở** vẫn dùng số hợp lệ gần nhất. Bài tập báo cả lỗi và vi phạm công suất của lịch đang ẩn khi so sánh. Sản lượng vượt ngưỡng được giữ nguyên, kết quả chỉ để tham khảo. Khi có lỗi nhập, phải sửa trước khi xuất CSV.

**Hai lần thử trên An Sơn.** Các số dưới đây tính bằng USD trước thuế. Cả hai lần đều chuyển 400.000 t từ năm 4 lên năm 1 của B. Lần thứ hai sửa tiếp đất đá bóc năm 2 của B từ 3.200.000 xuống 3.000.000 t.

| Lịch B | Chiết khấu | NPV A | NPV B | B − A |
| --- | ---: | ---: | ---: | ---: |
| Chỉ chuyển quặng | 10% | 17.812.255,75 | 20.687.960,96 | +2.875.705,21 |
| Chỉ chuyển quặng | 0% | 59.480.000,00 | 59.480.000,00 | 0,00 |
| Chuyển quặng rồi giảm bóc | 10% | 17.812.255,75 | 21.183.828,73 | +3.371.572,98 |
| Chuyển quặng rồi giảm bóc | 0% | 59.480.000,00 | 60.080.000,00 | +600.000,00 |

[Chỉ chuyển quặng](../discount.webp) làm dòng tiền tăng 12.720.000 USD ở năm 1 và giảm cùng khoản ở năm 4. Với 10%, phần tăng có PV lớn hơn phần giảm vì nhận tiền sớm hơn ba năm. Ở 0%, hai khoản triệt tiêu. [Giảm bóc](../discount-mobile.webp) còn tiết kiệm 200.000 × 3 = 600.000 USD năm 2. Phần này đóng góp thêm `600.000 / 1,10² ≈ 495.867,77 USD` ở 10% và đủ 600.000 USD ở 0%. Phải kiểm tra lại trình tự tầng và khả năng tiếp cận quặng trước khi xem xét giảm bóc.

**Kiểm chứng bằng CSV.** Sau khi chỉ xem thử, CSV vẫn ghi mức trong Giả định. Để đối chiếu lần hai, đã tải tệp trên Chromium ở 10%, đổi chiết khấu trong Giả định về 0% rồi tải lại trang và [xuất tệp mẫu ở 0%](../../examples/miningly-ab-5y-zero-vi.csv). Trong tệp này, F49 là −200.000 t, F51 là +600.000 USD, J52 là +600.000 USD. Đã dùng Python `csv` và `Decimal` tính độc lập CF, PV, NPV và mức vượt hai công suất từ đầu vào của cả hai tệp.

[Vitest bài tập](../../src/data/discount.test.ts) · [Đối chiếu tệp mẫu](../../src/data/export.test.ts) · [Playwright](../../tests/discount.spec.ts) · [Tự thử từng bước](README.md#chiet-khau)

### Công suất năm nhận quặng từ DAY 13

[Thanh chuyển trên B](../../src/components/Scenarios.tsx) lấy dòng của **năm đích** trong kết quả B, gọi lại `capacityUsage` với giả định chung. Biểu đồ vẫn đọc năm trên URL. Không cộng lượng chuyển lần nữa. Nếu nhập dở, các số vẫn theo lần nhập hợp lệ gần nhất. Chọn phần vượt để mở ô theo [quy tắc cảnh báo](#cong-suat).

Với mẫu An Sơn, chuyển từ năm 4 sang năm 1, giữ lịch bóc. Đơn vị trong bảng là tấn. Khi lượng còn trống bằng 0, công suất vừa đủ. Số tấn vượt là phần khối lượng trên giới hạn, không trừ khỏi sản lượng.

| Chuyển | Vật liệu năm 1 | Quặng năm 1 | Mỏ | Tuyển |
| ---: | ---: | ---: | --- | --- |
| [400.000](../interaction-tablet.webp) | 4.800.000 | 1.600.000 | Còn 200.000 | Còn 400.000 |
| [600.000](../interaction-mobile.webp) | 5.000.000 | 1.800.000 | Chạm ngưỡng | Còn 200.000 |
| [700.000](../interaction.webp) | 5.100.000 | 1.900.000 | Vượt 100.000 | Còn 100.000 |
| 900.000 qua ô số | 5.300.000 | 2.100.000 | Vượt 300.000 | Vượt 100.000 |

Sau lần chuyển 700.000 tấn, [sửa đất đá năm 1](../interaction-360.webp) xuống 3.100.000 tấn cho tổng 5.000.000 tấn và đặt lại mốc chuyển. Hoàn tác khôi phục 3.200.000 tấn đất đá cùng lần chuyển 700.000 tấn. Đổi hướng màn hình khi sửa cùng ô vẫn là một lần nhập. Nút **Về so sánh A/B** chỉ đưa tiêu điểm đến **So sánh theo năm**. [Kiểm thử trình duyệt](../../tests/interactions.spec.ts) · [Tự thử](README.md#tuong-tac).

**Đối chiếu CSV trên Chromium ở 360 px giả lập.** Với B chuyển 400.000 tấn, sau đó với B giảm thêm 200.000 tấn đất đá năm 2, đã tải CSV trước và sau khi thử bài tập 0% ở từng trạng thái. Từng cặp tệp giống nhau đến từng byte, bản lưu giữ nguyên. Sau khi hoàn tác lần giảm bóc và tải lại, CSV trùng với tệp trước khi giảm. Đọc dòng 26 và 44 bằng Python `csv`, tính lại PV bằng `Decimal` cho kết quả khớp [bảng đối chiếu](#chiet-khau) ở 10% và 0%.

<a id="gioi-han-chuyen"></a>

### Mức chuyển tối đa tại năm nhận từ DAY 14

[Planner](../../src/components/Scenarios.tsx) hiển thị **tổng số tấn có thể chuyển trong lần thử hiện tại** nếu giữ lịch bóc và muốn năm đích đạt cả hai công suất. Mức này phụ thuộc vào lượng quặng sẵn có ở nguồn trước khi thử và khoảng trống ở đích trước khi nhận quặng. Các năm khác vẫn phải kiểm tra riêng.

Gọi `x` là số tấn đã chuyển hợp lệ. Mỗi tấn chuyển đến chiếm một tấn công suất mỏ và một tấn công suất tuyển. Từ `capacityUsage` của B sau khi chuyển, lấy hai số dư có dấu `m` (mỏ) và `p` (tuyển), tính bằng tấn. Số dư âm nghĩa là đã vượt. Với `S` là số tấn quặng ban đầu ở nguồn, mức chuyển tối đa là `min(S, x + floor(m), x + floor(p))`. Làm tròn xuống vì chỉ chuyển tấn nguyên. Giá trị âm cho biết năm nhận đã quá tải ngay trước khi chuyển. Khi đó Planner báo tình trạng này thay cho một mức chuyển.

- [Chuyển 400.000 tấn từ năm 4 lên năm 1](../transfer.webp) cho `S = 2.000.000`, `m = 200.000`, `p = 400.000`. Mức tối đa là **600.000 tấn**, tức còn chuyển thêm được 200.000 tấn. Khi thử 700.000 tấn, `m = −100.000` nên mức tối đa vẫn là 600.000 tấn. Thanh trượt vẫn cho thử tới 800.000 tấn. Mô hình giữ nguyên sản lượng vượt ngưỡng.
- Hạ riêng công suất tuyển xuống 1.500.000,75 t/năm thì quặng năm 1 từ mốc 1.200.000 tấn chỉ tăng được 300.000 tấn nguyên. Khi sửa tay trong bảng B, lịch vừa sửa trở thành mốc mới. Mức chuyển cũng tính lại theo mốc đó.
- Nếu nhập `412345`, thanh chỉ vạch gần nhất là 400.000 tấn. Tab đến thanh vẫn giữ 412.345 tấn. Chọn lại vạch đó mới áp dụng 400.000 tấn. Home và End cũng áp dụng đúng hai đầu thanh khi số đang nhập nằm ngoài khoảng trượt.
- Ô số giữ quy tắc nhập liền chữ số. Khi gõ từng ký tự của `400.000`, tiền tố hợp lệ cuối cùng là `400`. Dán cả chuỗi sai trong một lần giữ giá trị hợp lệ trước khi dán. Với cách nhóm hàng nghìn bằng dấu chấm, Planner [đề nghị bỏ dấu](../transfer-360.webp) nếu số sau khi bỏ dấu qua kiểm tra chuyển quặng. Chỉ khi xác nhận mới dùng số đó. Nếu bỏ qua lỗi rồi tải lại, bản lưu chỉ có số hợp lệ gần nhất.

Trong [So sánh theo năm](../timing.webp), khi tổng khối lượng giữ nguyên và hai thay đổi dòng tiền bù nhau, Planner nêu khoản nhận sớm hoặc muộn theo hai năm có chênh lệch. Ở 0% xem tổng dòng tiền. Khi giảm lượng bóc, kiểm tra thêm chi phí và khả năng tiếp cận quặng. [Biên bản DAY 14 và kết quả CSV](../kiem-chung-3-phut.md) · [Kiểm thử trình duyệt](../../tests/transfer.spec.ts).

### Quy tắc chuyển quặng

- Sao chép A sang B. Với mỗi lần dùng thanh trượt, tính lại từ trạng thái trước thao tác để tránh cộng dồn mỗi lần kéo. Nhập tay vào B không làm thay đổi A. Sửa giả định chung cập nhật cả hai.
- Chọn hai năm khác nhau trong lịch 1–5. Chuyển số nguyên `x` tấn, với `0 ≤ x ≤ O_nguồn`. Quặng chuyển đi mang hàm lượng trung bình của nguồn. Giữ nguyên lịch đất đá. Hàm lượng mới ở đích là `(O_đích × g_đích + x × g_nguồn) / (O_đích + x)`. Chuyển 0 tấn giữ nguyên mọi giá trị. Nếu đích trống và nhận quặng, hàm lượng đích bằng hàm lượng nguồn. Nguồn giữ nguyên hàm lượng kể cả khi chuyển hết.
- Sau thao tác, đối chiếu tổng tấn quặng và tổng đồng chứa `Σ(O × g)` trước và sau. Khi sửa tay trực tiếp, hiển thị chênh lệch hai tổng để người dùng biết cơ sở so sánh đã thay đổi.
- Kiểm tra riêng `M > công suất mỏ` và `O > công suất tuyển`. Bằng ngưỡng là đạt. Với mỗi lỗi, nêu năm, loại công suất và số tấn vượt. Nếu vượt ngưỡng, giữ số liệu giả định để tham khảo nhưng đánh dấu rõ trên kết quả và bản xuất. Không tự cắt sản lượng.
- Ví dụ cố định năm 4 → năm 1 dùng thanh trượt 0–800.000 tấn, bước 100.000 tấn. 800.000 tấn là khoảng trống nhà máy năm 1. Mỏ chỉ còn 600.000 tấn công suất, nên có thể quan sát khi nào mỏ quá tải.

[`transferOre`](../../src/domain/transfer.ts) nhận lịch gốc và `{ fromYear, toYear, tonnes }`. Chỉ thay lịch B bằng `result.schedule` khi `result.ok` là `true`. Nếu sai năm, sai kiểu số, số tấn âm, lẻ hoặc vượt nguồn, hàm trả về `field` và `message` để báo lỗi tại trường nhập. Lịch hợp lệ gần nhất được giữ nguyên.

[`oreTotals`](../../src/domain/transfer.ts) cộng khối lượng quặng và lượng Cu chứa trước và sau khi chuyển. Tổng tấn quặng phải bằng nhau. Với Cu chứa, sai số cho phép do biểu diễn số thực là `10 × Number.EPSILON × tổng Cu chứa ban đầu`. Các bước sau dùng hàm lượng phối trộn chưa làm tròn. [Kiểm thử](../../src/domain/transfer.test.ts) đối chiếu độc lập cả 20 cặp năm nguồn và đích.

**Ví dụ phối trộn.** Chuyển 300.000 tấn từ năm 2 sang năm 1 mang theo 300.000 × 0,70% = 2.100 tấn Cu. Năm 1 có 7.800 + 2.100 = 9.900 tấn Cu trong 1.500.000 tấn quặng, tương ứng 0,66% Cu. Năm 2 còn 1.500.000 tấn quặng ở 0,70% Cu.

Mỗi phần tử trong `capacityViolations` có `year`, `type` (`mining` cho mỏ, `plant` cho nhà máy) và `excessT` tính bằng tấn. Một năm có thể có hai vi phạm. Chẳng hạn 2,1 triệu tấn quặng và 3,2 triệu tấn đất đá vượt công suất mỏ 300.000 tấn và công suất tuyển 100.000 tấn. Kết quả tài chính khi đó chỉ dùng để tham khảo.

<a id="cong-suat"></a>

### Đọc công suất theo năm từ DAY 06

Với giới hạn dương `L` (t/năm) và khối lượng thực hiện trong năm `Q` (t), [`capacityUsage`](../../src/domain/production.ts) trả về mức sử dụng `100 × Q / L` (%) và phần còn trống `L − Q` (t). Mỏ dùng `Q = M` (quặng + đất đá), nhà máy dùng `Q = O` (quặng). Phần còn trống bằng 0 nghĩa là vừa chạm ngưỡng. Chỉ khi âm mới ghi vi phạm, với `excessT = Q − L`. So sánh trên số gốc trước khi làm tròn tỷ lệ.

Ở mẫu A, năm 1 dùng 88% công suất mỏ và 60% công suất tuyển. Năm 2 vừa đạt 5.000.000 t vật liệu. Năm 3 và 4 vừa đạt 2.000.000 t quặng mỗi năm. Cả 5 năm đều đạt. Khi không khai thác, cả hai tỷ lệ là 0%. Nếu hai giới hạn trùng nhau, biểu đồ ghi rõ giá trị chung và vẫn xét hai khối lượng riêng.

Các nhãn trên cột dùng triệu tấn và làm tròn theo độ lớn. Từ 1.000 triệu tấn, nhãn dùng ký hiệu khoa học để vừa màn hình. Chọn năm để đọc số tấn dưới biểu đồ. Nếu tỷ lệ làm tròn đến một chữ số thập phân sẽ thành 100% dù còn chênh lệch, Planner ghi `<100%` hoặc `>100%`. Ví dụ, 2.000.001 tấn quặng ở ngưỡng 2.000.000 tấn vẫn vượt 1 tấn.

**Nhập tay năm 1**, mỗi dòng bắt đầu từ A. Giữ nguyên năm 2–5, hàm lượng và các giả định. Khối lượng tính bằng tấn, dòng tiền năm 1 tính bằng triệu USD trước thuế.

| Quặng | Đất đá | Tổng | Mỏ | Nhà máy tuyển | Dòng tiền |
| ---: | ---: | ---: | --- | --- | ---: |
| 1.900.000 | 3.200.000 | 5.100.000 | Vượt 100.000 t | Còn 100.000 t | 46,82 |
| 2.100.000 | 2.400.000 | 4.500.000 | Còn 500.000 t | Vượt 100.000 t | 55,58 |
| 2.100.000 | 3.200.000 | 5.300.000 | Vượt 300.000 t | Vượt 100.000 t | 53,18 |

Ở dòng cuối, mỏ dùng 106% công suất, nhà máy dùng 105%. Planner vẫn tính trên 2.100.000 t quặng. Doanh thu 98,28 triệu USD trừ 45,10 triệu USD chi phí vận hành còn 53,18 triệu USD. Nhập tay tăng tổng quặng dự án. Khi dùng phép chuyển quặng ở mục 4, tổng quặng được bảo toàn.

**Chỉ đổi giới hạn** của mẫu A thành 4.800.000 t/năm cho mỏ và 1.700.000 t/năm cho tuyển. Năm 2 vượt lần lượt 200.000 và 100.000 t. Năm 3 chạm ngưỡng mỏ, năm 4 còn 400.000 t công suất mỏ. Cả hai năm đều vượt tuyển 300.000 t. Bốn vi phạm không điều chỉnh lịch, chi phí hay doanh thu nên NPV vẫn là 17.812.255,75 USD. [Vitest](../../src/data/capacity.test.ts) và [Playwright](../../tests/capacity.spec.ts) kiểm tra các ca này.

**Chọn cảnh báo** trên biểu đồ, phía trên bảng hoặc trong ngăn Giả định để đến ô cùng năm. Cảnh báo tuyển dẫn tới quặng. Cảnh báo mỏ dẫn tới đất đá vì sửa riêng đất đá giữ nguyên lượng quặng đưa vào tuyển. Có thể sửa cả quặng để giảm tải mỏ. Đây là lối tắt để thử số, chưa xác nhận việc giảm bóc là khả thi.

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
| Hạ công suất mỏ xuống 4,8 triệu tấn và tuyển xuống 1,7 triệu tấn | Năm 2 vượt mỏ 200.000 tấn và tuyển 100.000 tấn. Năm 3 và 4 mỗi năm vượt tuyển 300.000 tấn |
| Chuyển 300.000 tấn từ năm 2 sang năm 1 của A trên một bản sao mới | Hàm lượng năm 1 thành 0,66%, tổng lượng đồng chứa không đổi |
| Năm 1 có 0 tấn quặng và 1 triệu tấn đất đá | Hệ số bóc “—”, doanh thu 0, dòng tiền −7 triệu USD |
| Hàm lượng năm 1 bằng 0, khối lượng giữ nguyên như A | Đồng thu hồi 0, dòng tiền −31,60 triệu USD |
| Chuyển nhiều hơn lượng có ở nguồn hoặc nhập số âm | Báo lỗi tại trường nhập, không ghi đè bản hợp lệ gần nhất |

## 5. Giới hạn khi diễn giải

Mô hình giả định toàn bộ quặng khai thác được tuyển ngay trong năm, toàn bộ Cu thu hồi được thanh toán theo một giá, các dòng tiền vận hành phát sinh cuối năm. Chưa mô phỏng tồn kho, thuế, phí tài nguyên, luyện kim ngoài khâu tuyển, vốn duy trì hay vốn lưu động.

Đưa quặng lên năm sớm hơn mà giữ nguyên lịch bóc đất đá là một **giả định để học và thử độ nhạy**. Đạt hai ngưỡng công suất vẫn cần kiểm tra khả năng tiếp cận thân quặng, trình tự tầng, bóc đất đá tiên quyết, địa kỹ thuật và thiết bị trước khi áp dụng tại mỏ. NPV ở đây là ước tính sơ bộ trước thuế.
