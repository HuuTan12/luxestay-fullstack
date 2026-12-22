// Structured JSON Logger sử dụng Pino kèm cơ chế che thông tin nhạy cảm (redact)
import pino from "pino";

export const logger = pino({
  level: process.env.NODE_ENV === "test" ? "silent" : process.env.LOG_LEVEL || "info",
  base: { service: "luxestay-api" },
  // Tự động che thông tin nhạy cảm khỏi log
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "password",
      "refreshToken",
      "accessToken",
    ],
    censor: "[REDACTED]",
  },
   timestamp: pino.stdTimeFunctions.isoTime,
})