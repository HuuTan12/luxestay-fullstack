import { rateLimit } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import redis from "../redis/connect.redis.js";

/**
 * 🛡️ 1. AUTH LIMITER: Bảo vệ các endpoint nhạy cảm (Login, Register)
 * Giới hạn: 10 lần thử trong vòng 15 phút từ cùng 1 địa chỉ IP.
 * Ngăn chặn: Brute-force mật khẩu và spam tạo tài khoản rác.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  limit: 10, // Tối đa 10 requests / 15 phút
  standardHeaders: true, // Trả về header chuẩn `RateLimit-*` (Limit, Remaining, Reset)
  legacyHeaders: false, // Tắt header cũ `X-RateLimit-*`
  passOnStoreError: true,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
    prefix: "rl:auth:", // Key lưu trên Redis: rl:auth:<ip>
  }),
  message: {
    status: "error",
    statusCode: 429,
    message: "Bạn đã thử quá nhiều lần! Vui lòng thử lại sau 15 phút.",
  },
});

/**
 * 🛡️ 2. GLOBAL LIMITER: Bảo vệ toàn bộ hệ thống API
 * Giới hạn: 200 requests trong vòng 15 phút từ cùng 1 địa chỉ IP.
 * Ngăn chặn: Tấn công DDoS hoặc crawl dữ liệu trái phép.
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  limit: 200, // Tối đa 200 requests / 15 phút
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  skip: (req) => req.path === "/health",
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
    prefix: "rl:global:",
  }),
  message: {
    status: "error",
    statusCode: 429,
    message:
      "Hệ thống nhận thấy quá nhiều yêu cầu từ bạn. Vui lòng thử lại sau ít phút!",
  },
});

export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  store: new RedisStore({
    sendCommand: (...args) => redis.call(...args),
    prefix: "rl:ai:",
  }),
  message: {
    status: "error",
    statusCode: 429,
    message: "Bạn đang hỏi Trợ lý AI quá nhanh, vui lòng thử lại sau ít phút!",
  },
});
