# Project Milestone

Project Milestone là website demo tĩnh giúp sinh viên theo dõi các mốc tiến độ, hạn nộp báo cáo và lưu liên kết dự án. Dự án sử dụng HTML5, CSS3 và JavaScript thuần, không cần framework hay thư viện ngoài.

## Cấu trúc thư mục

```text
ProjectMilestone/
├── index.html
├── style.css
├── countdown.js
├── submission.js
└── README.md
```

## Các tệp

- `index.html`: nội dung semantic, thống kê mẫu, timeline, countdown và biểu mẫu nộp dự án.
- `style.css`: hệ thống màu, kiểu chữ, dashboard responsive, timeline và trạng thái biểu mẫu.
- `countdown.js`: đọc deadline từ `data-deadline` của phần tử `#countdown`, cập nhật nhãn hạn nộp và bộ đếm.
- `submission.js`: kiểm tra dữ liệu, mô phỏng lưu bài nộp, cập nhật giao diện và khôi phục thông tin từ `localStorage`.
- `README.md`: hướng dẫn và giới hạn của bản demo.

## Tính năng

- Dashboard gồm số liệu tổng quan và timeline bốn cột mốc theo thứ tự deadline.
- Badge thể hiện các trạng thái `Đã nộp`, `Chưa nộp` và `Trễ hạn`.
- Countdown cập nhật ngày, giờ, phút, giây theo giờ Việt Nam; hiển thị thông báo khi đến hạn.
- Biểu mẫu yêu cầu tên sinh viên, tên dự án và URL HTTP/HTTPS hợp lệ; URL có khoảng trắng bị từ chối.
- Có trạng thái đang lưu, kết quả nộp, liên kết và thời gian nộp; cho phép mở khóa để cập nhật.
- Bài nộp được mô phỏng bằng độ trễ ngắn và lưu trong `localStorage` của trình duyệt. Khi tải lại trang, thông tin đã lưu được khôi phục và timeline/thống kê cập nhật theo.
- Giao diện responsive cho desktop, tablet và mobile; hỗ trợ các thuộc tính truy cập cơ bản.

## Chạy dự án

Mở thư mục này trong VS Code, cài và chạy tiện ích **Live Server**, sau đó chọn **Open with Live Server** trên `index.html`.

Hoặc chạy một máy chủ tĩnh tại thư mục dự án:

```powershell
python -m http.server 8000
```

Mở `http://localhost:8000` trong trình duyệt. Dùng HTTP giúp `localStorage` hoạt động ổn định hơn so với mở trang bằng `file://`.

## Thay đổi hạn báo cáo

Sửa thuộc tính `data-deadline` trên phần tử `#countdown` trong `index.html`, theo ISO 8601 và kèm múi giờ Việt Nam `+07:00`, ví dụ:

```html
data-deadline="2026-12-15T23:59:00+07:00"
```

`countdown.js` dùng giá trị này làm nguồn deadline duy nhất và tự cập nhật nhãn countdown cùng hạn Progress Report trên timeline.

## Giới hạn hiện tại

- Đây là bản demo frontend; không có backend, xác thực người dùng hay dịch vụ nhận bài thật.
- “Nộp bài” chỉ mô phỏng thao tác lưu trong `localStorage` trên trình duyệt hiện tại. Dữ liệu không được chia sẻ với thành viên khác và có thể bị xóa khi người dùng xóa dữ liệu trình duyệt.
- Các liên kết của hai mốc đã nộp ban đầu là URL mẫu `example.com`.
- Thống kê ban đầu là dữ liệu mẫu; khi lưu Progress Report, các số liệu được tính lại theo trạng thái trong timeline.

## Ghi chú về dữ liệu mẫu

Các ngày deadline mẫu có sẵn được giữ nguyên và timeline được sắp xếp lại theo thứ tự thời gian: Topic Registration (15/09/2026), Project Proposal (01/10/2026), Final Report (15/11/2026), Progress Report (15/12/2026). Các mốc có thời điểm 23:59 theo giờ Việt Nam; Final Report đã quá hạn tại thời điểm mẫu, còn Progress Report là deadline kế tiếp của countdown.
