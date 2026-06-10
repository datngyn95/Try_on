# US-06 - Product Navigation Flow

Flow này mô tả luồng Người mua chuyển sản phẩm bằng mũi tên hoặc vuốt trong phòng thử đồ. Khi đổi sản phẩm, hệ thống tự động gọi lại try-on cho sản phẩm mới — tái sử dụng flow backend của US-05.

## Phạm vi

- Người mua bấm mũi tên trái / phải để chuyển sản phẩm trong cùng danh mục
- Người mua vuốt (swipe) trái / phải trên thiết bị cảm ứng
- Người mua đổi tab danh mục → danh sách sản phẩm reset về đầu
- Mỗi lần đổi sản phẩm đều tự động trigger POST /api/try-on cho sản phẩm mới

## Flow Diagram

```mermaid
flowchart TD
  A[Người mua đang xem TryOnPage\nĐã có ảnh thử đồ hiện tại] --> B{Hành động của người mua}

  B -- Bấm mũi tên Phải\nhoặc Vuốt trái --> C{currentProductIndex\n< products.length - 1?}
  C -- Không --> D[Nút Phải đã disabled\nBỏ qua]
  C -- Có --> E[currentProductIndex += 1]

  B -- Bấm mũi tên Trái\nhoặc Vuốt phải --> F{currentProductIndex > 0?}
  F -- Không --> G[Nút Trái đã disabled\nBỏ qua]
  F -- Có --> H[currentProductIndex -= 1]

  B -- Đổi tab danh mục --> I[selectedCategory = tab mới\ncurrentProductIndex = 0]
  I --> J[GET /api/products?categoryId=...\ndanh mục mới]
  J --> K{Có sản phẩm?}
  K -- Không --> L[Hiển thị 'Danh mục chưa có sản phẩm'\nKhông gọi try-on]
  K -- Có --> E

  E --> M[Cập nhật UI\ntên + giá + chỉ số vị trí]
  H --> M

  M --> N[Cập nhật trạng thái nút\nDisable Trái nếu index = 0\nDisable Phải nếu index = cuối]
  N --> O[Hiển thị loading spinner\ntrên vùng ảnh kết quả]
  O --> P[POST /api/try-on\nvới productId mới]

  P --> Q{Cache tồn tại\ntrong try_on_results?}
  Q -- Có --> R[Trả về cached result_image_url\nTức thì, không gọi Gemini]
  Q -- Không --> S[Gọi Gemini API\nDownload ảnh → Gemini → Upload → Upsert cache]
  S --> R

  R --> T[Ẩn loading spinner\nHiển thị ảnh kết quả mới]
```

## Xử lý Swipe (Touch Events)

```mermaid
flowchart LR
  A[onTouchStart] --> B[Ghi lại touchStartX]
  C[onTouchEnd] --> D[Tính deltaX =\ntouchEndX - touchStartX]
  D --> E{deltaX < -50?}
  E -- Có --> F[Vuốt trái → Next product]
  E -- Không --> G{deltaX > 50?}
  G -- Có --> H[Vuốt phải → Prev product]
  G -- Không --> I[Vuốt quá ngắn → Bỏ qua]
```

## API và dữ liệu liên quan

- `GET /api/products?categoryId=...`: gọi lại khi đổi tab danh mục.
- `POST /api/try-on`: gọi mỗi khi `currentProductIndex` thay đổi — tái sử dụng hoàn toàn flow của US-05.
- State frontend: `currentProductIndex`, `products[]`, `selectedCategory`, `tryOnImageUrl`, `isLoading`.

## Validation

- Chỉ trigger gọi try-on khi `currentProductIndex` thực sự thay đổi (tránh double-call).
- Nếu đang loading (request đang chờ phản hồi) mà người dùng bấm thêm, cancel request cũ và gửi request mới theo sản phẩm mới nhất, hoặc disable nút trong khi đang loading.
- Swipe threshold: `|deltaX| > 50px` để tránh nhầm với scroll dọc.
- Khi danh mục không có sản phẩm, ẩn toàn bộ khu vực điều hướng (mũi tên, chỉ số, ảnh try-on).
