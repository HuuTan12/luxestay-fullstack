# 🏨 LuxeStay — Enterprise Hospitality & AI Booking Frontend

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-2.x-764ABC?style=for-the-badge&logo=redux&logoColor=white" />
  <img src="https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white" />
  <img src="https://img.shields.io/badge/Zod-Validation-3E67B1?style=for-the-badge" />
  <img src="https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" />
</p>

Giao diện Web đặt phòng nghỉ dưỡng **LuxeStay** xây dựng bằng **React 19 + Vite 8 + Bootstrap 5 + Redux Toolkit**, kết nối trực tiếp với hệ thống **LuxeStay Backend Enterprise API**.

## ✨ Điểm nổi bật về Nghiệp vụ & Kỹ thuật Frontend

- **Bảo mật phiên với HttpOnly Cookie & Silent Refresh Queue (`src/services/api.js`):** Không lưu `refreshToken` trong `localStorage` (chống XSS); tự động làm mới `accessToken` ngầm qua `HttpOnly` Cookie (`withCredentials: true`) và xếp hàng đợi các request song song khi gặp `401`.
- **Xác thực 2 bước qua Gmail OTP (`RegisterPage.jsx`, `LoginPage.jsx`):** Đăng ký & Quên mật khẩu OTP 6 số có đếm ngược 5 phút, chống spam gửi lại 60s, validate form bằng React Hook Form + Zod (chặn tên miền gõ nhầm `.vom`, `.con`), kèm Đổi mật khẩu ngay trong trang cá nhân.
- **Tìm phòng trống theo ngày Nhận – Trả & Lịch ngày kín (`HeroSection.jsx`, `RoomDetailPage.jsx`):** Lọc bỏ các phòng đã trùng lịch ngay từ trang chủ, hiển thị các khoảng ngày đã kín trên trang chi tiết phòng, cảnh báo trùng lịch tức thì và hộp thoại xác nhận đặt phòng chuẩn LuxeStay.
- **Mã giảm giá / Voucher & Hóa đơn điện tử PDF (`RoomDetailPage.jsx`, `InvoiceModal.jsx`):** Ô nhập & chip chọn nhanh Voucher (`WELCOME10`, `LUXE20`, `VIP50`), tự động tính lại tổng cuối và xuất **Hóa đơn điện tử A4 (E-Receipt PDF)** chống XSS (`escapeHtml`) kèm dòng ưu đãi.
- **Cổng thanh toán QR Sandbox 5 phút (`PaymentGatewayPage.jsx`):** Đồng hồ đếm ngược 5 phút đồng bộ khóa phiên Redis + xác minh chữ ký số `HMAC-SHA512`.
- **Admin Dashboard chuẩn Doanh nghiệp (`AdminPage.jsx`, `src/components/Admin/`):**
  - **Biểu đồ phân tích (`AdminAnalyticsCharts.jsx`):** Biểu đồ cột doanh thu 6 tháng, Donut tỷ lệ `PAID`/`PENDING`/`CANCELLED`, Top 3 phòng doanh thu cao nhất.
  - **Nghiệp vụ lễ tân & Quản trị:** Xác nhận thu tiền tại quầy (`PENDING` → `PAID`), Thêm/Sửa phòng kèm **upload ảnh trực tiếp lên Cloudinary**, Quản lý Voucher (`AdminVouchersTab.jsx`), đồng bộ Elasticsearch 1-click.
- **Trợ lý AI Concierge & Tìm kiếm thông minh (`AIConciergeModal.jsx`, `Header.jsx`):** Gợi ý phòng & tóm tắt đánh giá qua Server-side Gemini AI (`/api/ai`), Autocomplete Elasticsearch Fuzzy Search + tìm kiếm bằng giọng nói (Web Speech API).
- **UI/UX hiện đại & Tối ưu hiệu năng:** Typography **Inter + Be Vietnam Pro**, Light / Midnight Dark Mode, đa ngôn ngữ (**VI / EN**) & đa tiền tệ (**VNĐ / USD**), Route-level Code Splitting (`React.lazy` + `Suspense`) và vendor chunking trong `vite.config.js` (~110 kB bundle chính).

## 🚀 Khởi chạy Local

```bash
cp .env.example .env.local
npm install
npm run dev
```

Mặc định chạy tại `http://localhost:5173` và tự proxy `/api` + `/public` sang Backend `http://localhost:3069` qua `vite.config.js`.

## 📦 Kiểm tra Lint & Build Production

```bash
npm run lint
npm run build
```
