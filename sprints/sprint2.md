# Sprint 2: Quản lý kho hàng và danh mục sản phẩm

## Mục tiêu Sprint

Xây dựng lớp dữ liệu và giao diện quản trị ban đầu để hệ thống có thể lưu, phân loại và hiển thị quần áo phục vụ cho trải nghiệm thử đồ ở các sprint sau.

## Phạm vi Sprint

- Hoàn thành các chức năng thuộc Epic 2: quản lý danh mục và quản lý sản phẩm.
- Tập trung vào luồng quản trị cơ bản cho Admin, đảm bảo tương thích với nền tảng đăng nhập và hồ sơ khách hàng đã có ở Sprint 1.

---

## Bảng Tracking User Stories

| ID | User Story | Trạng thái | Tiến độ | Ghi chú |
| --- | --- | --- | --- | --- |
| US-03 | Quản lý danh mục sản phẩm | ✅ Hoàn thành | 100% | Đã có model, seed, API CRUD và UI Admin |
| US-04 | Quản lý sản phẩm | ✅ Hoàn thành | 100% | Đã có model, API CRUD, upload ảnh flat lay và UI Admin |

---

## Chi tiết Task theo User Story

### US-03: Quản lý danh mục sản phẩm — ✅ Hoàn thành (100%)

| # | Task | Trạng thái | File liên quan | Ghi chú |
| --- | --- | --- | --- | --- |
| 03.1 | Thiết kế và cập nhật model Category trong Prisma | ✅ Hoàn thành | `backend/prisma/schema.prisma` | Lưu tên danh mục và quan hệ với Product |
| 03.2 | Cập nhật ERD cho danh mục sản phẩm | ✅ Hoàn thành | `design/erd.md` | ERD đã đồng bộ Category/Product và phân quyền Admin |
| 03.3 | Tạo seed dữ liệu danh mục cơ bản | ✅ Hoàn thành | `backend/prisma/seed.js` | Áo thun, Váy, Quần Jeans |
| 03.4 | Tạo route `GET /api/categories` | ✅ Hoàn thành | `backend/src/routes/categories.js` | Trả danh sách danh mục cho frontend |
| 03.5 | Tạo route quản trị danh mục | ✅ Hoàn thành | `backend/src/routes/categories.js` | CRUD cơ bản cho Admin |
| 03.6 | Validate dữ liệu danh mục bằng Joi | ✅ Hoàn thành | `backend/src/routes/categories.js` | Kiểm tra tên danh mục, tránh trùng lặp |
| 03.7 | Tạo component hiển thị danh mục | ✅ Hoàn thành | `frontend/src/components/admin/CategoryList.jsx` | Danh sách, trạng thái rỗng, lỗi |
| 03.8 | Tạo form thêm/sửa danh mục | ✅ Hoàn thành | `frontend/src/components/admin/CategoryForm.jsx` | React Hook Form + inline validation |
| 03.9 | Bảo vệ luồng quản trị danh mục | ✅ Hoàn thành | `frontend/src/App.jsx`, `backend/src/middleware/auth.js` | Chỉ Admin được truy cập |

---

### US-04: Quản lý sản phẩm — ✅ Hoàn thành (100%)

| # | Task | Trạng thái | File liên quan | Ghi chú |
| --- | --- | --- | --- | --- |
| 04.1 | Thiết kế và cập nhật model Product trong Prisma | ✅ Hoàn thành | `backend/prisma/schema.prisma` | Tên, giá, categoryId, ảnh flat lay |
| 04.2 | Tạo quan hệ Product - Category | ✅ Hoàn thành | `backend/prisma/schema.prisma` | Mỗi sản phẩm thuộc một danh mục |
| 04.3 | Cập nhật ERD cho sản phẩm | ✅ Hoàn thành | `design/erd.md` | ERD đã đồng bộ với schema Prisma |
| 04.4 | Tạo route `GET /api/products` | ✅ Hoàn thành | `backend/src/routes/products.js` | Hỗ trợ lọc theo danh mục |
| 04.5 | Tạo route `GET /api/products/:id` | ✅ Hoàn thành | `backend/src/routes/products.js` | Lấy chi tiết sản phẩm |
| 04.6 | Tạo route `POST /api/products` | ✅ Hoàn thành | `backend/src/routes/products.js` | Thêm sản phẩm mới cho Admin |
| 04.7 | Tạo route `PATCH /api/products/:id` | ✅ Hoàn thành | `backend/src/routes/products.js` | Sửa thông tin sản phẩm và ảnh mới nếu có |
| 04.8 | Tạo route `DELETE /api/products/:id` | ✅ Hoàn thành | `backend/src/routes/products.js` | Xóa sản phẩm khi cần |
| 04.9 | Validate dữ liệu sản phẩm bằng Joi | ✅ Hoàn thành | `backend/src/routes/products.js` | Tên, giá, categoryId, ảnh |
| 04.10 | Hỗ trợ upload ảnh sản phẩm flat lay lên Supabase Storage | ✅ Hoàn thành | `backend/src/routes/products.js`, `backend/src/lib/storage.js` | Tái sử dụng middleware upload hiện có, lưu object path trong DB |
| 04.11 | Tạo trang quản lý sản phẩm cho Admin | ✅ Hoàn thành | `frontend/src/components/admin/ProductPage.jsx` | Danh sách, form, nút sửa/xóa |
| 04.12 | Tạo form thêm/sửa sản phẩm | ✅ Hoàn thành | `frontend/src/components/admin/ProductForm.jsx` | React Hook Form + preview ảnh |
| 04.13 | Hiển thị danh sách sản phẩm theo danh mục | ✅ Hoàn thành | `frontend/src/components/admin/ProductPage.jsx` | Filter theo category |
| 04.14 | Bảo vệ luồng quản trị sản phẩm | ✅ Hoàn thành | `frontend/src/App.jsx`, `backend/src/middleware/auth.js` | Chỉ Admin được thực hiện CRUD |

---

## Definition of Done

- Tất cả tiêu chí nghiệm thu của story đã hoàn thành.
- Code tuân theo cấu trúc và tech stack của dự án.
- API có validation đầu vào và xử lý lỗi phù hợp.
- Danh mục và sản phẩm được lưu đúng quan hệ trong database.
- Các chức năng quản trị cơ bản được kiểm thử.
- Không làm hỏng các luồng đăng ký, đăng nhập và cập nhật hồ sơ đã hoàn thành ở Sprint 1.
- `design/erd.md` được cập nhật đồng bộ với schema Prisma.
- Story được trình bày và chấp nhận trong Sprint Review.

### Phạm vi chưa làm ở sprint 2

- Phòng thử đồ
- Xem ảnh người mua đang mặc sản phẩm
- Chuyển sản phẩm tiếp theo bằng mũi tên hoặc vuốt
- Thêm vào giỏ hàng
- Xem giỏ hàng và tổng tiền
- Quản lý đơn hàng
