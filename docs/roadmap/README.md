# Miningly · Lộ trình Mine Planning & Optimization

**Mục tiêu** — Người lần đầu xem Miningly có thể tự thay đổi lịch khai thác, thấy giới hạn vật lý, kiểm tra giá trị kinh tế và hiểu quyết định nào phụ thuộc vào giả định. Người muốn đi sâu có thể tái lập kết quả từ dữ liệu và mã nguồn.

**Bắt đầu từ [tiến độ](STATUS.md)** · [Phạm vi 20 phase](PHASES.md) · [Prompt mở từng phiên](PROMPTS.md) · [Hai bài toán và số đối chiếu bằng tiếng Anh](EXPERIMENT.md)

## Một câu hỏi dẫn dắt toàn bộ website

> **Which ore should we mine first?**
> Move ore between years in a simulated copper mine. See how timing affects value and where mine capacity limits your choices.

Dùng đây làm định hướng biên tập. Khách không cần biết NPV trước khi vào web. Mở bằng một lựa chọn dễ hình dung. Từ 400,000 t đến 700,000 t, giá trị tính ra cao hơn nhưng lịch đã quá tải. Đặt lý do loại phương án bên cạnh con số. Sau đó cho người đọc thay tỷ lệ chiết khấu để thấy hai lựa chọn đảo thứ tự.

Năng lực cần thể hiện gồm đặt câu hỏi, phân biệt quặng với đất đá, giữ cân bằng khối lượng và kim loại, mô hình hóa ràng buộc, thử phản ví dụ, tự kiểm kết quả và diễn giải một giới hạn thực tế. Người làm cần bảo vệ được từng nhận định bằng một phép tính, ví dụ hoặc quyết định thiết kế có thể kiểm tra.

## Điểm xuất phát

Đã đọc bản DAY 15 trên `origin/main` tại `68b4e70`. Đã mở [trang chủ](https://ngvietkhang.github.io/Miningly/) và [Planner năm 3](https://ngvietkhang.github.io/Miningly/planner/?year=3) bằng Chromium trong phiên sạch, nhận HTTP 200. Trang đang dùng tiếng Việt. Năm 3 hiển thị dòng tiền trước thuế 44.00 triệu USD. Kết quả này chỉ xác nhận hai đường dẫn ở thời điểm lập kế hoạch.

| Đã có | Việc cần làm | Quyết định thiết kế |
| --- | --- | --- |
| Bản đồ moong, đường đồng mức, chú giải và bộ chọn năm | Trang đầu chủ yếu mô tả dữ liệu, chưa cho thử quyết định ngay | Giữ nhận diện, đổi phần minh họa số thành thử nghiệm ngắn |
| Lịch 5 năm, giả định, CF, NPV, công suất, A/B, Undo, dán bảng, CSV, bài 0% | Người xem phải tự biết cặp năm cần thử | Tìm lựa chọn tốt nhất trong phạm vi một lần chuyển, trình bày cả phương án bị loại |
| Tính tổng quặng, phối trộn grade, kiểm tra Cu | Đủ công suất không chứng minh tiếp cận được quặng | Gắn cảnh báo cạnh kết quả, dành bài riêng cho quan hệ bóc trước và lấy quặng sau |
| Một dự án tự lưu cục bộ, query lưu năm | Liên kết mẫu có thể mở nhầm dữ liệu đang lưu | Tách phiên mẫu khỏi phiên cá nhân. Chia sẻ preset, không chia sẻ dự án |
| Vitest, Playwright, axe, GitHub Pages | Đã tự thử, chưa đo với người mới | Kiểm chứng độc lập bằng dữ liệu gốc. Tách kiểm thử kỹ thuật và quan sát người dùng |
| Nội dung tiếng Việt phân tán trong UI, domain, CSV, test và ảnh | Bất kỳ trạng thái phụ nào cũng có thể còn sót chữ | Website, đầu ra công khai và hướng dẫn cho khách đều bằng tiếng Anh. Tài liệu điều phối và prompt giữ tiếng Việt |

### Trạng thái phát hành

**P13 đã phát hành [bản tiếng Anh](https://ngvietkhang.github.io/Miningly/) từ `gh-pages@01cd4fc`.** Xem [bằng chứng và giới hạn](../phat-hanh.md#github-pages). Các ghi chú DAY 15 dưới đây mô tả thời điểm lập kế hoạch.

Khi kiểm tra [run 51808318575](https://github.com/NgVietKhang/Miningly/actions/runs/51808318575), build đã đạt. Bước deploy từ `main` bị quy tắc môi trường GitHub từ chối và bước verify bị bỏ qua. Cấu hình Pages lúc kiểm tra dùng “Deploy from a branch” với `gh-pages` ở thư mục gốc. Môi trường `github-pages` chỉ cho phép nhánh này. Khi đó website phục vụ DAY 15 với tệp JS trùng với `gh-pages@07cbe1c`.

**Phương án ban đầu của P01.** Ưu tiên giữ nguồn `gh-pages` hiện có nếu chủ repo chọn cách này. Cần thống nhất cách chuyển đúng artifact đã kiểm tra sang nhánh phục vụ theo quyền được cấp và kiểm tra lại URL sau khi Pages dựng xong. Nếu chọn quy trình Actions trong repo, cần cấu hình Pages và quyền triển khai tương thích với workflow. Không tự đổi quyền, tắt bảo vệ hoặc ghi lên nhánh phát hành chỉ vì có quyền push mã nguồn lên main. Chỉ dùng một quy trình đã được phép và kiểm tra revision hoặc tên asset thực phục vụ. Trước khi có bằng chứng triển khai, tiếp tục phát triển, chạy `build:pages`, `test:pages` cục bộ và giữ gói demo. Không dùng URL bản cũ để chứng minh tính năng mới đã phát hành.

## Ba mức trải nghiệm

| Người xem | Việc họ làm | Dấu hiệu đạt mục tiêu |
| --- | --- | --- |
| Đọc lướt trong 30 giây | Đọc câu hỏi, thấy mô hình mỏ đồng, nhãn dữ liệu giả lập, nút thử và phần tác giả | Nói được quyết định đang cân nhắc và một giới hạn |
| Thử trong 3 phút | Chọn 400k → 600k → 700k, đổi về 0% và quay lại | Nêu được vì sao cùng lượng đồng có NPV khác nhau và vì sao loại 700k |
| Xem kỹ trong khoảng 10 phút | Mở bài, đổi tỷ lệ chiết khấu, xem hai phương án dẫn đầu, nguồn, giả định và cách tái lập | Phân biệt tối ưu một bước và kế hoạch khai thác dài hạn, chỉ ra điều còn thiếu |

Đây là **mục tiêu thiết kế**. Chỉ ghi thời gian thực tế sau khi quan sát có đồng ý. Không suy tỷ lệ thành công từ Playwright.

## Thứ tự ưu tiên

| Mốc | Phiên | Đầu ra để kiểm tra |
| --- | --- | --- |
| Nền tiếng Anh | P01–P04 | Khôi phục dữ liệu v1, hai định dạng CSV tiếng Anh, UI và tài liệu đối ngoại đồng nhất |
| Portfolio ngắn | P05–P06 | Thử mẫu độc lập, bài 250–400 từ và vai trò có căn cứ. Giữ một URL ổn định làm dự phòng |
| Tối ưu hóa | P07–P09 | So 20 cặp năm với giữ nguyên A, giải thích lựa chọn, áp dụng vào B và hoàn tác |
| Nghiên cứu chính | P10–P12 | Đảo thứ hạng theo tỷ lệ chiết khấu, kiểm chứng độc lập và bài phân tích liên kết trực tiếp với demo |
| Bản giới thiệu chính | P13–P14 | Link đã thử, bản in, gói dự phòng, bài nói ngắn, danh sách điều đã kiểm tra và chưa đo |
| Mở rộng tùy chọn | P15–P20 | Bài toán bóc đất mở quặng có ràng buộc trước sau, đối chứng, mặt cắt và ấn bản thứ hai |

**Đường ngắn khi thiếu thời gian.** Giữ P01–P06. Nếu cần dùng bản dự phòng ngay, thực hiện phần kiểm tra P13–P14 trên đúng chức năng đã xong, ghi rõ phạm vi rút gọn và trả prompt cho phase còn thiếu sau thời gian giữ ổn định. Nếu đã xong P07, có thể trình bày phương pháp đã qua kiểm tra với bằng chứng tương ứng. Nếu phải cắt tiếp, ưu tiên giữ kiểm chứng P11, bỏ bớt đồ thị, ma trận tương tác hoặc phần áp dụng tự động. Không công bố tính năng hay kết luận chưa kiểm chứng. Đánh dấu rõ phần hoãn trong STATUS thay vì đánh dấu hoàn tất.

Mỗi phase dự kiến một phiên tập trung. Dành thêm phiên cho P03 nếu số lượng chuỗi và test lớn, hoặc P09 nếu cần khôi phục trạng thái phức tạp. Chỉ lấy thêm việc khi phase trước đã đạt. Tạm hoãn đăng nhập, tài khoản, 3D trang trí, chatbot, mở rộng số năm, tồn kho, đồng bộ đám mây và nhập dữ liệu mỏ thật.

## Cấu trúc web và cách viết

- **Home.** Một tiêu đề hỏi về quyết định và một hành động chính “Try the sample”. Hành động phụ “Read the case study” chỉ hiện khi bài đã có. Nếu đã có dự án, cho “Resume my plan” ở vị trí riêng. Giữ bàn điều khiển số bên dưới hình moong. Trên mobile ưu tiên câu hỏi, kết quả, cảnh báo rồi tới hình.
- **Planner.** Ưu tiên thứ tự A/B, ΔNPV, giới hạn theo năm, thao tác và biểu đồ. Cho xem vì sao trước khi áp dụng. Thông tin chi tiết và công thức mở theo nhu cầu. Biểu đồ không được là cách duy nhất đọc số.
- **Case study.** Một URL bền vững, ví dụ `/case-study`. Đi theo trình tự Question → First attempt → Constraint → Better decision → Verification → Limitations. Đặt phương pháp và dữ liệu ở liên kết sâu trong bài trước khi tạo thêm trang. Hiển thị bài đầy đủ dù không vào Planner.
- **About this project.** Kể một quyết định thật của người làm, nêu phần đã thực hiện, nguồn hỗ trợ, điều còn muốn tìm hiểu và liên kết kiểm chứng. Chưa cần một trang CV riêng. Không gán danh xưng chuyên môn, học vị, công bố, người dùng hoặc hiệu quả kinh tế thực cho một dự án giả lập.
- **Sequencing lab.** Chỉ xuất hiện sau P17 khi có mô hình chạy được. Minh họa sự khác nhau giữa đủ công suất và tiếp cận được quặng. Giữ bài chính ở vị trí ưu tiên.
- **Hình ảnh.** Giữ màu xanh rừng, cam đồng cho quặng, xanh xám có vân cho đất đá, đường giới hạn có kiểu nét riêng và số thẳng cột. Dùng ảnh chụp thật của công cụ cho bài viết. Chú thích hình kỹ thuật minh họa và tách khỏi dữ liệu định lượng. Không thêm nút hoặc liên kết rỗng.

### Thuật ngữ khởi điểm

| Trên website | Ý nghĩa và quy ước |
| --- | --- |
| Ore mined · Waste stripped · Total material moved | Tấn hệ mét, ký hiệu t. Công suất mỏ tính cả hai loại vật liệu |
| Plant throughput · Plant capacity | Tấn quặng xử lý và giới hạn mỗi năm. Mô hình hiện xử lý ngay trong năm khai thác |
| Copper grade · Recovery | % Cu và % thực thu. 0.65 nghĩa là 0.65%, không phải 65% |
| Contained copper · Recovered copper | t Cu. Không dùng hai khái niệm thay nhau |
| Stripping ratio | Waste / ore, t/t. Nếu quặng bằng 0, giải thích vì sao không xác định |
| Pre-tax NPV · Change in NPV | USD. Quy tiền về năm 0. Đặt số tiền thay đổi cạnh giả định và so với cùng A |
| Within annual capacity limits | Chỉ đạt hai công suất. Chưa kiểm tra tiếp cận quặng |
| Synthetic data · Educational model | Dùng ở ví dụ, biểu đồ chính, tải xuống và phần giới hạn |

## Cách làm mỗi phiên

1. Đọc toàn bộ [AGENTS.md](../../AGENTS.md) trước tiên. Kiểm tra Git, bảo vệ thay đổi sẵn có, đồng bộ theo repo, đọc lại hướng dẫn nếu bản lấy về mới hơn. Đọc [README](../../README.md), STATUS, brief đúng phase, mô hình và diff liên quan. Nếu prompt cũ trỏ vào phase đã xong, đối chiếu bằng chứng và dùng mục tiếp theo trong STATUS trừ khi người dùng chỉ định làm lại.
2. Tập trung một đầu ra của [PHASES](PHASES.md). Kiểm tra từ luồng thật. Tận dụng React, TypeScript, Vite, Vitest, Playwright và mô-đun tính hiện có. Tách logic khỏi React. Không mang lịch sử trò chuyện, deadline cá nhân, tài liệu riêng hay thông tin liên hệ chưa duyệt vào repo.
3. **Kiểm tra theo thay đổi.** Khi cần cài dùng Node.js 24 và `npm ci`. Với mã ứng dụng chạy `npm run lint`, `npm test`, `npm run build`. Thay đổi UI cần test luồng liên quan, axe và đọc ảnh thật 1440, 768, 360/390 px, thử dọc/ngang nếu ảnh hưởng bố cục. Đổi route, chuỗi, CSV hoặc build phải chạy `npm run build:pages` rồi `npm run test:pages`. Mốc P03, P06, P13, P14 nếu có sửa và P20 chạy đủ `npm run test:e2e`. Chỉ sửa tài liệu thì kiểm tra liên kết, độ khớp số và diff.
4. **Bảo vệ bản đang chạy.** Push `main` kích hoạt [workflow Pages](../../.github/workflows/pages.yml). Không đẩy UI dở dang. Mọi route mới cần mở thẳng và tải lại được dưới `/Miningly/` qua [build-pages.mjs](../../build-pages.mjs). Giữ đường dẫn gốc cho [demo cục bộ](../../demo.mjs). Theo dõi trạng thái build và xác minh URL thật khi có thay đổi phát hành. Push thành công tự nó chưa chứng minh site chạy đúng.
5. Cập nhật [STATUS](STATUS.md) với phase, đầu ra, lệnh và kết quả, tệp hoặc URL đối chiếu, giới hạn, bước kế. Nếu kế hoạch thay đổi, sửa brief và prompt liên quan. Kiểm tra diff, tích hợp, push và xác minh theo AGENTS. Không thêm commit chỉ để ghi hash của chính commit đó. Nêu hash thực trong phản hồi.
6. **Bàn giao.** Trả lời ngắn bằng tiếng Việt gồm kết quả, cách thử bằng một ví dụ, phần chưa kiểm tra và trạng thái main. Cuối câu trả lời in nguyên một khối `text` chứa prompt kế từ [PROMPTS](PROMPTS.md). Thêm chi tiết cần nhớ vào trong khối. Nếu vướng thì dùng mẫu tiếp tục cùng phase, ghi cụ thể việc còn lại. Sau P14 ghi rõ thời điểm thích hợp để dùng P15. Dừng phiên sau khi in prompt.

## Nếu mất ngữ cảnh

```text
Tiếp tục Miningly trong repo NgVietKhang/Miningly. Đọc AGENTS.md trước, kiểm tra Git và đồng bộ origin/main an toàn. Đọc README.md và docs/roadmap/{README,STATUS,PHASES,PROMPTS}.md. Lấy đúng phase tiếp theo trong STATUS, đối chiếu với code rồi thực hiện duy nhất phase đó. Website chỉ dùng tiếng Anh. Trả lời tiếng Việt, cập nhật tiến độ, kiểm tra và xử lý Git theo AGENTS. Cuối phiên in một khối prompt sao chép được cho phiên kế, hoặc prompt tiếp tục cùng phase nếu chưa xong. Dừng sau đó.
```
