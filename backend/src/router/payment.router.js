import express from "express";
import { protect } from "../common/middleware/auth.middleware.js";
import { paymentController } from "../controller/payment.controller.js";

const paymentRouter = express.Router();

// Tạo link thanh toán (bắt buộc đăng nhập)
paymentRouter.post("/create-url", protect, paymentController.createPaymentUrl);

// Xác thực chữ ký trả về từ VNPay / VietQR (Public vì được xác minh bằng HMAC-SHA512)
paymentRouter.get("/verify-return", paymentController.verifyReturn);

// IPN Webhook dành cho Server VNPay gọi ngầm
paymentRouter.get("/vnpay-ipn", paymentController.vnpayIpn);

export default paymentRouter;