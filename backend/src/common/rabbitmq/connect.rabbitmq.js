import amqplib from "amqplib";
import { BOOKING_HOLD_MINUTES, RABBITMQ_URL } from "../constants/app.constants.js";

export const EXCHANGES = {
    MAIN: "luxestay.events",
  DLX: "luxestay.dlx",
}

// Exchange chính (luxestay.events) & Dead Letter Exchange (luxestay.dlx).
// Luồng Email: email_queue → nếu lỗi chuyển sang email_retry_queue (chờ 10 giây rồi tự đẩy lại email_queue) → quá 3 lần đẩy vào email_dlq để Admin theo dõi trên Dashboard.
// Luồng Auto-Expire đơn PENDING: booking_delay_queue (chờ theo BOOKING_HOLD_MINUTES, hết giờ RabbitMQ tự đẩy qua booking_expire_queue để Worker nhả phòng).
// 
export const QUEUES = {
    EMAIL: "email_queue",
  EMAIL_RETRY: "email_retry_queue",
  EMAIL_DLQ: "email_dlq",
  BOOKING_DELAY: "booking_delay_queue",
  BOOKING_EXPIRE: "booking_expire_queue",
  ES_SYNC: "es_sync_queue",
}

export const ROUTING_KEYS = {
  EMAIL_SEND: "email.send",
  EMAIL_RETRY: "email.retry",
  EMAIL_DLQ: "email.dlq",
  BOOKING_EXPIRE: "booking.expire",
  ES_SYNC: "es.sync",
};
let connection = null;
let channel = null;
let connectingPromise = null;

async function setupTopology(ch) {
  await ch.assertExchange(EXCHANGES.MAIN, "direct", { durable: true });
  await ch.assertExchange(EXCHANGES.DLX, "direct", { durable: true });

  // 1. Dead Letter Queue cho Email lỗi sau tối đa 3 lần thử
  await ch.assertQueue(QUEUES.EMAIL_DLQ, { durable: true });
  await ch.bindQueue(QUEUES.EMAIL_DLQ, EXCHANGES.DLX, ROUTING_KEYS.EMAIL_DLQ);

  // 2. Email Queue chính + Retry Queue (chờ 10s rồi tự quay về email_queue)
  await ch.assertQueue(QUEUES.EMAIL, { durable: true });
  await ch.bindQueue(QUEUES.EMAIL, EXCHANGES.MAIN, ROUTING_KEYS.EMAIL_SEND);

  await ch.assertQueue(QUEUES.EMAIL_RETRY, {
    durable: true,
    messageTtl: 10000,
    deadLetterExchange: EXCHANGES.MAIN,
    deadLetterRoutingKey: ROUTING_KEYS.EMAIL_SEND,
  });
  await ch.bindQueue(QUEUES.EMAIL_RETRY, EXCHANGES.DLX, ROUTING_KEYS.EMAIL_RETRY);

  // 3. Delayed Queue tự động hủy đơn PENDING quá hạn (TTL + DLX)
  await ch.assertQueue(QUEUES.BOOKING_EXPIRE, { durable: true });
  await ch.bindQueue(QUEUES.BOOKING_EXPIRE, EXCHANGES.DLX, ROUTING_KEYS.BOOKING_EXPIRE);

  await ch.assertQueue(QUEUES.BOOKING_DELAY, {
    durable: true,
    deadLetterExchange: EXCHANGES.DLX,
    deadLetterRoutingKey: ROUTING_KEYS.BOOKING_EXPIRE,
  });

  // 4. Queue đồng bộ Elasticsearch nền
  await ch.assertQueue(QUEUES.ES_SYNC, { durable: true });
  await ch.bindQueue(QUEUES.ES_SYNC, EXCHANGES.MAIN, ROUTING_KEYS.ES_SYNC);
}

export async function getRabbitChannel() {
   if (!RABBITMQ_URL) return null;
  if (channel) return channel;
  if (connectingPromise) return connectingPromise;

  connectingPromise = (async () => {
    try {
      const conn = await amqplib.connect(RABBITMQ_URL, { timeout: 1000 });
      conn.on("error", (err) => {
        console.error("❌ RabbitMQ connection error:", err.message);
      });
      conn.on("close", () => {
        console.warn("⚠️ RabbitMQ connection closed");
        connection = null;
        channel = null;
      });

      const ch = await conn.createChannel();
      await setupTopology(ch);

      connection = conn;
      channel = ch;
      console.log("✅ Kết nối RabbitMQ & khởi tạo Topology thành công!");
      return ch;
    } catch (err) {
      console.error("❌ Kết nối RabbitMQ thất bại:", err.message);
      connection = null;
      channel = null;
      return null;
    } finally {
      connectingPromise = null;
    }
  })();

  return connectingPromise;
}

export async function publishEvent(routingKey, payload, headers = {}) {
  const ch = await getRabbitChannel();
  if (!ch) return false;

  return ch.publish(
    EXCHANGES.MAIN,
    routingKey,
    Buffer.from(JSON.stringify(payload)),
    { persistent: true, contentType: "application/json", headers }
  );
}

export async function scheduleBookingExpiration(bookingId, holdMinutes = BOOKING_HOLD_MINUTES) {
  const ch = await getRabbitChannel();
  if (!ch) return false;

  const ttlMs = Math.max(1, Number(holdMinutes)) * 60 * 1000;
  return ch.sendToQueue(
    QUEUES.BOOKING_DELAY,
    Buffer.from(JSON.stringify({ bookingId, scheduledAt: Date.now() })),
    {
      persistent: true,
      contentType: "application/json",
      expiration: String(ttlMs),
    }
  );
}

export async function checkRabbitHealth() {
  try {
    const ch = await getRabbitChannel();
    return Boolean(ch && connection);
  } catch {
    return false;
  }
}