# ERD Database - Try-on

Tài liệu này mô tả ERD hiện hành cho dự án Try-on. Ở sprint 2, ERD được mở rộng từ nền tảng xác thực và hồ sơ khách hàng của sprint 1 để bổ sung dữ liệu danh mục và sản phẩm phục vụ quản lý kho hàng.

## Phạm vi hiện tại

- Đăng ký tài khoản bằng email và mật khẩu
- Đăng nhập để lấy JWT
- Cập nhật hồ sơ khách hàng phục vụ tính năng thử đồ
- Phân quyền cơ bản giữa Customer và Admin
- Quản lý danh mục sản phẩm
- Quản lý sản phẩm với ảnh flat lay

## ERD

```mermaid
erDiagram
  users ||--o| user_profiles : has
  categories ||--o{ products : contains

  users {
    string id PK
    string email UK
    string password_hash
    string role
    datetime created_at
    datetime updated_at
  }

  user_profiles {
    string user_id PK, FK
    string full_body_photo_path
    decimal height_cm
    decimal weight_kg
    datetime created_at
    datetime updated_at
  }

  categories {
    string id PK
    string name UK
    datetime created_at
    datetime updated_at
  }

  products {
    string id PK
    string category_id FK
    string name
    decimal price
    string flat_lay_photo_path
    datetime created_at
    datetime updated_at
  }
```

## Mô tả bảng

### `users`

Lưu thông tin xác thực của người dùng.

- `id`: khóa chính, sinh tự động bằng `cuid()`
- `email`: duy nhất, dùng cho đăng ký và đăng nhập
- `password_hash`: mật khẩu đã mã hóa bằng `bcrypt`
- `role`: vai trò người dùng, dùng để bảo vệ các luồng quản trị trong sprint 2. Giá trị đề xuất: `CUSTOMER`, `ADMIN`
- `created_at`, `updated_at`: mốc thời gian tạo và cập nhật

### `user_profiles`

Lưu dữ liệu hồ sơ phục vụ luồng thử đồ.

- `user_id`: khóa chính đồng thời là khóa ngoại trỏ về `users.id`
- `full_body_photo_path`: đường dẫn ảnh toàn thân lưu trong Supabase Storage, có thể để trống ở lần cập nhật đầu tiên
- `height_cm`: chiều cao của người dùng, lưu kiểu `Decimal(5,2)`
- `weight_kg`: cân nặng của người dùng, lưu kiểu `Decimal(5,2)`
- `created_at`, `updated_at`: mốc thời gian tạo và cập nhật

### `categories`

Lưu danh mục phân loại sản phẩm.

- `id`: khóa chính, sinh tự động bằng `cuid()`
- `name`: tên danh mục, duy nhất. Dữ liệu seed ban đầu gồm Áo thun, Váy, Quần Jeans
- `created_at`, `updated_at`: mốc thời gian tạo và cập nhật

### `products`

Lưu thông tin sản phẩm quần áo để hiển thị và quản trị kho hàng.

- `id`: khóa chính, sinh tự động bằng `cuid()`
- `category_id`: khóa ngoại trỏ về `categories.id`
- `name`: tên sản phẩm
- `price`: giá sản phẩm, lưu kiểu `Decimal(10,2)`
- `flat_lay_photo_path`: đường dẫn ảnh sản phẩm trải phẳng. Ảnh thật được lưu trong Supabase Storage
- `created_at`, `updated_at`: mốc thời gian tạo và cập nhật

## Quan hệ

- Một `user` có tối đa một `user_profile`
- `user_profiles.user_id` vừa là PK vừa là FK, bảo đảm quan hệ 1-1
- Xóa `user` sẽ xóa luôn `user_profile` liên quan theo `ON DELETE CASCADE`
- Một `category` có nhiều `product`
- Mỗi `product` bắt buộc thuộc một `category`
- Không nên xóa `category` khi còn `product` liên quan. API quản trị cần từ chối thao tác này hoặc yêu cầu Admin xử lý product trước

## Ràng buộc chính

- `users.email` phải unique để tránh đăng ký trùng tài khoản
- `users.role` mặc định là `CUSTOMER`; chỉ tài khoản `ADMIN` được truy cập API quản trị danh mục và sản phẩm
- Bật RLS cho các bảng trong schema `public` và không cấp policy Data API cho `users`, vì bảng này chứa `password_hash` và chỉ được backend truy cập
- `user_profiles.full_body_photo_path` là trường nullable để hỗ trợ người dùng cập nhật hồ sơ theo từng bước
- `height_cm` và `weight_kg` lưu kiểu số để backend validate giá trị hợp lệ
- `full_body_photo_path` chỉ lưu đường dẫn file, ảnh thật được quản lý trong Supabase Storage
- `height_cm` và `weight_kg` nên được kiểm tra lớn hơn 0 ở tầng ứng dụng hoặc migration
- `categories.name` phải unique để tránh trùng danh mục
- `products.name` là bắt buộc nhưng không cần unique trong sprint 2 vì cùng tên có thể xuất hiện ở biến thể khác nhau
- `products.price` phải lớn hơn 0, validate ở tầng ứng dụng hoặc migration
- `products.category_id` phải trỏ đến category tồn tại
- `products.flat_lay_photo_path` là bắt buộc khi tạo sản phẩm mới
- Ảnh flat lay dùng cùng giới hạn upload hiện có: JPEG hoặc PNG, tối đa 5MB

## Ghi chú triển khai

- Hồ sơ có thể được tạo sau khi người dùng cập nhật lần đầu, hoặc tạo sẵn bản ghi rỗng tùy cách triển khai API
- Khi triển khai code sprint 2, cần cập nhật Prisma schema để đồng bộ với ERD này
- Seed danh mục ban đầu nên được quản lý trong `backend/prisma/seed.js`
- Xóa sản phẩm ở sprint 2 có thể là hard delete vì chưa có đơn hàng hoặc giỏ hàng tham chiếu product. Khi bổ sung mua sắm ở sprint sau, cần đánh giá lại soft delete hoặc snapshot product trong order item
- Khi sprint sau thêm bảng mới, cập nhật trực tiếp file này thay vì tạo một file ERD riêng cho từng sprint, để giữ một nguồn thiết kế duy nhất
- Chưa bao gồm các bảng cho phòng thử đồ, giỏ hàng, đơn hàng hay lịch sử thử đồ
