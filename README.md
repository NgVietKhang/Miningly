# Miningly · Kế hoạch phát triển trong 15 ngày

**Nếu khai thác một phần quặng sớm hơn, mỏ thu về thêm bao nhiêu giá trị và có năm nào quá tải?**

Miningly giúp sinh viên và kỹ sư mine planning thử trả lời câu hỏi đó trên cùng một màn hình. Người dùng lập lịch sản lượng theo năm, thử một phương án khác rồi so sánh công suất, dòng tiền và giá trị hiện tại ròng (NPV).

**Đã hoàn thành DAY 04.** Planner hiển thị **NPV trước thuế của toàn dự án** và **dòng tiền của năm đang chọn** trên cùng màn hình. Chọn năm khác để xem nguyên nhân dòng tiền thay đổi. Phương án gốc A vẫn chỉ đọc. Mỏ đồng An Sơn, địa hình và số liệu đều là giả lập. [DAY 05](docs/day-05.md) sẽ mở chỉnh sửa lịch 5 năm và giả định.

![Trang chủ Miningly với mỏ lộ thiên và dữ liệu năm 1 của An Sơn](docs/landing.webp)

[Planner trên máy tính](docs/planner.webp) · [Năm 5 trên điện thoại](docs/planner-mobile.webp) · [Bản thiết kế cho các mốc tiếp theo](docs/miningly.png) · [Lịch khai thác CSV](examples/miningly-cu-5y.csv) · [Giả định mẫu JSON](examples/miningly-cu-assumptions.json) · [Công thức và ca kiểm thử](docs/mo-hinh.md) · [Quy ước làm việc](AGENTS.md)

## Chạy thử

Dùng Node.js 22.12+ thuộc nhánh 22 hoặc Node.js 24 trở lên và npm. Đã kiểm tra trên Node.js 24.

```sh
npm ci
npm run dev
```

1. Mở [trang chủ](http://localhost:5173/). Bấm dấu cộng trên hình mỏ để xem ý nghĩa của tầng khai thác, đường vận tải và đáy moong.
2. Chọn **Xem dữ liệu → Năm 3**. Lượng quặng tăng từ 1,2 lên 2 triệu tấn so với năm 1, hàm lượng Cu giảm từ 0,65% xuống 0,60%.
3. Bấm **Xem kế hoạch 5 năm** hoặc **Mở mỏ mẫu**. [Planner](http://localhost:5173/planner?year=3) giữ năm 3. Mở **Chi phí vận hành** để xem 14,40 triệu USD khai thác, 24,00 triệu USD tuyển và 4,00 triệu USD cố định.
4. Chọn **Năm 4** trên biểu đồ rồi **Năm 5** trong bảng. Đối chiếu ba năm dưới đây. Đơn vị là triệu USD, dòng tiền trước thuế tính tại cuối mỗi năm.

| Năm | Doanh thu | Chi phí vận hành | Chi phí đóng mỏ | Dòng tiền |
| --- | ---: | ---: | ---: | ---: |
| 3 | 86,40 | 42,40 | 0,00 | **44,00** |
| 4 | 93,60 | 41,20 | 0,00 | **52,40** |
| 5 | 39,60 | 23,20 | 8,00 | **8,40** |

Năm 3 và 4 đều tuyển 2 triệu tấn quặng. Năm 4 có hàm lượng cao hơn (0,65% so với 0,60% Cu) và bóc ít hơn 400.000 tấn đất đá. Doanh thu tăng 7,20 triệu USD và chi phí vận hành giảm 1,20 triệu USD, nên dòng tiền tăng 8,40 triệu USD. Mở **Cách tính** ở năm 5 để kiểm tra khoản đóng mỏ được trừ riêng một lần.

**Vì sao NPV vẫn là 17,81 triệu USD?** Chọn năm chỉ đổi phần chi tiết. Để tính NPV của A, quy dòng tiền cả 5 năm về năm 0 với mức chiết khấu 10%/năm rồi trừ 120 triệu USD vốn đầu tư ban đầu. Xem các thông số này trong **Giả định**. Bảng và biểu đồ sản lượng chỉ có 5 năm vận hành.

Bảng hiển thị mỗi năm một cột trên màn hình rộng, một dòng trên điện thoại. Dùng Tab và Enter để chọn năm hoặc mở chi tiết chi phí. Nhấn Esc để đóng hộp thoại. Tải lại trang hoặc dùng logo để quay về vẫn giữ năm đã chọn. Đường dẫn thiếu năm hoặc năm không hợp lệ sẽ mở năm 1.

### Kiểm chứng chuyển quặng bằng Vitest

```sh
npm test -- src/domain/project.test.ts src/domain/transfer.test.ts --reporter=verbose
```

Chuyển 400.000 tấn quặng từ năm 4 lên năm 1 giúp mỏ nhận 12,72 triệu USD sớm hơn ba năm. Cả hai lịch đều có 8 triệu tấn quặng chứa 50.900 tấn Cu. Tổng dòng tiền trước thuế từ năm 0 đến năm 5 vẫn là 59,48 triệu USD.

| Chiết khấu | NPV của A (USD) | NPV của B (USD) | B − A (USD) |
| --- | ---: | ---: | ---: |
| 10% | 17.812.255,75 | 20.687.960,96 | +2.875.705,21 |
| 0% | 59.480.000,00 | 59.480.000,00 | 0,00 |

Nếu chuyển **600.000 tấn**, năm 1 vừa chạm công suất mỏ 5 triệu tấn. Với **700.000 tấn**, năm 1 vượt công suất mỏ 100.000 tấn nhưng nhà máy vẫn tuyển được 1,9 triệu tấn. Mô hình giữ toàn bộ sản lượng để đối chiếu và ghi nhận từng vi phạm. Giữ nguyên lịch bóc đất đá chỉ là giả định học tập. Xem [công thức và giới hạn áp dụng](docs/mo-hinh.md).

### Kiểm tra và cấu trúc

| Lệnh | Nội dung |
| --- | --- |
| `npm run lint` | ESLint cho TypeScript và React Hooks |
| `npm test` | Vitest kiểm tra CSV, JSON, từng năm, tổng 5 năm và các trường hợp biên |
| `npm run build` | Kiểm tra TypeScript và tạo bản production trong `dist/` |
| `npm run test:e2e` | Build rồi chạy Playwright trên Chromium ở cổng 4173, gồm luồng bàn phím, chạm, nhiều độ rộng và kiểm tra tự động bằng axe |

Playwright dùng `CHROMIUM_PATH` nếu được đặt hoặc `/usr/bin/chromium` nếu có. Trên máy chưa có Chromium, chạy `npx playwright install chromium` trước lần kiểm thử đầu tiên. Khi triển khai trên máy chủ tĩnh, chuyển yêu cầu trực tiếp tới `/planner` về `index.html`.

- [Hàm tính](src/domain/production.ts) độc lập với React. `production` tính sản lượng và kinh tế vận hành một năm. `calculateProject` trả về năm 0 riêng, lịch 5 năm, tổng dòng tiền, NPV và các vi phạm công suất. `compareProjects` tính A và B với cùng giả định. Khối lượng dùng tấn hệ mét, tiền dùng USD, các trường `_pct` dùng phần trăm. Chỉ làm tròn khi hiển thị.
- [Chuyển quặng](src/domain/transfer.ts) tạo lịch mới, phối trộn theo khối lượng và kiểm tra tổng quặng lẫn đồng chứa. [Kiểm thử chuyển quặng](src/domain/transfer.test.ts) bao phủ cả 20 cặp năm khác nhau. [Kiểm thử dự án](src/domain/project.test.ts) đối chiếu dòng tiền và giá trị hiện tại từng năm, NPV và hai giới hạn công suất.
- `src/data/` đọc hai tệp trong `examples/` khi đóng gói. Bộ đọc CSV chỉ hỗ trợ định dạng số theo [đặc tả](docs/mo-hinh.md), chưa nhận bảng dán từ Excel.
- `src/pages/` chứa hai trang, `src/components/` chứa các thành phần giao diện và `src/styles/base.css` quy định màu, kiểu chữ, khoảng cách và trạng thái tương tác.
- [Đối chiếu phương án A](src/data/sample.test.ts) với các số chuẩn độc lập. Năm 1 khai thác 4.400.000 tấn vật liệu, hệ số bóc ≈ 2,67 t/t. Quặng chứa 7.800 tấn Cu, thu hồi 7.020 tấn, doanh thu 56,16 triệu USD và chi phí vận hành 31,60 triệu USD.
- [Các trường hợp biên](src/domain/production.test.ts) gồm năm chỉ bóc đất đá, năm không khai thác, hàm lượng 0%, thực thu 0% hoặc 100% và số lẻ. Khi không có quặng, hệ số bóc hiển thị “—”. Chi phí cố định vẫn phát sinh. Chi phí vận hành chưa gồm vốn đầu tư và đóng mỏ.

## Trải nghiệm mục tiêu sau 15 ngày

Phạm vi bản đầu gồm một mỏ đồng lộ thiên, 5 năm vận hành và 2 phương án. Câu hỏi mở đầu trên trang chủ là “Nếu chuyển quặng từ năm 4 lên năm 1, dòng tiền sẽ thay đổi thế nào?”.

1. **Mở mỏ mẫu.** Thấy ngay lịch khai thác và kết quả của phương án gốc A. Có thể bắt đầu từ dữ liệu riêng bằng cách dán 5 dòng từ Excel. Chưa cần tài khoản.
2. **Thử một thay đổi.** Sao chép A thành B. Chuyển 400.000 tấn quặng từ năm 4 sang năm 1. Hai cột thay đổi cùng lúc, tổng quặng vẫn là 8 triệu tấn. A được giữ nguyên để đối chiếu.
3. **Đọc kết quả.** Với mức chiết khấu 10%, NPV trước thuế tăng từ 17,81 lên 20,69 triệu USD. Chuyển sang “Dòng tiền” để thấy tiền thu sớm hơn, dù tổng dòng tiền chưa chiết khấu giữ nguyên.
4. **Tìm giới hạn.** Tăng lên 700.000 tấn. Năm 1 phải khai thác 5,1 triệu tấn cả quặng và đất đá, vượt giới hạn 100.000 tấn. Cảnh báo dẫn về đúng năm. Người dùng có thể thử 600.000 tấn để vừa chạm ngưỡng.
5. **Giải thích hoặc mang đi.** Bấm vào NPV để xem công thức đã thay số. Xuất bảng A/B kèm giả định và cảnh báo để tiếp tục làm trong Excel hoặc dùng khi thuyết trình.

## Bản đầu cần có gì?

| Khu vực | Tác vụ chính | Khi nào được coi là xong? |
| --- | --- | --- |
| Landing page | Tìm hiểu Miningly, xem trước dữ liệu và mở mỏ mẫu | Có thể chọn năm và vào bảng kế hoạch chỉ bằng bàn phím hoặc thao tác chạm. |
| Bắt đầu | Dùng mỏ mẫu hoặc dán bảng từ Excel | Vào thẳng ví dụ. Bảng sai hiện vị trí, nguyên nhân và cách sửa, giữ nguyên dữ liệu cũ. |
| Bảng kế hoạch | Nhập quặng, đất đá bóc và hàm lượng Cu từng năm. Mở ngăn giả định để chỉnh giá, chi phí, thu hồi, công suất và chiết khấu. | Sửa một ô cập nhật cả sản lượng đồng, hệ số bóc, dòng tiền và NPV. Có đơn vị ở từng trường. |
| Thử phương án | Giữ A làm gốc, sửa B, chuyển quặng giữa hai năm hoặc trả B về A | Chuyển quặng bảo toàn khối lượng và lượng đồng chứa trong quặng. Khi nhập tay làm tổng thay đổi, màn hình so sánh ghi rõ chênh lệch. |
| So sánh | Xem sản lượng, dòng tiền theo năm, NPV và chênh lệch B − A | Phân biệt hai giới hạn của mỏ và nhà máy. Phương án vượt ngưỡng vẫn xem được nhưng luôn có cảnh báo kèm theo. |
| Học tại chỗ | Bấm vào một kết quả để xem định nghĩa Việt – Anh, cách tính và số của chính năm đó | Giải thích được vì sao tăng sản lượng sớm có thể tăng NPV. Đóng phần giải thích để quay lại đúng ô đang sửa. |
| Lưu và xuất | Tự lưu một dự án trong trình duyệt, xuất CSV dùng với Excel | Tải lại trang vẫn còn cả hai phương án. CSV ghi đủ đầu vào, giả định, kết quả, đơn vị và tình trạng công suất. |

## Bản sắc UI

Lấy cảm hứng từ **bản đồ tầng khai thác và sổ tính của kỹ sư mỏ**. Nét đồng mức nhận diện dự án nằm ở phần đầu trang. Phần làm việc dành cho con số và thao tác.

- **Màu có nghĩa.** Xanh rừng đậm làm nền tiêu đề, cam đồng cho quặng, xanh xám kẻ sọc cho đất đá. Dùng đường đứt nét cho ngưỡng, ký hiệu và chữ cho cảnh báo. Vân địa hình chỉ để nhận diện, không đại diện cho địa hình thật.
- **Một năm, một cột.** Chọn năm trên biểu đồ để nhấn đúng cột trong bảng. Giữ cùng thứ tự năm khi đổi giữa sản lượng và dòng tiền. Dùng số có độ rộng cố định để dễ nhìn ra chênh lệch.
- **Chỉnh nhanh, kiểm tra kỹ.** Thanh trượt để thử, ô số để nhập chính xác. Trên laptop, thu gọn ngăn giả định để có thêm chỗ cho bảng. Hỗ trợ Tab, Enter, dán nhiều ô và hoàn tác lần sửa gần nhất.
- **Trên điện thoại.** Đưa chênh lệch NPV và cảnh báo lên trước, chọn từng năm để sửa bằng bàn phím số. Biểu đồ vẫn cho thấy cả 5 năm. Tránh bắt người dùng kéo ngang toàn trang.
- **Học ngay trên dữ liệu.** Đổi chiết khấu về 0% và thử đoán chênh lệch NPV. Mở “Cách tính” để kiểm chứng. Giữ thông tin chuyên sâu trong ngăn mở theo nhu cầu.

## Lịch 15 ngày

Ước tính cho một người phát triển, tính từ ngày bắt đầu viết ứng dụng. Mỗi mốc có một thao tác để kiểm tra.

| Ngày | Công việc | Đầu ra kiểm chứng được |
| --- | --- | --- |
| 01 | **Đã xong** · Dựng dự án, mô hình dữ liệu, landing page và bảng mẫu chỉ đọc | Đọc đủ 5 năm, đối chiếu năm 1, giữ năm từ `/` đến `/planner` và đồng bộ biểu đồ với bảng. |
| 02 | **Đã xong** · Tính sản lượng, hệ số bóc, doanh thu và chi phí vận hành | Đối chiếu đủ 5 năm và các trường hợp biên. Xem ba khoản chi phí và phép tính theo năm đã chọn. |
| [03](docs/day-03.md) | **Đã xong** · Tính dòng tiền, NPV, giới hạn và chuyển quặng | Các [ca kiểm thử chuẩn](docs/mo-hinh.md) chạy đúng, kể cả chạm ngưỡng và vượt ngưỡng. |
| [04](docs/day-04.md) | **Đã xong** · Thống nhất nhận diện hai trang, tách NPV dự án và dòng tiền từng năm trong Planner | [Kiểm thử trình duyệt](tests/planning.spec.ts) đối chiếu 5 năm, chi phí đóng mỏ và NPV của A khi chọn năm. |
| [05](docs/day-05.md) | Làm bảng 5 năm và ngăn giả định | Sửa giá đồng, quặng hoặc chi phí và thấy kết quả đổi ngay. |
| 06 | Làm biểu đồ sản lượng và cảnh báo | Phân biệt năm quá tải mỏ với năm quá tải nhà máy, chọn cảnh báo đến đúng ô. |
| 07 | Làm biểu đồ dòng tiền và phần giải thích NPV | Đi từ dòng tiền năm 1 đến NPV có cả vốn đầu tư năm 0. |
| 08 | Tách A/B, thanh chuyển quặng, nhập số chính xác | Chạy trọn ví dụ 400.000 và 700.000 tấn, không sửa nhầm A. |
| 09 | Làm bảng so sánh và hoàn tác | Đọc chênh lệch theo từng năm, biết tổng nào đã đổi và khôi phục được lần sửa trước. |
| 10 | Dán dữ liệu Excel, kiểm tra lỗi, lưu cục bộ | Dán bảng mẫu, thử một ô sai và tải lại trang mà không mất bản hợp lệ. |
| 11 | Xuất CSV và kiểm tra lại trong bảng tính | Có thể tính lại NPV từ dữ liệu xuất và nhận đúng kết quả trên màn hình. |
| 12 | Viết giải thích chỉ số và bài tập mẫu | Người mới tự thử bài chiết khấu 0% với dữ liệu đang mở. |
| 13 | Tinh chỉnh tương tác, bàn phím và mobile | Hoàn thành chỉnh B, đọc cảnh báo và xem cách tính trên cả laptop lẫn điện thoại. |
| 14 | Thử với một sinh viên và một người quen lập kế hoạch nếu có thể | Ghi thời gian, chỗ bị kẹt và lỗi số liệu. Nếu chưa có người thử, chạy kịch bản bên dưới và ghi rõ chưa kiểm chứng với người dùng. |
| 15 | Dự phòng sửa lỗi, kiểm tra bản build, phát hành bản demo | Mở phiên mới, chạy lại ví dụ chuẩn, kiểm tra CSV và chỉ dùng dữ liệu giả lập trên demo. |

### Tiêu chí ra mắt

- Người lần đầu mở mỏ mẫu có thể tạo B, tìm giới hạn năm 1 và giải thích chênh lệch NPV trong **3 phút**. Đây là mục tiêu cần đo khi thử với người dùng.
- Các ca tính chuẩn qua kiểm thử. Trên giao diện và trong CSV, người đọc đều nhận ra phương án nào vượt ngưỡng và con số nào là giả định.
- Dùng được bằng bàn phím trên laptop và thao tác chạm ở 360 px. Đổi tab biểu đồ, mở cách tính hoặc tải lại không làm mất phương án.

### Giữ tiến độ

Dự án dùng **React + TypeScript + Vite**, mô-đun tính toán độc lập với UI, Vitest cho phép tính và Playwright cho luồng chính. Biểu đồ 5 năm dùng các nút HTML và CSS để có thể chọn cột bằng bàn phím. Lưu JSON có phiên bản trong trình duyệt, hiển thị trạng thái lưu và khuyến khích xuất bản sao trước khi đổi thiết bị.

Nếu hết ngày 8 chưa chạy trọn ví dụ, giữ cố định cặp năm 4 → 1 cho thanh trượt, cho nhập tay các năm khác và rút phần học còn một bài NPV. Giữ kiểm tra công suất, so sánh A/B, giải thích công thức và xuất kết quả.

**Sau bản đầu**, ưu tiên phân tích độ nhạy giá đồng và chi phí, rồi mở rộng số năm và mô hình tồn kho. Chỉ thêm lịch theo tuần hoặc đội xe khi có nhu cầu chi tiết hơn. Hoãn tài khoản, cộng tác trực tuyến, trợ lý AI, mô hình khối 3D và tự tối ưu trình tự khai thác.
