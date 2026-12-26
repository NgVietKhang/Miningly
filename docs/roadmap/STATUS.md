# Miningly · Tiến độ qua các phiên

**Tiếp theo — P05** · [Mở prompt](PROMPTS.md#p05) · [Đọc phạm vi](PHASES.md) · [Quy tắc bàn giao](README.md)

**Mốc gốc** — DAY 15, `68b4e70`. Đã chuẩn bị kế hoạch, kiểm tra hai đường dẫn public và tính các số tham chiếu trên dữ liệu giả lập. P01 giữ nguyên UI, mô hình, định dạng lưu và cấu hình phát hành.

| Phase | Đầu ra | Trạng thái | Bằng chứng cần ghi |
| --- | --- | --- | --- |
| [P01](PROMPTS.md#p01) | Bảo vệ kết quả trước khi đổi ngôn ngữ | Đã kiểm tra | [Bản lưu v1](../../tests/fixtures/day15-v1.json) · [B ở năm 3](../../tests/paste.spec.ts) · ΔNPV +2,875,705.21 USD. |
| [P02](PROMPTS.md#p02) | Báo cáo tiếng Anh cho Excel | Đã kiểm tra | [Bốn CSV](../../README.md#xuat-csv) · [Tải và tính lại](../../tests/export.spec.ts) · 700,000 t vượt mỏ 100,000 t. |
| [P03](PROMPTS.md#p03) | Chuyển toàn bộ giao diện sang tiếng Anh | Đã kiểm tra | [Tiêu đề và 404](../../tests/release.spec.ts) · [Lỗi lưu và grade](../../tests/paste.spec.ts) · [Dán và xác nhận](../../tests/transfer.spec.ts) · 186/186 E2E. |
| [P04](PROMPTS.md#p04) | Biến GitHub thành tài liệu kiểm chứng | Đã kiểm tra | [Thử từ README](../../README.md#run-the-sample) · [Phương pháp](../mo-hinh.md) · [Lỗi và nhãn tiếng Anh](../../tests/english.spec.ts) · [Gói offline](../phat-hanh.md). |
| [P05](PROMPTS.md#p05) | Cho người mới thử ngay trên trang chủ | Tiếp theo | Mở demo 700k thấy quá tải. Bản lưu cá nhân nguyên vẹn. |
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

### P04 · Tài liệu kiểm chứng bằng tiếng Anh

- **Tài liệu.** [README](../../README.md), [mô hình và cách tính lại CSV](../mo-hinh.md), [dữ liệu mẫu](../../examples/README.md), [demo offline](../MO-DEMO.txt) và [phát hành](../phat-hanh.md) dùng tiếng Anh. Giữ [lịch sử DAY 01–15](../history/README.md), đường dẫn cũ và các neo liên kết. Kiểm tra đích liên kết nội bộ và mở được 49 ảnh. Ảnh production mới cho [400,000 t ở 1440 px](../screenshots/transfer-400k-1440.png), [600,000 t ở 768 px](../screenshots/mine-limit-600k-768.png) và [700,000 t ở 390 px](../screenshots/overload-700k-390.png). Không đổi giao diện, phép tính, CSV hay fixture v1.
- **Phiên sạch.** Giải nén ZIP ngoài repo, so từng tệp với bản dựng. Chỉ cho phép yêu cầu tới máy chủ demo cục bộ trong Chromium. Từ Home tạo B, chuyển Y4 → Y1, thử 0%, thay lượng chuyển, tải báo cáo và mở lại năm 3. Ở 10%, 400,000 t đưa 12.72 triệu USD về sớm ba năm, ΔNPV +2,875,705.21 USD. 600,000 t chạm giới hạn mỏ. 700,000 t vượt mỏ 100,000 t, tuyển còn 100,000 t. Ở 0% khi chỉ chuyển quặng, cả hai đạt 59,480,000 USD. Trên bản sao có tệp không hỗ trợ, [máy chủ](../../demo.mjs) báo lỗi tiếng Anh.
- **Đối chiếu.** Tải 8 CSV ở cả hai kiểu số cho ba mức chuyển ở 10% và 400,000 t ở 0%. Dùng Python `csv` và `Decimal` tính lại CF, PV, NPV, ΔNPV và mức vượt từng năm. Sai lệch tiền dưới 0.000001 USD. Bốn tệp 400,000 t khớp từng byte với [ví dụ](../../README.md#xuat-csv).
- **Kiểm tra.** Node 24.22.3, Chromium 156. Đạt `npm ci`, `npm run lint`, `npm test` (174/174), `npm run build`. Trên ZIP giải nén, [lệnh Playwright](../phat-hanh.md#browser-and-accessibility-checks) đạt 54/54 ca release, discount, export và paste. Bộ [English-only](../../tests/english.spec.ts) đạt 6/6 khi chạy lại sau khi sửa kỳ vọng nhóm lỗi trong CSV và đo nhãn bản đồ tại khung chữ thay vì điểm đánh dấu. Gồm axe, lỗi nhập, lỗi lưu, tên truy cập, phản hồi động và tràn ngang với vùng `vi-VN`. Chưa chạy toàn bộ E2E tại P04, chưa thử Microsoft Excel, thiết bị thật hay người dùng mới.
- **Pages.** Đạt `npm run build:pages` và `npm run test:pages -- --workers=1 --timeout=90000` (3/3 cục bộ). [Website thật](../phat-hanh.md#github-pages) đạt 3/3 với smoke P01 tại `250e984`. Trước push, Home, Planner năm 3, SVG, JS và CSS khớp từng byte với `gh-pages@07cbe1c`. GitHub báo nguồn vẫn là gốc nhánh này và môi trường chỉ cho phép `gh-pages`. [Run P03](https://github.com/NgVietKhang/Miningly/actions/runs/51891672462) đạt build, deploy bị từ chối, verify bị bỏ qua. Bản tiếng Anh đã kiểm tra cục bộ. Không thay đổi quyền, cấu hình hay nhánh phục vụ.

### P03 · Giao diện tiếng Anh

- **Phạm vi.** [Home](../../src/pages/Landing.tsx), [Planner](../../src/pages/Planner.tsx), [404](../../src/App.tsx), siêu dữ liệu, biểu đồ, hộp thoại, tên truy cập và lỗi dùng tiếng Anh. Dùng chung [nhãn giả định](../../src/data/assumptions.ts), [cảnh báo công suất](../../src/components/capacity.ts) và [định dạng en-US](../../src/components/format.ts) với ngăn CSV. Giữ công thức, URL, cấu trúc v1, fixture và tệp CSV mẫu. Tài liệu đối ngoại và ảnh lịch sử thuộc P04.
- **Nhập liệu.** [Kiểm thử chuyển quặng](../../tests/transfer.spec.ts) kiểm tra nhóm ba chữ số, cùng dấu phân cách và lượng quặng nguồn. Thử dán thật `400,000` và `400.000` vào B bằng clipboard Chromium. Bản lưu giữ 0 t đến khi xác nhận, sau đó ΔNPV +2,875,705.21 USD ở 10%. Undo trả về 0 t. Không gợi ý cho `1.5`, nhóm lẫn dấu hoặc vượt nguồn. [Khôi phục DAY 15](../../tests/paste.spec.ts) kiểm tra B ở năm 3, grade năm 1 sau reload là 0.66 và 0.6600000266666488% Cu khi chuyển 300,000 và 300,001 t từ năm 2.
- **Kiểm tra trực quan.** Rà DOM, title, description, aria, tooltip, lỗi nhập, lỗi lưu, menu, ba chú thích moong và câu giải thích chuyển sớm một năm. Xem ảnh Chromium ở 1440, 768, 360, 390 và 844 × 390 px. Chỉnh ngắt dòng nút tạo B và điều hướng điện thoại. Lượt E2E đầu đạt 178/180. Sửa CSS cho [biểu đồ nhỏ ở 320 px](../../tests/planning.spec.ts) và [tiêu điểm cảnh báo khi zoom 200%](../../tests/interactions.spec.ts). Cả hai ca đạt khi chạy lại. Chưa thử thiết bị thật hoặc Microsoft Excel.
- **Hồi quy.** Node 24.22.3, Chromium 156. Đạt `npm ci`, `npm run lint`, `npm test` (172/172) và `npm run build`. Chạy lại toàn bộ bằng `MININGLY_DEMO_DIR="$PWD" npm run test:e2e -- --workers=2 --timeout=90000 --trace off --reporter=list` đạt 180/180, gồm [axe](../../tests/accessibility.ts), bàn phím, chạm, Undo và [CSV](../../tests/export.spec.ts) trên desktop, tablet và mobile.
- **Pages.** Đạt `npm run build:pages` và `npm run test:pages -- --workers=1 --timeout=90000` (3/3 cục bộ). HTML của Home, Planner và 404 khớp từng byte. Trước push, [website thật](PAGES.md) đạt 3/3 bằng smoke P01 tại `250e984`. Home, Planner năm 3, SVG, JS và CSS vẫn khớp `gh-pages@07cbe1c` (DAY 15). P03 đã kiểm tra cục bộ, chưa phát hành. Giữ nguyên cấu hình và nhánh phục vụ.

#### P03 · Rà lại bản tiếng Anh trên main

- Từ `a11d2e2`, sửa [định dạng](../../src/components/format.ts) để số âm làm tròn về 0 khớp giữa Planner, bài tập 0% và ngăn CSV. [Nhãn biểu đồ](../../tests/capacity.spec.ts) đọc “1 tonne”. Nếu mức vượt nhỏ hơn 0.00000001 t, cảnh báo ghi “<0.00000001 t” thay vì “0 t”. Không đổi công thức, bản lưu v1, fixture hoặc nội dung CSV.
- Thử Chromium 156 với vùng `vi-VN` trên bản production. Kiểm tra DOM, tên truy cập, metadata và chiều rộng trang, hộp thoại trong 48 lượt ở 1440, 768, 360, 390 và 844 × 390 px. Xem ảnh Home, Planner, xác nhận dấu nhóm, cảnh báo 700,000 t và bài tập 0%. Không thấy chữ tiếng Việt dành cho khách hoặc tràn ngang trong các trạng thái đã thử.
- Node 24.22.3. Đạt `npm ci`, `npm run lint`, `npm test` (174/174), `npm run build` và `MININGLY_DEMO_DIR="$PWD" npm run test:e2e -- --workers=2 --timeout=90000 --trace off --reporter=list` (186/186, mỗi cấu hình 62 ca). [Dán qua clipboard](../../tests/transfer.spec.ts) cả `400,000` và `400.000` giữ 0 t trong bản lưu trước xác nhận, đạt ΔNPV +2,875,705.21 USD sau xác nhận và khôi phục chuỗi nhập cùng bản lưu khi Undo. Đạt `npm run build:pages` và `npm run test:pages -- --workers=1 --timeout=90000` (3/3 cục bộ).
- [Run 51874674374](https://github.com/NgVietKhang/Miningly/actions/runs/51874674374) của `a11d2e2` đạt build, smoke và upload artifact. Quy tắc môi trường `github-pages` từ chối deploy từ `main`, verify bị bỏ qua. Kiểm tra lại [website thật](PAGES.md) trước push bằng smoke P01 (3/3). Home, Planner năm 3, SVG, JS và CSS vẫn khớp từng byte với `gh-pages@07cbe1c` (DAY 15).

### P02 · Báo cáo tiếng Anh cho Excel

- **Báo cáo.** [Ngăn xuất](../../src/components/ExportCsv.tsx) và [CSV](../../src/data/export.ts) dùng cùng nguồn A/B. Mặc định `decimal-point` phân cách cột bằng dấu phẩy, `decimal-comma` dùng dấu chấm phẩy. [Bốn tệp mẫu và công thức](../../README.md#xuat-csv) giữ BOM, CRLF, 12 cột, năm 0 và số gốc. Đối chiếu D–J ở 10% với [bản cũ](../../examples/miningly-ab-5y-vi.csv). [Định dạng en-US](../../src/components/format.ts) có [test](../../src/components/format.test.ts) cho USD, tấn, %, thay đổi sát 0 và chuỗi nhập dở. Không đổi domain, dán bảng hoặc bản lưu v1.
- **Tính lại.** Tải 8 CSV A/B từ Chromium cho 400,000 và 700,000 t Y4 → Y1, hai kiểu số, hai mức chiết khấu. Dùng Python `csv` và `Decimal` tính lại CF từ đầu vào, PV năm 0–5, NPV, ΔNPV và cả hai mức vượt. Sai lệch tiền dưới 0.000001 USD. Ở 10%, A đạt 17,812,255.75 USD. B lần lượt đạt 20,687,960.96 và 22,844,739.87 USD (Δ +2,875,705.21 và +5,032,484.12 USD). Ở 0%, cả ba lịch đạt 59,480,000 USD. Với 700,000 t, năm 1 vượt mỏ 100,000 t và không vượt tuyển ở cả hai mức. Kết quả chỉ để tham khảo. [Mẫu lịch sử 0%](../../examples/miningly-ab-5y-zero-vi.csv) giảm thêm 200,000 t đất đá năm 2, tiết kiệm 600,000 USD chi phí khai thác.
- **Hồi quy.** [Vitest](../../src/data/export.test.ts) so tệp mẫu và kiểm tra grade phối trộn. [Playwright](../../tests/export.spec.ts) đọc tệp tải thật, kiểm tra PV, NPV, ΔNPV, công suất, lỗi và Undo. [Bài tập 0%](../../tests/discount.spec.ts) giữ 10% trong tệp nếu chỉ xem thử. Xem ảnh ngăn xuất ở 1440, 768, 390, 360 và 760 × 360 px, không tràn ngang. Chưa kiểm tra trực tiếp trong Microsoft Excel hoặc trên thiết bị thật.
- **Kiểm tra.** Node 24.22.3, Chromium 156. Đạt `npm ci`, `npm run lint`, `npm test` (172/172), `npm run build`. Trên bản production vừa dựng, `MININGLY_DEMO_DIR="$PWD" npm run test:e2e -- tests/export.spec.ts tests/discount.spec.ts tests/paste.spec.ts --workers=1 --timeout=90000 --trace off` đạt 48/48, gồm axe và khôi phục v1 trên desktop, tablet, mobile. Chưa chạy trọn bộ E2E ở P02.
- **Pages.** `npm run build:pages` đạt. Lượt đầu chạy đồng thời nhiều bộ test, smoke cục bộ hết 30 giây và máy chủ E2E chưa sẵn sàng trong 60 giây. [Smoke P02](../../tests/pages.smoke.ts) chạy lại bằng `npm run test:pages -- --workers=1 --timeout=90000` đạt 3/3 cục bộ. Trước push, [website thật](PAGES.md) đạt 3/3 bằng smoke P01 tại `250e984`. HTML Home, Planner năm 3, SVG, JS và CSS khớp từng byte với `gh-pages@07cbe1c`. Đây là DAY 15. Không thay đổi cấu hình hay nhánh phát hành.

### P01 · Hồi quy DAY 15

- **Bản lưu.** Viết tay [fixture v1](../../tests/fixtures/day15-v1.json) từ dữ liệu giả lập DAY 15, đối chiếu JSON với thao tác tạo B, dán lịch mẫu vào B rồi chuyển 400,000 t từ Y4 sang Y1. A lấy từ mẫu, B có nguồn nhập. [Vitest](../../src/data/storage.test.ts) đọc trực tiếp bằng `deserialize`, kiểm tra nguồn, mốc trước chuyển và ghi lại cùng cấu trúc. [Playwright](../../tests/paste.spec.ts) nạp khóa `miningly.project` một lần, mở `/planner?year=3` để chọn năm. Đổi sang Y2 → Y1, tải lại giữ 0.66% Cu với 300,000 t và 0.6600000266666488% với 300,001 t.
- **Số gốc.** [Kiểm thử dự án](../../src/domain/project.test.ts) và [so sánh](../../src/data/comparison.test.ts) giữ NPV A 17,812,255.75 USD, B 20,687,960.96 USD ở 10%. Tại 0%, cả hai đạt 59,480,000 USD. Bổ sung đối chiếu tiền đến cent khi chạm giới hạn mỏ ở 600,000 t và vượt 100,000 t ở 700,000 t. Công suất chưa chứng minh khả năng tiếp cận quặng.
- **Chuyển ngôn ngữ.** Dùng [thuật ngữ](TERMS.md) và [kiểm kê tệp, chuỗi ghép và test](ENGLISH.md) cho P02–P03. Tiếp theo là báo cáo tiếng Anh với hai dấu thập phân. Giữ fixture lưu v1 tách khỏi CSV.
- **Kiểm tra.** Node 24.22.3, Chromium 156. Sau `npm ci`, bản gốc đạt 164 test. P01 đạt `npm run lint`, `npm test` (165/165), `npm run build`, `npm run test:e2e -- --timeout=90000` (174/174, gồm axe), `npm run build:pages` và `npm run test:pages` (3/3 cục bộ và 3/3 trên URL công khai DAY 15). Xem ảnh Home và Planner 1440, 768, 390 px. Mở lại fixture trong gói demo giải nén. Chưa thử thiết bị thật.
- **Phát hành.** [Đối chiếu Pages, điều tra tablet và phương án phát hành](PAGES.md). Bản công khai vẫn là DAY 15 bằng tiếng Việt ở `gh-pages@07cbe1c`. Môi trường chặn deploy từ `main`. Không thay đổi quyền hoặc cấu hình. Đã tái hiện việc hủy yêu cầu SVG cục bộ khi phản hồi chậm. Run gốc thiếu trace nên chưa kết luận được nguyên nhân chính xác.

**Lập kế hoạch** — Kiểm tra trang chủ và Planner năm 3 trên GitHub Pages, cả hai tải được. Đối chiếu [hai bài toán](EXPERIMENT.md) bằng phép tính độc lập, chưa có thuật toán tìm kiếm hoặc lab trong sản phẩm. Chưa đo thử với người dùng mới.
