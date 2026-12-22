import express from "express";
import { protect } from "../common/middleware/auth.middleware.js";
import { authLimiter } from "../common/middleware/rate-limit.middleware.js";
import { checkValidate } from "../common/middleware/validate.middleware.js";
import { authController } from "../controller/auth.controller.js";
import {
  forgotPasswordValidation,
  loginValidation,
  registerValidation,
  verifyRegisterOtpValidation,
  resetPasswordValidation,
  changePasswordValidation
} from "../validations/auth.validation.js";

const authRouter = express.Router();

// 1. Đăng ký (hỗ trợ cả /register lẫn /signup)
authRouter.post(
  "/register",
  authLimiter,
  checkValidate(registerValidation),
  authController.register,
);
authRouter.post(
  "/signup",
  authLimiter,
  checkValidate(registerValidation),
  authController.register,
);

// 2. Đăng nhập (hỗ trợ cả /login lẫn /signin)
authRouter.post(
  "/login",
  authLimiter,
  checkValidate(loginValidation),
  authController.login,
);
authRouter.post(
  "/signin",
  authLimiter,
  checkValidate(loginValidation),
  authController.login,
);

authRouter.post(
  "/send-register-otp",
  authLimiter,
  checkValidate(registerValidation),
  authController.sendRegisterOtp,
);
authRouter.post(
  "/verify-register-otp",
  authLimiter,
  checkValidate(verifyRegisterOtpValidation),
  authController.verifyRegisterOtp,
);

// 3. Cấp mới Access Token (Enterprise)
authRouter.post("/refresh-token", authController.refreshToken);

// 4. Đăng xuất (Enterprise)
authRouter.post("/logout", protect, authController.logout);

authRouter.post(
  "/forgot-password",
  authLimiter,
  checkValidate(forgotPasswordValidation),
  authController.forgotPassword,
);
authRouter.post(
  "/reset-password",
  authLimiter,
  checkValidate(resetPasswordValidation),
  authController.resetPassword,
);

authRouter.put(
  "/change-password",
  protect,
  checkValidate(changePasswordValidation),
  authController.changePassword,
);
export default authRouter;
