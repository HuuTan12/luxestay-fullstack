import api from "./api.js";

export const paymentService = {
    // 1. Xin Backend tạo đường dẫn thanh toán (kèm chữ ký số HMAC-SHA512)
  createUrl: (bookingId) => api.post("/payment/create-url", { bookingId }),

   // 2. Gửi toàn bộ query string trên URL về Backend kiểm tra chữ ký xác thực
  verifyReturn: (queryString) => api.get(`/payment/verify-return${queryString}`),
}