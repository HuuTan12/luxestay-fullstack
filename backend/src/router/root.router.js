import express from "express";
import authRouter from "./auth.router.js";
import binhLuanRouter from "./binhLuan.router.js";
import datPhongRouter from "./datPhong.router.js";
import phongThueRouter from "./phongThue.router.js";
import userRouter from "./user.router.js";
import viTriRouter from "./viTri.router.js";
import paymentRouter from "./payment.router.js";
import aiRouter from "./ai.router.js";
import voucherRouter from "./voucher.router.js";

import prisma from "../common/prisma/connect.prisma.js";
import redis from "../common/redis/connect.redis.js";
import elasticClient from "../common/elasticsearch/connect.elastic.js";
import { checkRabbitHealth } from "../common/rabbitmq/connect.rabbitmq.js";
export const rootRouter = express.Router();

rootRouter.use("/auth", authRouter);
rootRouter.use("/vi-tri", viTriRouter);
rootRouter.use("/phong-thue", phongThueRouter);
rootRouter.use("/dat-phong", datPhongRouter);
rootRouter.use("/binh-luan", binhLuanRouter);
rootRouter.use("/users", userRouter);
rootRouter.use("/payment", paymentRouter);
rootRouter.use("/ai", aiRouter);
rootRouter.use("/voucher", voucherRouter);

// Kiểm tra tình trạng MySQL, Redis, Elasticsearch, RabbitMQ (DevOps Healthcheck)
rootRouter.get("/health", async (req, res) => {
  const services = {
    mysql: "down",
    redis: "down",
    elasticsearch: "down",
    rabbitmq: "down",
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    services.mysql = "up";
  } catch {}

  try {
    if ((await redis.ping()) === "PONG") services.redis = "up";
  } catch {}

  try {
    if (await elasticClient.ping()) services.elasticsearch = "up";
  } catch {}

  if (await checkRabbitHealth()) {
    services.rabbitmq = "up";
  }

  const isHealthy = services.mysql === "up" && services.redis === "up";
  return res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "ok" : "degraded",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    services,
  });
});
