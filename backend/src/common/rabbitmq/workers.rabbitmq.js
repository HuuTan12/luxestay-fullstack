
import elasticClient from "../elasticsearch/connect.elastic.js";
import { mailService } from "../mail/mail.service.js";
import prisma from "../prisma/connect.prisma.js";
import redis from "../redis/connect.redis.js";
import {
  EXCHANGES,
  QUEUES,
  ROUTING_KEYS,
  getRabbitChannel,
} from "./connect.rabbitmq.js";

const MAX_EMAIL_RETRIES = 3;
const ELASTIC_INDEX = "airbnb_phong";

export async function startRabbitWorkers() {
  const ch = await getRabbitChannel();
  if (!ch) {
    console.warn("⚠️ Chưa kết nối được RabbitMQ, bỏ qua khởi động Workers.");
    return;
  }

  // Fair Dispatch: Mỗi lúc chỉ lấy 1 message, xử lý xong & ACK mới lấy tiếp
  await ch.prefetch(1);

  // 1. EMAIL WORKER (Có Retry có độ trễ 10s + đẩy Dead Letter Queue nếu lỗi quá 3 lần)
  ch.consume(QUEUES.EMAIL, async (msg) => {
    if (!msg) return;
    const payload = JSON.parse(msg.content.toString());
    const retryCount = Number(msg.properties.headers?.["x-retry-count"] || 0);

    try {
      const booking = await prisma.datPhong.findUnique({
        where: { id: Number(payload.bookingId) },
        include: {
          phong: true,
          nguoiDung: { select: { id: true, name: true, email: true } },
        },
      });

      if (booking) {
        await mailService.sendBookingConfirmation(booking, payload.type);
      }
      ch.ack(msg);
    } catch (err) {
      console.error(
        `❌ Email Worker lỗi (lần ${retryCount + 1}/${MAX_EMAIL_RETRIES}):`,
        err.message
      );

      if (retryCount < MAX_EMAIL_RETRIES) {
        ch.publish(EXCHANGES.DLX, ROUTING_KEYS.EMAIL_RETRY, msg.content, {
          persistent: true,
          contentType: "application/json",
          headers: { "x-retry-count": retryCount + 1 },
        });
      } else {
        // Quá 3 lần -> Đưa vào Dead Letter Queue để Admin kiểm tra trên Dashboard
        ch.publish(
          EXCHANGES.DLX,
          ROUTING_KEYS.EMAIL_DLQ,
          Buffer.from(
            JSON.stringify({
              ...payload,
              error: err.message,
              failedAt: new Date().toISOString(),
            })
          ),
          { persistent: true, contentType: "application/json" }
        );
      }
      ch.ack(msg);
    }
  });

  // 2. BOOKING EXPIRE WORKER (Idempotent: Tự hủy đơn PENDING quá hạn để nhả phòng)
  ch.consume(QUEUES.BOOKING_EXPIRE, async (msg) => {
    if (!msg) return;
    try {
      const { bookingId } = JSON.parse(msg.content.toString());
      const booking = await prisma.datPhong.findUnique({
        where: { id: Number(bookingId) },
      });

      // Nếu không còn tồn tại hoặc đã PAID / CANCELLED rồi thì bỏ qua an toàn
      if (!booking || booking.trangThai !== "PENDING") {
        ch.ack(msg);
        return;
      }

      // Chỉ hủy tự động nếu đơn chưa trả tiền (nếu muốn giữ tiền mặt PAY_ON_ARRIVAL thì kiểm tra thêm điều kiện)
      if (booking.phuongThucTT !== "PAY_ON_ARRIVAL") {
               await prisma.$transaction(async (tx) => {
          await tx.datPhong.update({
            where: { id: booking.id },
            data: { trangThai: "CANCELLED" },
          });

          if (booking.maGiamGia) {
            await tx.maGiamGia.updateMany({
              where: { code: booking.maGiamGia, daDung: { gt: 0 } },
              data: { daDung: { decrement: 1 } },
            });
          }
        });
        await redis.del(`checkout_lock:user:${booking.maNguoiDung}`);
        ch.publish(
          EXCHANGES.MAIN,
          ROUTING_KEYS.EMAIL_SEND,
          Buffer.from(
            JSON.stringify({ bookingId: booking.id, type: "BOOKING_CANCELLED" })
          ),
          { persistent: true, contentType: "application/json" }
        );
        console.log(`⏰ RabbitMQ Auto-Cancelled đơn #${booking.id} do quá hạn thanh toán!`);
      }

      ch.ack(msg);
    } catch (err) {
      console.error("❌ Booking Expire Worker lỗi:", err.message);
      ch.nack(msg, false, false);
    }
  });

  // 3. ELASTICSEARCH SYNC WORKER (Đồng bộ phòng bất đồng bộ ở nền)
  ch.consume(QUEUES.ES_SYNC, async (msg) => {
    if (!msg) return;
    try {
      const { action, phongId } = JSON.parse(msg.content.toString());
      if (action === "DELETE") {
        await elasticClient
          .delete({ index: ELASTIC_INDEX, id: String(phongId) })
          .catch(() => {});
      } else if (action === "UPSERT") {
        const phong = await prisma.phong.findUnique({
          where: { id: Number(phongId) },
          include: { viTri: true },
        });
        if (phong) {
          await elasticClient.index({
            index: ELASTIC_INDEX,
            id: String(phong.id),
            document: {
              id: phong.id,
              tenPhong: phong.tenPhong,
              moTa: phong.moTa,
              giaTien: phong.giaTien,
              tenViTri: phong.viTri?.tenViTri,
              tinhThanh: phong.viTri?.tinhThanh,
            },
          });
        }
      }
      ch.ack(msg);
    } catch (err) {
      console.error("❌ ES Sync Worker lỗi:", err.message);
      ch.nack(msg, false, false);
    }
  });

  console.log("🚀 Đã khởi động RabbitMQ Workers (Email + Auto-Expire + ES Sync)!");
}