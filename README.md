# HireFlow Frontend v1.0

> Tài liệu nội bộ và bộ kiểm thử được giữ riêng trên máy phát triển. Các lệnh kiểm thử bên dưới cần bản cục bộ của các tệp này.

![HireFlow — Recruitment simplified.](public/branding/hireflow-logo-with-tagline.svg)
React 18 + TypeScript + Vite + React Router + TanStack Query + Tailwind CSS. Utility classes nằm trực tiếp trong JSX. UI tiếng Việt, giữ tên module/trạng thái tiếng Anh theo backend.

## Chạy local
1. Giải nén, mở thư mục `hireflow-frontend`. Node.js 22 được khuyến nghị.
2. Khởi động backend HireFlow v1.0 và PostgreSQL, migrate/seed theo README backend. Cấu hình APP_ORIGIN=http://localhost:5173; PORT=3000. Dùng localhost nhất quán, không đổi sang 127.0.0.1 vì cookie/CORS.
3. `npm install`
4. `cp .env.example .env`
5. `npm run dev` — mở http://localhost:5173. Đăng nhập bằng tài khoản admin đã seed hoặc [tài khoản demo](../hireflow-backend/audit/DEMO_ACCOUNTS.md) khi backend chạy trên database demo.
6. `npm run build` kiểm tra TypeScript và production bundle. Nếu deploy, cấu hình server SPA fallback về index.html cho /profile, /activate, /feedback và các route khác. HTTPS, cookie/cors backend phải phù hợp.

## Cấu trúc frontend

- `src/pages` chứa các màn hình theo nghiệp vụ.
- `src/components/ui` chứa thư viện React/CSS nội bộ. Xem [danh mục component và ví dụ](src/components/ui/README.md).
- `src/components/layout` chứa bố cục workspace. `src/components/shared` chứa các thành phần dùng lại theo ngữ cảnh HireFlow.
- `src/hooks` chứa logic phiên đăng nhập, truy vấn và thao tác dữ liệu.
- `src/services` chứa Axios client, kiểu dữ liệu API và service xác thực.
- `src/routes` khai báo đường dẫn, `PublicRoute` và `ProtectedRoute`. `src/app` lắp các provider.

## Tích hợp API
Prefix /api/v1. JWT chỉ trong memory, refresh cookie HttpOnly do backend cấp, credentials include; 401 thử refresh một lần, dùng chung promise refresh. Không lưu Google tokens. Menu và route giới hạn role, backend mới là nguồn kiểm tra quyền chính thức.

## Màn hình
- Login, Activate, Feedback public (token fragment hoặc query, xóa khỏi URL sau khi đọc).
- Dashboard, Users (invite/deactivate), Groups (create/assign), My Team (invite/list).
- Jobs (list/create/edit/transition/duplicate/quota/assign), Candidates (list/filter/detail/profile/owner/pipeline/proposals/review).
- Inbox (email, intake approval/ignore, suggested jobs, templates CRUD); compose email trong application detail và template preview.
- My Forms (inspect edit URL, field mapping, single/multiple job mapping, connect/list/disconnect/copy applicant link).
- Interviews (create từ application INTERVIEW, RSVP, complete/cancel, feedback links), Talent Pool (list/revoke/ghi nhận đồng ý tái ứng tuyển), Reports, Profile (đổi mật khẩu, Google OAuth connect/disconnect).

## Kiểm thử

```bash
npm ci
npm run lint
npm run build
npm test
npm run test:coverage
npx playwright install chromium
npm run test:e2e
```

Playwright cần backend đã build và database `hireflow_test` có seed theo [README backend](../hireflow-backend/README.md). Suite tự chạy backend trên cổng 33192 và frontend trên cổng 5190. Lệnh dùng Chrome headless và không gọi các nhà cung cấp bên ngoài.

## Phạm vi đã kiểm tra

Đã kiểm tra 13 tài khoản demo, điều hướng theo vai trò, khôi phục phiên, tìm Jobs/Candidates và phân trang. Những phần còn thiếu hoặc chưa kiểm tra đầy đủ nằm trong [báo cáo hoàn thành](../hireflow-backend/audit/FINAL_COMPLETION_REPORT.md). Private CV mở qua API xác thực. Nếu trạng thái gửi email là UNKNOWN, kiểm tra Gmail trước khi gửi lại.
