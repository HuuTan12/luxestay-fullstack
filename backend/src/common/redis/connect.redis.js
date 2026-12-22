import Redis from "ioredis";
import {
  REDIS_HOST,
  REDIS_PASSWORD,
  REDIS_PORT,
  REDIS_URL,
} from "../constants/app.constants.js";

const retryStrategy = (times) => Math.min(times * 50, 2000);

const normalizedRedisUrl = REDIS_URL.trim()
  .replace(/^['"]|['"]$/g, "")
  .replace(/^redis:\/\/([^@]*@[^/]*\.upstash\.io)/i, "rediss://$1");

const useTls =
  normalizedRedisUrl.startsWith("rediss://") ||
  normalizedRedisUrl.includes(".upstash.io") ||
  process.env.REDIS_TLS === "true";

export const redis = normalizedRedisUrl
  ? new Redis(normalizedRedisUrl, {
      retryStrategy,
      ...(useTls ? { tls: { rejectUnauthorized: false } } : {}),
    })
  : new Redis({
      host: REDIS_HOST,
      port: REDIS_PORT,
      ...(REDIS_PASSWORD ? { password: REDIS_PASSWORD } : {}),
      ...(process.env.REDIS_TLS === "true"
        ? { tls: { rejectUnauthorized: false } }
        : {}),
      retryStrategy,
    });

redis.on("connect", () => {
  console.log(" ✅Kết nối redis thành công");
});

redis.on("error", (error) => {
  console.log("❌Kết nối redis thất bại", error.message);
});

export default redis;
