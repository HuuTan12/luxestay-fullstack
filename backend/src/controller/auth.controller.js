// Controller điều phối các endpoint xác thực, OTP và quản lý phiên đăng nhập
import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { authService } from "../service/auth.service.js";

const isProd = process.env.NODE_ENV === "production";
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true, // JS / XSS không thể đọc cookie này
  secure: isProd, // Bắt buộc HTTPS khi lên Production
  sameSite: isProd ? "none" : "lax", // Cho phép Vercel gọi khác domain Render
  path: "/api/auth", // Chỉ gửi cookie khi gọi /api/auth/*
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
};


export const authController = {
  // 1. Đăng ký tài khoản
  async register(req, res) {
    const result = await authService.register(req.body);
    const resData = responseSuccess(
      result,
      "Đăng ký tài khoản thành công",
      201,
    );
    return res.status(resData.statusCode).json(resData);
  },

  // 2. Đăng nhập
  async login(req, res) {
    const result = await authService.login(req.body);
    if (result?.refreshToken) {
      res.cookie("refreshToken", result.refreshToken, REFRESH_COOKIE_OPTIONS);
    }
    const resData = responseSuccess(result, "Đăng nhập thành công", 200);
    return res.status(resData.statusCode).json(resData);
  },

  // 3. Cấp mới token khi Access Token hết hạn
  async refreshToken(req, res) {
    const checkRefreshToken =  req.cookies?.refreshToken || req.body?.refreshToken;
    const result = await authService.refreshToken(checkRefreshToken);
     if (result?.refreshToken) {
      res.cookie("refreshToken", result.refreshToken, REFRESH_COOKIE_OPTIONS);
    }
    const resData = responseSuccess(result, "Làm mới token thành công", 200);
    return res.status(resData.statusCode).json(resData);
  },

  // 4. Đăng xuất (Thu hồi Refresh Token & Blacklist Access Token)
  async logout(req, res) {
    // req.user được middleware auth gán vào sau khi giải mã token
    const userId = req.user.id;

    // Lấy accessToken từ header để đưa vào Blacklist
    const authHeader = req.headers.authorization;
    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.headers.token;

    await authService.logout(userId, accessToken);
    res.clearCookie("refreshToken", {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: undefined,
    });

    const resData = responseSuccess(null, "Đăng xuất thành công", 200);
    return res.status(resData.statusCode).json(resData);
  },



  // 1a. Gửi OTP đăng ký
  async sendRegisterOtp(req, res) {
    const result = await authService.sendRegisterOtp(req.body);
    const resData = responseSuccess(
      result,
      "Đã gửi mã OTP 6 số về email (hiệu lực 5 phút)",
      200
    );
    return res.status(resData.statusCode).json(resData);
  },

  // 1b. Xác thực OTP và tạo tài khoản
  async verifyRegisterOtp(req, res) {
    const result = await authService.verifyRegisterOtp(req.body);
    const resData = responseSuccess(
      result,
      "Xác thực OTP & đăng ký tài khoản thành công",
      201
    );
    return res.status(resData.statusCode).json(resData);
  },

  // 5a. Gửi OTP quên mật khẩu
  async forgotPassword(req, res) {
    const result = await authService.forgotPassword(req.body);
    const resData = responseSuccess(
      result,
      "Đã gửi mã OTP đặt lại mật khẩu về Gmail (hiệu lực 5 phút)",
      200
    );
    return res.status(resData.statusCode).json(resData);
  },

  // 5b. Xác thực OTP và đặt lại mật khẩu mới
  async resetPassword(req, res) {
    await authService.resetPassword(req.body);
    const resData = responseSuccess(
      null,
      "Đặt lại mật khẩu thành công! Vui lòng đăng nhập bằng mật khẩu mới.",
      200
    );
    return res.status(resData.statusCode).json(resData);
  },
    // 6. Đổi mật khẩu (khi đã đăng nhập)
  async changePassword(req, res) {
    const result = await authService.changePassword(req.user.id, req.body);
        if (result?.refreshToken) {
      res.cookie("refreshToken", result.refreshToken, REFRESH_COOKIE_OPTIONS);
    }
    const resData = responseSuccess(result, "Đổi mật khẩu thành công!", 200);
    return res.status(resData.statusCode).json(resData);
  },


};
