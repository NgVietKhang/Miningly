> DAY 01–15 archive · Vietnamese interface and historical instructions. [Current English guide](../../README.md)

# DAY 15 · Demo Miningly với mỏ An Sơn

**Đã kiểm tra gói chạy cục bộ và bản dành cho GitHub Pages.** Gói ZIP DAY 15 dùng mã nguồn `ab16500` và dữ liệu giả lập. Bản Pages có đường dẫn riêng. Xem [lượt chạy trên GitHub](https://github.com/NgVietKhang/Miningly/actions/workflows/pages.yml) để biết trạng thái triển khai hiện tại.

[Hướng dẫn nhanh](MO-DEMO.txt) · [Thao tác mẫu](README.md#tuong-tac) · [Công thức và giới hạn](mo-hinh.md) · [Phiếu thử 3 phút](../thu-nghiem-3-phut.md)

## Mở demo từ ZIP

Giải nén toàn bộ `Miningly-An-Son-DAY15.zip`. Trong thư mục có `demo.mjs` và `dist/`, chạy lệnh sau với Node.js 22.12+ thuộc nhánh 22 hoặc Node.js 24+. Không cần cài thư viện hay có kết nối Internet.

```sh
node demo.mjs
```

Mở [trang chủ](http://127.0.0.1:4173/) trong cửa sổ riêng tư mới. Chọn **Mở mỏ mẫu → Tạo B từ A**, giữ năm 4 → năm 1, nhập `400000` và nhấn Enter. Chọn **So sánh theo năm** để xem vì sao B có giá trị cao hơn. Thử [tải lại năm 3](http://127.0.0.1:4173/planner?year=3). Nhấn Ctrl+C để dừng. Nếu cổng bận, dùng `PORT=4174 node demo.mjs` trong Bash và mở địa chỉ in ra. Mỗi cổng có vùng lưu riêng.

Máy chủ chỉ nghe trên `127.0.0.1`. Mở tệp HTML bằng `file://` sẽ không tải đúng đường dẫn. Trình duyệt lưu một dự án tại mỗi địa chỉ. Dùng riêng dữ liệu giả lập khi trình diễn. Đóng phiên riêng tư có thể mất bản lưu. CSV là báo cáo, cần giữ bảng nguồn để nhập lại.

## Tiêu chí ra mắt

| Tiêu chí | Kết quả kiểm tra |
| --- | --- |
| Người mới tự tạo B, tìm giới hạn và giải thích NPV trong 180 giây | **Chưa đo.** Chưa có người tham gia đồng ý. Cần thử riêng với một sinh viên và một người quen lập kế hoạch theo [phiếu quan sát](../thu-nghiem-3-phut.md). |
| Số chuẩn, giả định và cảnh báo trong giao diện lẫn CSV | **Đạt với mẫu An Sơn.** Đã đối chiếu 16 CSV tải từ Chromium, gồm hai kiểu dấu thập phân. Chưa mở bằng Microsoft Excel. |
| Dùng bàn phím, chạm ở 360 px, đổi biểu đồ, xem cách tính, lưu và mở lại | **Đạt trên Chromium theo các ca đã chạy.** Cảm ứng, kích thước và xoay màn hình là giả lập. Chưa thử điện thoại thật, bàn phím ảo thật, trình đọc màn hình, Safari hay Firefox. |
| Phục vụ trang và tài nguyên | **Đạt cục bộ.** Cần chạy lại mục kiểm tra sau triển khai trên đích được phép. |

## Đối chiếu từ bản đóng gói

Với lịch A mẫu, B chuyển quặng năm 4 → năm 1. Cả hai giữ 8.000.000 t quặng và 50.900 t Cu chứa. Bảng dùng USD trước thuế, làm tròn đến cent sau khi tính tổng và chênh lệch.

| Thay đổi trên B | Chiết khấu | NPV A | NPV B | B − A |
| --- | ---: | ---: | ---: | ---: |
| 400.000 t | 10% | 17.812.255,75 | 20.687.960,96 | +2.875.705,21 |
| 400.000 t | 0% | 59.480.000,00 | 59.480.000,00 | 0,00 |
| 400.000 t và giảm bóc năm 2 đi 200.000 t | 10% | 17.812.255,75 | 21.183.828,73 | +3.371.572,98 |
| Cùng lịch giảm bóc | 0% | 59.480.000,00 | 60.080.000,00 | +600.000,00 |
| 600.000 t, giữ lịch bóc mẫu | 10% | 17.812.255,75 | 22.125.813,56 | +4.313.557,82 |
| 700.000 t, giữ lịch bóc mẫu, chỉ tham khảo | 10% | 17.812.255,75 | 22.844.739,87 | +5.032.484,12 |

- **Thời điểm thu tiền.** Ở 400.000 t, B có 1.600.000 t quặng ở cả năm 1 và 4. Dòng tiền năm 1 tăng 12,72 triệu USD, năm 4 giảm đúng khoản ấy. Nhận sớm ba năm làm tăng giá trị hiện tại ở 10%. Ở 0%, hai thay đổi triệt tiêu. Giảm bóc năm 2 còn tiết kiệm 200.000 × 3 = 600.000 USD.
- **Công suất.** Ở 600.000 t, tổng vật liệu năm 1 vừa đủ 5 triệu tấn. Ở 700.000 t, mỏ vượt 100.000 t, tuyển còn 100.000 t. CSV của B ghi E46 = 100000, E47 = 0. Đã đi từ cảnh báo tới đất đá năm 1, sửa từ 3.200.000 xuống 3.100.000 t, hoàn tác rồi tải lại. Giữ hay giảm lịch bóc đều cần kiểm tra trình tự tầng và khả năng tiếp cận quặng.
- **Tệp thật.** Với từng kiểu số, dùng Python `csv` và `Decimal` đọc 52 dòng × 12 cột cho sáu trường hợp trên và hai lần kiểm tra lại. Từ quặng, đất đá, hàm lượng và J2–J11, tính lại CF, PV từng năm, hai mức vượt, NPV và ΔNPV theo [công thức](mo-hinh.md#2-phép-tính). Các khoản tiền khớp đến cent. Sau bài tập 0% ở mức chuyển 400.000 t, bản lưu và CSV giữ nguyên ở 10%. Phải đổi **Giả định** để xuất ở 0%. Sau hoàn tác và tải lại ở 700.000 t, hai tệp cũng trùng từng byte với trước khi sửa.
- **Thao tác.** Đã thử nhập `400000`, gõ `400.000` rồi xác nhận bỏ dấu, chọn lại vạch 400.000 sau khi nhập 412.345, dán bảng đúng, dán sai hàm lượng, hủy và áp dụng. [Kiểm thử dán](../../tests/paste.spec.ts) bao gồm bản lưu hỏng và trình duyệt chặn lưu.

## Kiểm tra trình duyệt

Node.js 24.22.3, npm 11.19.1, Chromium 156.0.8078.79 trên Linux. `npm ci`, `npm run lint` và `npm run build` thành công. `npm test` qua 164 ca. `npm run test:e2e -- --timeout=90000` với `MININGLY_DEMO_DIR` trỏ tới gói giải nén qua 171 ca, 57 ca mỗi cấu hình desktop, tablet và mobile.

Đã xem 42 ảnh từ phiên sạch ở bảy kích thước, mỗi kích thước gồm trang chủ, chuyển 400.000 t, so sánh, thử 0%, cảnh báo 700.000 t và xuất CSV. Không thấy tràn ngang, lỗi console hoặc yêu cầu mạng lỗi trong các luồng này. Ở màn hình ngang thấp, cuộn dọc trong ngăn để xem hết nội dung.

| Thiết bị mô phỏng | Ảnh từ gói đã giải nén |
| --- | --- |
| Desktop, bàn phím | [Chuyển 400.000 t · 1440 × 900](../demo-transfer-1440.webp) |
| Tablet, chạm | [Bài tập · 768 × 1024](../demo-discount-768.webp) · [So sánh · 1024 × 768](../demo-timing-1024.webp) |
| Điện thoại 360 px, chạm | [Xuất CSV · 360 × 740](../demo-export-360.webp) · [Vượt mỏ · 740 × 360](../demo-capacity-740.webp) |
| Điện thoại 390 px, chạm | [Bài tập · 390 × 844](../demo-discount-390.webp) · [So sánh · 844 × 390](../demo-timing-844.webp) |

**Các vấn đề đã xử lý**

- Khi mở lại rất nhanh sau lần tải CSV, sự kiện đóng cũ có thể xóa biểu mẫu vừa mở. [Ngăn dùng chung](../../src/components/shared.tsx) bỏ qua sự kiện cũ khi ngăn đang mở và tạo nội dung mới cho mỗi lượt. [Kiểm thử hồi quy](../../tests/export.spec.ts) đóng rồi mở trong cùng lượt xử lý, xác nhận dấu phẩy mặc định và tải tệp.
- axe từng báo tương phản ở ngăn NPV đang hiện dần. [Kiểm tra dùng chung](../../tests/accessibility.ts) chờ phông chữ và các hiệu ứng hữu hạn kết thúc, giữ nguyên quy tắc WCAG 2.0 và 2.1 mức A, AA. Các lần quét khi giao diện ổn định không phát hiện vi phạm. Kiểm tra tự động chỉ bao phủ một phần khả năng tiếp cận.
- Vite Preview có thể trả HTML với mã 200 khi thiếu JS. [Máy chủ demo](../../demo.mjs) trả 404 cho tài nguyên thiếu. [Kiểm thử đường dẫn](../../tests/release.spec.ts) đối chiếu nội dung HTML của Planner, kiểm tra tải lại, giữ năm, trang sai, tài nguyên và lỗi trình duyệt.

## Tạo và thử lại gói

Chạy từ gốc repo với Node.js, npm, Chromium, zip và unzip. Dùng tên ZIP mới để tránh giữ tệp thừa từ bản cũ. Nếu thiếu Chromium, xem [hướng dẫn kiểm thử](README.md#kiểm-tra-và-cấu-trúc).

```sh
npm ci
npm run lint
npm test
npm run build
npm run test:e2e -- --timeout=90000

release=$(mktemp -d "$PWD/../miningly-demo.XXXXXX")
zip -X -r "$release/demo.zip" dist demo.mjs
zip -X -j "$release/demo.zip" docs/MO-DEMO.txt
unzip -t "$release/demo.zip"
unzip -q "$release/demo.zip" -d "$release/check"
diff -qr dist "$release/check/dist"
MININGLY_DEMO_DIR="$release/check" npm run test:e2e -- --timeout=90000
```

Khi có `MININGLY_DEMO_DIR`, Playwright chạy trực tiếp `node demo.mjs` từ thư mục giải nén, bỏ qua bước build. Bản giao có 23 tệp, gồm hướng dẫn, máy chủ cục bộ và 21 tệp trong `dist/`. Đã kiểm tra danh sách ZIP, giải nén, đối chiếu nội dung và kiểu MIME của toàn bộ 21 tệp qua HTTP. Không phát hiện tệp tạm, khóa bí mật hoặc dữ liệu mỏ riêng. Gói bao gồm giấy phép thư viện và phông chữ trong `licenses.txt`.

SHA-256 của ZIP đã kiểm tra là `448511666280d24af4de22edeaae49d56f74bb59bfa1c1aa91b41e13faa6415d`. Gói tạo lại có thể khác mã do thời gian sửa tệp. So sánh nội dung giải nén để đối chiếu.

<a id="github-pages"></a>

## GitHub Pages từ main

[Workflow Pages](../../.github/workflows/pages.yml) chạy khi push lên `main` hoặc chọn **Run workflow → main**. Đặt **Settings → Pages → Source → GitHub Actions** và kiểm tra tài khoản cho phép chạy Actions cũng như xuất bản Pages từ repo riêng tư. Giữ nguyên quyền riêng tư của repo. Chỉ thư mục `dist-pages/Miningly/` được đưa vào gói triển khai.

- **build** chạy lint, Vitest, dựng website và chạy [Playwright cho Pages](../../tests/pages.smoke.ts) trên máy chủ tĩnh. Để thử cục bộ, cài Node.js 24, Python 3 và Chromium, chạy `npm ci`, `npm run build:pages` rồi `npm run test:pages`.
- **deploy** dùng môi trường `github-pages`. Chỉ bước triển khai cần quyền ghi Pages và cấp mã định danh OIDC. Website dùng tiền tố `/Miningly/`. Tệp `planner/index.html` cho phép mở thẳng `/Miningly/planner?year=3` kể cả khi máy chủ thêm dấu gạch chéo trước `?year=3`. Tệp `404.html` hiển thị trang báo lỗi của ứng dụng.
- **verify** chạy lại kiểm thử từ URL do GitHub trả về. Mở trang chủ, vào thẳng Planner, tải lại năm 3, kiểm tra 44,00 triệu USD, quay lại qua logo, tạo B, chuyển 400.000 → 600.000 → 700.000 t, tải lại và kiểm tra cả hai định dạng CSV. Để chạy lại độc lập trên Bash, đặt `MININGLY_PAGES_URL` bằng URL gốc của website có cả `/Miningly/` rồi chạy `npm run test:pages`.
- Nếu triển khai gặp lỗi, xem bước thất bại trong **Actions**. Khi không có bước nào khởi chạy, đọc **Annotations** và kiểm tra trạng thái tài khoản. Sau khi xử lý, chạy lại workflow từ `main`. Chỉ xác nhận demo công khai khi kiểm tra được từ phiên chưa đăng nhập. Để quay lại bản đã chạy ổn định, hoàn tác thay đổi gây lỗi bằng commit mới trên `main` và kiểm tra lại cả ba bước.

## Triển khai tại gốc website riêng và kiểm tra sau triển khai

1. Khi có đích được phép, lưu bản đang phục vụ cùng cấu hình chuyển hướng và mã commit. Đưa **nội dung bên trong** `dist/` lên thư mục gốc của một website riêng. Tài nguyên dùng đường dẫn tuyệt đối từ `/`. Không đưa repo, máy chủ cục bộ hay dữ liệu thử lên máy chủ web.
2. Ưu tiên tệp tĩnh có thật. Với đường dẫn trang không có phần mở rộng, trả `index.html` tại chỗ, giữ đường dẫn và query. Trong `/assets/` và với tệp có đuôi bị thiếu, trả 404. Cho trình duyệt kiểm tra lại HTML mỗi lần mở. Khi thay phiên bản, giữ tài nguyên cũ tới khi các phiên đang dùng hết hạn.
3. Từ phiên sạch trên URL thật, mở `/`, vào thẳng và tải lại `/planner?year=3`. Cả hai trả HTTP 200 và cùng HTML. Năm 3 có dòng tiền 44,00 triệu USD. Qua logo rồi quay lại vẫn ở năm 3. Kiểm tra `/sai/duong-dan` hiện **Không tìm thấy trang** và về được trang chủ. Kiểm tra `/assets/missing.js` trả 404, logo, ảnh mỏ, JS, CSS và phông chữ tải đúng loại, không có lỗi console hay mạng ngoài yêu cầu cố tình thử sai.
4. Lặp lại chuyển 400.000 → 600.000 → 700.000 t, mở lại sau khi lưu, xem cảnh báo và tải hai kiểu CSV. Đối chiếu với bảng trên. Ghi URL, phiên bản và kết quả trước khi thông báo có demo công khai.

**Quay lại bản ổn định.** Nếu tải lại lỗi, mất bản lưu hoặc lệch số, dừng phát hành. Chuyển thư mục phục vụ và cấu hình về bản đã kiểm tra trước đó, làm mới cache HTML rồi chạy lại bước 3–4. Nếu đây là lần đầu và chưa có bản cũ, gỡ bản lỗi khỏi đích và giữ demo cục bộ. Có thể dựng lại mốc DAY 14 `7d63839` trong Git worktree riêng bằng `npm ci` và `npm run build` để đối chiếu trước khi dùng. Không xóa dữ liệu trình duyệt hay viết lại lịch sử Git.
