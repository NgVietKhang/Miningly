# Hướng dẫn làm việc với Miningly

**Đọc toàn bộ `AGENTS.md` ở gốc repo trước mọi việc khác trong mỗi phiên, kể cả khi tiếp tục công việc dở dang.** Sau đó kiểm tra `git status -sb`, đọc [kế hoạch 15 ngày](README.md) và xem các thay đổi liên quan để biết đang ở đâu.

## Cách làm việc với chủ repo

- Trao đổi bằng tiếng Việt, thân thiện, ngắn gọn. Dùng thuật ngữ tiếng Anh quen thuộc trong mining engineering khi có ích. Giải thích ngắn ở lần đầu nếu người mới học có thể thấy khó hiểu.
- Chủ động xử lý việc đã được giao. Với lựa chọn có thể sửa dễ dàng, chọn phương án hợp lý và nói rõ giả định. Khi có nhiều hướng, đưa ra một đề xuất cụ thể kèm lý do và ảnh hưởng đến mốc 15 ngày.
- Khi người dùng giao quyền chọn hướng, đánh giá các phương án theo tính ứng dụng, trải nghiệm và thời gian làm. Xem lựa chọn thăm dò trước đó là gợi ý nếu người dùng đã nói có thể chọn lại.
- Khi bàn về UI, ưu tiên cho xem một thao tác với dữ liệu mẫu. Mô tả người dùng chỉnh gì, con số nào thay đổi và thay đổi đó giúp ra quyết định gì.
- Trước khi kết thúc, báo ngắn gọn phần đã làm, cách đã kiểm tra, giới hạn còn lại và trạng thái trên `main`.

## Git cho repo này

Chủ repo đã cho phép **tự commit, hợp nhất và push toàn bộ thay đổi của nhiệm vụ vào `origin/main` mà không cần hỏi duyệt từng lần**.

1. Kiểm tra nhánh hiện tại, remote và thay đổi có sẵn. Khi remote có lịch sử, đồng bộ thông tin từ `origin` trước khi tích hợp. Giữ nguyên công việc khác của người dùng.
2. Xem diff, kiểm tra phù hợp với phần sửa, stage đúng các tệp thuộc nhiệm vụ và tạo commit có mô tả rõ. Không đưa khóa bí mật, dữ liệu mỏ riêng tư hay tệp tạm vào Git.
3. Nếu làm trên nhánh khác, tích hợp vào `main` bằng fast-forward khi có thể, nếu cần thì merge và kiểm tra lại. Nếu đang ở `main`, commit trực tiếp. Push `main` lên `origin` ngay khi hoàn thành, không chờ duyệt PR theo mặc định.
4. Xác minh commit đã có trên `origin/main` và kiểm tra lại working tree. Không force-push, xóa lịch sử hay ghi đè công việc người khác. Nếu có xung đột chưa rõ ý định, thiếu quyền hoặc nhánh được bảo vệ, giữ lại công việc và báo chính xác bước còn vướng.

## Phong cách sản phẩm đã được người dùng nêu

- Ưu tiên **mine planning** trước các nhánh khác của mining engineering.
- Website phải có **landing page** riêng để giới thiệu Miningly và dẫn người dùng vào công cụ lập kế hoạch.
- Bản đầu cần làm được trong **15 ngày**. Chọn một quy trình thực tế có thể dùng từ đầu đến cuối.
- UI phải có bản sắc riêng, linh hoạt và dễ dùng. Người mới có thể học qua ví dụ. Người đã quen có thể thao tác nhanh, ít bước.
- Hướng tới một portfolio chuyên ngành dùng lâu dài. Thể hiện bản sắc mining engineering qua địa hình, tầng khai thác và bản vẽ kỹ thuật. Hạn chế giao diện SaaS rập khuôn, thẻ, gradient và chuyển động trang trí.
- UI dùng tiếng Việt, kết hợp thuật ngữ tiếng Anh khi hữu ích. Mỗi nút hiển thị phải hoạt động. Chủ động kiểm tra ảnh chụp trình duyệt trên desktop, tablet và mobile rồi tinh chỉnh mà không cần xin duyệt từng quyết định thiết kế.
- Tính năng cần giúp làm việc hoặc học tốt hơn. Khi đề xuất thêm một tính năng, chỉ ra tác vụ cụ thể mà nó giúp hoàn thành.

## Ghi nhớ qua các phiên

- Cập nhật ngay mục phong cách ở trên khi người dùng nêu sở thích bền vững, chỉnh cách làm hoặc thể hiện cùng một ưu tiên nhiều lần. Ghi ngắn, có thể áp dụng được và sửa ghi chú cũ khi người dùng đổi ý.
- Giữ các lựa chọn đang thử như loại mỏ, bảng màu, công nghệ và ví dụ tính toán trong tài liệu kế hoạch. Chỉ chuyển thành sở thích khi có căn cứ từ người dùng. Không lưu thông tin nhạy cảm hay nhật ký hội thoại.
- Khi triển khai, cập nhật tiến độ và các quyết định làm thay đổi phạm vi trong kế hoạch. Nêu rõ dữ liệu giả lập, đơn vị, công thức, giả định và giới hạn của kết quả kỹ thuật.
