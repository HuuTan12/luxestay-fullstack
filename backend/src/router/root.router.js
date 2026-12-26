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
import { RABBITMQ_URL } from "../common/constants/app.constants.js";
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

const withTimeout = (promise, ms = 1000) => {
  let timer;
  return Promise.race([
    Promise.resolve(promise)
      .catch(() => false)
      .finally(() => clearTimeout(timer)),
    new Promise((resolve) => {
      timer = setTimeout(() => resolve(false), ms);
      timer.unref?.();
    }),
  ]);
};

// Kiểm tra tình trạng MySQL, Redis, Elasticsearch, RabbitMQ (DevOps Healthcheck)
rootRouter.get("/health", async (req, res) => {
  const services = {
    mysql: "down",
    redis: "down",
    elasticsearch: "down",
    rabbitmq: "down",
  };

  await Promise.all([
    withTimeout(
      prisma.$queryRaw`SELECT 1`.then(() => {
        services.mysql = "up";
      }),
      2500
    ),
    withTimeout(
      redis.ping().then((pong) => {
        if (pong === "PONG") services.redis = "up";
      }),
      2000
    ),
       elasticClient
      ? withTimeout(
          elasticClient
            .ping({}, { maxRetries: 0, requestTimeout: 800 })
            .then((ok) => {
              if (ok) services.elasticsearch = "up";
            }),
          1000
        )
      : Promise.resolve(),
    RABBITMQ_URL
      ? withTimeout(
          checkRabbitHealth().then((ok) => {
            if (ok) services.rabbitmq = "up";
          }),
          1000
        )
      : Promise.resolve(),
  ]);

  const isHealthy = services.mysql === "up" && services.redis === "up";
  return res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "ok" : "degraded",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    services,
  });
});
