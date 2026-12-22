import Redis from "ioredis";
import {
  REDIS_HOST,
  REDIS_PASSWORD,
  REDIS_PORT,
  REDIS_URL,
} from "../constants/app.constants.js";

const retryStrategy = (times) => Math.min(times * 50, 2000);

export const redis = REDIS_URL
  ? new Redis(REDIS_URL, {
      retryStrategy,
      ...(REDIS_URL.startsWith("rediss://")
        ? { tls: { rejectUnauthorized: false } }
        : {}),
    })
  : new Redis({
      host: REDIS_HOST,
      port: REDIS_PORT,
      ...(REDIS_PASSWORD ? { password: REDIS_PASSWORD } : {}),
      retryStrategy,
    });

redis.on("connect", () => {
  console.log(" ✅Kết nối redis thành công");
});

redis.on("error", (error) => {
  console.log("❌Kết nối redis thất bại", error.message);
});

export default redis;
