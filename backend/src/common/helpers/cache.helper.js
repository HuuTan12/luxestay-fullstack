import redis from "../redis/connect.redis.js";

/**
 * Cache-Aside helper cho danh sách dạng mảng:
 * - Fail-open khi Redis gián đoạn (tự fallback về database).
 * - Không đọc/ghi cache rỗng `[]` để tránh kẹt dữ liệu trống sau khi seed.
 */
export async function getOrSetListCache(cacheKey, ttlSeconds, fetcher) {
  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fail-open: bỏ qua lỗi Redis để vẫn truy vấn được DB
  }

  const freshList = await fetcher();

  if (Array.isArray(freshList) && freshList.length > 0) {
    try {
      await redis.setex(cacheKey, ttlSeconds, JSON.stringify(freshList));
    } catch {
      // Bỏ qua nếu ghi cache lỗi
    }
  }

  return freshList;
}
