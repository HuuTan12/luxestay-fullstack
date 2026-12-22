import Redis from "ioredis";
import { REDIS_HOST, REDIS_PORT } from "../constants/app.constants.js";

export const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  retryStrategy(times) {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

redis.on("connect", () => {
  console.log(" ✅Kết nối redis thành công");
});

redis.on("error", (error) => {
  console.log("❌Kết nối redis thất bại", error.message);
});

export default redis;
