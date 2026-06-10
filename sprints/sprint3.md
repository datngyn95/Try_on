# Sprint 3: Phòng thử đồ ảo

## Mục tiêu Sprint

Xây dựng tính năng cốt lõi của ứng dụng: cho phép khách hàng xem ảnh mình đang mặc sản phẩm ngay khi chọn danh mục, và lướt qua các sản phẩm tiếp theo bằng mũi tên hoặc vuốt. Kết quả thử đồ được tạo ra bởi AI và được cache lại để tái sử dụng.

## Phạm vi Sprint

- Thiết lập bảng `try_on_results` để lưu cache kết quả thử đồ.
- Hoàn thành các chức năng thuộc Epic 3: xem ảnh thử đồ khi chọn danh mục và chuyển sản phẩm bằng mũi tên / vuốt.
- Tập trung vào trải nghiệm của Người mua, đảm bảo tương thích với hồ sơ khách hàng (sprint 1) và kho hàng (sprint 2).

---

## Bảng Tracking User Stories

| ID | User Story | Trạng thái | Tiến độ | Ghi chú |
| --- | --- | --- | --- | --- |
| TS-S3 | Thiết lập kỹ thuật Sprint 3 | 🔲 Chưa bắt đầu | 0% | Schema, ERD, cấu hình AI API |
| US-05 | Xem ảnh TÔI mặc sản phẩm khi chọn danh mục | 🔲 Chưa bắt đầu | 0% | Backend AI + TryOnPage |
| US-06 | Chuyển sản phẩm tiếp theo bằng mũi tên / vuốt | 🔲 Chưa bắt đầu | 0% | Navigation + swipe + auto try-on |

---

## Chi tiết Task theo User Story

### TS-S3: Thiết lập kỹ thuật Sprint 3 — 🔲 Chưa bắt đầu (0%)

| # | Task | Trạng thái | File liên quan | Ghi chú |
| --- | --- | --- | --- | --- |
| S3.1 | Thêm model `TryOnResult` vào Prisma schema | 🔲 Chưa bắt đầu | `backend/prisma/schema.prisma` | Lưu kết quả thử đồ theo cặp (userId, productId) |
| S3.2 | Chạy migration Prisma | 🔲 Chưa bắt đầu | `backend/prisma/migrations/` | Sinh migration file mới |
| S3.3 | Cập nhật ERD | 🔲 Chưa bắt đầu | `design/erd.md` | Bổ sung bảng `try_on_results` |
| S3.4 | Cài đặt Google AI SDK | 🔲 Chưa bắt đầu | `backend/package.json` | `npm install @google/generative-ai` |
| S3.5 | Thêm `GEMINI_API_KEY` vào `.env` | 🔲 Chưa bắt đầu | `backend/.env` | Key lấy từ Google AI Studio (aistudio.google.com) |
| S3.6 | Tạo flow design cho sprint 3 | 🔲 Chưa bắt đầu | `design/flows/sprint3/` | US-05 và US-06 flow diagram |

---

### US-05: Xem ảnh TÔI mặc sản phẩm khi chọn danh mục — 🔲 Chưa bắt đầu (0%)

| # | Task | Trạng thái | File liên quan | Ghi chú |
| --- | --- | --- | --- | --- |
| 05.1 | Tạo route `POST /api/try-on` | 🔲 Chưa bắt đầu | `backend/src/routes/tryOn.js` | Nhận `productId`, trả về URL ảnh thử đồ |
| 05.2 | Validate đầu vào: `productId` hợp lệ, user có ảnh hồ sơ | 🔲 Chưa bắt đầu | `backend/src/routes/tryOn.js` | Trả 400 nếu thiếu ảnh toàn thân trong profile |
| 05.3 | Kiểm tra cache trong bảng `try_on_results` | 🔲 Chưa bắt đầu | `backend/src/routes/tryOn.js` | Nếu đã có kết quả cũ cho cùng (userId, productId), trả ngay URL |
| 05.4 | Lấy signed URL ảnh toàn thân từ Supabase Storage | 🔲 Chưa bắt đầu | `backend/src/routes/tryOn.js`, `backend/src/lib/storage.js` | Dùng `full_body_photo_path` từ `user_profiles` |
| 05.5 | Lấy signed URL ảnh flat lay từ Supabase Storage | 🔲 Chưa bắt đầu | `backend/src/routes/tryOn.js`, `backend/src/lib/storage.js` | Dùng `flat_lay_photo_path` từ `products` |
| 05.6 | Gọi Gemini API để tạo ảnh thử đồ | 🔲 Chưa bắt đầu | `backend/src/lib/gemini.js` | Model `gemini-2.0-flash-exp`, gửi 2 ảnh + prompt, nhận ảnh kết quả |
| 05.7 | Tải ảnh kết quả lên Supabase Storage | 🔲 Chưa bắt đầu | `backend/src/routes/tryOn.js`, `backend/src/lib/storage.js` | Lưu vào bucket riêng, đặt tên theo `userId/productId` |
| 05.8 | Lưu kết quả vào bảng `try_on_results` | 🔲 Chưa bắt đầu | `backend/src/routes/tryOn.js` | Upsert theo (userId, productId) để cache |
| 05.9 | Đăng ký route `/api/try-on` vào `app.js` | 🔲 Chưa bắt đầu | `backend/src/app.js` | Mount router với `requireAuth` middleware |
| 05.10 | Tạo `TryOnPage` component | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Trang chính của phòng thử đồ |
| 05.11 | Hiển thị tab chọn danh mục | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Gọi `GET /api/categories`, render tab bar |
| 05.12 | Load danh sách sản phẩm khi chọn danh mục | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Gọi `GET /api/products?categoryId=...`, set state |
| 05.13 | Tự động gọi try-on khi có sản phẩm đầu tiên | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | `useEffect` theo dõi `currentProductIndex` |
| 05.14 | Hiển thị trạng thái loading khi đang xử lý | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Spinner hoặc skeleton overlay lên vùng ảnh kết quả |
| 05.15 | Hiển thị ảnh kết quả thử đồ | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Render URL ảnh trả về từ API |
| 05.16 | Thông báo lỗi nếu chưa có ảnh hồ sơ | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Banner + link đến `/profile` để cập nhật |
| 05.17 | Thêm route `/try-on` vào `App.jsx` với auth guard | 🔲 Chưa bắt đầu | `frontend/src/App.jsx` | Chỉ user đăng nhập mới truy cập được |
| 05.18 | Thêm link "Thử đồ" vào navigation sau khi đăng nhập | 🔲 Chưa bắt đầu | `frontend/src/App.jsx` | Hiện ở header hoặc menu |

---

### US-06: Chuyển sản phẩm tiếp theo bằng mũi tên / vuốt — 🔲 Chưa bắt đầu (0%)

| # | Task | Trạng thái | File liên quan | Ghi chú |
| --- | --- | --- | --- | --- |
| 06.1 | Thêm nút mũi tên Trái / Phải vào `TryOnPage` | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Đặt hai bên ảnh kết quả |
| 06.2 | Disable nút Trái khi đang ở sản phẩm đầu tiên | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | `currentProductIndex === 0` |
| 06.3 | Disable nút Phải khi đang ở sản phẩm cuối cùng | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | `currentProductIndex === products.length - 1` |
| 06.4 | Cập nhật `currentProductIndex` khi bấm mũi tên | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Trigger `useEffect` gọi try-on tự động |
| 06.5 | Hỗ trợ vuốt (swipe) trên thiết bị cảm ứng | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Xử lý `onTouchStart` / `onTouchEnd`, deltaX > 50px để chuyển |
| 06.6 | Hiển thị tên sản phẩm và giá của sản phẩm hiện tại | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Lấy từ `products[currentProductIndex]` |
| 06.7 | Hiển thị chỉ số vị trí sản phẩm (ví dụ: 2 / 5) | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | `currentProductIndex + 1 / products.length` |
| 06.8 | Reset về sản phẩm đầu tiên khi đổi danh mục | 🔲 Chưa bắt đầu | `frontend/src/components/TryOnPage.jsx` | Set `currentProductIndex = 0` khi `selectedCategory` thay đổi |

---

## Definition of Done

- Tất cả tiêu chí nghiệm thu của story đã hoàn thành.
- Code tuân theo cấu trúc và tech stack của dự án.
- API có validation đầu vào và xử lý lỗi phù hợp.
- Kết quả thử đồ được cache đúng theo cặp (userId, productId).
- Người mua phải có ảnh hồ sơ mới dùng được phòng thử đồ; thông báo lỗi rõ ràng nếu thiếu.
- Không làm hỏng các luồng đăng ký, đăng nhập, hồ sơ và quản trị kho hàng đã hoàn thành ở Sprint 1 và 2.
- `design/erd.md` được cập nhật đồng bộ với schema Prisma.
- Story được trình bày và chấp nhận trong Sprint Review.

### Phạm vi chưa làm ở sprint 3

- Thêm vào giỏ hàng từ màn hình thử đồ
- Xem giỏ hàng và tổng tiền
- Quản lý đơn hàng
