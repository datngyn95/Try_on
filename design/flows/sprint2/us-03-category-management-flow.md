# US-03 - Category Management Flow

Flow này mô tả luồng Admin quản lý danh mục sản phẩm trong Sprint 2. Danh mục được dùng để phân loại sản phẩm như Áo thun, Váy, Quần Jeans.

## Phạm vi

- Admin xem danh sách danh mục
- Admin thêm danh mục
- Admin sửa danh mục
- Admin xóa danh mục khi danh mục chưa có sản phẩm liên quan
- Backend validate dữ liệu bằng Joi và kiểm tra quyền Admin

## Flow Diagram

```mermaid
flowchart TD
  A[Admin mở trang quản lý danh mục] --> B{Đã đăng nhập?}
  B -- Không --> C[Chuyển hướng đến trang đăng nhập]
  B -- Có --> D[Frontend kiểm tra session trong AppContext]
  D --> E[GET /api/auth/me]
  E --> F{User có role ADMIN?}
  F -- Không --> G[Hiển thị lỗi không có quyền truy cập]
  F -- Có --> H[GET /api/categories]
  H --> I{API thành công?}
  I -- Không --> J[Hiển thị lỗi tải danh mục inline]
  I -- Có --> K[Hiển thị danh sách danh mục]

  K --> L{Admin chọn thao tác}

  L -- Thêm --> M[Nhập tên danh mục]
  M --> N[POST /api/categories]
  N --> O{Validate và tên chưa trùng?}
  O -- Không --> P[Hiển thị lỗi validation inline]
  O -- Có --> Q[Lưu category vào database]
  Q --> R[Cập nhật danh sách và thông báo thành công]

  L -- Sửa --> S[Chọn danh mục và sửa tên]
  S --> T[PATCH /api/categories/:id]
  T --> U{Validate và tên chưa trùng?}
  U -- Không --> V[Hiển thị lỗi validation inline]
  U -- Có --> W[Cập nhật category trong database]
  W --> R

  L -- Xóa --> X[Chọn danh mục cần xóa]
  X --> Y[DELETE /api/categories/:id]
  Y --> Z{Danh mục có product liên quan?}
  Z -- Có --> AA[Từ chối xóa và hiển thị lỗi]
  Z -- Không --> AB[Xóa category khỏi database]
  AB --> R
```

## API và dữ liệu liên quan

- `GET /api/categories`: lấy danh sách danh mục cho frontend.
- `POST /api/categories`: tạo danh mục mới, yêu cầu Admin.
- `PATCH /api/categories/:id`: cập nhật tên danh mục, yêu cầu Admin.
- `DELETE /api/categories/:id`: xóa danh mục, yêu cầu Admin và chỉ cho phép khi không có sản phẩm liên quan.
- Bảng chính: `categories`.
- Bảng liên quan: `users` để kiểm tra `role`.

## Validation

- `name` là bắt buộc.
- `name` cần được trim khoảng trắng.
- `name` phải unique để tránh danh mục trùng.
- Không cho xóa danh mục đang được product sử dụng.
