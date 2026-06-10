# US-04 - Product Management Flow

Flow này mô tả luồng Admin quản lý sản phẩm trong Sprint 2. Mỗi sản phẩm thuộc một danh mục và có ảnh flat lay để phục vụ hiển thị, quản trị kho hàng và các sprint thử đồ sau.

## Phạm vi

- Admin xem danh sách sản phẩm
- Admin lọc sản phẩm theo danh mục
- Admin thêm sản phẩm với ảnh flat lay
- Admin sửa thông tin sản phẩm
- Admin xóa sản phẩm khi cần
- Backend validate dữ liệu bằng Joi, kiểm tra quyền Admin và tái sử dụng quy tắc upload ảnh hiện có

## Flow Diagram

```mermaid
flowchart TD
  A[Admin mở trang quản lý sản phẩm] --> B{Đã đăng nhập?}
  B -- Không --> C[Chuyển hướng đến trang đăng nhập]
  B -- Có --> D[Frontend kiểm tra session trong AppContext]
  D --> E[GET /api/auth/me]
  E --> F{User có role ADMIN?}
  F -- Không --> G[Hiển thị lỗi không có quyền truy cập]
  F -- Có --> H[GET /api/categories]
  H --> I[GET /api/products với categoryId tùy chọn]
  I --> J{API thành công?}
  J -- Không --> K[Hiển thị lỗi tải sản phẩm inline]
  J -- Có --> L[Hiển thị danh sách sản phẩm và bộ lọc danh mục]

  L --> M{Admin chọn thao tác}

  M -- Lọc danh mục --> N[Chọn category]
  N --> O[GET /api/products?categoryId=:id]
  O --> L

  M -- Thêm --> P[Nhập tên, giá, danh mục và chọn ảnh flat lay]
  P --> Q[Frontend preview ảnh]
  Q --> R[POST /api/products multipart/form-data]
  R --> S{Validate dữ liệu và ảnh hợp lệ?}
  S -- Không --> T[Hiển thị lỗi validation inline]
  S -- Có --> U[Lưu ảnh flat lay vào Supabase Storage]
  U --> V[Tạo product trong database]
  V --> W[Cập nhật danh sách và thông báo thành công]

  M -- Sửa --> X[Chọn sản phẩm và chỉnh thông tin]
  X --> Y[PATCH /api/products/:id multipart/form-data]
  Y --> Z{Validate dữ liệu và ảnh mới nếu có?}
  Z -- Không --> AA[Hiển thị lỗi validation inline]
  Z -- Có --> AB[Cập nhật product trong database]
  AB --> W

  M -- Xóa --> AC[Chọn sản phẩm cần xóa]
  AC --> AD[DELETE /api/products/:id]
  AD --> AE{Product tồn tại?}
  AE -- Không --> AF[Hiển thị lỗi không tìm thấy]
  AE -- Có --> AG[Xóa product khỏi database và dọn ảnh trong Supabase Storage]
  AG --> W

  L --> AH[Admin chọn xem chi tiết]
  AH --> AI[GET /api/products/:id]
  AI --> AJ[Hiển thị chi tiết sản phẩm]
```

## API và dữ liệu liên quan

- `GET /api/products`: lấy danh sách sản phẩm, hỗ trợ query `categoryId`.
- `GET /api/products/:id`: lấy chi tiết sản phẩm.
- `POST /api/products`: tạo sản phẩm mới, yêu cầu Admin.
- `PATCH /api/products/:id`: cập nhật sản phẩm, yêu cầu Admin.
- `DELETE /api/products/:id`: xóa sản phẩm, yêu cầu Admin.
- `GET /api/categories`: lấy danh mục để render dropdown và filter.
- Bảng chính: `products`.
- Bảng liên quan: `categories`, `users`.

## Validation

- `name` là bắt buộc và được trim khoảng trắng.
- `price` là số dương, lưu dạng `Decimal(10,2)`.
- `categoryId` là bắt buộc và phải trỏ đến category tồn tại.
- `flatLayPhotoPath` là bắt buộc khi tạo product.
- Ảnh flat lay chỉ chấp nhận JPEG hoặc PNG, tối đa 5MB để đồng bộ với upload ảnh hồ sơ Sprint 1.
