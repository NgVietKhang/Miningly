# Kiểm tra GitHub Pages

**P20 · 27/12/2026.** [Study 1](https://ngvietkhang.github.io/Miningly/case-study/), [Study 2](https://ngvietkhang.github.io/Miningly/access-study/) và [Sequencing lab](https://ngvietkhang.github.io/Miningly/sequencing-lab/?year=2&first=WH&package=H) chạy từ [`gh-pages@44f7f46`](https://github.com/NgVietKhang/Miningly/commit/44f7f466f601da41d21a4351e395a8b08c7daa46). [Run 52058214172](https://github.com/NgVietKhang/Miningly/actions/runs/52058214172) thành công. Pages báo `built` đúng SHA. Nguồn vẫn là thư mục gốc của `gh-pages`, nhánh duy nhất môi trường cho phép.

- Đã xác minh SHA-256 của cả hai [artifact P20](../phat-hanh.md#p20-pages-release). Sau khi được ủy quyền riêng, đưa 31 tệp từ artifact `17924730288` của `main@d14bc8c` lên commit nối tiếp `01cd4fc`, giữ `.nojekyll`. Tệp chính là `index-Bscdyhs8.js` và `index-CfghD7nY.css`.
- Trên URL thật, 31/31 tệp trả HTTP 200 và khớp từng byte. Smoke từ `d14bc8c` đạt 12/12. [Nghiệm thu đường dẫn cũ, bản lưu và dữ liệu](STATUS.md#p20) · [Phục hồi P13 bằng commit mới](../phat-hanh.md#recover-a-checked-build).

## Lịch sử phát hành

**P13 · 26/12/2026.** [Bản tiếng Anh](https://ngvietkhang.github.io/Miningly/) đã chạy từ gốc `gh-pages@01cd4fc`. [Run triển khai](https://github.com/NgVietKhang/Miningly/actions/runs/51930698373) thành công sau khi đưa artifact của `main@cdb8f92` lên nhánh phục vụ theo ủy quyền. [Đối chiếu revision và nghiệm thu](../phat-hanh.md#github-pages) · [Phục hồi](../phat-hanh.md#recover-a-checked-build). Môi trường vẫn chỉ cho phép `gh-pages`.

## P01 · Trạng thái trước khi phát hành tiếng Anh

**Kết luận** — Khi kiểm tra P01, trang công khai phục vụ DAY 15 từ `gh-pages`. Push lên `main` chạy [workflow](../../.github/workflows/pages.yml) nhưng không đủ để phát hành. P01 chỉ đọc cấu hình và kiểm tra trang. Không ghi lên nhánh phục vụ, đổi quyền hay chạy lại deploy.

## Hai lần chạy lỗi ở hai bước khác nhau

- [Run 51808318575](https://github.com/NgVietKhang/Miningly/actions/runs/51808318575) ở `ed6991e` đạt build. [Deploy](https://github.com/NgVietKhang/Miningly/actions/runs/51808318575/job/160167498630) bị từ chối trước khi chạy các bước. GitHub ghi “Branch "main" is not allowed to deploy to github-pages due to environment protection rules.” Verify bị bỏ qua. Quyền `pages: write` và `id-token: write` trong job không thay đổi nhánh được phép.
- [Run 51808489107](https://github.com/NgVietKhang/Miningly/actions/runs/51808489107/job/160167773285) ở `117fd9d` dừng trong build, trước upload. Desktop và mobile đạt. Trên tablet, sau khi kiểm tra CSV, dòng 78 của [smoke test cũ](https://github.com/NgVietKhang/Miningly/blob/117fd9d524692e9ab04ba84c3085af3139076acd/tests/pages.smoke.ts#L78) nhận duy nhất URL cục bộ `/Miningly/miningly.svg` trong danh sách lỗi. Log máy chủ chỉ có 200 và 304 cho SVG. Không có artifact trace để xác định lỗi mạng của lần chạy này.

**Thử lại SVG.** Test cũ đạt 12/12 lượt tablet cục bộ. Để kiểm tra khả năng hủy yêu cầu, dùng bản dựng Pages trên máy chủ tĩnh riêng, trả `Cache-Control: no-cache` cho SVG và trì hoãn 600 ms các GET SVG có `If-Modified-Since`. Trước khi thêm bước chờ, trace Chromium ghi yêu cầu `image` thành công nhưng yêu cầu `other` cùng URL bị `net::ERR_ABORTED` khi reload Planner năm 3. Logo và favicon dùng chung URL. Đây là cách tái hiện triệu chứng, chưa xác định chắc nguyên nhân trên runner cũ.

[Smoke test](../../tests/pages.smoke.ts) kiểm tra đường dẫn favicon và logo, giải mã ảnh, chờ các yêu cầu SVG đang chạy hoàn tất trước khi chuyển trang và ghi rõ lỗi mạng hoặc HTTP. Cả 3 lượt tablet với cùng độ trễ 600 ms đều đạt sau khi thêm bước chờ. Test vẫn báo lỗi khi yêu cầu bị hủy. Bản sao thiếu SVG trả 404 và test thất bại ở bước giải mã như dự kiến.

## Đối chiếu bản đang phục vụ

Các truy vấn chỉ đọc sau cho biết nguồn Pages, revision dựng gần nhất, quy tắc môi trường và lý do từ chối.

```sh
repo=NgVietKhang/Miningly
gh api "repos/$repo/pages" --jq '{build_type,source,status}'
gh api "repos/$repo/pages/builds/latest" --jq '{commit,status}'
gh api "repos/$repo/environments/github-pages" --jq '.deployment_branch_policy'
gh api "repos/$repo/environments/github-pages/deployment-branch-policies" --jq '.branch_policies'
gh api "repos/$repo/check-runs/160167498630/annotations" --jq '.[].message'
git ls-remote origin refs/heads/gh-pages
```

Ở P01, nguồn là `legacy`, `gh-pages`, thư mục `/`. Môi trường bật quy tắc tùy chỉnh với một nhánh được phép là `gh-pages`. Bản `built` và đầu nhánh cùng trỏ [07cbe1c](https://github.com/NgVietKhang/Miningly/commit/07cbe1c376e5f9bef97f855fb18d843bf7eaf5ad). Commit ghi nguồn `68b4e70`. Cả 23 tệp dựng bằng `npm run build:pages` khớp từng byte với nhánh đó. Nhánh còn có `.nojekyll`.

[Home](https://ngvietkhang.github.io/Miningly/), [Planner năm 3](https://ngvietkhang.github.io/Miningly/planner/?year=3), `miningly.svg`, `assets/index-B327fI0B.js` và `assets/index-c27ZqAIi.css` đều trả 200 và khớp từng byte với `07cbe1c`. Đây là kết quả lịch sử của P01. Để kiểm tra website hiện tại, chạy lệnh sau từ checkout của bản P20 (`d14bc8c`).

```sh
MININGLY_PAGES_URL=https://ngvietkhang.github.io/Miningly/ npm run test:pages -- --workers=1 --timeout=90000
```

## Đường phát hành khi được phép

1. Xác nhận ủy quyền cho lần phát hành lên `gh-pages`. Chọn một revision trên `main` đã qua lint, unit, build Pages và smoke test. Lưu đúng artifact đã kiểm tra. Người có quyền phát hành đưa nội dung `dist-pages/Miningly/` vào gốc `gh-pages` bằng commit mới, giữ `.nojekyll`. Ghi SHA nguồn, SHA nhánh phục vụ và tên JS/CSS. Quyền push `main` không bao gồm ủy quyền cho bước này.
2. Chờ Pages báo `built` đúng SHA, kiểm tra byte của HTML, JS, CSS và SVG rồi chạy lại smoke trên URL thật. Nếu sai, phục hồi artifact đã biết bằng commit mới trên nhánh phục vụ và kiểm tra lại. Giữ gói [demo cục bộ](../phat-hanh.md) trong thời gian chờ.

**Phương án khác.** Nếu chọn GitHub Actions thay cho cách trên, cần chủ repo phê duyệt để quản trị viên đổi nguồn Pages sang Actions và cho phép đúng `main` trong môi trường `github-pages`. Dùng một quy trình duy nhất và xác minh lại asset cùng URL sau deploy. Không tắt bảo vệ môi trường.
