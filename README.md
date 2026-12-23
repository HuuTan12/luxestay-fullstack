# 🏨 LuxeStay — Enterprise Hospitality Booking & AI Concierge Platform

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22_LTS-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma-7.x-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/Redis-7.x-DC382D?style=for-the-badge&logo=redis&logoColor=white" />
  <img src="https://img.shields.io/badge/RabbitMQ-3.13-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white" />
  <img src="https://img.shields.io/badge/Elasticsearch-9.5-005571?style=for-the-badge&logo=elasticsearch&logoColor=white" />
  <img src="https://img.shields.io/badge/Prometheus_%26_Grafana-Observability-F46800?style=for-the-badge&logo=grafana&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
  <img src="https://img.shields.io/badge/Testing-Vitest_10%2F10-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" />
</p>

> Nền tảng đặt phòng nghỉ dưỡng Fullstack thiết kế theo chuẩn kiến trúc doanh nghiệp (**Event-Driven, Distributed Concurrency Control, Production Security & Full Observability**).

### 🌐 Live Deployment & Demo

| Thành phần | Đường dẫn | Nền tảng |
| :--- | :--- | :--- |
| **Live Web App (Frontend)** | https://luxestay-hospitality.vercel.app | Vercel |
| **Backend API Healthcheck** | https://luxestay-fullstack.onrender.com/api/health | Render (Docker) |
| **Interactive API Docs (Swagger)** | https://luxestay-fullstack.onrender.com/swagger | Render (OpenAPI 3.0) |

> *Lưu ý khi trải nghiệm bản Live: Backend sử dụng gói Free của Render nên có thể mất ~20–40 giây để khởi động lại ở request đầu tiên sau 15 phút không hoạt động.*

---

## 📂 CẤU TRÚC MONOREPO (REPOSITORY STRUCTURE)

```text
luxestay-fullstack/
├── .github/workflows/ci.yml   # GitHub Actions CI: Backend Tests + Docker Build + Frontend Build
├── backend/                   # Node.js 22 + Express 5 + Prisma 7 + Redis + RabbitMQ + Elasticsearch + Prometheus/Grafana
│   ├── src/                   # Layered Architecture (router -> validations -> controller -> service + common)
│   ├── monitoring/            # Prometheus scrape config & Grafana Auto-Provisioning 6-panel Dashboard
│   ├── prisma/                # MySQL 8 schema & seed script
│   ├── tests/                 # 10/10 Automated Integration & Unit Tests (Vitest + Supertest)
│   ├── Dockerfile             # Production Alpine image (npm ci --omit=dev, non-root USER node)
│   └── docker-compose.yml     # 6 services: MySQL, Redis, Elasticsearch, RabbitMQ, Prometheus, Grafana
└── frontend/                  # React 19 + Vite 8 + Redux Toolkit + Bootstrap 5 + Zod
    ├── src/                   # Pages, Domain Components (Home, Admin, Header...), Services, Context
    └── vercel.json            # SPA rewrite rules cho Vercel Production
```

---

## 🏛️ KIẾN TRÚC HỆ THỐNG (SYSTEM ARCHITECTURE)

```mermaid
flowchart TD
    User(["🌐 Browser / Mobile (React 19 + Vite 8)"])

    subgraph Security ["🛡️ Security & API Gateway"]
        Helmet["Helmet + Dynamic CORS + X-Request-Id"]
        RateLimit["Redis Distributed Rate Limiters"]
        Auth["Dual JWT + HttpOnly Cookie + Redis Blacklist"]
    end

    subgraph Backend ["🚀 Node.js 22 / Express 5 Enterprise API"]
        API["REST API (40+ Endpoints) + Zod Validation"]
        Pino["Pino Structured JSON Logger (redact PII)"]
        Prom["/metrics (prom-client)"]
        AI["Server-side Gemini AI RAG"]
    end

    subgraph Infra ["💾 Distributed Infrastructure (Docker Compose)"]
        MySQL[("🗄️ MySQL 8 + Prisma 7\nACID Transactions")]
        Redis[("⚡ Redis 7\nCache-Aside · Lua Lock · OTP · Checkout Lock")]
        ES[("🔎 Elasticsearch 9.5\nFuzzy Search")]
        RMQ["🐇 RabbitMQ 3.13\nEmail Retry/DLQ · Delayed Auto-Expire · ES Sync"]
        Cloud["☁️ Cloudinary CDN\nAuto-compress Media"]
        Obs["📊 Prometheus + Grafana\nP95 Latency · RPS · Heap · Event Loop"]
    end

    User <-->|HttpOnly Cookie + Bearer JWT| Helmet --> RateLimit --> Auth --> API
    API --> Pino
    Prom --> Obs
    API <--> AI
    API <--> MySQL
    API <--> Redis
    API <--> ES
    API --> RMQ
    RMQ -.->|Background Workers| MySQL
    API --> Cloud
```

---

## 💎 ĐIỂM NỔI BẬT KỸ THUẬT (KEY ENGINEERING HIGHLIGHTS)

### 🔐 1. Concurrency Control & Tính toàn vẹn dữ liệu
- **Chống Double-Booking bằng Redis Distributed Lock + Lua Script:** Sử dụng `SET NX EX 10` kèm `lockToken` (`crypto.randomUUID()`) và **Lua Script mở khóa nguyên tử** (chống xóa nhầm lock của request khác nếu quá hạn), kết hợp kiểm tra giao thoa khoảng ngày.
- **Voucher Atomic Transaction:** Chống 2 khách giành lượt cuối cùng của mã khuyến mãi (`WELCOME10`, `LUXE20`, `VIP50`) bằng `prisma.$transaction` + `updateMany({ where: { id, daDung: { lt: soLuong } }, data: { daDung: { increment: 1 } } })`. Tự động tính lại giảm giá khi đổi ngày và hoàn trả lượt dùng khi hủy hoặc quá hạn đơn `PENDING`.
- **Single Checkout Lock (5 phút):** Khi mở phiên thanh toán QR (ký `HMAC-SHA512`), Redis giữ khóa phiên trong `300s` và chặn đăng nhập đồng thời trên thiết bị khác.

### 🐇 2. Event-Driven Architecture với RabbitMQ (6 Queues + Graceful Fallback)
- **Email Worker (`email_queue` → `email_retry_queue` → `email_dlq`):** Gửi email xác nhận/hóa đơn/hủy phòng bất đồng bộ qua Gmail SMTP, tự retry trễ 10 giây (tối đa 3 lần) và lưu thư lỗi vào Dead Letter Queue.
- **Delayed Booking Auto-Expire (`booking_delay_queue` → `booking_expire_queue`):** Tự động hủy đơn `PENDING` quá hạn thanh toán (Idempotent Consumer), nhả lịch phòng và hoàn lượt Voucher.
- **Async Elasticsearch Sync (`es_sync_queue`):** Đồng bộ chỉ mục tìm kiếm ở nền; tự động fallback khi broker ngoại tuyến.

### 🛡️ 3. Bảo mật & Xác thực chuẩn Production
- **Dual JWT + HttpOnly Cookie:** `refreshToken` lưu trong `HttpOnly; SameSite` Cookie (`path: "/api/auth"`) chống XSS; Frontend cài đặt **Silent Refresh Token Queue** (`failedQueue` trong `api.js`) tránh gọi trùng khi nhiều request đồng thời nhận `401`.
- **Gmail OTP 2 bước (Đăng ký & Quên mật khẩu):** Kiểm tra tên miền thật qua `dns.resolveMx`, chặn tên miền gõ nhầm (`.vom`, `.con`), OTP 6 số lưu Redis 5 phút, cooldown gửi lại 60 giây, khóa sau 5 lần nhập sai.
- **Production Hardening:** Ẩn `err.stack` khi `NODE_ENV=production`, fail-fast kiểm tra JWT Secret, Dynamic `CORS_ORIGINS`, Global/Auth/AI Rate Limiting trên Redis, Graceful Shutdown (`SIGTERM`/`SIGINT`), non-root Docker `USER node`.

### 📊 4. Observability, AI & Nghiệp vụ Thực tế
- **Prometheus + Grafana:** Xuất metrics tại `/metrics` kèm **Auto-Provisioning Dashboard 6 biểu đồ** (Total Requests, P95 Latency, Heap RAM, Event Loop Lag, RPS by Route, CPU/RAM) và **Pino Structured JSON Logger** (`X-Request-Id` + `redact`).
- **Nghiệp vụ khách sạn đầy đủ:** Lọc phòng trống theo ngày Nhận–Trả (`NOT EXISTS`), Lịch ngày kín, Chính sách hủy trước 24h, Đánh giá chỉ dành cho khách đã đặt phòng, **Hóa đơn điện tử PDF A4 (E-Receipt)** chống XSS, **Cloudinary CDN** nén ảnh tự động, **Admin Dashboard** (Biểu đồ doanh thu 6 tháng, Donut tỷ lệ đơn, Top 3 phòng, Lễ tân xác nhận thu tiền tại quầy, Quản lý Voucher), **Server-side Gemini AI Concierge** & Elasticsearch Fuzzy + Voice Search.

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY LOCAL (QUICKSTART)

### 1. Khởi động hạ tầng Docker (MySQL, Redis, Elasticsearch, RabbitMQ, Prometheus, Grafana)
```bash
cd backend
cp .env.example .env
# Điền thông tin SMTP / Gemini / Cloudinary trong backend/.env
docker compose up -d mysql redis elasticsearch rabbitmq prometheus grafana
```

### 2. Khởi chạy Backend API
```bash
cd backend
npm install
npm run db:push
npm run db:generate
npm run db:seed
npm run dev
```

### 3. Khởi chạy Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

### 4. Đường dẫn truy cập
| Dịch vụ | URL Local | Ghi chú |
| :--- | :--- | :--- |
| **LuxeStay Web App** | `http://localhost:5173` | React 19 + Vite 8 |
| **Swagger API Docs** | `http://localhost:3069/swagger` | OpenAPI Docs |
| **Healthcheck** | `http://localhost:3069/api/health` | MySQL, Redis, ES, RabbitMQ |
| **RabbitMQ Dashboard** | `http://localhost:15672` | `guest` / `guest` |
| **Prometheus Targets** | `http://localhost:9090/targets` | Scrape `luxestay-api` |
| **Grafana Dashboard** | `http://localhost:3001` | `admin` / `admin` |

- **Tài khoản Admin mẫu:** `admin@gmail.com` / `123456`

---

## 🧪 KIỂM THỬ TỰ ĐỘNG & CI (10/10 PASS)

```bash
# Backend: 10 Integration & Unit Tests (Vitest + Supertest)
cd backend && npm test

# Frontend: Lint & Production Build
cd frontend && npm run lint && npm run build
```

Mọi lần `push` / `Pull Request` lên nhánh `main` đều được kiểm chứng tự động qua [`.github/workflows/ci.yml`](.github/workflows/ci.yml) (dựng MySQL 8 + Redis 7, chạy 10/10 tests, verify `docker build` & `vite build`).

---

## 👨‍💻 TÁC GIẢ
- **Nguyễn Hữu Tân** — Fullstack / Backend Engineer (Node.js · React · DevOps)
- **GitHub:** [https://github.com/HuuTan12](https://github.com/HuuTan12)
