> DAY 01–15 archive · Vietnamese interface and historical instructions. [Current English guide](../../README.md)

# Miningly · Mine Planning & Optimization

[Roadmap sau DAY 15](../roadmap/README.md) · [Tiến độ](../roadmap/STATUS.md) · [Prompt cho từng phiên](../roadmap/PROMPTS.md) · [Technical brief](../roadmap/EXPERIMENT.md)

Hướng phát triển mới là website hoàn toàn bằng tiếng Anh và một nghiên cứu có thể kiểm tra lại về thời điểm khai thác quặng. Phần bên dưới mô tả bản DAY 15 bằng tiếng Việt. Các ưu tiên sản phẩm mới nằm trong roadmap. Kết quả tính thử cho nghiên cứu chưa phải tính năng của bản DAY 15.

## Bản đầu trong 15 ngày

**Nếu khai thác một phần quặng sớm hơn, mỏ thu về thêm bao nhiêu giá trị và có năm nào quá tải?**

Miningly giúp sinh viên và kỹ sư mine planning thử trả lời câu hỏi đó trên cùng một màn hình. Người dùng lập lịch sản lượng theo năm, thử một phương án khác rồi so sánh công suất, dòng tiền và giá trị hiện tại ròng (NPV).

**DAY 15 · Demo cục bộ đã qua kiểm tra.** Chuyển 400.000 tấn quặng từ năm 4 lên năm 1 để thấy vì sao NPV tăng **2.875.705,21 USD** ở 10%. Thử 700.000 tấn để tìm giới hạn mỏ. Mỏ đồng An Sơn, địa hình và số liệu mẫu đều là giả lập. Khi lập roadmap đã mở được [trang chủ](https://ngvietkhang.github.io/Miningly/) và [Planner năm 3](https://ngvietkhang.github.io/Miningly/planner/?year=3) trên GitHub Pages. Chưa đo mục tiêu 3 phút với người dùng mới.

[Mở demo và xem kết quả DAY 15](phat-hanh.md) · [Thử bằng phím hoặc chạm](#tuong-tac) · [Kịch bản 3 phút](../thu-nghiem-3-phut.md) · [Biên bản DAY 14](../kiem-chung-3-phut.md) · [Bài tập 0%](#chiet-khau) · [Xuất CSV](#xuat-csv) · [Dán bảng](#dan-excel) · [So sánh A/B](#so-sanh)

![Trang chủ Miningly với mỏ lộ thiên và dữ liệu năm 1 của An Sơn](../landing.webp)

[Biểu đồ dòng tiền](../cash-flow.webp) · [Giải thích NPV](../npv.webp) · [Bốn cảnh báo trên máy tính](../planner.webp) · [Ngăn giả định](../assumptions.webp) · [Mẫu A trên tablet](../planner-tablet.webp) · [Năm 1 trên điện thoại](../planner-mobile.webp) · [Bản thiết kế cho các mốc tiếp theo](../miningly.png) · [Lịch khai thác CSV](../../examples/miningly-cu-5y.csv) · [Giả định mẫu JSON](../../examples/miningly-cu-assumptions.json) · [Công thức và ca kiểm thử](mo-hinh.md) · [Quy ước làm việc](../../AGENTS.md)

## Chạy thử

**Từ gói ZIP** · Giải nén toàn bộ, mở terminal trong thư mục có `demo.mjs`, chạy `node demo.mjs` rồi mở [trang chủ](http://127.0.0.1:4173/) hoặc [Planner năm 3](http://127.0.0.1:4173/planner?year=3). [Hướng dẫn nhanh](MO-DEMO.txt) · [Ảnh bản demo](../demo-transfer-1440.webp).

**Từ mã nguồn** · Các liên kết bên dưới dùng cổng 5173 của máy chủ phát triển. Để chạy bản production tại cổng 4173 sau khi cài thư viện, dùng `npm run build` rồi `node demo.mjs`.

Dùng Node.js 22.12+ thuộc nhánh 22 hoặc Node.js 24 trở lên và npm. Đã kiểm tra trên Node.js 24.

```sh
npm ci
npm run dev
```

Các ví dụ dưới đây bắt đầu từ mẫu An Sơn. Nếu đã có dự án riêng, hãy thử trong cửa sổ riêng tư mới để giữ bản lưu đang dùng.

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

<a id="tuong-tac"></a>

### Tìm giới hạn của B bằng bàn phím hoặc thao tác chạm

1. Trên trang chủ, chọn **Năm 3** rồi **Xem kế hoạch 5 năm**. Chọn **Tạo B từ A**. Giữ hướng năm 4 → năm 1. Khi thanh trượt ở 0, nhấn → bốn lần hoặc nhập `400000` vào **Số tấn chuyển** rồi nhấn Enter.
2. [Ngay dưới thanh chuyển](../transfer.webp), năm 1 còn 200.000 tấn công suất mỏ và 400.000 tấn công suất tuyển. Có thể chuyển thêm 200.000 tấn, tức **600.000 tấn cả lần thử**. Thanh trượt cho thử đến 800.000 tấn. Phần chi tiết vẫn ở năm 3 nếu bạn bắt đầu từ năm 3. Mở [So sánh theo năm](../timing.webp) để thấy B nhận 12,72 triệu USD sớm hơn ba năm, làm NPV tăng **2.875.705,21 USD** ở 10%. [Thử chiết khấu 0%](#chiet-khau) rồi nhấn Esc để về nút mở.
3. Thử `600000` tấn. [Mỏ chạm ngưỡng](../transfer-mobile.webp) dù tuyển còn 200.000 tấn. Thử `700000` rồi nhấn Enter. Tab đến [Mỏ vượt 100.000 t](../transfer-tablet.webp), nhấn Enter hoặc [chạm cảnh báo khi xoay ngang](../transfer-landscape.webp). Planner chọn sẵn [Đất đá bóc năm 1 của B](../interaction-360.webp). Cảnh báo tuyển dẫn đến ô quặng.
4. Nhập `3100000` thay 3.200.000 tấn đất đá rồi nhấn Enter. Mỏ vừa chạm ngưỡng. Đây là phép thử công suất, cần kiểm tra khả năng tiếp cận quặng trước khi giảm bóc. Nhấn Ctrl+Z hoặc ⌘Z để lấy lại cả lịch và lần chuyển 700.000 tấn. Trên điện thoại, dùng **Về so sánh A/B** ở đầu bảng rồi **Hoàn tác**. Để đạt cả hai giới hạn và giữ lịch bóc, thử lại 600.000 tấn.

| Thao tác | Phím |
| --- | --- |
| Đi tới hoặc lùi một điều khiển | Tab hoặc Shift+Tab |
| Chọn phương án, biểu đồ, năm trên trang chủ, biểu đồ hoặc bảng rộng | ← và →. Trong bảng dọc dùng ↑ và ↓. Home và End chọn đầu và cuối nhóm. |
| Thử bằng thanh trượt | ← và → thay đổi từng 100.000 tấn. Home về 0, End chọn vạch cuối. Tab tới ô số để nhập chính xác. |
| Xem công suất sau khi nhập số tấn chuyển hợp lệ | Enter, sau đó Tab để đến cảnh báo nếu có. Shift+Tab từ phần công suất trở lại ô số. |
| Đóng ngăn | Esc hoặc nút Đóng. Khi [xoay ngang](../interaction-landscape.webp), cuộn trong ngăn để xem đủ các giả định. |
| Hoàn tác | Ctrl+Z hoặc ⌘Z ngoài ô nhập văn bản, danh sách chọn và ngăn đang mở. Trong ô văn bản, phím này vẫn sửa nội dung ô. |

**Nếu gõ `400.000` trong Số tấn chuyển**, dấu chấm làm ô báo lỗi. Xem số tấn Planner đang dùng, rồi nhập lại `400000` hoặc chọn [Bỏ dấu chấm và chuyển 400.000 t](../transfer-360.webp) bằng chạm hay Tab rồi Enter. Chỉ xác nhận khi đúng ý bạn. [Cách xác định giới hạn và xử lý dấu nhóm](mo-hinh.md#gioi-han-chuyen).

<a id="chiet-khau"></a>

### Bài tập · Chiết khấu 0%

**Nếu mỗi đồng thu về sau bốn năm cũng đáng giá như một đồng hôm nay, chuyển quặng lên sớm còn có lợi không?**

1. Mở [năm 1 của mẫu A](http://localhost:5173/planner?year=1). Chọn **Cách tính**. Mỗi tấn quặng cần bóc khoảng **2,67 t đất đá**. Mỏ dùng 88% công suất vì phải di chuyển cả hai loại vật liệu. Nhà máy chỉ tuyển quặng nên dùng 60%. Đóng ngăn bằng Esc.
2. Bấm số **NPV toàn dự án** rồi mở **Bài tập · Chiết khấu 0%**. Khi chỉ có A, dự đoán NPV tăng, giảm hay không đổi so với mức hiện tại. Bấm **Thử chiết khấu 0%**. NPV của A tăng từ 17,81 lên **59,48 triệu USD** vì không còn chiết khấu các khoản thu ròng cuối năm.
3. Đóng ngăn, chọn **Tạo B từ A**, chuyển `400000` tấn từ năm 4 lên năm 1 rồi nhấn Enter. Mở **Bài tập · Chiết khấu 0%** trong **So sánh theo năm** hoặc **Giải thích NPV**. Chạm vào [lựa chọn trên màn hình 360 px](../discount-360.webp) rồi bấm nút thử. Với bàn phím, dùng Tab để đến nhóm dự đoán, chọn bằng phím mũi tên rồi nhấn Tab và Enter. [So sánh trên máy tính](../discount.webp) và [trên tablet](../discount-tablet.webp) cho thấy hai NPV bằng nhau ở 0%. B nhận 12,72 triệu USD sớm hơn ba năm nhưng tổng dòng tiền không đổi.
4. Chọn **Quay lại mức 10%** để thử dự đoán khác, sau đó đóng ngăn. Vẫn ở B, chọn năm 2 và đổi **Đất đá bóc** từ 3.200.000 thành `3000000` tấn. Mở lại bài tập. [Lần này B cao hơn 600.000 USD ngay cả ở 0%](../discount-mobile.webp) vì tiết kiệm 200.000 × 3 USD chi phí khai thác. Cần kiểm tra mỏ có tiếp cận được quặng khi giảm bóc hay không. Bấm **Hoàn tác** sau khi đóng để trở về lần chuyển 400.000 tấn.

Bài tập chỉ xem thử. Mức chiết khấu trong **Giả định**, bản lưu và CSV giữ nguyên. Nếu dự án đã ở 0%, bài tập lấy 10% làm mốc minh họa. Để xuất ở 0%, tự đổi **Chiết khấu thực** trong **Giả định** trước khi tải. [Đối chiếu bằng CSV mẫu giảm lượng bóc](../../examples/miningly-ab-5y-zero-vi.csv) · [Công thức và giới hạn](mo-hinh.md#chiet-khau).

<a id="dan-excel"></a>

### Dán lịch 5 năm và mở lại dự án

1. Mở [Planner năm 1](http://localhost:5173/planner?year=1). Chọn **Dán từ Excel** ở đầu trang rồi **Thử mẫu An Sơn**. Hoặc mở [CSV mẫu](../../examples/miningly-cu-5y.csv) trong bảng tính, sao chép cả bốn cột và dán vào **Lịch 5 năm**. Có thể bỏ hàng tiêu đề. [Bản xem trước trên điện thoại](../paste-mobile.webp) cho NPV trước thuế **17.812.255,75 USD** với giả định mẫu.
2. Đổi hàm lượng năm 1 thành `105`. Nếu có tiêu đề, lỗi nằm ở [dòng 2, cột 4](../paste-360.webp). Sửa thành `0,65` hoặc `0.65`, cả hai đều là 0,65% Cu. Nhập tấn nguyên không tách hàng nghìn, cột cách nhau bằng Tab.
3. Trong vùng dán, đổi riêng quặng năm 1 thành `2100000`. Trên [máy tính](../paste.webp) và [tablet](../paste-tablet.webp), mỏ vượt 300.000 tấn và nhà máy tuyển vượt 100.000 tấn. NPV **43.830.437,56 USD** chỉ để tham khảo. Planner giữ toàn bộ sản lượng. **Hủy** hoặc Esc để giữ nguyên dự án và lần hoàn tác trước.
4. Mở lại, thử mẫu và chọn **Áp dụng cho A**. Chỉ lịch đang chọn được thay. Với B, lịch mới trở thành mốc chuyển ở 0 tấn. **Hoàn tác** trả lại cả lịch và lần chuyển cũ. Giả định dùng chung vẫn giữ nguyên.
5. Từ A vừa dán theo mẫu, tạo B và [chuyển 400.000 tấn](#thu-b). Khi thấy **Đã lưu trên trình duyệt này**, tải lại. B vẫn đang mở với NPV cao hơn A **2.875.705,21 USD**. Nhập `600000` để chạm ngưỡng mỏ, rồi `700000` để thấy năm 1 vượt 100.000 tấn.

**Nơi lưu.** Miningly tự lưu một dự án trên cùng trình duyệt, thiết bị và địa chỉ trang. Không gửi dữ liệu mỏ lên máy chủ. Trang chủ luôn minh họa An Sơn. Chọn **Tiếp tục dự án** để mở dữ liệu đã lưu. Planner ghi **Lịch từ Excel** cho phương án đã nhập, kể cả khi thử bằng bảng mẫu.

**Khôi phục mẫu A** ở đầu bảng xóa bản lưu, B và mọi chỉnh sửa, giữ năm trên URL. Không thể hoàn tác thao tác này. Xóa dữ liệu trang hoặc kết thúc phiên riêng tư cũng có thể làm mất bản lưu. Nếu trình duyệt chặn lưu hoặc hết dung lượng, giữ lại dữ liệu nguồn trước khi rời trang. [Quy tắc kiểm tra và khôi phục](mo-hinh.md#luu-du-an).

<a id="xuat-csv"></a>

### Export CSV and verify pre-tax NPV in Excel

Open [Planner](http://localhost:5173/planner?year=1) and select **Export CSV**. With only A, the report ends at row 29. Once you create B, either tab exports both schedules, their sources and the change from A to B. Correct any unfinished inputs before downloading.

Choose **Excel number format** and select **Download CSV**. Both options produce the same English report. These examples move 400,000 t of ore from Year 4 to Year 1 at the synthetic An Son Copper Mine, with waste unchanged.

| Format | Grade (% Cu) | Column delimiter | 10% discount rate | 0% discount rate |
| --- | --- | --- | --- | --- |
| Decimal point (default) | 0.65 | Comma | [CSV](../../examples/miningly-ab-5y-decimal-point.csv) | [CSV](../../examples/miningly-ab-5y-zero-decimal-point.csv) |
| Decimal comma | 0,65 | Semicolon | [CSV](../../examples/miningly-ab-5y-decimal-comma.csv) | [CSV](../../examples/miningly-ab-5y-zero-decimal-comma.csv) |

1. If the report opens in one column or numbers appear as text, use **Data → From Text/CSV**. Choose UTF-8 and the matching delimiter. In Power Query, set D–J to Decimal Number using a locale that matches the decimal mark. Check that E14 is numeric and represents 0.65% Cu.
2. Keep the header in row 1. Use `=D26+NPV($J$11/100,E26:I26)` for A and `=D44+NPV($J$11/100,E44:I44)` for B. Use semicolons between arguments if required. Year 0 is already negative and sits outside the NPV function. At 10%, J27 and J45 should give USD 17,812,255.75 and USD 20,687,960.96. Subtract before rounding to get USD 2,875,705.21 in J52.
3. Change the actual discount rate in the assumptions to 0% and export again. The preview exercise leaves the report unchanged. Both schedules now have an NPV of USD 59,480,000. The [historical exercise](../../examples/miningly-ab-5y-zero-vi.csv) also cuts Year 2 waste by 200,000 t. Its USD 600,000 gain comes from lower mining costs.
4. At 600,000 t transferred, Year 1 reaches mine capacity. At 700,000 t, `=MAX(0,E30+E31-$J$2)` gives 100,000 t above mine capacity (E46). Plant excess in E47 is zero. Treat over-capacity results as illustrative only. Capacity checks alone cannot establish ore access.

The report contains values generated on your device. Keep the original inputs for recovery and save added formulas in an Excel workbook. See the [row guide and annual PV checks](mo-hinh.md#xuat-csv).

### Từ dòng tiền năm 1 đến NPV

1. Mở [Planner ở năm 1](http://localhost:5173/planner?year=1) rồi chọn **Dòng tiền**. Cột kẻ sọc nằm dưới đường 0 là **−120,00 triệu USD** vốn đầu tư ban đầu. Năm 1 thu về 56,16 triệu USD và chi 31,60 triệu USD vận hành, còn **+24,56 triệu USD**. Dưới biểu đồ, giá trị hiện tại (PV) của khoản thu cuối năm 1 là **22,33 triệu USD**.
2. Bấm vào **17,81 triệu USD** dưới **NPV toàn dự án**. Ngăn [Giải thích NPV](../npv.webp) thay số cho năm đang chọn và liệt kê dòng tiền (CF) cùng PV của từng năm 0–5. Ở 10%/năm, NPV trước thuế là **17.812.255,75 USD**. Nhấn Esc để quay lại. Chọn năm 5 để đối chiếu khoản đóng mỏ chỉ trừ một lần.
3. Trong **Giả định**, đổi riêng **Chiết khấu thực** về `0` rồi đóng ngăn. Các cột giữ nguyên. Mở lại NPV để thấy PV từng năm bằng CF, tổng hai cột đều bằng **59,48 triệu USD**. Chiết khấu chỉ thay đổi cách định giá tiền theo thời gian.
4. **Khôi phục mẫu A** và chọn năm 1. Nhập `0` ở **Hàm lượng Cu**. Mỏ vẫn phải chi **31,60 triệu USD** dù không thu được đồng. Cột năm 1 chuyển xuống dưới đường 0. Để thử cả ký hiệu hình thoi [trên điện thoại](../cash-flow-mobile.webp), đặt thêm **Đóng mỏ cuối năm 5** thành `16400000` USD. Dòng tiền năm 5 vừa bằng 0.

Chọn năm trên một trong hai biểu đồ hoặc trong bảng để đổi phần chi tiết. Năm 0 chỉ ghi vốn, có thể sửa trong **Giả định**. Đổi biểu đồ và mở giải thích giữ năm, bản nháp, lỗi nhập và cảnh báo. [Xem bảng đối chiếu CF và PV](mo-hinh.md#dong-tien).

### Thử sửa năm 3

Chọn [năm 3](http://localhost:5173/planner?year=3). Trên màn hình rộng, sửa ô có viền trong cột tương ứng. Trên điện thoại, chọn một trong 5 năm trên biểu đồ hoặc trong bảng rồi sửa ở **Chỉnh năm 3**. Khi vào ô, dấu nhóm hàng nghìn biến mất. Nhập liền các chữ số, dùng dấu phẩy hoặc dấu chấm cho phần thập phân. Quặng và đất đá phải là số nguyên tấn.

Mỗi dòng dưới đây bắt đầu từ **mẫu A**. Nhấn **Khôi phục mẫu A** ở đầu bảng trước khi thử dòng tiếp theo. Dòng tiền và NPV tính bằng triệu USD trước thuế.

| Thay đổi duy nhất | Cu thu hồi năm 3 (t) | Dòng tiền năm 3 | NPV dự án |
| --- | ---: | ---: | ---: |
| Mẫu A, chưa sửa | 10.800 | 44,00 | 17,81 |
| Giả định → Giá đồng → `8500` USD/t Cu | 10.800 | 49,40 | 35,28 |
| Quặng khai thác năm 3 → `1900000` t | 10.260 | 41,18 | 15,69 |
| Giả định → Tuyển quặng → `13` USD/t quặng | 10.800 | 42,00 | 11,74 |
| Giả định → Chiết khấu thực → `0` %/năm | 10.800 | 44,00 | 59,48 |

Khi giảm 100.000 tấn quặng ở năm 3, doanh thu giảm 4,32 triệu USD và chi phí vận hành giảm 1,50 triệu USD. Dòng tiền giảm 2,82 triệu USD. Mở **Cách tính** để đối chiếu. Sửa riêng lượng quặng của một năm làm thay đổi tổng quặng của dự án. Để giữ tổng quặng và đồng chứa, dùng [thanh chuyển quặng trên B](#thu-b).

- **Bản nháp** giữ cả chuỗi đang gõ khi đổi năm hoặc đóng ngăn. Tải lại Planner chỉ khôi phục số hợp lệ đã lưu, bỏ chuỗi lỗi và mốc hoàn tác. Logo và URL giữ năm đã chọn. Đường dẫn thiếu năm hoặc năm không hợp lệ mở năm 1.
- **Nhập liệu** bằng Tab để chuyển ô, Enter để kết thúc nhập hợp lệ và Esc để đóng ngăn. Ô trống hoặc sai có thông báo tại chỗ. Mỗi ô lỗi vẫn dùng giá trị hợp lệ gần nhất. Khôi phục mẫu A xóa B, đặt lại lịch và 10 giả định, giữ năm đang xem.
- **Vượt công suất** sẽ hiện năm, loại giới hạn và số tấn vượt. Planner giữ nguyên sản lượng, đánh dấu kết quả chỉ để tham khảo. Chạm đúng ngưỡng vẫn đạt.

### Tìm năm quá tải và thử sửa

1. Mở [năm 1 của mẫu A](http://localhost:5173/planner?year=1). So đỉnh cả cột với **nét đứt** của mỏ. Quặng cộng đất đá dùng 4.400.000 trong 5.000.000 tấn, còn 600.000 tấn. So riêng phần quặng màu cam với **nét chấm** của nhà máy tuyển. Nhà máy còn 800.000 tấn. Nếu giữ nguyên đất đá, mỏ sẽ chạm ngưỡng trước.
2. Nhập `2100000` ở **Quặng khai thác năm 1**. Mỏ vượt 300.000 tấn, nhà máy vượt 100.000 tấn. Chọn **Năm 5**, rồi chọn **Năm 1 · Mỏ vượt 300.000 t** trong danh sách phía trên bảng. Planner quay về năm 1 và chọn sẵn ô **Đất đá bóc**. Nhập `2900000` để tổng vừa bằng 5.000.000 tấn. Cảnh báo tuyển vẫn còn vì lượng quặng chưa đổi.
3. Chọn cảnh báo tuyển, nhập `2000000` vào ô **Quặng khai thác**. Nhà máy vừa chạm ngưỡng, mỏ còn 100.000 tấn. Cả hai cảnh báo đã hết. Thao tác này chỉ minh họa cách đọc giới hạn. Giảm đất đá bóc có thể khiến mỏ chưa tiếp cận được quặng.
4. **Khôi phục mẫu A**. Trong **Giả định**, hạ công suất mỏ xuống `4800000` và công suất tuyển xuống `1700000` t/năm. Có bốn cảnh báo cho ba năm. Năm 2 vượt cả hai giới hạn, năm 3 và 4 chỉ vượt tuyển. NPV vẫn là **17,81 triệu USD** vì chưa sửa sản lượng hoặc chi phí. Chọn cảnh báo năm 4 ngay trong ngăn để [đến ô quặng trên điện thoại](../capacity-mobile.webp).

Có thể chọn trực tiếp số tấn vượt dưới biểu đồ bằng chạm hoặc Enter. Ô trống hay sai định dạng vẫn giữ cảnh báo theo giá trị hợp lệ gần nhất. [Xem số đối chiếu và cách tính](mo-hinh.md#cong-suat).

<a id="thu-b"></a>

### Thử chuyển quặng trên B

1. Mở [năm 1](http://localhost:5173/planner?year=1), chọn **Tạo B từ A** dưới số NPV. B sao chép lịch A hiện tại. Cả hai có NPV **17,81 triệu USD**.
2. Giữ **Năm 4 → Năm 1**. Kéo đến giữa thanh hoặc nhập `400000` vào **Số tấn chuyển** rồi nhấn Enter. [Trên máy tính](../scenarios.webp) và [tablet](../scenarios-tablet.webp), hai ô quặng đổi màu trong bảng B. Năm 1 và năm 4 đều có **1.600.000 t quặng**. Chọn **Dòng tiền** để thấy **37,28** và **39,68 triệu USD**. Chuyển giữa **Phương án A** và **Phương án B** để đối chiếu cùng năm và cùng biểu đồ.
3. Trong **Giả định**, đổi chiết khấu về `0`. Hai NPV cùng bằng **59,48 triệu USD**. Đặt lại `10` để thử tiếp. Bấm số NPV toàn dự án để xem dòng tiền và PV của phương án đang chọn.
4. Trên B, chọn **Sản lượng**. Thử lần lượt `600000` và `700000` tấn. [Cảnh báo trên điện thoại](../scenarios-mobile.webp) cho thấy năm 1 vượt công suất mỏ 100.000 tấn ở lần thử thứ hai. Đưa thanh về 0 để bỏ lần chuyển.
5. Chọn **Năm 2 → Năm 1** rồi nhập `300000`. Hàm lượng năm 1 tăng lên 0,66% Cu. Sửa tay quặng năm 1 trong bảng thành `1600000`. Ngay trên bảng, B nhiều hơn A **100.000 t quặng và 660 t Cu chứa**. Lúc này chênh lệch NPV còn chịu ảnh hưởng của lượng quặng tăng thêm.

**Trả B về A** sao chép lại lịch A hiện tại và giữ các giả định chung. **Khôi phục mẫu A** ở đầu bảng xóa B và mọi chỉnh sửa ở cả hai phương án. Tải lại khôi phục dự án đã lưu gần nhất.

Thanh thử bước 100.000 tấn. [Ô số trên màn hình 360 px](../scenarios-360.webp) nhận từng tấn đến hết lượng ở nguồn, kể cả ngoài khoảng trượt. Đổi năm nguồn hoặc đích đặt lần chuyển về 0. Sửa tay lịch B giữ kết quả đang thấy và dùng lịch vừa sửa làm mốc mới. [Xem cách tính và xử lý lỗi](mo-hinh.md#phuong-an).

<a id="so-sanh"></a>

### Vì sao NPV tăng dù tổng dòng tiền giữ nguyên?

1. Từ mẫu A, chọn **Tạo B từ A**. Chuyển `400000` tấn từ năm 4 lên năm 1 rồi nhấn Enter. Chọn **So sánh theo năm** cạnh **Hoàn tác**. Đọc cột **B − A** trong [bảng trên máy tính](../comparison.webp) hoặc [trên tablet](../comparison-tablet.webp).
2. Năm 1 thu thêm 12,72 triệu USD, năm 4 giảm đúng khoản ấy. Tổng dòng tiền mỗi bên vẫn là 59,48 triệu USD. Ở 10%/năm, quy về năm 0 được **+11.563.636,36 USD** và **−8.687.931,15 USD**. NPV tăng **2.875.705,21 USD**. Cả hai lịch có 8 triệu tấn quặng, 13 triệu tấn đất đá và 50.900 tấn Cu chứa.
3. Trong ngăn so sánh, chọn năm 4 rồi **Xem A** để đến ô quặng năm 4 của A. Mở **Giả định**, đổi chiết khấu thành `0` và nhấn Esc. Hai NPV cùng bằng 59,48 triệu USD. Bấm **Hoàn tác** để trở về 10% mà vẫn xem A ở năm 4.
4. Chọn B. Thử `600000` tấn rồi `700000` tấn, nhấn Enter sau mỗi lần. Năm 1 từ vừa đủ công suất mỏ sang vượt 100.000 tấn. Mở lại bảng, chọn [cảnh báo B trên màn hình 360 px](../comparison-360.webp) để đến ô đất đá năm 1. Hoàn tác một lần để trở về 600.000 tấn.
5. Ở B, sửa tay quặng năm 1 từ 1.800.000 thành `1900000` tấn. Bảng báo tăng 100.000 tấn quặng và 650 tấn Cu chứa. Chênh lệch NPV lúc này còn chịu ảnh hưởng của tổng lượng thay đổi. Hoàn tác để lấy lại cả lịch và mốc chuyển.

[Trên điện thoại](../comparison-mobile.webp), cuộn dọc trong ngăn để đối chiếu đủ năm bảng. Nhấn Esc hoặc nút đóng để quay lại. [Cách tính chênh lệch và quy tắc hoàn tác](mo-hinh.md#so-sanh).

**Hoàn tác một lần.** Khi chỉ có A, nút nằm ở đầu bảng kế hoạch. Khi có B, nút ở cạnh **So sánh theo năm**. Dùng Ctrl+Z hoặc ⌘Z trên thanh trượt hoặc sau khi nhấn Enter để kết thúc nhập số trong bảng. Trong ô nhập, phím tắt vẫn sửa văn bản. Có thể hoàn tác cả lần nhập sai, áp dụng bảng dán và **Trả B về A**. **Tạo B từ A** và **Khôi phục mẫu A** xóa mốc hoàn tác.

### Kiểm chứng chuyển quặng bằng Vitest

```sh
npm test -- src/domain/project.test.ts src/domain/transfer.test.ts src/data/scenarios.test.ts src/data/comparison.test.ts --reporter=verbose
```

Chuyển 400.000 tấn quặng từ năm 4 lên năm 1 giúp mỏ nhận 12,72 triệu USD sớm hơn ba năm. Cả hai lịch đều có 8 triệu tấn quặng chứa 50.900 tấn Cu. Tổng dòng tiền trước thuế từ năm 0 đến năm 5 vẫn là 59,48 triệu USD.

| Chiết khấu | NPV của A (USD) | NPV của B (USD) | B − A (USD) |
| --- | ---: | ---: | ---: |
| 10% | 17.812.255,75 | 20.687.960,96 | +2.875.705,21 |
| 0% | 59.480.000,00 | 59.480.000,00 | 0,00 |

Nếu chuyển **600.000 tấn**, năm 1 vừa chạm công suất mỏ 5 triệu tấn. Với **700.000 tấn**, năm 1 vượt công suất mỏ 100.000 tấn nhưng nhà máy vẫn tuyển được 1,9 triệu tấn. Mô hình giữ toàn bộ sản lượng để đối chiếu và ghi nhận từng vi phạm. Giữ nguyên lịch bóc đất đá chỉ là giả định học tập. Xem [công thức và giới hạn áp dụng](mo-hinh.md).

### Kiểm tra và cấu trúc

| Lệnh | Nội dung |
| --- | --- |
| `npm run lint` | ESLint cho TypeScript và React Hooks |
| `npm test` | Vitest kiểm tra CSV, JSON, bản nháp, từng năm, tổng 5 năm và các trường hợp biên |
| `npm run build` | Kiểm tra TypeScript và tạo bản production kèm giấy phép trong `dist/` |
| `npm run build:pages` và `npm run test:pages` | Dựng website tại `/Miningly/`, thử mở thẳng và tải lại Planner, chuyển quặng, lưu và tải hai kiểu CSV trên máy chủ tĩnh Python 3 |
| `npm run test:e2e` | Build rồi chạy Playwright trên máy chủ demo cổng 4173, gồm đường dẫn, bàn phím, chạm, nhiều độ rộng và axe trên Chromium |

Playwright dùng `CHROMIUM_PATH` nếu được đặt hoặc `/usr/bin/chromium` nếu có. Trên máy chưa có Chromium, chạy `npx playwright install chromium` trước lần kiểm thử đầu tiên. Nếu chạy đồng thời ba tiến trình Chromium bị quá thời gian, dùng `npm run test:e2e -- --workers=1 --timeout=90000` để kiểm tra tuần tự. Xem [cách chạy trực tiếp từ gói giải nén, cấu hình máy chủ tĩnh và quay lại bản cũ](phat-hanh.md).

- [Hàm tính](../../src/domain/production.ts) độc lập với React. `production` tính sản lượng và kinh tế vận hành một năm. `calculateProject` trả về năm 0 riêng, lịch 5 năm, tổng dòng tiền, NPV và các vi phạm công suất. `compareProjects` tính A và B với cùng giả định. Khối lượng dùng tấn hệ mét, tiền dùng USD, các trường `_pct` dùng phần trăm. Chỉ làm tròn khi hiển thị.
- [Chuyển quặng](../../src/domain/transfer.ts) tạo lịch mới, phối trộn theo khối lượng và kiểm tra tổng quặng lẫn đồng chứa. [Kiểm thử chuyển quặng](../../src/domain/transfer.test.ts) bao phủ cả 20 cặp năm khác nhau. [Kiểm thử dự án](../../src/domain/project.test.ts) đối chiếu dòng tiền và giá trị hiện tại từng năm, NPV và hai giới hạn công suất.
- [Bản nháp](../../src/data/draft.ts) tách chuỗi đang nhập và số hợp lệ cho từng ô. [Vitest](../../src/data/draft.test.ts) và [Playwright](../../tests/editing.spec.ts) đối chiếu từng thay đổi từ A và kiểm tra khôi phục.
- [Phương án A/B](../../src/data/scenarios.ts) giữ hai lịch và một bộ giả định chung. [Vitest](../../src/data/scenarios.test.ts) và [Playwright](../../tests/scenarios.spec.ts) kiểm tra chuyển, sửa tay, chênh lệch NPV, cảnh báo và khôi phục trên [giao diện A/B](../../src/components/Scenarios.tsx).
- [Bảng so sánh](../../src/components/Comparison.tsx) và [hoàn tác](../../src/data/history.ts) dùng dữ liệu của hai lịch. [Vitest](../../src/data/comparison.test.ts) đối chiếu tổng chênh lệch PV với chênh lệch NPV. [Playwright](../../tests/comparison.spec.ts) kiểm tra cả hai phương án, lỗi, cảnh báo, bàn phím, chạm và axe.
- [Biểu đồ sản lượng](../../src/components/ProductionChart.tsx) hiển thị mức sử dụng hai công suất. [Vitest](../../src/data/capacity.test.ts) đối chiếu số tấn và dòng tiền. [Playwright](../../tests/capacity.spec.ts) kiểm tra cả chọn cảnh báo, chuyển tiêu điểm, sửa, khôi phục và khả năng tiếp cận.
- [Biểu đồ dòng tiền](../../src/components/CashFlowChart.tsx) và [giải thích NPV](../../src/components/NpvExplanation.tsx) đọc kết quả từ cùng bản nháp. [Vitest](../../src/components/cashFlow.test.ts) kiểm tra dấu và trục. [Playwright](../../tests/cash-flow.spec.ts) đối chiếu CF, PV, NPV, thao tác phím, chạm, sửa lỗi và điều hướng khi vượt công suất.
- [Bộ đọc bảng dán](../../src/data/paste.ts) kiểm tra các ô theo quy tắc của bản nháp. [Bản lưu JSON](../../src/data/storage.ts) chứa đầu vào của A/B. [Vitest bảng dán](../../src/data/paste.test.ts), [Vitest bản lưu](../../src/data/storage.test.ts) và [Playwright](../../tests/paste.spec.ts) kiểm tra dán, hủy, khôi phục, lỗi lưu và kết quả sau khi tải lại.
- [Tương tác](../../tests/interactions.spec.ts) kiểm tra luồng bàn phím, cảnh báo năm đích, xoay màn hình giữa lần nhập, con trỏ, hoàn tác và tiêu điểm khi cuộn qua nội dung dài.
- [Kiểm thử DAY 14](../../tests/transfer.spec.ts) kiểm tra chọn lại vạch trượt, xác nhận sửa dấu nhóm, mức chuyển tối đa khi thay nguồn hoặc công suất và lời giải thích khi nhận tiền sớm hay muộn.
- [Bài tập chiết khấu](../../src/components/DiscountExercise.tsx) dùng [kết quả hiện hành](../../src/data/discount.ts) để so sánh NPV trước và sau khi đưa chiết khấu về 0%. [Vitest](../../src/data/discount.test.ts) và [Playwright](../../tests/discount.spec.ts) kiểm tra dự đoán, phép tính, CSV, bản lưu, cảnh báo và hoàn tác.
- [Bộ xuất CSV](../../src/data/export.ts) dùng cùng kết quả với Planner. [Vitest](../../src/data/export.test.ts) tính lại từ đầu vào trong CSV. [Playwright](../../tests/export.spec.ts) tải tệp thật từ [ngăn xuất](#xuat-csv), kiểm tra dấu thập phân, PV, NPV, cảnh báo, lỗi và trạng thái dự án.
- `src/pages/` chứa hai trang, `src/components/` chứa các thành phần giao diện và `src/styles/base.css` quy định màu, kiểu chữ, khoảng cách và trạng thái tương tác.
- [Đối chiếu phương án A](../../src/data/sample.test.ts) với các số chuẩn độc lập. Năm 1 khai thác 4.400.000 tấn vật liệu, hệ số bóc ≈ 2,67 t/t. Quặng chứa 7.800 tấn Cu, thu hồi 7.020 tấn, doanh thu 56,16 triệu USD và chi phí vận hành 31,60 triệu USD.
- [Các trường hợp biên](../../src/domain/production.test.ts) gồm năm chỉ bóc đất đá, năm không khai thác, hàm lượng 0%, thực thu 0% hoặc 100% và số lẻ. Khi không có quặng, hệ số bóc hiển thị “—”. Chi phí cố định vẫn phát sinh. Chi phí vận hành chưa gồm vốn đầu tư và đóng mỏ.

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
| [02](../day-02.md) | **Đã xong** · Tính sản lượng, hệ số bóc, doanh thu và chi phí vận hành | Đối chiếu đủ 5 năm và các trường hợp biên. Xem ba khoản chi phí và phép tính theo năm đã chọn. |
| [03](../day-03.md) | **Đã xong** · Tính dòng tiền, NPV, giới hạn và chuyển quặng | Các [ca kiểm thử chuẩn](mo-hinh.md) chạy đúng, kể cả chạm ngưỡng và vượt ngưỡng. |
| [04](../day-04.md) | **Đã xong** · Thống nhất nhận diện hai trang, tách NPV dự án và dòng tiền từng năm trong Planner | [Kiểm thử trình duyệt](../../tests/planning.spec.ts) đối chiếu 5 năm, chi phí đóng mỏ và NPV của A khi chọn năm. |
| [05](../day-05.md) | **Đã xong** · Chỉnh 15 ô của lịch 5 năm và 10 giả định trên bản nháp từ A | Kiểm tra ngay dòng tiền, NPV, công suất và cách tính. Nhập sai giữ giá trị hợp lệ gần nhất, khôi phục được mẫu A. |
| [06](../day-06.md) | **Đã xong** · Hiển thị hai giới hạn trên biểu đồ sản lượng và cảnh báo tương tác | Xem tấn còn trống, chạm hoặc vượt ngưỡng. Chọn cảnh báo mỏ đến đất đá, cảnh báo tuyển đến quặng đúng năm. |
| [07](../day-07.md) | **Đã xong** · Biểu đồ dòng tiền và giải thích NPV theo bản nháp | Đối chiếu vốn năm 0, PV từng năm và NPV trước thuế ở 10% và 0%. |
| [08](../day-08.md) | **Đã xong** · Sao chép A thành B, chuyển quặng và so sánh NPV | Kéo hoặc nhập chính xác, đối chiếu 400.000, 600.000 và 700.000 tấn. Kiểm tra tổng sau khi sửa tay. |
| [09](../day-09.md) | **Đã xong** · So sánh A/B theo năm và hoàn tác | Đọc chênh lệch 5 chỉ tiêu, đến ô vượt công suất của từng phương án và khôi phục lần sửa gần nhất. |
| [10](../day-10.md) | **Đã xong** · Dán từ Excel, kiểm tra, xem trước và tự lưu cục bộ | Thay lịch A hoặc B, hoàn tác một lần và mở lại cả hai phương án cùng mốc chuyển. |
| [11](../day-11.md) | **Đã xong** · Xuất CSV cho Excel | Tính lại PV và NPV từ tệp tải xuống, đối chiếu hai công suất, kiểm tra ở 10% và 0%. |
| [12](../day-12.md) | **Đã xong** · Giải thích chỉ số theo năm và bài tập chiết khấu 0% | Dự đoán và đối chiếu NPV trên A hoặc A/B. Phân biệt nhận tiền sớm với tiết kiệm chi phí. |
| [13](../day-13.md) | **Đã xong** · Tinh chỉnh tương tác, bàn phím và mobile | [Tìm giới hạn ngay khi chỉnh B](#tuong-tac), đến đúng ô, xoay khi nhập và quay lại so sánh. Đã thử trên Chromium với bàn phím và cảm ứng giả lập. |
| [14](../day-14.md) | **Đã xong phần tự kiểm tra** · Chạy kịch bản 3 phút, sửa lỗi thao tác và đối chiếu CSV | [Biên bản và ảnh](../kiem-chung-3-phut.md). Chưa có người tham gia, chưa kết luận về 180 giây. |
| [15](../day-15.md) | **Đã xong phần demo cục bộ** · Sửa lỗi mở lại ngăn, kiểm tra build và đóng gói | [Biên bản DAY 15](phat-hanh.md) · 164 ca Vitest, 171 ca Playwright trên gói giải nén, 16 CSV. Đã chọn GitHub Pages từ `main`. |

### Tiêu chí ra mắt

- **Chưa đo với người mới.** Cần quan sát từng người tự tạo B, tìm giới hạn năm 1 và giải thích chênh lệch NPV trong **3 phút** theo [phiếu thử](../thu-nghiem-3-phut.md).
- **Đạt với dữ liệu mẫu.** Đã đối chiếu công suất, CF, PV, NPV và giả định trên giao diện và trong cả hai kiểu CSV. [Ngăn xuất 360 px](../demo-export-360.webp) chỉ rõ B vượt công suất mỏ năm 1.
- **Đạt trên Chromium giả lập.** Đã thử bàn phím và chạm, gồm 360 px. Đổi biểu đồ, mở cách tính và tải lại giữ phương án. Cần thử tiếp trên thiết bị thật.

### Giữ tiến độ

Dự án dùng **React + TypeScript + Vite**, mô-đun tính toán độc lập với UI, Vitest cho phép tính và Playwright cho luồng chính. Biểu đồ 5 năm dùng các nút HTML và CSS để có thể chọn cột bằng bàn phím. Lưu JSON có phiên bản trong trình duyệt, hiển thị trạng thái lưu và khuyến khích xuất bản sao trước khi đổi thiết bị.

Trước mỗi lần bàn giao, kiểm tra đường dẫn trực tiếp, tài nguyên, lưu và xuất CSV trên đích triển khai theo [hướng dẫn DAY 15](phat-hanh.md). Giữ mục tiêu 180 giây là giả thuyết cho tới khi đo với người mới.

**Sau bản đầu**, theo [kế hoạch Mine Planning & Optimization](../roadmap/README.md). Đọc [tiến độ](../roadmap/STATUS.md) để tiếp tục đúng phiên.
