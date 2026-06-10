# US-05 - Try-on View Flow

Flow này mô tả luồng Người mua chọn danh mục và xem ảnh mình đang mặc sản phẩm đầu tiên trong Sprint 3. Kết quả thử đồ được tạo ra bởi Gemini AI và cache lại trong bảng `try_on_results`.

## Phạm vi

- Người mua vào trang phòng thử đồ `/try-on`
- Hệ thống tải danh mục và chọn tự động tab đầu tiên
- Hệ thống tải sản phẩm và tự động gọi try-on cho sản phẩm đầu tiên
- Backend kiểm tra cache, nếu chưa có thì gọi Gemini API
- Frontend hiển thị ảnh kết quả hoặc thông báo lỗi nếu thiếu ảnh hồ sơ

## Flow Diagram

```mermaid
flowchart TD
  A[Người mua vào /try-on] --> B{Đã đăng nhập?}
  B -- Không --> C[Chuyển hướng đến /login]
  B -- Có --> D[GET /api/profile]
  D --> E{Có full_body_photo_path?}
  E -- Không --> F[Hiển thị banner lỗi\n'Bạn chưa có ảnh hồ sơ'\n+ link đến /profile]
  E -- Có --> G[GET /api/categories]
  G --> H{API thành công?}
  H -- Không --> I[Hiển thị lỗi tải danh mục]
  H -- Có --> J[Render tab bar danh mục\nChọn tab đầu tiên mặc định]
  J --> K[GET /api/products?categoryId=...]
  K --> L{Có sản phẩm?}
  L -- Không --> M[Hiển thị 'Danh mục chưa có sản phẩm']
  L -- Có --> N[Hiển thị sản phẩm đầu tiên\ntên + giá + chỉ số 1/n]
  N --> O[Tự động gọi POST /api/try-on\nvới productId đầu tiên]

  O --> P[requireAuth: kiểm tra JWT]
  P --> Q[Validate productId tồn tại trong DB]
  Q --> R{Product hợp lệ?}
  R -- Không --> S[Trả 404 Not Found]
  R -- Có --> T[Lấy user profile\nkiểm tra full_body_photo_path]
  T --> U{Có ảnh hồ sơ?}
  U -- Không --> V[Trả 400 Bad Request\n'Thiếu ảnh toàn thân']
  U -- Có --> W{Cache tồn tại trong\ntry_on_results?}
  W -- Có --> X[Trả về result_image_url\ncached trong Storage]
  W -- Không --> Y[Download ảnh toàn thân\ntừ Supabase Storage]
  Y --> Z[Download ảnh flat lay\ntừ Supabase Storage]
  Z --> AA[Gọi Gemini API\ngemini-2.0-flash-exp\ngửi 2 ảnh + prompt try-on]
  AA --> AB{Gemini phản hồi\nthành công?}
  AB -- Không --> AC[Trả 502 Bad Gateway\n'AI không phản hồi']
  AB -- Có --> AD[Tải ảnh kết quả\nlên Supabase Storage\nbucket try-on-results]
  AD --> AE[Upsert vào try_on_results\ntheo userId + productId]
  AE --> X

  X --> AF[Frontend nhận result_image_url]
  AF --> AG[Hiển thị ảnh thử đồ\ntrên TryOnPage]
```

## API và dữ liệu liên quan

- `GET /api/profile`: kiểm tra user có `full_body_photo_path` chưa.
- `GET /api/categories`: lấy danh sách tab danh mục.
- `GET /api/products?categoryId=...`: lấy sản phẩm theo danh mục đã chọn.
- `POST /api/try-on`: nhận `productId`, trả về `resultImageUrl`. Yêu cầu `requireAuth`.
- Bảng chính: `try_on_results` (cache), `user_profiles` (lấy ảnh người dùng), `products` (lấy ảnh flat lay).
- Supabase Storage: bucket `profiles` (ảnh toàn thân), bucket `products` (flat lay), bucket `try-on-results` (kết quả).

## Gemini API

- SDK: `@google/generative-ai`
- Model: `gemini-2.0-flash-exp`
- Input: ảnh toàn thân người dùng (inline base64) + ảnh flat lay sản phẩm (inline base64) + text prompt
- Prompt mẫu: *"You are a virtual try-on assistant. Generate a photo-realistic image of the person in the first image wearing the clothing item shown in the second image. Keep the person's face, body, and pose natural."*
- Output: ảnh kết quả dạng base64, backend decode và upload lên Supabase Storage

## Validation

- `productId` là bắt buộc trong body request.
- `productId` phải tồn tại trong bảng `products`.
- `user_profiles.full_body_photo_path` phải không rỗng — trả 400 nếu thiếu.
- Cache key là cặp `(userId, productId)` — unique constraint trong `try_on_results`.
- Kết quả Gemini phải chứa dữ liệu ảnh hợp lệ trước khi upload; trả 502 nếu Gemini thất bại.
