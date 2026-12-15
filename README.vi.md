# HireFlow Frontend

[English](README.md) · [Ứng dụng](https://hireflow.io.vn/) · [Repo backend](https://github.com/akhoa6204/hireflow-backend)

HireFlow cung cấp không gian làm việc để quản lý nhóm tuyển dụng, mở vị trí, tiếp nhận hồ sơ, điều phối phỏng vấn và theo dõi kết quả. Repo này chứa giao diện workspace và các trang công khai.

## Mục lục

- [Tính năng và vai trò](#tính-năng-và-vai-trò)
- [Ảnh giao diện](#ảnh-giao-diện)
- [Kiến trúc](#kiến-trúc)
- [Chạy local](#chạy-local)
- [Kiểm thử và triển khai](#kiểm-thử-và-triển-khai)
- [Giới hạn và tài liệu](#giới-hạn-và-tài-liệu)

## Tính năng và vai trò

- **Admin** quản lý tài khoản, nhóm, bổ nhiệm trưởng nhóm, cấu hình tích hợp, xem vị trí, ứng viên và lịch toàn công ty.
- **HR Lead** quản lý tuyển dụng trong nhóm, duyệt đề xuất đủ điều kiện và cấu hình sao lưu CV của nhóm.
- **Chuyên viên tuyển dụng** xử lý vị trí được giao và hồ sơ theo phạm vi backend cấp. Gmail chỉ hiển thị theo kết nối của từng người.

Luồng tiêu biểu là mở vị trí, nhận hồ sơ qua Gmail, Forms hoặc nhập thủ công, sàng lọc, đặt lịch Calendar/Meet, ghi nhận nhận xét và cập nhật kết quả.

## Ảnh giao diện

Workspace theo bố cục ERP phẳng: nền trắng, nhãn mono và bảng dày thông tin, dùng màu thương hiệu (`accent`, #0F766E) cho nút chính, tab đang chọn, đường kẻ và biểu đồ. Ảnh chụp từ bản build hiện tại với dữ liệu giả lập.

Design system, toàn bộ màn hình ở cỡ desktop, tablet, mobile và prototype bấm thử được (có cả popup) nằm trong [file Figma](https://www.figma.com/design/TGUicVcfANqVB3JBozQ1JO).

![Trang giới thiệu HireFlow](docs/assets/screenshots/landing.jpg)

| Admin | HR Lead | Chuyên viên |
| --- | --- | --- |
| ![Tổng quan Admin](docs/assets/screenshots/admin-dashboard.jpg) | ![Tổng quan HR Lead](docs/assets/screenshots/lead-dashboard.jpg) | ![Tổng quan chuyên viên](docs/assets/screenshots/recruiter-dashboard.jpg) |

| Danh sách ứng viên | Pipeline |
| --- | --- |
| ![Danh sách ứng viên](docs/assets/screenshots/candidates.jpg) | ![Pipeline](docs/assets/screenshots/pipeline.jpg) |
| **Hồ sơ ứng viên** | **Báo cáo** |
| ![Hồ sơ ứng viên](docs/assets/screenshots/candidate-detail.jpg) | ![Báo cáo tuyển dụng](docs/assets/screenshots/reports.jpg) |

Xem đủ các màn trong [thư viện ảnh](docs/SCREENSHOTS.md).

## Kiến trúc

Giao diện dùng React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query và Axios. Route công khai tách khỏi workspace. Máy chủ thực thi quyền vai trò, nhóm và người phụ trách. Các trang tính năng nằm trong `src/pages`, thành phần dùng chung trong `src/components`, trạng thái phiên và truy vấn trong `src/hooks` và kết nối API trong `src/services`.

[Kiến trúc](docs/ARCHITECTURE.md) · [Danh sách route](docs/ROUTES.md) · [Quy ước giao diện](docs/UI-GUIDELINES.md)

## Chạy local

Dùng Node.js 24 để đồng bộ với backend. Khởi động API local trước.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Mở `http://localhost:5173`. Trong `.env.local`, `VITE_API_URL` trỏ đến API kèm tiền tố `/api/v1`. Google Picker ưu tiên cấu hình Admin đã lưu trên backend. Biến Vite có thể đọc từ trình duyệt, vì vậy không đưa OAuth Client Secret, JWT Secret hoặc mật khẩu DB vào đây. [Tích hợp API](docs/API-INTEGRATION.md)

## Kiểm thử và triển khai

Dùng `npm run lint` để kiểm tra kiểu, `npm test` để chạy Vitest và `npm run build` để tạo `dist/`. Playwright cần backend và DB kiểm thử riêng có dữ liệu giả. Vercel đọc URL API production từ `VITE_API_URL` và phục vụ fallback cho route SPA.

[Kiểm thử](docs/TESTING.md) · [Triển khai](docs/DEPLOYMENT.md)

## Giới hạn và tài liệu

Kết nối Google phụ thuộc vào cấp quyền và trạng thái OAuth. Trạng thái Drive của từng CV phản ánh bản sao Drive, còn CV chính được truy cập qua HireFlow. Những hạng mục có thể bổ sung gồm kiểm thử thêm các tình huống mất kết nối và hồi quy khả năng truy cập.

[Xác thực](docs/AUTHENTICATION.md) · [Xử lý lỗi](docs/TROUBLESHOOTING.md) · [Mục lục tài liệu](README.md#documentation)
