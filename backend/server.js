import crypto from "crypto";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import {
  CORS_ORIGINS,
  METRICS_TOKEN,
  PORT,
} from "./src/common/constants/app.constants.js";
import { initSwagger } from "./src/common/swagger/init.swagger.js";
import { NotFoundException } from "./src/common/helpers/error.helpers.js";
import { handleError } from "./src/common/middleware/handle-error.middleware.js";
import { globalLimiter } from "./src/common/middleware/rate-limit.middleware.js";
import { rootRouter } from "./src/router/root.router.js";
import { startRabbitWorkers } from "./src/common/rabbitmq/workers.rabbitmq.js";
import {
  metricsMiddleware,
  register,
} from "./src/common/metrics/prometheus.metrics.js";
import { logger } from "./src/common/logger/logger.js";
import prisma from "./src/common/prisma/connect.prisma.js";
import redis from "./src/common/redis/connect.redis.js";
import compression from "compression";

const app = express();
app.set("trust proxy", 1);

// 1. Bảo mật HTTP Headers (Helmet)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" }, // Cho phép Frontend tải ảnh tĩnh từ Backend
  })
);

// 2. CORS động theo biến môi trường (sẵn sàng cho domain Vercel)
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || CORS_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(compression())
app.use(express.json());
app.use(cookieParser());

// 3. Gắn Request ID duy nhất & Pino Structured Logging
app.use((req, res, next) => {
  const requestId = req.headers["x-request-id"] || crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  const start = Date.now();
  res.on("finish", () => {
    if (req.path === "/metrics") return;
    const logData = {
      requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Date.now() - start,
    };
    if (res.statusCode >= 500) logger.error(logData, "HTTP request failed");
    else if (res.statusCode >= 400) logger.warn(logData, "HTTP client error");
    else logger.info(logData, "HTTP request completed");
  });
  next();
});

// 4. Thu thập chỉ số Prometheus & expose /metrics (bảo vệ bằng token nếu có trên Prod)
app.use(metricsMiddleware);

app.get("/metrics", async (req, res) => {
  if (METRICS_TOKEN && req.headers["x-metrics-token"] !== METRICS_TOKEN) {
    return res.status(403).json({ message: "Forbidden" });
  }
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

// 5. Static folder ảnh upload
app.use("/public", express.static("public"));

app.get("/", (req, res) => {
  res.send(
    "🚀 Server LuxeStay Enterprise API đang hoạt động bình thường! Truy cập /swagger để xem tài liệu API."
  );
});

// 6. Swagger UI
initSwagger(app);

// 7. Toàn bộ API nghiệp vụ (kèm Global Rate Limiter ngoài môi trường test)
if (process.env.NODE_ENV !== "test") {
  app.use("/api", globalLimiter);
}
app.use("/api", rootRouter);

// 8. Bắt 404 & Global Error Handler
app.use((req, res) => {
  throw new NotFoundException(
    `Không tìm thấy endpoint ${req.method} ${req.originalUrl}`
  );
});
app.use(handleError);

// 9. Chỉ mở cổng khi không chạy Vitest + Graceful Shutdown (Docker/Render/K8s)
if (process.env.NODE_ENV !== "test") {
  const server = app.listen(PORT, () => {
    startRabbitWorkers();
    logger.info(`🚀 Server is running at http://localhost:${PORT}`);
    logger.info(`📖 Swagger Docs at http://localhost:${PORT}/swagger`);
  });

  const gracefulShutdown = async (signal) => {
    logger.info({ signal }, "🛑 Nhận tín hiệu dừng server, đang đóng kết nối an toàn...");
    server.close(async () => {
      try {
        await prisma.$disconnect();
        await redis.quit();
        logger.info("✅ Đã đóng sạch kết nối MySQL & Redis.");
        process.exit(0);
      } catch (err) {
        logger.error({ err }, "❌ Lỗi khi đóng kết nối");
        process.exit(1);
      }
    });
  };

  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
}

export default app;