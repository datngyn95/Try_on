# Try-on

Try-on là ứng dụng virtual try-on giúp khách hàng xem trước hình ảnh mình mặc quần áo trước khi mua sắm online. Dự án được phát triển theo SCRUM, hiện có các nền tảng chính: landing page, đăng ký/đăng nhập, hồ sơ khách hàng, phân quyền admin, quản lý danh mục và quản lý sản phẩm kèm ảnh flat lay.

## Tech stack

- Frontend: ReactJS, Vite, TailwindCSS, Context API, Axios, React Hook Form, Day.js
- Backend: Node.js 18+, Express.js, Prisma, Joi, JWT
- Database: PostgreSQL trên Supabase
- Storage: Supabase Storage

## Cấu trúc repo

- `frontend/`: ứng dụng ReactJS + Vite
- `backend/`: API Express.js, Prisma schema, route modules và middleware
- `design/`: tài liệu thiết kế, ERD chính nằm ở `design/erd.md`
- `sprints/`: sprint backlog, user stories và sprint review
- `scripts/`: script hỗ trợ phát triển local
- `PB.md`: product backlog
- `AGENTS.md`: hướng dẫn làm việc cho AI agent

## Yêu cầu

- Node.js `18+`
- npm
- Tài khoản Supabase
- Một Supabase project đã tạo sẵn

## Tạo Supabase project

1. Đăng nhập Supabase Dashboard và tạo project mới.
2. Lưu lại database password đã nhập khi tạo project.
3. Mở project vừa tạo.
4. Lấy Project URL:
   - Vào `Project Settings` > `API`, hoặc `Integrations` > `Data API`.
   - URL có dạng `https://<project-ref>.supabase.co`.
5. Lấy server key cho backend:
   - Vào `Project Settings` > `API Keys`.
   - Dùng `Secret key` dạng `sb_secret_...` nếu project có key mới.
   - Nếu project đang dùng legacy keys, dùng `service_role` key.
   - Không dùng `anon` hoặc `publishable` key cho backend.
6. Lấy database connection string:
   - Bấm `Connect` trong Supabase Dashboard.
   - Chọn connection string cho Node.js/Postgres hoặc Supavisor session pooler.
   - Thay `[YOUR-PASSWORD]` bằng database password của project.
7. Storage bucket:
   - Mặc định app dùng bucket `try-on-images`.
   - Backend có thể tự tạo bucket này khi upload ảnh nếu server key đủ quyền.
   - Nếu muốn tạo thủ công: vào `Storage` > `New bucket`, đặt tên `try-on-images`, để bucket private.

Tham khảo tài liệu Supabase:

- API URL và API keys: https://supabase.com/docs/guides/api
- Các loại API key: https://supabase.com/docs/guides/getting-started/api-keys
- Kết nối Postgres: https://supabase.com/docs/guides/database/connecting-to-postgres

## Cài đặt

Chạy tại root repo:

```bash
npm install
```

Tạo file môi trường:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

## Cấu hình backend

Mở `backend/.env` và cập nhật:

```env
PORT=4000
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://postgres.<PROJECT_REF>:<PASSWORD>@<DB_REGION>.pooler.supabase.com:5432/postgres?schema=public&sslmode=require
DIRECT_URL=postgresql://postgres.<PROJECT_REF>:<PASSWORD>@<DB_REGION>.pooler.supabase.com:5432/postgres?schema=public&sslmode=require
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
SUPABASE_URL=https://<PROJECT_REF>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<SUPABASE_SECRET_OR_SERVICE_ROLE_KEY>
SUPABASE_STORAGE_BUCKET=try-on-images
SUPABASE_SIGNED_URL_EXPIRES_IN=3600
```

Gợi ý tạo `JWT_SECRET`:

```bash
openssl rand -base64 32
```

Lưu ý bảo mật:

- Không commit `backend/.env`.
- Không đưa `SUPABASE_SERVICE_ROLE_KEY` vào frontend.
- Frontend hiện gọi API qua backend Express, nên không cần cấu hình Supabase anon/publishable key trong Vite.

## Cấu hình frontend

Mở `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

Nếu đổi port backend, cập nhật lại giá trị này và `CORS_ORIGIN` trong `backend/.env`.

## Khởi tạo database

Generate Prisma Client:

```bash
npm run db:generate
```

Đẩy Prisma schema lên Supabase Postgres:

```bash
npm run db:push
```

Seed danh mục ban đầu:

```bash
npm --workspace backend run db:seed
```

Các danh mục seed hiện tại:

- Áo thun
- Váy
- Quần Jeans

## Chạy project

Chạy frontend và backend cùng lúc:

```bash
npm run dev
```

URL mặc định:

- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- Health check: http://localhost:4000/api/health

Nếu port `4000` hoặc `5173` đang bị chiếm, có thể dọn và chạy lại:

```bash
npm run dev:clean
```

## Đăng ký và đăng nhập

1. Mở http://localhost:5173.
2. Chọn `Đăng ký`.
3. Nhập email và mật khẩu.
4. Mật khẩu cần tối thiểu 8 ký tự, có cả chữ và số.
5. Sau khi đăng ký, vào `Đăng nhập` để lấy session.

Tài khoản mới mặc định có role `CUSTOMER`. Customer có thể đăng nhập và cập nhật hồ sơ cá nhân.

## Tạo tài khoản admin

Hiện tại app chưa seed sẵn admin. Để test quản lý danh mục/sản phẩm:

1. Đăng ký một tài khoản qua giao diện, ví dụ `admin@example.com`.
2. Vào Supabase Dashboard > `SQL Editor`.
3. Chạy SQL:

```sql
update public.users
set role = 'ADMIN'
where email = 'admin@example.com';
```

4. Đăng xuất và đăng nhập lại để JWT nhận role mới.
5. Trên header sẽ xuất hiện các mục quản trị `Danh mục` và `Sản phẩm`.

## Chức năng chính

- Landing page kiểm tra trạng thái backend
- Đăng ký, đăng nhập, lưu session bằng `localStorage`
- API auth với JWT
- Cập nhật hồ sơ khách hàng
- Upload ảnh hồ sơ và ảnh sản phẩm lên Supabase Storage
- Danh sách danh mục public
- Quản lý danh mục cho admin
- Danh sách sản phẩm public
- Quản lý sản phẩm cho admin

## Troubleshooting

Backend báo database degraded:

- Kiểm tra `DATABASE_URL` và `DIRECT_URL`.
- Đảm bảo đã chạy `npm run db:push`.
- Kiểm tra database password trong connection string.

Frontend không gọi được API:

- Kiểm tra backend đang chạy ở `http://localhost:4000`.
- Kiểm tra `frontend/.env` có `VITE_API_BASE_URL=http://localhost:4000/api`.
- Kiểm tra `CORS_ORIGIN=http://localhost:5173` trong `backend/.env`.

Upload ảnh lỗi:

- Kiểm tra `SUPABASE_URL`.
- Kiểm tra `SUPABASE_SERVICE_ROLE_KEY` là secret/server key, không phải anon/publishable key.
- Kiểm tra bucket `try-on-images`.
- Ảnh chỉ hỗ trợ JPEG/PNG và tối đa 5MB.

Không thấy menu admin:

- Kiểm tra user trong bảng `users` có `role = 'ADMIN'`.
- Đăng xuất và đăng nhập lại sau khi đổi role.

## Script hữu ích

```bash
npm run dev                  # chạy backend + frontend
npm run dev:backend          # chỉ chạy backend
npm run dev:frontend         # chỉ chạy frontend
npm run dev:clean            # dọn port 4000/5173 rồi chạy lại dev
npm run build                # build frontend
npm run start                # chạy backend ở chế độ start
npm run db:generate          # generate Prisma Client
npm run db:push              # push schema lên database
npm run db:studio            # mở Prisma Studio
npm --workspace backend run db:seed
```
