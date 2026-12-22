import { MAIL_FROM, SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER, VNP_RETURN_URL } from "../constants/app.constants.js";
import nodemailer from "nodemailer";
let cachedTransporter = null
async function getTransporter() {
    if(cachedTransporter) return cachedTransporter;
    if(!SMTP_USER || !SMTP_PASS) {
         throw new Error("Thiếu SMTP_USER hoặc SMTP_PASS trong file .env!");   
    }
    cachedTransporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return cachedTransporter;
}

export const mailService = {
    async sendBookingConfirmation(booking, type = "BOOKING_CREATED") {
    const recipientEmail = booking?.nguoiDung?.email;
    if (!recipientEmail) return;

    const guestName = booking.nguoiDung?.name || "Quý khách";
    const roomName = booking.phong?.tenPhong || `Phòng #${booking.maPhong}`;
    const checkIn = new Date(booking.ngayDen).toLocaleDateString("vi-VN");
    const checkOut = new Date(booking.ngayDi).toLocaleDateString("vi-VN");
    const isPaid = type === "PAYMENT_PAID";
    const isCancelled = type === "BOOKING_CANCELLED";

    const subject = isPaid
      ? `[LuxeStay] Thanh toán thành công đơn #${booking.id} (${booking.maGiaoDich || ""})`
      : isCancelled
        ? `[LuxeStay] Thông báo hủy đơn đặt phòng #${booking.id} - ${roomName}`
        : `[LuxeStay] Xác nhận đặt phòng #${booking.id} - ${roomName}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #ff385c, #8b5cf6); padding: 24px; color: #ffffff;">
          <h2 style="margin: 0;">LuxeStay Hospitality</h2>
          <p style="margin: 6px 0 0; opacity: 0.9;">
            ${
              isPaid
                ? "Xác nhận Thanh toán thành công"
                : isCancelled
                  ? "Thông báo Hủy đặt phòng"
                  : "Xác nhận Đặt phòng thành công"
            }
          </p>
        </div>
        <div style="padding: 24px; color: #0f172a; line-height: 1.6;">
          <p>Xin chào <strong>${guestName}</strong>,</p>
          <p>${
            isPaid
              ? "Giao dịch thanh toán của bạn đã được xác nhận hợp lệ. Dưới đây là biên nhận chi tiết:"
              : isCancelled
                ? "Đơn đặt phòng dưới đây đã được hủy (hoặc hết thời gian giữ chỗ thanh toán):"
                : "Cảm ơn bạn đã đặt phòng tại LuxeStay. Thông tin đặt chỗ của bạn đã được giữ an toàn:"
          }</p>
          <div style="background: #f8fafc; border-radius: 12px; padding: 16px; margin: 16px 0;">
            <p style="margin: 4px 0;"><strong>Mã đơn:</strong> #${booking.id}</p>
            <p style="margin: 4px 0;"><strong>Không gian:</strong> ${roomName}</p>
            <p style="margin: 4px 0;"><strong>Thời gian:</strong> ${checkIn} → ${checkOut}</p>
            <p style="margin: 4px 0;"><strong>Số khách:</strong> ${booking.soLuongKhach} khách</p>
            <p style="margin: 4px 0;"><strong>Tổng tiền:</strong> <span style="color: #ff385c; font-weight: bold;">$${booking.tongTien || 0}</span></p>
            ${booking.maGiaoDich ? `<p style="margin: 4px 0;"><strong>Mã giao dịch:</strong> ${booking.maGiaoDich}</p>` : ""}
            <p style="margin: 4px 0;"><strong>Trạng thái:</strong> ${
              isPaid
                ? "ĐÃ THANH TOÁN (PAID)"
                : isCancelled
                  ? "ĐÃ HỦY (CANCELLED)"
                  : "CHỜ THANH TOÁN / NHẬN PHÒNG"
            }</p>
          </div>
          <p style="font-size: 13px; color: #64748b;">Chúc bạn có một kỳ nghỉ tuyệt vời cùng LuxeStay!</p>
        </div>
      </div>
    `;

    const transporter = await getTransporter();
    await transporter.sendMail({
      from: MAIL_FROM,
      to: recipientEmail,
      subject,
      html,
    });

    console.log(`📧 Đã gửi email giao dịch (${type})`);
  },

  // Gửi mã OTP 6 số xác thực đăng ký tài khoản
  async sendRegisterOTP(recipientEmail,name,otp) {
    if(!recipientEmail) return;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #ff385c, #8b5cf6); padding: 24px; color: #ffffff;">
          <h2 style="margin: 0;">LuxeStay Hospitality</h2>
          <p style="margin: 6px 0 0; opacity: 0.9;">Mã xác thực đăng ký tài khoản</p>
        </div>
        <div style="padding: 24px; color: #0f172a; line-height: 1.6;">
          <p>Xin chào <strong>${name || "bạn"}</strong>,</p>
          <p>Mã OTP để hoàn tất đăng ký tài khoản LuxeStay của bạn là:</p>
          <div style="background: #f8fafc; border: 2px dashed #ff385c; border-radius: 12px; padding: 18px; text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #ff385c;">${otp}</span>
          </div>
          <p style="font-size: 13px; color: #64748b;">
            Mã có hiệu lực trong <strong>5 phút</strong>. Không chia sẻ mã này cho bất kỳ ai.
          </p>
        </div>
      </div>
    `;
    const transporter = await getTransporter();
    await transporter.sendMail({
      from: MAIL_FROM,
      to: recipientEmail,
      subject: `[LuxeStay] Mã OTP xác thực đăng ký: ${otp}`,
      html,
    });
      console.log(`📧 Đã gửi OTP đăng ký tới: ${recipientEmail}`);
  },
  async sendResetPasswordOTP(recipientEmail, name, otp) {
    if(!recipientEmail) return;
    const html =  `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #6366f1, #ec4899); padding: 24px; color: #ffffff;">
          <h2 style="margin: 0;">LuxeStay Hospitality</h2>
          <p style="margin: 6px 0 0; opacity: 0.9;">Khôi phục mật khẩu tài khoản</p>
        </div>
        <div style="padding: 24px; color: #0f172a; line-height: 1.6;">
          <p>Xin chào <strong>${name || "bạn"}</strong>,</p>
          <p>Mã OTP để đặt lại mật khẩu mới cho tài khoản LuxeStay của bạn là:</p>
          <div style="background: #f8fafc; border: 2px dashed #6366f1; border-radius: 12px; padding: 18px; text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #6366f1;">${otp}</span>
          </div>
          <p style="font-size: 13px; color: #64748b;">
            Mã có hiệu lực trong <strong>5 phút</strong>. Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.
          </p>
        </div>
      </div>
    `;

    const transporter = await getTransporter();
    await transporter.sendMail({
       from: MAIL_FROM,
      to: recipientEmail,
      subject: `[LuxeStay] Mã OTP đặt lại mật khẩu: ${otp}`,
      html,
    })
    console.log(`📧 Đã gửi OTP khôi phục mật khẩu tới: ${recipientEmail}`);
  }
}