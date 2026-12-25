# Hai mươi phiên phát triển Miningly

[Tổng quan](README.md) · [Tiến độ](STATUS.md) · [Prompt](PROMPTS.md) · [Mô hình và số đối chiếu](EXPERIMENT.md)

Mỗi mục là phạm vi của một phiên mới. Chỉ triển khai mục đang được giao. Mọi phiên dùng quy tắc kiểm tra và bàn giao trong [kế hoạch](README.md). Nếu một mục cần thêm phiên, giữ mã phase và ghi việc còn lại. P01–P06 tạo bản portfolio ngắn. P07–P14 hoàn thiện bài toán tối ưu và bản gửi đi. P15–P20 là phần mở rộng tùy chọn. Các tên tệp mới và nhãn UI là đề xuất.

## P01 · Bảo vệ kết quả trước khi đổi ngôn ngữ

**Đầu ra** — Một bộ kiểm thử hồi quy nhỏ cho dữ liệu cũ và bảng thuật ngữ tiếng Anh dùng chung. Mục đích là giữ nguyên ý nghĩa kỹ thuật khi đổi chữ và dấu số.

1. Dựng bản mới nhất, ghi nhận lỗi có từ trước. Kiểm kê chữ hiển thị từ `index.html`, `src/App.tsx`, pages, components, data, domain, tài nguyên, báo lỗi, nhãn trợ năng và báo cáo. Liệt kê cả chuỗi được ghép khi chạy. Chốt các thuật ngữ trong một tài liệu ngắn.
2. Tạo mẫu bản lưu v1 giả lập từ phiên bản trước chuyển đổi, gồm A, B đã chuyển 400,000 t và trạng thái nguồn. Truyền năm 3 qua URL vì năm đang xem không nằm trong bản lưu. Kiểm tra khôi phục bằng `storage.ts`, không tạo lại fixture bằng chính serializer đang kiểm tra.
3. Tận dụng test có sẵn cho A, 400k, 600k, 700k và 0%. Chỉ bổ sung chỗ thiếu. Tách so sánh số thô khỏi so sánh nội dung chữ, giữ kiểm thử theo vai trò và tên truy cập.
4. Làm theo mục về phát hành trong [roadmap](README.md). Kiểm tra nguồn Pages, quy tắc môi trường, kết quả Actions và revision thật của site. Ghi đường phát hành khả thi và phần cần quyền riêng nếu còn chênh lệch. Không chỉnh cấu hình hoặc xuất bản trong P01.

**Nghiệm thu** — Có kết luận riêng về cách phát hành. Mở bản lưu cũ cho đúng B ở năm 3, ΔNPV +2,875,705.21 USD. Thử thêm 300,000 t từ Y2 sang Y1, tải lại không làm tròn grade phối trộn. Có danh sách file và test cần đổi tại P02–P03. Không đổi UI, mô hình hoặc định dạng lưu trong phiên này.

## P02 · Báo cáo tiếng Anh cho Excel

**Đầu ra** — Người đọc nhận tệp A hoặc A/B và tự kiểm được số, bất kể dấu thập phân Excel.

1. Chuyển nhãn cột, chỉ tiêu, đơn vị, nguồn, cảnh báo trong CSV sang tiếng Anh. Bảo toàn thứ tự cột, năm 0, số gốc, UTF-8 BOM và CRLF. Tên tệp phân biệt `decimal-point` và `decimal-comma`. Mặc định dấu chấm, giữ cả hai cách phân tách. Đây là hai định dạng số của cùng một báo cáo tiếng Anh.
2. Cập nhật `src/data/export.ts`, `ExportCsv.tsx`, ví dụ, `.gitattributes`, đường dẫn tài liệu, Vitest, `tests/export.spec.ts` và `tests/pages.smoke.ts` cùng lúc. Duy trì fixture lịch sử nếu còn liên kết. Tách nhãn dùng chung nếu cần để tránh trộn hai ngôn ngữ trong một báo cáo.
3. Chuẩn bị hàm định dạng en-US có test cho tiền, tấn, giai đoạn nhập đang sửa, tỷ lệ và số âm gần 0. Không đổi cách lưu số. Giữ chế độ nhập linh hoạt qua dán bảng.

**Nghiệm thu** — Tải và đọc lại cả hai định dạng báo cáo thật ở 10% và 0%. Tính lại PV theo năm, NPV, chênh lệch và lượng vượt tại 700k từ tệp. Báo cáo đều bằng tiếng Anh. Không kết luận đã thử bằng Microsoft Excel nếu chỉ dùng parser.

## P03 · Chuyển toàn bộ giao diện sang tiếng Anh

**Đầu ra** — Một website English-only hoàn chỉnh từ trang chủ đến thông báo cuối cùng. Phạm vi chỉ gồm ngôn ngữ và định dạng. Chưa thiết kế lại trang.

1. Đổi `lang="en"`, metadata, title theo route, 404, PitMap, điều hướng, nhãn trợ năng và tên mẫu “An Son Copper Mine · Synthetic data”. Dùng “mine capacity” cho mọi vật liệu và “plant capacity” cho quặng.
2. Đi hết Planner theo luồng nhập, dán, sửa, biểu đồ, công suất, A/B, so sánh, giải thích, dự đoán 0%, Undo, lưu và lỗi lưu, tải CSV. Kiểm tra cả lỗi từ hàm domain, văn bản ngoài màn hình và dialog. Tránh lặp lại cùng thuật ngữ sau khi bỏ phần giải nghĩa song ngữ.
3. Dùng formatter P02 cho các giá trị hiển thị. Nhập số nguyên tấn bằng chữ số. Nếu dán `400,000` hay `400.000`, chỉ đề nghị cách sửa sau khi kiểm tra nhóm và nguồn, cần người dùng xác nhận. Không biến `1.5` thành 15. Nhận `0.65` và `0,65` cho grade. Chuyển test theo vai trò sang nhãn tiếng Anh cùng thay đổi.

**Nghiệm thu** — Lint, unit, build, E2E và Pages đều đạt. Rà DOM, title, description, thông báo lỗi, aria, trạng thái bàn phím, tài nguyên có chữ và ảnh ở ba cỡ. Không có nút đổi ngôn ngữ hay nội dung tiếng Việt dành cho khách. Giữ điều hướng, bản lưu v1 và số P01. Nếu cần chia phiên, lưu tiến độ chính xác và hoàn tất cùng P03 trước khi phát hành UI chuyển đổi.

## P04 · Biến GitHub thành tài liệu kiểm chứng

**Đầu ra** — Người mở repo từ website hiểu công cụ trong một màn hình và thử được mẫu mà không cần đọc tiếng Việt.

1. Chuyển README đối ngoại sang tiếng Anh. Đưa câu hỏi, liên kết live đã xác nhận, ảnh mới, cách chạy, dữ liệu, một phép tính tay và phạm vi áp dụng lên trước. Lưu hướng dẫn DAY 01–15 làm lịch sử, giữ đường dẫn và liên kết nội bộ. Giữ đường vào roadmap cho người bảo trì.
2. Chuẩn hóa hướng dẫn CSV, bản demo offline, nguồn dữ liệu giả lập, trợ năng và ví dụ. Mô tả chính xác chức năng đã có đến P04. Đường dẫn phương pháp trỏ tới nội dung tiếng Anh. Không biến đề xuất tìm kiếm thành tính năng đang có.
3. Bổ sung kiểm thử nội dung English-only trên các trạng thái hiếm, đặt lỗi có chủ đích, kiểm tra tên truy cập và quét tràn chữ. Không cấm tên riêng hay dữ liệu do người dùng nhập bằng regex toàn bộ repo.

**Nghiệm thu** — Một phiên sạch theo được README tới chuyển 400k, giải thích 0%, nhận diện 700k và tải CSV. Không còn liên kết đối ngoại dẫn nhầm tới hướng dẫn UI cũ. Có ảnh desktop, tablet và điện thoại từ build mới.

## P05 · Cho người mới thử ngay trên trang chủ

**Đầu ra** — Người xem biết câu hỏi, thử được một thay đổi và phân biệt demo với dự án riêng.

1. Giữ ảnh moong, đường đồng mức, điểm chỉ bench và đường vận tải. Thay phần số liệu chỉ mô tả bằng phép thử có lựa chọn 0, 400k, 600k, 700k cho Y4 → Y1. Nêu ΔNPV, giới hạn mỏ và tuyển, dữ liệu giả lập. Dùng `transferOre` và `calculateProject`. Giữ cách chọn năm và xem dữ liệu hiện có.
2. Dùng “Try the sample” vào một phiên mẫu tách biệt, ví dụ `/planner?demo=timing&year=1`, và “Resume my plan” khi có dữ liệu. Chỉ cho phép preset có tên và mức thử hợp lệ. `App.tsx` đang thay toàn bộ query khi đổi năm, cần giữ đúng chế độ demo. Không đưa dự án thật lên URL.
3. Kiểm tra `usePlanner.ts` để demo không đọc hay ghi đè dự án riêng khi mở, sửa, reset, reload, quay lại hoặc chuyển route. Ghi rõ demo bắt đầu lại thế nào. Dẫn thẳng tới B với mức chuyển người xem vừa chọn. Không mở tour bắt buộc.

**Nghiệm thu** — Đổi 400k → 700k làm tăng ΔNPV nhưng xuất hiện “Mine capacity exceeded by 100,000 t”. Vào Planner thấy cùng số. Bản lưu cá nhân đặt trước thử nghiệm giống hệt sau đó. Nếu không có bản lưu, không tạo bản lưu từ demo.

## P06 · Portfolio đầu tiên và câu chuyện người làm

**Đầu ra** — Một người chưa học kinh tế mỏ vẫn có thể kể lại quyết định đặt ra, lý do tác giả chọn nó và một điều đã học được. Đây là bản dự phòng có thể giới thiệu độc lập.

1. Viết một bài ngắn bằng tiếng Anh, khoảng 250–400 từ, trên trang riêng hoặc một phần có liên kết trực tiếp từ trang chủ. Mở bằng “Why can moving the same ore earlier change a mine’s value?” Kể cách thử 400k, điều gì xảy ra ở 0%, vì sao 700k không dùng được. Giải thích NPV bằng câu đơn giản trước khi dùng từ viết tắt. Nối thẳng vào đúng preset P05.
2. Thêm “About this project” và ghi nhận đóng góp có bằng chứng. Tách quyết định của tác giả, nguồn dữ liệu, thư viện, hỗ trợ kỹ thuật và điều đã tự kiểm tra. Chỉ viết động lực, trải nghiệm, tên, liên hệ hoặc ảnh cá nhân khi có bản xác nhận được phép công khai. Nếu thiếu, giữ trang dự án trung tính, ghi phần cần xác nhận riêng trong phản hồi. Không để chỗ trống giả trên web.
3. Một hình so sánh có chú thích, một liên kết tới code hoặc phép tính, một câu “What I would test next” về khả năng tiếp cận quặng. Cắt thông tin thừa. Kiểm tra đường dẫn trực tiếp ở Pages, tải lại, mạng chậm, thao tác cảm ứng và bản in trình duyệt.

**Nghiệm thu** — Đi từ trang chủ tới bài và ví dụ trong tối đa hai lần chọn. A/B giữ tổng 8 triệu tấn, 400k tạo ΔNPV +2,875,705.21 USD. Mở trên điện thoại không đăng nhập vẫn đọc được kết luận và giới hạn. Ghi lại URL và revision ổn định nếu đã kiểm tra. Chưa gắn nhãn “optimized”.

## P07 · Tìm lần chuyển quặng tốt nhất

**Đầu ra** — Hàm TypeScript thuần, ví dụ `src/domain/bestTransfer.ts`, với lời giải có thể chứng minh cho phạm vi một lần chuyển.

1. Đọc Study 1 trong [technical brief](EXPERIMENT.md). Nhận ảnh chụp dữ liệu A hợp lệ và giả định dùng chung. Đánh giá 20 cặp có hướng, gồm chuyển muộn, cùng lựa chọn giữ A. Tính cận tấn nguyên cho từng cặp, không phụ thuộc bước thanh trượt.
2. Trả kết quả có cấu trúc gồm nguồn, đích, tấn, NPV và ΔNPV, biên công suất, ràng buộc chạm ngưỡng, trạng thái bằng nhau, lý do không thể chuyển. Dùng lại hàm domain để phối trộn và kiểm tra cả 5 năm. Không dùng số hiển thị để xếp hạng.
3. Đối chiếu bằng cách duyệt từng tấn trên bài toán nhỏ, thử lịch không có chỗ trống, hàm lượng 0, biên lợi nhuận âm, mức tuyển giới hạn, công suất lẻ, lỗi dữ liệu và baseline quá tải. Không tự sửa baseline.

**Nghiệm thu** — Ở 10% chọn Y4 → Y1, 600,000 t, ΔNPV +4,313,557.82 USD. Ở 5% chọn Y5 → Y1. Ở 0% giữ A khi đồng hạng. Không có lời giải nào âm thầm phá giới hạn, làm đổi tổng Cu hay sửa A. Chưa đưa nút mới ra web.

## P08 · Giải thích vì sao một phương án thắng

**Đầu ra** — Trong Planner có “Find best transfer” mở chế độ chỉ đọc, chấp nhận cả A riêng và A/B đang tồn tại.

1. Cho thấy baseline A, phương án đứng đầu, phương án kế tiếp, khoảng cách và giới hạn chạm ngưỡng. Ghi “Best single transfer under annual capacity limits” và giả định cố định lịch bóc cạnh kết quả. Nếu B đang chỉnh tay, nói rõ đang tìm từ A.
2. Bảng 5 × 5, hàng nguồn và cột đích. Phân biệt trùng năm, không còn chỗ, không cải thiện và đồng hạng bằng chữ hoặc ký hiệu. Có danh sách tương đương cho màn hình nhỏ. Chọn cặp để xem tấn, grade nguồn, giá trị mỗi tấn, số năm dịch chuyển và phép tính.
3. Cho người đọc xem vì sao 700k bị loại dù NPV cao. Khi A quá tải hoặc dữ liệu lỗi, dẫn tới chỗ sửa, không trả kết quả từ dữ liệu cũ. Chưa thêm nút áp dụng.

**Nghiệm thu** — Giải thích được chênh lệch 60,174.73 USD giữa Y4 và Y5 ở 10%. Đóng bằng Esc trả focus. Chỉ xem không làm thay đổi A/B, lịch sử, URL hoặc bản lưu. Dùng được ở 360 px và qua bàn phím.

## P09 · Áp dụng vào B và hoàn tác

**Đầu ra** — Từ kết quả tìm kiếm có thể tạo B, kiểm tra lại và hoàn tác một lần.

1. Giới thiệu “Apply to B” cho lựa chọn hợp lệ, nêu rõ lấy A làm gốc. Nếu B đã tồn tại, hiển thị chênh lệch so với B hiện tại và yêu cầu xác nhận thay B. Hủy giữ nguyên. Vô hiệu hóa kết quả cũ khi A hay giả định thay đổi.
2. Dùng `scenarios.ts`, `history.ts` và `storage.ts`. B lưu đúng before, năm nguồn, năm đích, tấn và nguồn dữ liệu của A. Tạo B và chuyển là một thao tác. Lưu ý Undo hiện giữ tab đang chọn, cần xử lý trường hợp trước đó chưa có B.
3. Kiểm tra với B nhập từ Excel, B sửa tay, A duy nhất, dự án mẫu tách biệt và lỗi lưu. Bảo vệ dữ liệu nháp lỗi và cảnh báo. Tải CSV rồi tải lại trang trong chế độ lưu thật.

**Nghiệm thu** — A không đổi. B có NPV 22,125,813.56 USD ở 10%. Undo trước reload trả đúng trạng thái cũ, kể cả chỉ có A. Sau reload ở chế độ dự án, B đúng và CSV khớp. Không hứa Undo tồn tại sau reload.

## P10 · Tìm khi nào quyết định đổi chiều

**Đầu ra** — Một biểu đồ độ nhạy có bảng số thay thế, trả lời “When does the preferred source year change?”

1. So hai phương án cố định 600k của mẫu ở 0%, 5%, 10%, 15%. Đặt cạnh kết quả chọn lại trong toàn bộ 20 cặp cho từng mức. Trục tung là ΔNPV so với A được tính lại tại cùng tỷ lệ chiết khấu. Tách hai đường tại điểm giao bằng nhãn trực tiếp. Dữ liệu khác dùng cặp hợp lệ do người xem chọn hoặc kết quả tốt nhất tương ứng.
2. Thêm bảng giá đồng 7,200 / 8,000 / 9,500 USD/t Cu ở 10%. Nêu NPV tuyệt đối cùng phần tăng. Cho xem trường hợp tăng giá trị nhưng dự án vẫn âm. Chú thích đây là phép thử giả định.
3. Cho xem ΔNPV giữa hai lựa chọn tại 6.64% và 6.65% của mẫu. Không gán ngưỡng mẫu cho dự án khác. Không sửa giả định gốc, bản lưu hay kết quả xuất từ Planner.

**Nghiệm thu** — Đối chiếu tất cả dòng Study 1. Giải thích được vì sao quặng Y5 hàm lượng thấp hơn vẫn thắng ở 5%. Dùng bàn phím đọc từng mức. Hai đường trùng ở 0% không tạo kết luận giả.

## P11 · Kiểm chứng độc lập và tái lập

**Đầu ra** — Một lệnh chạy lại nghiên cứu từ tệp đầu vào, ví dụ `python3 scripts/verify_transfer.py` dùng thư viện chuẩn và Decimal.

1. Đọc CSV và JSON mẫu. Tính lại khối lượng, kim loại, dòng tiền, PV, NPV, giới hạn, các cặp ở từng giả định bằng một triển khai độc lập. Không import React, hàm tính ứng dụng hoặc số kết quả làm dữ liệu đầu vào. Nêu quy tắc sai số và cách làm tròn.
2. Tạo bảng tham chiếu có phiên bản cho A, 400k, 600k, 700k, 0%, các mức đổi hạng và ca giá thấp. So với output domain, CSV thực tải và test vét cạn nhỏ. Giữ ca bị loại cùng lý do. Thử cố ý thay sai một giá trị trên bản sao để chứng minh kiểm tra thất bại đúng.
3. Viết hướng dẫn tái lập tiếng Anh từ checkout sạch. Ghi mã dữ liệu, đơn vị, lệnh, phiên bản, môi trường, đồ thị hoặc bảng đối chiếu và giới hạn. Nguồn tham khảo học thuật phải đọc, kiểm tra nhan đề, tác giả và liên kết trước khi dẫn.

**Nghiệm thu** — Chạy lại cho cùng thứ hạng và số tiền đến cent. Một sai lệch có ý nghĩa phải trả trạng thái lỗi. Ghi rõ khác biệt giữa kiểm đúng phép tính và xác thực mô hình bằng dữ liệu mỏ thật.

## P12 · Hoàn thiện bài phân tích chính

**Đầu ra** — Nâng cấp chính bài P06 thành một nghiên cứu có hai mức đọc. Giữ URL cũ hoặc chuyển hướng có kiểm thử.

1. Mở với câu hỏi “Should we mine higher-grade ore first?” và đáp án có điều kiện. Tóm tắt trong 80–120 từ bằng tiếng Anh dễ hiểu. Giới thiệu 400k như thử nghiệm ban đầu, so 600k với 700k rồi giải thích vì sao Y4 và Y5 đổi hạng. Mọi con số ghi rõ điều kiện và mẫu giả lập.
2. Phần “How I checked it” hoặc “How to reproduce it” có đầu vào, giả định, phương pháp, lý do chỉ xét hai đầu mút, kiểm tra độc lập P11, kết quả trái dự đoán, hạn chế và hướng tiếp theo. Dùng một biểu đồ tương tác P10 và bản tĩnh khi in. Thể hiện cả lợi ích lẫn khoảng cách nhỏ giữa hai phương án.
3. Liên kết “Try this case”, “Read the method”, “Download the inputs” và “View source” tới đúng nội dung có thật. Viết lại README tiếng Anh cho tính năng mới. Kiểm tra tác quyền và dẫn nguồn nếu dùng nội dung ngoài repo. Nếu thêm route, cập nhật đồng thời App, build Pages, máy chủ demo nếu cần và kiểm tra tải lại.

**Nghiệm thu** — Người xem đọc được kết quả chính mà không cần mở công thức. Người cần kiểm tra kỹ tới được dữ liệu, code, lệnh chạy và cảnh báo tiếp cận quặng. Không có hai bài cạnh tranh cùng câu hỏi hoặc URL hỏng.

## P13 · Kiểm tra độc lập và chốt bản có thể gửi

**Đầu ra** — Một URL ổn định, một bản in tiếng Anh gọn và một bản dự phòng có thể mở khi mất mạng.

1. Chạy toàn bộ bộ kiểm tra. Xem riêng trang chủ, bài, demo, phương pháp, nguồn, trạng thái lỗi và khả năng đọc trên 360/390, 768 và 1440 px. Thử bàn phím, thu phóng 200%, giảm chuyển động, lỗi mạng tài nguyên và tương phản. Tối ưu tải ảnh hero, phông chữ và mã chỉ dùng ở trang phụ nếu có số đo chỉ ra điểm nghẽn.
2. Làm bản in 1 trang cho bài tóm tắt gồm câu hỏi, hình, quyết định, giới hạn, tác giả đã xác nhận và URL ngắn kiểm chứng được. Kiểm tra A4 và Letter, chữ chọn được và không mất nhãn khi in đen trắng. Không gắn thông tin riêng vào URL. Chuẩn bị gói cục bộ theo hướng dẫn phát hành.
3. Xác minh URL bằng phiên chưa đăng nhập sau lần deploy. Thử tải lại đường dẫn sâu, demo mẫu, phép thử 0%, áp dụng và Undo, tải CSV. Ghi revision, kết quả, liên kết, phần chưa đo và cách quay lại bản đã kiểm tra bằng commit mới.

**Nghiệm thu** — Có bảng kiểm công khai cho link và build, không có lỗi sai số, mất bản lưu, điều hướng hay nút chết. Chỉ gọi bản public đã sẵn sàng khi URL thật hoạt động. Nếu chưa có site, báo rõ phần bị chặn và giữ bản cục bộ cùng bản in đã thử.

## P14 · Thử với người mới và khóa phạm vi

**Đầu ra** — Bản đã soát nội dung, danh sách bằng chứng và hướng dẫn giới thiệu ngắn, không thêm tính năng.

1. Chuẩn bị hai lượt. Người mới đọc 30 giây rồi diễn đạt mục tiêu bằng lời của họ. Người thử tiếp theo có 180 giây để tạo hoặc mở B, giải thích 400k, tìm giới hạn và bác 700k. Nếu có người đã đồng ý, ghi nhận ẩn danh từng bước, trợ giúp và lỗi. Không tự liên hệ người khác. Thiếu người thì tự chạy luồng, đánh dấu chưa đo với người thật.
2. Soát từng phát biểu về vai trò cá nhân, thuật ngữ, số liệu và nguồn. Chuẩn bị trong phản hồi riêng một bài giới thiệu tiếng Anh 60–90 giây cùng ba câu hỏi về lựa chọn, kiểm chứng và giới hạn. Viết từ dữ kiện đã có. Người làm cần giải thích được vì sao kết quả đổi khi tỷ lệ chiết khấu đổi.
3. Chỉ sửa lỗi cản đọc, truy cập, độ tin cậy hoặc sai số. Thử lại URL chính, bản in và gói dự phòng nếu có sửa. Ghi mốc ổn định. Từ đây giữ nguyên trải nghiệm đã chia sẻ trong thời gian xét hồ sơ.

**Nghiệm thu** — Có trạng thái đạt, chưa đạt hoặc chưa đo cho từng mục. In prompt P15 **dùng sau khi hết giai đoạn giữ ổn định**, không tự chạy. Nếu cần sửa khẩn cấp, dùng prompt bảo trì ở cuối danh sách.

## P15 · Mô hình hóa quan hệ bóc đất và tiếp cận quặng

**Đầu ra** — Bộ dữ liệu riêng với năm gói vật liệu và bộ kiểm tra lịch cho Study 2 trong [technical brief](EXPERIMENT.md).

1. Tạo schema và dữ liệu giả lập L, WH, WM, H, M. Công khai 3 năm, tính nguyên khối, công suất, thời điểm xử lý, grade, đơn giá và quan hệ WH trước H, WM trước M.
2. Kiểm tra mã trùng, predecessor thiếu, chu trình, đơn vị, mỗi gói đúng một lần, thứ tự nghiêm ngặt và cả hai công suất. Trả lỗi theo gói và năm. Tách dữ liệu không hợp lệ khỏi bài toán hợp lệ nhưng vô nghiệm.
3. Viết hàm tính giá trị hiện tại của phần đóng góp vận hành. Không dùng trực tiếp NPV dự án 5 năm. Không đổi `OPERATING_YEARS` hay bản lưu Planner.

**Nghiệm thu** — Hai lịch tham chiếu hợp lệ, lịch khai thác H cùng năm WH bị loại kể cả khi còn công suất. Đúng dấu chi phí waste, chỉ áp dụng tỷ lệ thu hồi một lần. Ở 0% cả hai lịch đạt 27,120,000 USD.

## P16 · So quy tắc đơn giản với lời giải chính xác

**Đầu ra** — Hai chiến lược chạy trên đúng một bộ đầu vào với cùng hàm kiểm tra độc lập.

1. Cài quy tắc ưu tiên quặng đã tiếp cận được theo grade rồi chọn gói waste nhỏ nhất còn vừa công suất. Ghi lý do chọn từng năm. Nếu không hoàn thành phải trả trạng thái thiếu.
2. Duyệt đủ 3⁵ phép gán cho đúng bài mẫu. Đếm số lịch hợp lệ, ghi lịch đồng hạng, so PV và chênh lệch tuyệt đối. Đối chiếu bằng cách lập luận về hai lựa chọn bóc năm 1. Không cho nhập bài tùy ý có kích thước vượt phạm vi kiểm thử.
3. Kiểm thử mất nghiệm với plant 250,000 t/năm. Thử chiết khấu 0%, đảo thứ tự dữ liệu và phép gán vi phạm hai quy tắc. Đếm một lịch bị loại đúng một lần dù có nhiều lý do.

**Nghiệm thu** — Có 2 lịch đạt trong 243 lịch. Bóc WH trước cho PV 22,134,635.61 USD, hơn quy tắc bóc ít trước 462,058.60 USD ở 10%. Đủ bằng chứng để dùng từ “best” trong phạm vi ví dụ này.

## P17 · Cho thấy quặng nào đã tiếp cận được

**Đầu ra** — Một mặt cắt kỹ thuật 2D và lịch ba năm trong mục “Sequencing lab”. Mục này tách khỏi dự án A/B.

1. Vẽ trực tiếp năm gói có ID, chú giải quặng và đất đá, nhãn “Schematic · Not to scale”. Năm được chọn điều khiển trạng thái “Covered”, “Available”, “Mined this year” và “Previously mined”. Diễn đạt bằng chữ và nét ký hiệu.
2. Chọn H ở năm 1 để biết phải bóc WH trước. Chuyển giữa lịch đơn giản và lịch tốt nhất ở cùng năm để so khối lượng, lượng còn trống, PV và năm khai thác H. Dùng bảng tương đương khi không xem được hình.
3. Dùng các hàm P15–P16. Giữ focus, một điều khiển năm cho biểu đồ và bảng, không cần kéo thả. Thêm đường dẫn trực tiếp kiểm thử được trên Pages.

**Nghiệm thu** — Năm 2 chỉ lịch bóc WH trước có H sẵn sàng khi bắt đầu năm. Hai biểu diễn dùng cùng số. Chọn năm và đổi chiến lược trên mobile không làm thay đổi bản lưu Planner.

## P18 · Định lượng giá trị của điều kiện tiếp cận

**Đầu ra** — Một thí nghiệm đối chứng cho biết mô hình bỏ qua precedence đã đánh giá quá cao giá trị bao nhiêu.

1. Giữ dữ liệu, công suất, tính nguyên khối và đơn giá. Chỉ bỏ ràng buộc trước sau trong một lần chạy so sánh. Tính cận trên bằng duyệt hết. Đánh dấu tất cả cặp vi phạm nếu mang lịch đó trở lại bài đầy đủ.
2. So sánh “Least waste first”, “Best with access constraints” và “Upper bound without access constraints”. Tách ảnh hưởng của quy tắc chọn thứ tự khỏi ảnh hưởng của việc bỏ ràng buộc. Không cho áp dụng lịch thiếu tiếp cận.
3. Ghi phép tính tay độc lập, trường hợp 0% và giả định chưa mô phỏng địa kỹ thuật. Làm nút chọn năm vi phạm dẫn thẳng tới mặt cắt và lớp đất đá che phủ.

**Nghiệm thu** — Cận trên lớn hơn hoặc bằng lời giải có ràng buộc. Mọi dòng đều có đơn vị, trạng thái và giải thích. Nếu hai kết quả trùng, không tạo tỷ lệ cải thiện giả.

## P19 · Bài phân tích thứ hai và phần đối chiếu

**Đầu ra** — Bài tiếng Anh “Why strip more waste in Year 1?” với một hình và một thí nghiệm có thể tái lập.

1. Trình bày quyết định chi thêm 300,000 USD ở năm 1, thời điểm mở H và sự thay đổi ở năm 2–3. Liên kết dữ liệu, kiểm tra lịch, tập nghiệm và lab đúng năm. Bảng số đọc được cả khi in.
2. Nối với Study 1 bằng câu hỏi còn bỏ ngỏ về khả năng tiếp cận. Phân biệt mô hình dịch chuyển quặng với mô hình gói khai thác có thứ tự, NPV dự án với PV đóng góp. Không lấy hai con số của hai mỏ giả lập trừ nhau.
3. Thêm chỉ mục đơn giản để người xem chọn học về timing hoặc access. Giữ bài thứ nhất và URL chính ổn định. Rà nguồn và mô tả vai trò bằng chứng đã có.

**Nghiệm thu** — Người xem có thể tái tạo hai lịch và giải thích vì sao giữ công suất chưa đủ. Mỗi bài có một quyết định, một phản ví dụ, một giới hạn và một cách kiểm tra.

## P20 · Phát hành mở rộng và kế hoạch bảo trì

**Đầu ra** — Phiên bản có hai nghiên cứu, bản in, tài liệu và cách thử lại sau một thay đổi.

1. Chạy hai bộ kiểm chứng, toàn bộ suite và kiểm tra public sau deploy. So lại các URL đã dùng trước P15, cả khi refresh và có dấu gạch chéo. Thử bài 2 mà không mất bản lưu v1 của Planner. Kiểm tra tải trang đầu khi chưa vào lab.
2. Cập nhật README, mục giới hạn, ảnh, dữ liệu, lệnh chạy, release notes và bản dự phòng. Rà liên kết, quyền sử dụng dữ liệu, lỗi JavaScript, bàn phím, mobile và thay đổi so với P13.
3. Ghi việc chưa giải quyết có bằng chứng. Chọn tối đa một câu hỏi tiếp theo dựa trên lượt thử thực, ví dụ tồn kho hoặc thay đổi giá theo năm. Đánh giá lại giả định tuyến tính trước khi mở rộng mô hình.

**Nghiệm thu** — Mỗi nghiên cứu có nguồn, lệnh tái lập, trạng thái kiểm chứng và URL chạy được. Kết thúc bằng prompt bảo trì tùy chọn. Không tự mở thêm một dự án nghiên cứu mới.
