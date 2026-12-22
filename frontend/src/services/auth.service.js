import api from "./api";

export const authService = {
  //1. đăng nhập
  login: (data) => api.post("/auth/login", data),
  //2. đăng kí
  register: (data) => api.post("/auth/register", data),
  // 3. Cấp mới Access Token bằng Refresh Token
  refreshToken: (refreshToken) =>
    api.post("/auth/refresh-token", { refreshToken }),
  // 4. Đăng xuất -> Backend đưa Access Token vào Redis Blacklist
  logout: () => api.post("/auth/logout"),
  // 5. Gửi OTP 6 số về Gmail khi đăng ký
  sendRegisterOtp: (data) => api.post("/auth/send-register-otp", data),
  // 6. Xác thực OTP để hoàn tất tạo tài khoản
  verifyRegisterOtp: (data) => api.post("/auth/verify-register-otp", data),
  // 7. Gửi OTP quên mật khẩu qua Gmail
  forgotPassword: (data) => api.post("/auth/forgot-password", data),
  // 8. Xác thực OTP và đặt lại mật khẩu mới
  resetPassword: (data) => api.post("/auth/reset-password", data),
    // 9. Đổi mật khẩu khi đã đăng nhập
  changePassword: (data) => api.put("/auth/change-password", data),
};
