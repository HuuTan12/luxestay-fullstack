import Redis from "ioredis";
import { REDIS_HOST, REDIS_PORT, REDIS_URL } from "../constants/app.constants.js";

const commonOptions = {
  protocol: 2, // Dùng RESP2 ổn định cho cả Docker local lẫn Upstash Cloud
  family: 4,
  disableClientInfo: true,
  enableReadyCheck: false,
  keepAlive: 30000,
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => Math.min(times * 50, 2000),
};

const url = REDIS_URL.trim();

// Cloud (rediss://) bật TLS; Local (Docker) dùng host & port
export const redis = url
  ? new Redis(url, {
      ...commonOptions,
      ...(url.startsWith("rediss://") ? { tls: { rejectUnauthorized: false } } : {}),
    })
  : new Redis({
      host: REDIS_HOST,
      port: REDIS_PORT,
      ...commonOptions,
    });

redis.on("ready", () => {
  console.log("✅ Kết nối Redis thành công");
});

redis.on("error", (error) => {
  console.log("❌ Kết nối Redis thất bại:", error.message);
});

export default redis;
