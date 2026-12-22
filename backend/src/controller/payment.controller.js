import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { paymentService } from "../service/payment.service.js";

export const paymentController = {
  // 1. Tạo link thanh toán
  async createPaymentUrl(req, res, next) {
    try {
      const { bookingId } = req.body;
      const ipAddr = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "127.0.0.1";
      const result = await paymentService.createPaymentUrl(bookingId, req.user, ipAddr);
      const response = responseSuccess(result, "Tạo đường dẫn thanh toán thành công", 200);
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 2. Xác minh khi trình duyệt quay về (/verify-return)
  async verifyReturn(req, res, next) {
    try {
      const result = await paymentService.verifyPaymentReturn(req.query);
      const response = responseSuccess(result, result.message, 200);
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 3. IPN Webhook Server-to-Server chuẩn VNPay 2.1.0
  async vnpayIpn(req, res) {
    try {
      const result = await paymentService.verifyPaymentReturn(req.query);
      if (result.success) {
        return res.status(200).json({ RspCode: "00", Message: "Confirm Success" });
      }
      return res.status(200).json({ RspCode: "02", Message: "Order failed or cancelled" });
    } catch (err) {
      return res.status(200).json({ RspCode: "97", Message: "Invalid Checksum" });
    }
  },
};