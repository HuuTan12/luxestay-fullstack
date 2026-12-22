import crypto from "crypto";
import {
  ROLE,
  VNP_HASH_SECRET,
  VNP_RETURN_URL,
  VNP_TMN_CODE,
  VNP_URL,
} from "../common/constants/app.constants.js";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";
import redis from "../common/redis/connect.redis.js";
import { mailService } from "../common/mail/mail.service.js";

import { ROUTING_KEYS, publishEvent } from "../common/rabbitmq/connect.rabbitmq.js";

const PAYMENT_TTL_SECONDS = 5 * 60; // Phiên thanh toán QR có hiệu lực 5 phút

// Sắp xếp tham số theo bảng chữ cái (quy chuẩn bắt buộc của VNPay)
function sortObject(obj) {
  const sorted = {};
  const keys = Object.keys(obj).sort();
  for (const key of keys) {
    sorted[encodeURIComponent(key)] = encodeURIComponent(obj[key]).replace(/%20/g, "+");
  }
  return sorted;
}

// Ký chữ ký số HMAC-SHA512 bằng khóa bí mật VNP_HASH_SECRET
function signParams(sortedParams) {
  const signData = Object.entries(sortedParams)
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  return crypto
    .createHmac("sha512", VNP_HASH_SECRET)
    .update(Buffer.from(signData, "utf-8"))
    .digest("hex");
}

export const paymentService = {
  // 1. Tạo URL thanh toán cho đơn đặt phòng
  async createPaymentUrl(bookingId, currentUser, ipAddr = "127.0.0.1") {
    const booking = await prisma.datPhong.findUnique({
      where: { id: Number(bookingId) },
      include: { phong: true },
    });

    if (!booking) throw new NotFoundException("Không tìm thấy đơn đặt phòng!");
    if (currentUser.role !== ROLE.ADMIN && booking.maNguoiDung !== currentUser.id) {
      throw new ForbiddenException("Bạn không có quyền thanh toán đơn này!");
    }
    if (booking.trangThai === "PAID") {
      throw new BadRequestException("Đơn đặt phòng này đã được thanh toán rồi!");
    }
    if (booking.trangThai === "CANCELLED") {
      throw new BadRequestException("Đơn đặt phòng đã bị hủy!");
    }

    // Quy đổi USD -> VND (1 USD = 25,000 VND)
    const amountVND = (booking.tongTien || 1) * 25000;
    const txnRef = `AIRBNB_${booking.id}_${Date.now()}`;
    const createDate = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);

    // Chế độ 1: Đã cấu hình VNP_TMN_CODE thật -> Redirect sang VNPay Sandbox thật
    if (VNP_TMN_CODE) {
      const vnpParams = sortObject({
        vnp_Version: "2.1.0",
        vnp_Command: "pay",
        vnp_TmnCode: VNP_TMN_CODE,
        vnp_Locale: "vn",
        vnp_CurrCode: "VND",
        vnp_TxnRef: txnRef,
        vnp_OrderInfo: `Thanh toan phong ${booking.id}`,
        vnp_OrderType: "other",
        vnp_Amount: amountVND * 100,
        vnp_ReturnUrl: VNP_RETURN_URL,
        vnp_IpAddr: ipAddr,
        vnp_CreateDate: createDate,
      });

      const secureHash = signParams(vnpParams);
      const query = Object.entries(vnpParams).map(([k, v]) => `${k}=${v}`).join("&");

      return {
        mode: "VNPAY_SANDBOX",
        paymentUrl: `${VNP_URL}?${query}&vnp_SecureHash=${secureHash}`,
        amountVND,
      };
    }

    // Chế độ 2: Cổng VietQR Sandbox nội bộ (khóa phiên 5 phút + ký chữ ký số HMAC-SHA512!)
    const expiresAt = Date.now() + PAYMENT_TTL_SECONDS * 1000;
    await redis.setex(
      `payment_session:${txnRef}`,
      PAYMENT_TTL_SECONDS,
      JSON.stringify({
        bookingId: booking.id,
        userId: currentUser.id,
        expiresAt,
      })
    );
    await redis.setex(
      `checkout_lock:user:${currentUser.id}`,
      PAYMENT_TTL_SECONDS,
      txnRef
    );

    const gatewayParams = sortObject({
      bookingId: booking.id,
      amountVND,
      txnRef,
      expiresAt,
    });
    const secureHash = signParams(gatewayParams);
    const query = Object.entries(gatewayParams).map(([k, v]) => `${k}=${v}`).join("&");

    let frontendOrigin = "http://localhost:5173";
    try {
      frontendOrigin = new URL(VNP_RETURN_URL).origin;
    } catch {}

    return {
      mode: "VIETQR_SIMULATOR",
      paymentUrl: `${frontendOrigin}/payment-gateway?${query}&vnp_SecureHash=${secureHash}`,
      amountVND,
      expiresAt,
      expiresIn: PAYMENT_TTL_SECONDS,
    };
  },

  // 2. Xác minh chữ ký khi cổng thanh toán trả kết quả về
  async verifyPaymentReturn(queryParams) {
    const { vnp_SecureHash, vnp_SecureHashType, status, ...rest } = queryParams;
    if (!vnp_SecureHash) {
      throw new BadRequestException("Thiếu chữ ký xác thực thanh toán!");
    }

    // Nếu chạy VNPay thật thì status không tồn tại ngoài luồng, mọi params đều thuộc chữ ký
    const payloadToVerify = VNP_TMN_CODE
      ? (({ vnp_SecureHash: _h, vnp_SecureHashType: _t, ...vnpAll }) => vnpAll)(queryParams)
      : rest;

    const expectedHash = signParams(sortObject(payloadToVerify));
    if (expectedHash !== vnp_SecureHash) {
      throw new BadRequestException("Chữ ký giao dịch không hợp lệ (Cảnh báo giả mạo)!");
    }

    const bookingId = Number(rest.bookingId || rest.vnp_TxnRef?.split("_")[1]);
    const responseCode = rest.vnp_ResponseCode || status || "00";
    const txnNo = rest.vnp_TransactionNo || rest.txnRef || `TXN_${Date.now()}`;

    const existingBooking = await prisma.datPhong.findUnique({
      where: { id: bookingId },
      include: {
        phong: true,
        nguoiDung: { select: { id: true, name: true, email: true } },
      },
    });
    if (!existingBooking) {
      throw new NotFoundException("Không tìm thấy đơn đặt phòng!");
    }

    // Idempotent: tránh lỗi khi React StrictMode gọi 2 lần hoặc người dùng F5 trang kết quả
    if (
      responseCode === "00" &&
      existingBooking.trangThai === "PAID" &&
      existingBooking.maGiaoDich === String(txnNo)
    ) {
      return {
        success: true,
        message: "Thanh toán thành công!",
        booking: existingBooking,
      };
    }

    let session = null;
    if (!VNP_TMN_CODE && rest.txnRef) {
      const sessionRaw = await redis.get(`payment_session:${rest.txnRef}`);
      session = sessionRaw ? JSON.parse(sessionRaw) : null;

      if (responseCode === "00" && !session) {
        throw new BadRequestException(
          "Phiên thanh toán QR 5 phút đã hết hạn! Vui lòng tạo giao dịch mới."
        );
      }
    }

    if (responseCode !== "00") {
      if (rest.txnRef) await redis.del(`payment_session:${rest.txnRef}`);
      const lockUserId = session?.userId || existingBooking.maNguoiDung;
      if (lockUserId) await redis.del(`checkout_lock:user:${lockUserId}`);
      return { success: false, message: "Giao dịch đã bị hủy hoặc thất bại!" };
    }

    const updatedBooking = await prisma.datPhong.update({
      where: { id: bookingId },
      data: { trangThai: "PAID", maGiaoDich: String(txnNo) },
      include: { phong: true , 
        nguoiDung: { select: { id: true, name: true, email: true } },
      }
    });

    if (rest.txnRef) await redis.del(`payment_session:${rest.txnRef}`);
    const lockUserId = session?.userId || updatedBooking.maNguoiDung;
    if (lockUserId) await redis.del(`checkout_lock:user:${lockUserId}`);

    const emailQueued = await publishEvent(ROUTING_KEYS.EMAIL_SEND, {
      bookingId: updatedBooking.id,
      type: "PAYMENT_PAID",
    });
    if (!emailQueued) {
      mailService
        .sendBookingConfirmation(updatedBooking, "PAYMENT_PAID")
        .catch((err) => console.error("❌ Lỗi gửi email hóa đơn:", err.message));
    }

    return {
      
      success: true,
      message: "Thanh toán thành công!",
      booking: updatedBooking,
    };
  },
};