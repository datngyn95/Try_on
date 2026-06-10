# Sprint 1: Thiết lập nền tảng và hồ sơ khách hàng

## Mục tiêu Sprint

Xây dựng nền tảng kỹ thuật ban đầu cho ứng dụng Try-on và hoàn thành luồng cơ bản để khách hàng có thể truy cập landing page, đăng ký, đăng nhập và cập nhật hồ sơ cá nhân phục vụ cho tính năng thử đồ ở các sprint sau.

## Phạm vi Sprint

- Thiết lập project theo tech stack đã thống nhất.
- Xây dựng landing page giới thiệu ứng dụng.
- Hoàn thành các chức năng thuộc Epic 1: đăng ký, đăng nhập và cập nhật hồ sơ khách hàng.

---

## Bảng Tracking User Stories

| ID | User Story | Trạng thái | Tiến độ | Ghi chú |
| --- | --- | --- | --- | --- |
| TS-01 | Thiết lập project với tech stack | ✅ Hoàn thành | 100% | Frontend + Backend đã setup đầy đủ |
| US-00 | Xem landing page | ✅ Hoàn thành | 100% | Landing page, benefits, CTA buttons |
| US-01.1 | Đăng ký tài khoản | ✅ Hoàn thành | 100% | Register API + form validation |
| US-01.2 | Đăng nhập | ✅ Hoàn thành | 100% | Auth flow hoàn chỉnh, auth guard + navigate('/profile') |
| US-02 | Cập nhật hồ sơ khách hàng | ✅ Hoàn thành | 100% | Profile route + page, file upload, validation |

---

## Chi tiết Task theo User Story

### TS-01: Thiết lập project với tech stack — ✅ Hoàn thành (100%)

| # | Task | Trạng thái | File liên quan |
| --- | --- | --- | --- |
| 1.1 | Setup backend Express.js + package.json | ✅ Hoàn thành | `backend/package.json`, `backend/src/app.js` |
| 1.2 | Setup frontend ReactJS + Vite + TailwindCSS | ✅ Hoàn thành | `frontend/package.json`, `frontend/vite.config.js`, `frontend/tailwind.config.cjs` |
| 1.3 | Cài đặt Prisma ORM + schema User/UserProfile | ✅ Hoàn thành | `backend/prisma/schema.prisma`, `backend/src/lib/prisma.js` |
| 1.4 | Cài đặt Joi validation (backend) | ✅ Hoàn thành | `backend/src/routes/auth.js` |
| 1.5 | Cài đặt bcrypt password hashing | ✅ Hoàn thành | `backend/src/lib/password.js` |
| 1.6 | Cài đặt JWT auth + middleware requireAuth | ✅ Hoàn thành | `backend/src/lib/jwt.js`, `backend/src/middleware/auth.js` |
| 1.7 | Cài đặt Context API (frontend) | ✅ Hoàn thành | `frontend/src/context/AppContext.jsx` |
| 1.8 | Cài đặt Axios HTTP client | ✅ Hoàn thành | `frontend/src/lib/http.js` |
| 1.9 | Cài đặt React Hook Form + Day.js | ✅ Hoàn thành | `frontend/src/App.jsx` |
| 1.10 | Cấu hình CORS, helmet, morgan | ✅ Hoàn thành | `backend/src/app.js` |
| 1.11 | Health check API endpoint | ✅ Hoàn thành | `backend/src/routes/health.js` |

---

### US-00: Xem landing page — ✅ Hoàn thành (100%)

| # | Task | Trạng thái | File liên quan | Ghi chú |
| --- | --- | --- | --- | --- |
| 0.1 | Tạo LandingPage component với hero section | ✅ Hoàn thành | `frontend/src/App.jsx` | Hiển thị tên + mô tả Try-on |
| 0.2 | Thêm benefits section (3 lợi ích chính) | ✅ Hoàn thành | `frontend/src/App.jsx` | landingBenefits array |
| 0.3 | Thêm product steps (3 bước hướng dẫn) | ✅ Hoàn thành | `frontend/src/App.jsx` | productSteps array |
| 0.4 | Tạo CTA buttons (Đăng ký / Đăng nhập) | ✅ Hoàn thành | `frontend/src/App.jsx` | Button + LinkButton components |
| 0.5 | Implement custom routing (popstate-based) | ✅ Hoàn thành | `frontend/src/App.jsx` | navigate() + usePathname() |
| 0.6 | Responsive design với TailwindCSS | ✅ Hoàn thành | `frontend/src/index.css`, `frontend/tailwind.config.cjs` | sm/md/lg breakpoints |

---

### US-01.1: Đăng ký tài khoản — ✅ Hoàn thành (100%)

| # | Task | Trạng thái | File liên quan | Ghi chú |
| --- | --- | --- | --- | --- |
| 01.1.1 | Tạo route `POST /api/auth/register` | ✅ Hoàn thành | `backend/src/routes/auth.js` | Joi validation + Prisma create |
| 01.1.2 | Validate email format (Joi) | ✅ Hoàn thành | `backend/src/routes/auth.js` | `.email().lowercase()` |
| 01.1.3 | Validate password rules (min 8, letter+digit) | ✅ Hoàn thành | `backend/src/routes/auth.js` | pattern regex validation |
| 01.1.4 | Kiểm tra email trùng lặp | ✅ Hoàn thành | `backend/src/routes/auth.js` | findUnique + P2002 error |
| 01.1.5 | Hash password với bcrypt | ✅ Hoàn thành | `backend/src/lib/password.js` | hashPassword() |
| 01.1.6 | Tạo register form frontend | ✅ Hoàn thành | `frontend/src/App.jsx` | Email, password, confirmPassword fields |
| 01.1.7 | Frontend validation (React Hook Form) | ✅ Hoàn thành | `frontend/src/App.jsx` | registerField + validate rules |
| 01.1.8 | Hiển thị lỗi không mất dữ liệu đã nhập | ✅ Hoàn thành | `frontend/src/App.jsx` | errors object trong form state |
| 01.1.9 | Hiển thị thông báo thành công | ✅ Hoàn thành | `frontend/src/App.jsx` | notice message after register |
| 01.1.10 | Chuyển hướng đến trang đăng nhập sau khi đăng ký | ✅ Hoàn thành | `frontend/src/context/AppContext.jsx` | navigate('/login') |

---

### US-01.2: Đăng nhập — ✅ Hoàn thành (100%)

| # | Task | Trạng thái | File liên quan | Ghi chú |
| --- | --- | --- | --- | --- |
| 01.2.1 | Tạo route `POST /api/auth/login` | ✅ Hoàn thành | `backend/src/routes/auth.js` | Joi validation + verifyPassword + signToken |
| 01.2.2 | Validate email/password format | ✅ Hoàn thành | `backend/src/routes/auth.js` | loginSchema Joi object |
| 01.2.3 | Trả về JWT khi đăng nhập thành công | ✅ Hoàn thành | `backend/src/lib/jwt.js` | signToken() |
| 01.2.4 | Tạo login form frontend | ✅ Hoàn thành | `frontend/src/App.jsx` | Email + password fields |
| 01.2.5 | Frontend validation (React Hook Form) | ✅ Hoàn thành | `frontend/src/App.jsx` | registerField + validate rules |
| 01.2.6 | Hiển thị lỗi khi đăng nhập thất bại | ✅ Hoàn thành | `frontend/src/App.jsx` | requestError display |
| 01.2.7 | Lưu session vào localStorage | ✅ Hoàn thành | `frontend/src/context/AppContext.jsx` | writeSession() + STORAGE_KEY |
| 01.2.8 | Bootstrap session on page load | ✅ Hoàn thành | `frontend/src/context/AppContext.jsx` | useEffect fetch /auth/me |
| 01.2.9 | Chuyển hướng đến trang hồ sơ sau đăng nhập | ✅ Hoàn thành | `frontend/src/context/AppContext.jsx` | navigate('/profile') sau login |
| 01.2.10 | Auth guard — chặn truy cập khi chưa đăng nhập | ✅ Hoàn thành | `frontend/src/App.jsx`, `backend/src/middleware/auth.js` | requireAuth middleware + client-side session check |

---

### US-02: Cập nhật hồ sơ khách hàng — ✅ Hoàn thành (100%)

| # | Task | Trạng thái | File liên quan | Ghi chú |
| --- | --- | --- | --- | --- |
| 02.1 | Tạo route `GET /api/profile` | ✅ Hoàn thành | `backend/src/routes/profile.js` | Lấy thông tin profile của user hiện tại, requireAuth |
| 02.2 | Tạo route `PATCH /api/profile` | ✅ Hoàn thành | `backend/src/routes/profile.js` | Cập nhật height, weight, photo path với upsert |
| 02.3 | Upload ảnh toàn thân lên Supabase Storage | ✅ Hoàn thành | `backend/src/routes/profile.js`, `backend/src/lib/storage.js` | express-fileupload + Supabase Storage object path |
| 02.4 | Validate định dạng và kích thước ảnh | ✅ Hoàn thành | `backend/src/routes/profile.js` | MIME type check (JPEG/PNG), max size 5MB |
| 02.5 | Tạo ProfilePage component frontend | ✅ Hoàn thành | `frontend/src/components/ProfilePage.jsx` | Hiển thị form cập nhật hồ sơ |
| 02.6 | Form nhập chiều cao + cân nặng | ✅ Hoàn thành | `frontend/src/components/ProfilePage.jsx` | React Hook Form validation, số dương |
| 02.7 | File input upload ảnh toàn thân | ✅ Hoàn thành | `frontend/src/components/ProfilePage.jsx` | Preview ảnh trước khi upload với URL.createObjectURL |
| 02.8 | Hiển thị thông tin hồ sơ hiện tại | ✅ Hoàn thành | `frontend/src/components/ProfilePage.jsx`, `frontend/src/context/AppContext.jsx` | GET /api/profile + auto-populate form |
| 02.9 | Auth guard — chỉ user đăng nhập mới truy cập được | ✅ Hoàn thành | `frontend/src/App.jsx`, `backend/src/middleware/auth.js` | Client-side session check + requireAuth middleware |
| 02.10 | Hiển thị thông báo thành công/lỗi sau khi lưu | ✅ Hoàn thành | `frontend/src/components/ProfilePage.jsx` | Success/error inline messages với notice/requestError | |

---

## Definition of Done

- Tất cả tiêu chí nghiệm thu của story đã hoàn thành.
- Code tuân theo cấu trúc và tech stack của dự án.
- API có validation đầu vào và xử lý lỗi phù hợp.
- Các chức năng chính được kiểm thử.
- Không có lỗi nghiêm trọng trong luồng landing page, đăng ký, đăng nhập và cập nhật hồ sơ.
- Tài liệu hướng dẫn cài đặt và chạy project được cập nhật.
- Story được trình bày và chấp nhận trong Sprint Review.

### Phạm vi chưa làm ở sprint 1

- Danh mục sản phẩm
- Sản phẩm
- Giỏ hàng
- Đơn hàng
- Lịch sử thử đồ
