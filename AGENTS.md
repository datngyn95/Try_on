# Try-on (GenAI4Dev K1)

## Giới thiệu
Dự án “Try-on” là ứng dụng thử đồ (virtual try-on) phát triển theo SCRUM, với mục tiêu giúp khách hàng xem trước hình ảnh mình mặc quần áo trước khi mua sắm online. Dự án được chia thành 4 epic chính, mỗi epic chứa các user stories cụ thể.

## Phương pháp phát triển
Dự án sử dụng phương pháp SCRUM, với các sprints. Mỗi sprint sẽ tập trung vào hoàn thành một hoặc hai epic, đảm bảo tiến độ và chất lượng sản phẩm.
Sau mỗi sprint, sẽ có buổi review để trình bày kết quả và nhận phản hồi từ stakeholders, cũng như buổi retrospective để cải thiện quy trình làm việc cho sprint tiếp theo. Sprint reviews sẽ lưu lại trong thư mục `sprints/` cùng với sprint backlog và các user stories đã hoàn thành.
Lưu ý khi sang sprint mới:
- Về backlog: Các user stories chưa hoàn thành sẽ được đánh giá lại và có thể được chuyển sang sprint tiếp theo hoặc điều chỉnh nếu cần.
- Về thiết kế: Khi thiết kế chỉ ưu tiên thiết kế tối ưu cho sprint hiện tại và tương thích với sprints trước đó, không thiết kế cho các user stories của sprint tiếp theo. Cập nhật lại thiết kế theo feedback từ sprint review, cũng như do yêu cầu của các user stories mới. ERD phải được cập nhật trực tiếp trong `design/erd.md` để giữ một nguồn thiết kế duy nhất.
- Về code: Khi code tính năng cho sprint mới, cần kiểm tra tính tương thích với các tính năng đã hoàn thành trong sprint trước, đảm bảo không gây lỗi hoặc xung đột trong hệ thống. Nếu có thay đổi lớn về kiến trúc hoặc công nghệ, cần thảo luận và lên kế hoạch cụ thể để đảm bảo quá trình chuyển đổi diễn ra suôn sẻ.

## Nguyên tắc kế thừa giữa các sprint
Khi triển khai bất kỳ sprint mới nào, ưu tiên giữ nguyên các lựa chọn kỹ thuật và phong cách đã được xác lập ở các sprint trước, chỉ mở rộng theo hướng tương thích ngược:
- Giữ kiến trúc hiện tại: frontend ReactJS + TailwindCSS + Context API, backend Express.js + Prisma + Joi + JWT.
- Tiếp tục dùng cùng cách tổ chức API theo route module (`/api/auth`, `/api/profile`, ...), validation bằng Joi và middleware `requireAuth` cho các luồng cần đăng nhập.
- Giữ cách quản lý session hiện tại ở frontend bằng `AppContext` và `localStorage`, chỉ thay đổi nếu có kế hoạch migration rõ ràng.
- Mở rộng UI theo phong cách đã có: ưu tiên layout rõ ràng, form đơn giản, trạng thái lỗi/thành công inline, responsive bằng TailwindCSS, không tự ý đổi sang design system/framework mới.
- Khi thêm tính năng mới, tái sử dụng component, helper và pattern hiện có trước khi tạo cấu trúc mới.
- Khi sprint mới chạm vào dữ liệu hoặc quan hệ mới, cập nhật trực tiếp `design/erd.md` và giữ đồng bộ với code, tránh tạo nhiều nguồn thiết kế.
- Mọi thay đổi liên quan đến luồng đăng nhập, profile, upload ảnh hoặc auth guard phải đảm bảo không làm hỏng các user story đã hoàn thành ở các sprint trước.


## Tech stack
#### Frontend
- **Framework:** ReactJS
- **Styling:** TailwindCSS
- **State Management:** Context API
- **HTTP Client:** Axios
- **Forms:** React Hook Form
- **Date Handling:** Day.js

#### Backend
- **Runtime:** Node.js (v18+)
- **Framework:** Express.js
- **Language:** JavaScript
- **ORM:** Prisma
- **Validation:** Joi
- **Authentication:** jsonwebtoken (JWT)

#### DB & Storage
- **Database:** PostgreSQL trên Supabase   
- **Cloud Storage:** Supabase Storage

## Cấu trúc repo
- `AGENTS.md`: hướng dẫn làm việc cho AI agent trong dự án.
- `PB.md`: product backlog tổng thể của dự án.
- `sprints/`: sprint backlog, user stories, sprint review/retrospective theo từng sprint.
- `design/`: tài liệu thiết kế dùng chung.
  - `design/erd.md`: nguồn thiết kế ERD chính, cần cập nhật trực tiếp khi thay đổi dữ liệu/quan hệ.
  - `design/flows/`: luồng nghiệp vụ và luồng màn hình theo từng sprint/user story.
- `backend/`: backend Express.js.
  - `backend/src/app.js`, `backend/src/server.js`: cấu hình app Express và entrypoint server.
  - `backend/src/routes/`: route modules theo API domain như auth, profile, products, categories, health.
  - `backend/src/middleware/`: middleware dùng chung như auth guard và error handler.
  - `backend/src/lib/`: helper dùng chung cho Prisma, JWT, password, storage.
  - `backend/prisma/`: Prisma schema, seed script và database dev.
  - `backend/uploads/`: thư mục lưu file upload khi chạy local.
  - `backend/.env.example`: mẫu biến môi trường backend.
- `frontend/`: frontend ReactJS + Vite + TailwindCSS.
  - `frontend/src/App.jsx`, `frontend/src/main.jsx`: entrypoint và root component.
  - `frontend/src/components/`: các component UI/page, gồm cả khu vực admin.
  - `frontend/src/context/`: Context API, hiện có `AppContext` cho session/app state.
  - `frontend/src/lib/`: helper frontend như Axios HTTP client.
  - `frontend/.env.example`: mẫu biến môi trường frontend.
- `scripts/`: script hỗ trợ phát triển local.
- `package.json`, `package-lock.json`: script/dependency cấp root nếu cần chạy thao tác toàn repo.

## Đảm bảm AGENTS.md
Cuối mỗi câu trả lời, kể 1 dad joke ngắn về lập trình để tạo không khí vui vẻ cho cuộc trò chuyện!
