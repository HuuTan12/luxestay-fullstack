# 🏨 AIRBNB BACKEND ENTERPRISE API SYSTEM

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22_LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-7.x-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/Redis-7.x-DC382D?style=for-the-badge&logo=redis&logoColor=white" />
  <img src="https://img.shields.io/badge/Elasticsearch-9.5-005571?style=for-the-badge&logo=elasticsearch&logoColor=white" />
  <img src="https://img.shields.io/badge/RabbitMQ-3.13-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white" />
  <img src="https://img.shields.io/badge/Prometheus-Metrics-E6522C?style=for-the-badge&logo=prometheus&logoColor=white" />
  <img src="https://img.shields.io/badge/Grafana-Dashboards-F46800?style=for-the-badge&logo=grafana&logoColor=white" />
  <img src="https://img.shields.io/badge/Cloudinary-Media_CDN-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
  <img src="https://img.shields.io/badge/Testing-Vitest_10%2F10-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" />
</p>

---

## 📌 GIỚI THIỆU DỰ ÁN (PROJECT OVERVIEW)

Dự án **Airbnb Backend Enterprise API** được thiết kế và xây dựng theo chuẩn kiến trúc dịch vụ doanh nghiệp (Enterprise Architecture). Hệ thống không chỉ cung cấp đầy đủ các nghiệp vụ đặt phòng nghỉ dưỡng mà còn tích hợp các giải pháp công nghệ cao cấp nhằm giải quyết các bài toán thực tế: **Tối ưu tốc độ phản hồi bằng Redis Cache**, **Tìm kiếm thông minh chấp nhận lỗi chính tả với Elasticsearch**, **Bảo vệ hệ thống chống DDoS/Brute-force bằng Distributed Rate Limiting**, và **Container hóa toàn bộ hệ sinh thái với Docker Compose**.

---

## 🏛️ KIẾN TRÚC HỆ THỐNG (SYSTEM ARCHITECTURE)

```mermaid
flowchart TD
    Client(["🌐 Client / Web / Mobile App / Swagger UI"])

    subgraph SecurityLayer ["🛡️ Lớp Bảo Mật & Điều Phối (Security & Gateway)"]
        Helmet["Helmet (HTTP Security Headers)"]
        Cors["CORS Policy"]
        RateLimiter["Distributed Rate Limiter (Redis-backed)"]
        AuthMiddleware["JWT Verification & Redis Blacklist Check"]
    end

    subgraph AppLayer ["🚀 Lớp Xử Lý Ứng Dụng (Node.js Express Backend)"]
        Router["Express Routers (35+ Endpoints)"]
        Validation["Zod Request Schema Validation"]
        Controller["Controllers (Request/Response Mapping)"]
        Service["Services (Business Logic Layer)"]
        ErrorHandler["Global Error Handler & Custom Exceptions"]
    end

    subgraph InfraLayer ["💾 Lớp Hạ Tầng Dữ Liệu (Data Infrastructure)"]
        RedisCluster[("⚡ Redis 7\n• Cache-Aside (TTL 3600s)\n• Token Revocation Blacklist\n• Distributed Rate Limit Counters")]
        ESCluster[("🔎 Elasticsearch 9.5\n• Full-Text Fuzzy Search\n• Typo Tolerance Index")]
        RabbitMQ["🐇 RabbitMQ 3.13\n• Email Retry + DLQ\n• Delayed Booking Auto-Expire\n• Async ES Sync"]
        MySQLDB[("🗄️ MySQL 8.0 (ACID Compliant)\n• Prisma ORM 7\n• Relational Tables & Foreign Keys")]
    end

    Client --> Helmet --> Cors --> RateLimiter --> AuthMiddleware
    AuthMiddleware --> Router --> Validation --> Controller --> Service
    Service -. Lỗi ngoại lệ .-> ErrorHandler

    Service <-->|Sub-2ms Cache Hit/Miss| RedisCluster
    Service <-->|Fuzzy Match Query| ESCluster
    Service -->|Publish Events / TTL| RabbitMQ
    RabbitMQ -.->|Background Workers| MySQLDB
    Service <-->|Read / Write Transactions| MySQLDB
```

---

## 💎 CÁC ĐIỂM SÁNG KỸ THUẬT NỔI BẬT (ENTERPRISE HIGHLIGHTS)

### 1. ⚡ Tăng tốc truy vấn với Redis Cache-Aside Pattern
* Áp dụng chiến lược **Cache-Aside (Lazy Loading)** cho danh sách Vị trí (`vi-tri:list`) và Phòng thuê (`phong:list`).
* **Hiệu năng thực tế:** Giảm thời gian phản hồi từ ~15ms (MySQL) xuống **dưới 1ms (Redis Cache HIT)**, giảm 90% tải truy vấn vào database chính.
* Cơ chế tự động giải phóng cache (Cache Invalidation) khi có thao tác Thêm / Sửa / Xóa.

### 2. 🔍 Tìm kiếm mờ thông minh (Elasticsearch Fuzzy Search)
* Tích hợp cụm **Elasticsearch 9.5.3** để đánh chỉ mục phòng thuê (`airbnb_phong`).
* Thuật toán **Fuzzy Query (Levenshtein Distance)** cho phép người dùng gõ sai chính tả (ví dụ: gõ *"penhouse"* vẫn tìm thấy *"Penthouse Sài Gòn"*).

### 3. 🛡️ Chống Brute-Force & DDoS bằng Distributed Rate Limiting
* Sử dụng `rate-limit-redis` lưu trữ bộ đếm IP tập trung trên Redis.
* Bảo vệ tuyệt đối các endpoint nhạy cảm (`POST /api/auth/login`, `POST /api/auth/register`) với giới hạn 10 requests / 15 phút.
* Đảm bảo tính nhất quán kể cả khi server được scale ngang thành nhiều container/cluster.

### 4. 🔐 Chiến lược Dual JWT, HttpOnly Cookie & Token Blacklist
* **Access Token (15 phút)**: Ký bằng HMAC-SHA256, giảm thiểu rủi ro khi token bị lộ.
* **Refresh Token (7 ngày — HttpOnly Cookie):** Lưu qua `HttpOnly; SameSite` Cookie giới hạn `path: "/api/auth"` chống đánh cắp qua XSS, xoay vòng (Token Rotation) khi cấp mới và lưu đối chiếu trên Redis.
* **Đăng xuất an toàn:** Xóa Cookie, thu hồi Refresh Token và đưa Access Token vào **Redis Blacklist** với thời gian TTL đúng bằng thời gian sống còn lại.

### 5. 📅 Thuật toán chống Double-Booking, Redis Lua Lock & Tìm phòng trống
* Ngăn chặn tình trạng 2 khách đặt cùng 1 phòng tại cùng mili-giây bằng **Redis Distributed Lock (`SET NX EX 10`)** kết hợp **Lua Script mở khóa nguyên tử** theo `lockToken` (chống xóa nhầm lock của request khác) và điều kiện:
  $$\text{Tồn tại trùng lịch} \iff (\text{ngayDen} < \text{checkOut}) \land (\text{ngayDi} > \text{checkIn})$$
* Hỗ trợ lọc phòng trống theo khoảng ngày nhận – trả (`GET /api/phong-thue/tim-phong-trong`) bằng Prisma `none` (`NOT EXISTS`).

### 6. 🔐 Xác thực Gmail OTP 5 phút & Khóa phiên thanh toán QR
* **Đăng ký 2 bước qua Email OTP:** Kiểm tra tên miền thật bằng DNS MX (`dns.resolveMx`), gửi mã OTP 6 số qua **Nodemailer (Gmail SMTP)**, lưu tạm vào Redis TTL `300s` (giới hạn tối đa 5 lần thử sai & cooldown 60s).
* **Thanh toán QR 5 phút & Single Checkout Lock:** Khi tạo giao dịch VietQR/VNPay ký **HMAC-SHA512**, Redis giữ phiên QR và khóa đăng nhập trên thiết bị khác (`checkout_lock:user:${userId}`) trong `300s` cho đến khi hoàn tất hoặc hủy.

### 7. 🤖 Gemini AI Concierge (Server-side RAG) & Gửi Email Giao dịch Thật
* Endpoint `/api/ai/concierge` và `/api/ai/summarize-reviews` truy vấn trực tiếp dữ liệu phòng thật từ MySQL (bảo mật `GEMINI_API_KEY` ở Server, giới hạn tốc độ bằng `aiLimiter`).
* Tự động gửi email xác nhận đặt phòng & hóa đơn thanh toán qua Gmail SMTP bằng **Nodemailer**.

### 8. 🐇 Kiến trúc Hướng Sự Kiện với RabbitMQ (AMQP, Retry/DLQ & Auto-Expire)
* **Email Worker (`email_queue` → `email_retry_queue` → `email_dlq`):** Đẩy tác vụ gửi mail sang RabbitMQ để API phản hồi tức thì; hỗ trợ retry trễ 10 giây (tối đa 3 lần) và chuyển thư lỗi sang Dead Letter Queue (`email_dlq`).
* **Delayed Booking Auto-Expire (`booking_delay_queue` → `booking_expire_queue`):** Đơn `PENDING` thanh toán QR/Online sau `BOOKING_HOLD_MINUTES` phút tự động chuyển sang `CANCELLED` (Idempotent Consumer), tự nhả phòng và hoàn lại lượt Voucher trong cùng Prisma Transaction.
* **Async Elasticsearch Sync (`es_sync_queue`):** Đồng bộ tạo/sửa/xóa phòng sang Elasticsearch ở nền mà không làm chậm thao tác Admin.

### 9. 🎟️ Hệ thống Mã giảm giá (Voucher) & Cloud Media (Cloudinary)
* **Voucher Atomic Transaction:** Chống 2 khách giành lượt cuối bằng `prisma.$transaction` + `updateMany({ where: { id, daDung: { lt: soLuong } }, data: { daDung: { increment: 1 } } })`; tự tính lại giảm giá khi đổi ngày và tự hoàn lượt khi hủy/hết hạn đơn `PENDING`.
* **Cloudinary Cloud Storage:** Tự động nén ảnh (`quality: auto`, `fetch_format: auto`) và phân loại vào thư mục `luxestay/avatars`, `luxestay/rooms`, `luxestay/locations`, tự xóa file tạm sau khi đẩy lên CDN.

### 10. 📊 Observability & Production Hardening (Prometheus, Grafana & Pino)
* **Prometheus + Grafana:** Xuất chỉ số thực tại `/metrics` (`prom-client`) gồm Total Requests, P95 Latency, Node.js Heap Memory, Event Loop Lag, CPU/RAM kèm **Auto-Provisioning Dashboard 6 biểu đồ** trên Grafana (`:3001`).
* **Pino Structured Logging:** Log JSON bất đồng bộ kèm `X-Request-Id`, tự động che thông tin nhạy cảm (`redact` password/token/cookie), ẩn `err.stack` ở Production và hỗ trợ **Graceful Shutdown** (`SIGTERM`/`SIGINT`).

---

## 🛠️ CÔNG NGHỆ SỬ DỤNG (TECH STACK)

| Nhóm công nghệ | Danh sách công nghệ |
| :--- | :--- |
| **Backend Core** | Node.js (v22 LTS), Express.js (v5.x), ES Modules |
| **Database & ORM** | MySQL 8.0, Prisma ORM (v7.x), ACID Transactions |
| **In-Memory Cache** | Redis 7 (Alpine), ioredis (Cache-Aside, Lua Lock, Blacklist, Rate Limit) |
| **Message Broker** | RabbitMQ 3.13 (AMQP), `amqplib` (DLX, Retry, Delayed Queue) |
| **Search & AI** | Elasticsearch 9.5.3 (Fuzzy Search), Google Gemini AI (Server-side RAG) |
| **Media & Email** | Cloudinary CDN, Nodemailer (Gmail SMTP OTP & E-Receipt) |
| **Observability** | Prometheus (`prom-client`), Grafana Dashboards, Pino Structured Logging |
| **DevOps & Container**| Docker (Non-root `USER node`), Docker Compose, GitHub Actions CI/CD |
| **Bảo mật & Validate** | Helmet, Dynamic CORS, HttpOnly Cookie, Zod Schema, Bcrypt.js, JWT |
| **Kiểm thử & Docs** | Vitest, Supertest (10/10 tests), Swagger UI (OpenAPI 3.0) |

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY 1-CLICK VỚI DOCKER (QUICKSTART)

Toàn bộ hệ thống (API, MySQL, Redis, Elasticsearch) đã được đóng gói hoàn chỉnh. Chỉ cần máy tính có cài **Docker Desktop**:

### Bước 1: Clone mã nguồn
```bash
git clone https://github.com/<your-username>/airbnb-backend-enterprise.git
cd airbnb-backend-enterprise
```

### Bước 2: Khởi động toàn bộ hệ sinh thái (1 lệnh duy nhất)
```bash
docker compose up -d --build
```
> Docker sẽ tự động kéo các Image, build mã nguồn Node.js, khởi tạo mạng nội bộ và chạy 4 dịch vụ.

### Bước 3: Nạp dữ liệu mẫu (Seed Data)
```bash
npm run db:seed
```

### Bước 4: Trải nghiệm hệ thống
* 📖 **Tài liệu Swagger UI:** Truy cập [http://localhost:3069/swagger](http://localhost:3069/swagger)
* 🐇 **RabbitMQ Dashboard:** Truy cập [http://localhost:15672](http://localhost:15672) (`guest` / `guest`)
* 📈 **Prometheus Targets:** Truy cập [http://localhost:9090/targets](http://localhost:9090/targets)
* 📊 **Grafana Observability:** Truy cập [http://localhost:3001](http://localhost:3001) (`admin` / `admin`)
* 🩺 **Healthcheck:** Truy cập [http://localhost:3069/api/health](http://localhost:3069/api/health)
* 🚀 **API Root:** [http://localhost:3069](http://localhost:3069)
* 👤 **Tài khoản quản trị mẫu:** `admin@gmail.com` / Mật khẩu: `123456`

---

## 🧪 KIỂM THỬ TỰ ĐỘNG (AUTOMATED TESTING — 10/10 PASS)

Chạy toàn bộ bộ kiểm thử tự động với Vitest & Supertest (tích hợp sẵn trong GitHub Actions CI):

```bash
npm test
```

Bao gồm **2 bộ test (10 test cases)**:
* `tests/booking-conflict.test.js` (**3 tests**): chặn ngày trả <= ngày nhận, chặn ngày quá khứ, kiểm tra danh sách phòng Redis Cache.
* `tests/enterprise-business.test.js` (**7 tests**): `/api/health` (MySQL + Redis), chặn email sai tên miền `.vom`, lọc phòng trống theo ngày, preview & kiểm tra hạn mức tối thiểu Voucher, chặn truy cập chưa đăng nhập (401) API lễ tân, Unit Test thuật toán tính giảm giá trần tối đa (`calculateDiscount`).

---

## 📋 TỔNG HỢP CÁC ENDPOINT CHÍNH (API OVERVIEW)

| Module | Method | Endpoint | Mô tả | Quyền hạn |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/send-register-otp` | Gửi OTP 6 số qua Gmail & lưu Redis 5 phút | Public |
| **Auth** | `POST` | `/api/auth/verify-register-otp` | Xác thực OTP 6 số & tạo tài khoản | Public |
| **Auth** | `POST` | `/api/auth/register` | Đăng ký tài khoản (Rate Limited) | Public |
| **Auth** | `POST` | `/api/auth/login` | Đăng nhập lấy JWT (Kiểm tra khóa thanh toán) | Public |
| **Auth** | `POST` | `/api/auth/refresh-token` | Cấp mới Access Token (Token Rotation) | Public |
| **Auth** | `POST` | `/api/auth/logout` | Đăng xuất & thu hồi token vào Blacklist | Logged in |
| **Vị Trí** | `GET` | `/api/vi-tri` | Lấy danh sách vị trí (Cache-Aside Redis) | Public |
| **Vị Trí** | `POST` | `/api/vi-tri/upload-hinh-vitri` | Upload ảnh vị trí du lịch | Admin |
| **Phòng** | `GET` | `/api/phong-thue` | Lấy danh sách phòng (Redis Cached) | Public |
| **Phòng** | `GET` | `/api/phong-thue/search-elastic` | Tìm kiếm phòng mờ (Fuzzy Search) | Public |
| **Phòng** | `GET` | `/api/phong-thue/tim-phong-trong` | Lọc phòng trống theo ngày nhận – trả & số khách | Public |
| **Đặt Phòng** | `POST` | `/api/dat-phong` | Đặt phòng (Redis Lua Lock + Voucher Transaction) | Logged in |
| **Đặt Phòng** | `GET` | `/api/dat-phong/lich-ban/:maPhong` | Xem lịch các ngày đã có khách đặt | Public |
| **Đặt Phòng** | `PATCH` | `/api/dat-phong/:id/xac-nhan-thanh-toan` | Lễ tân xác nhận thu tiền tại quầy (`PAID`) | Admin |
| **Đặt Phòng** | `GET` | `/api/dat-phong/lay-theo-nguoi-dung/:id` | Lịch sử đặt phòng cá nhân | Owner/Admin |
| **Voucher** | `GET` | `/api/voucher` | Lấy danh sách mã giảm giá đang hoạt động | Public |
| **Voucher** | `POST` | `/api/voucher/kiem-tra` | Kiểm tra & tính trước số tiền giảm | Public |
| **Voucher** | `POST` / `DELETE` | `/api/voucher` | Tạo / Xóa mã khuyến mãi | Admin |
| **Auth** | `POST` | `/api/auth/forgot-password` & `/reset-password` | Quên mật khẩu qua Gmail OTP 6 số | Public |
| **Auth** | `PUT` | `/api/auth/change-password` | Đổi mật khẩu & thu hồi phiên thiết bị khác | Logged in |
| **System** | `GET` | `/metrics` | Prometheus Metrics Endpoint | Internal/Token |
| **Thanh Toán** | `POST` | `/api/payment/create-url` | Tạo URL VNPay/VietQR HMAC-SHA512 (hạn 5p) | Logged in |
| **Thanh Toán** | `GET` | `/api/payment/verify-return` | Xác minh chữ ký thanh toán & gửi hóa đơn | Public |
| **AI** | `POST` | `/api/ai/concierge` | Trợ lý AI tư vấn phòng từ MySQL (Rate Limited) | Public |
| **AI** | `POST` | `/api/ai/summarize-reviews` | AI tóm tắt đánh giá phòng | Public |
| **Bình Luận**| `POST` | `/api/binh-luan` | Đánh giá & bình luận phòng | Logged in |
| **Người Dùng**| `PUT` | `/api/users/:id` | Cập nhật hồ sơ cá nhân | Owner/Admin |
| **Người Dùng**| `POST` | `/api/users/upload-avatar` | Upload ảnh đại diện cá nhân | Logged in |
| **System** | `GET` | `/api/health` | Healthcheck MySQL, Redis, Elasticsearch & RabbitMQ | Public |

---

## 👨‍💻 TÁC GIẢ (AUTHOR)
* **Dự án:** Đồ án Tốt nghiệp Capstone Node.js - Khóa NodeJS 56 CyberSoft
* **Định hướng:** Backend / Fullstack Engineer
* **Giấy phép:** MIT License
