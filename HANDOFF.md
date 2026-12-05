# Portfolio-in-a-Week · Bàn giao website

Trang tĩnh bằng tiếng Việt cho Nhóm 53, học phần CNTT&TT tại ULIS. Mở `index.html` hoặc chạy `python -m http.server 8000` ở thư mục chứa tệp này rồi mở http://localhost:8000/. Không có bước biên dịch.

## Nội dung đã dựng

- `index.html` chứa bìa hồ sơ, video giới thiệu, lợi ích, khảo sát, định hướng nghề, lộ trình, tài nguyên, checklist 18 mục, blog hỏi đáp, biểu mẫu, review, đội ngũ và liên hệ.
- `ngay/01.html` đến `ngay/07.html` là các bài có hướng dẫn, ví dụ, nhiệm vụ và nút đánh dấu. Tiến độ và checklist được lưu trên trình duyệt của người học.
- `mau/` có năm hồ sơ nghề kèm minh họa và khung để sao chép. `blog/` có bảy bài hỏi đáp và liên kết quay về bài thực hành.
- `assets/brand/` chứa logo. `assets/video/Video(2).mp4` là video giới thiệu gốc. Giữ nguyên tên và chữ hoa trong các đường dẫn.
- `assets/css/site.css` điều khiển kiểu bìa, tai folder, thẻ hồ sơ và bố cục điện thoại. `assets/js/site.js` điều khiển tiến độ, sao chép, biểu mẫu, hồ sơ và review.

## Việc nhóm cần điền trước khi chấm

Mở `assets/js/config.js`. Các giá trị trong tệp này sẽ hiển thị công khai.

1. Tạo ba biểu mẫu theo sheet “D · Biểu mẫu” của workbook. Điền link người trả lời vào `url` của `dang-ky`, `gop-y` và `viet-review`. Có thể điền thêm đường dẫn nhúng HTTPS vào `embed`. Mở cửa sổ riêng tư và gửi thử để xác nhận nhóm nhận được phản hồi. Khi chưa có URL, trang báo biểu mẫu đang được chuẩn bị.
2. Điền `email` và `phone` hoặc `facebook` ở cuối trang bằng ít nhất hai kênh nhóm dùng thật. Thử từng liên kết trên điện thoại.
3. Với mỗi mục `members`, điền tên, khoa, vai trò, giới thiệu, đóng góp và ảnh. Có thể thêm, bớt mục. Đặt ảnh trong `assets/people/`, rồi nhập đường dẫn như `assets/people/ten.webp`.
4. Bảy đoạn có `status: "sample"` là văn bản minh họa. Để đáp ứng tiêu chí phản hồi từ người đã sử dụng, xin phép người tham gia, thêm lời nhận xét thật, tên/khoa/ảnh theo lựa chọn của họ và đặt `status: "approved"`. Đặt `showSampleReviews: false` để ẩn nội dung minh họa.
5. Đối chiếu bản chạy thực tế với tám tiêu chí trong sheet “Nghiệm thu”. Ghi trạng thái đã kiểm, tài liệu còn thiếu và liên kết bản chạy vào cuối tệp này để Claude/ChatGPT tiếp tục.

## Triển khai GitHub Pages

Đặt các thư mục cùng cấp với `index.html` trong thư mục gốc repo. Sau khi duyệt và gộp thay đổi vào nhánh xuất bản, vào Settings → Pages → Deploy from a branch, chọn nhánh đó và /(root). Mở URL do GitHub hiển thị. Kiểm tra cả đường dẫn trực tiếp `ngay/01.html`, video trên điện thoại và checklist sau khi tải lại. Các trang dùng đường dẫn tương đối để hoạt động bên dưới `/portfolio-in-a-week/`.

## Prompt tiếp tục cho Claude hoặc ChatGPT

> Hãy mở repo portfolio-in-a-week, đọc HANDOFF.md và assets/js/config.js, kiểm tra các thay đổi hiện tại rồi tiếp tục trên nhánh làm việc. Giữ nguyên video gốc, logo, nội dung tiếng Việt và phong cách folder 2D nền trắng, viền navy, góc gập xanh ngọc. Ưu tiên hoàn tất những mục đang chờ dữ liệu thật của nhóm. Kiểm thử tiến độ 7 ngày, checklist 18 mục, biểu mẫu và các đường dẫn ở địa chỉ project Pages. Cập nhật HANDOFF.md bằng kết quả thực tế và gửi bản thay đổi để nhóm duyệt.

## Nhật ký bàn giao · 05/12/2026

- **Nhánh làm việc** — `codex/portfolio-landing-page`, tách từ `main` tại `64e3338`. Bản đầu có 20 trang HTML, CSS, JavaScript, tài nguyên WebP và video gốc.
- **Đã kiểm tra cục bộ** — Cả 20 trang, các liên kết nội bộ, các điểm neo và 49 đường dẫn trang/tài nguyên đã được kiểm tra dưới tiền tố `/portfolio-in-a-week/`. Bài thử JavaScript xác nhận đánh dấu, bỏ chọn và khôi phục tiến độ ngày/checklist. Tệp MP4 trùng từng byte với video trong gói tư liệu.
- **Lần đồng bộ** — GitHub đã cho phép tạo nhánh sau khi chủ repo cập nhật quyền. Đối chiếu lịch sử nhánh và pull request để xác định phiên bản mới nhất trước khi sửa tiếp.
- **Việc tiếp theo cho Claude** — Đọc danh sách dữ liệu còn thiếu phía trên, kiểm tra bố cục bằng trình duyệt trên điện thoại và desktop, rồi thử gửi biểu mẫu sau khi có URL thật. Xác minh bản chạy GitHub Pages sau khi nhóm duyệt và triển khai.
- **Đợt Claude · 05/12/2026** — Tách trang chủ thành 6 trang: `index.html` (bìa, giới thiệu, lợi ích, thẻ tính năng, phiếu đăng ký), `lo-trinh.html`, `tai-nguyen.html` (gồm định hướng nghề), `blog.html`, `trai-nghiem.html`, `doi-ngu.html`. Menu tab giờ chuyển trang thay vì cuộn. Thanh logo và chân trang liên hệ đổi sang nền xanh nhạt; tên + khẩu hiệu xuất hiện hai lần (logo trên thanh menu và chữ lớn trên bìa). Thêm hiệu ứng hiện dần khi cuộn (tắt khi người dùng bật giảm chuyển động). Phiếu “Đăng ký nhận hỗ trợ” ở `index.html#dang-ky`: điền `forms["dang-ky"].endpoint` trong `config.js` (ví dụ Formspree) để nhận phiếu; nếu chỉ có `email`, phiếu mở ứng dụng email; nếu trống cả hai, chỉ hiện lời cảm ơn. Đã kiểm 623 liên kết nội bộ/điểm neo, thử gửi phiếu và xem desktop 1366px, điện thoại 375px dưới tiền tố `/portfolio-in-a-week/`. Chưa đẩy lên GitHub.
- **Cách duy trì nhật ký** — Sau mỗi đợt làm việc, thêm ngày, nhánh hoặc PR, tệp đã sửa, phép thử đã chạy và mục còn chờ. Chỉ đánh dấu đã triển khai khi đã mở được URL công khai.
