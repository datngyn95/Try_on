# ERD Database - Try-on

Tài liệu này mô tả ERD hiện hành cho dự án Try-on. Ở sprint 3, ERD được mở rộng từ nền tảng quản lý kho hàng của sprint 2 để bổ sung bảng cache kết quả thử đồ phục vụ phòng thử đồ ảo.

## Phạm vi hiện tại

- Đăng ký tài khoản bằng email và mật khẩu
- Đăng nhập để lấy JWT
- Cập nhật hồ sơ khách hàng phục vụ tính năng thử đồ
- Phân quyền cơ bản giữa Customer và Admin
- Quản lý danh mục sản phẩm
- Quản lý sản phẩm với ảnh flat lay
- Cache kết quả thử đồ ảo do Gemini AI tạo ra

## ERD

```mermaid
erDiagram
  users ||--o| user_profiles : has
  users ||--o{ try_on_results : generates
  categories ||--o{ products : contains
  products ||--o{ try_on_results : featured_in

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

  try_on_results {
    string id PK
    string user_id FK
    string product_id FK
    string result_image_path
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

## Mô tả bảng (bổ sung sprint 3)

### `try_on_results`

Lưu cache kết quả thử đồ do Gemini AI tạo ra, tránh gọi lại API khi cùng một người dùng xem lại cùng một sản phẩm.

- `id`: khóa chính, sinh tự động bằng `cuid()`
- `user_id`: khóa ngoại trỏ về `users.id`
- `product_id`: khóa ngoại trỏ về `products.id`
- `result_image_path`: đường dẫn ảnh kết quả thử đồ lưu trong Supabase Storage
- `created_at`, `updated_at`: mốc thời gian tạo và cập nhật

## Quan hệ

- Một `user` có tối đa một `user_profile`
- `user_profiles.user_id` vừa là PK vừa là FK, bảo đảm quan hệ 1-1
- Xóa `user` sẽ xóa luôn `user_profile` liên quan theo `ON DELETE CASCADE`
- Một `category` có nhiều `product`
- Mỗi `product` bắt buộc thuộc một `category`
- Không nên xóa `category` khi còn `product` liên quan. API quản trị cần từ chối thao tác này hoặc yêu cầu Admin xử lý product trước
- Một `user` có nhiều `try_on_result` (mỗi sản phẩm đã thử là một bản ghi)
- Một `product` có nhiều `try_on_result` (nhiều người dùng có thể thử cùng sản phẩm)
- Cặp `(user_id, product_id)` trong `try_on_results` phải unique — đây là key cache

## Ràng buộc chính

- `users.email` phải unique để tránh đăng ký trùng tài khoản
- `users.role` mặc định là `CUSTOMER`; chỉ tài khoản `ADMIN` được truy cập API quản trị danh mục và sản phẩm
- Bật RLS cho các bảng trong schema `public` và không cấp policy Data API cho `users`, vì bảng này chứa `password_hash` và chỉ được backend truy cập
- `user_profiles.full_body_photo_path` là trường nullable để hỗ trợ người dùng cập nhật hồ sơ theo từng bước
- `height_cm` và `weight_kg` lưu kiểu số để backend validate giá trị hợp lệ
- `full_body_photo_path` chỉ lưu đường dẫn file, ảnh thật được quản lý trong Supabase Storage
- `height_cm` và `weight_kg` nên được kiểm tra lớn hơn 0 ở tầng ứng dụng hoặc migration
- `categories.name` phải unique để tránh trùng danh mục
- `products.name` là bắt buộc nhưng không cần unique vì cùng tên có thể xuất hiện ở biến thể khác nhau
- `products.price` phải lớn hơn 0, validate ở tầng ứng dụng hoặc migration
- `products.category_id` phải trỏ đến category tồn tại
- `products.flat_lay_photo_path` là bắt buộc khi tạo sản phẩm mới
- Ảnh flat lay dùng cùng giới hạn upload hiện có: JPEG hoặc PNG, tối đa 5MB
- `try_on_results.(user_id, product_id)` phải unique — dùng `@@unique` trong Prisma để đảm bảo upsert đúng
- `try_on_results.result_image_path` chỉ lưu đường dẫn, ảnh thật lưu trong Supabase Storage (bucket riêng)
- Xóa `user` hoặc `product` sẽ xóa luôn `try_on_results` liên quan theo `ON DELETE CASCADE`

## Ghi chú triển khai

- Hồ sơ có thể được tạo sau khi người dùng cập nhật lần đầu, hoặc tạo sẵn bản ghi rỗng tùy cách triển khai API
- Seed danh mục ban đầu nên được quản lý trong `backend/prisma/seed.js`
- Xóa sản phẩm có thể là hard delete vì chưa có đơn hàng tham chiếu. Khi bổ sung mua sắm ở sprint 4, cần đánh giá lại soft delete hoặc snapshot product trong order item
- Khi sprint sau thêm bảng mới, cập nhật trực tiếp file này thay vì tạo một file ERD riêng cho từng sprint, để giữ một nguồn thiết kế duy nhất
- `try_on_results` dùng upsert theo `(user_id, product_id)` — nếu người dùng thử lại sản phẩm cũ thì ghi đè kết quả cũ
- Gemini AI được gọi từ backend qua `@google/generative-ai` SDK; `GEMINI_API_KEY` lấy từ Google AI Studio và lưu trong `backend/.env`
- Chưa bao gồm các bảng cho giỏ hàng và đơn hàng
