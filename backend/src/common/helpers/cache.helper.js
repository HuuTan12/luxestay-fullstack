import redis from "../redis/connect.redis.js";

/**
 * Cache-Aside helper dùng chung với cơ chế fail-open:
 * - Tự động fallback về DB nếu Redis gián đoạn.
 * - Khi `allowEmpty = false`, không đọc/ghi cache cho mảng rỗng `[]`.
 */
export async function getOrSetCache(
  cacheKey,
  ttlSeconds,
  fetcher,
  { allowEmpty = true } = {},
) {
  try {
    const cached = await redis.get(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      const isValid = allowEmpty
        ? parsed !== null && parsed !== undefined
        : Array.isArray(parsed) && parsed.length > 0;
      if (isValid) {
        return parsed;
      }
    }
  } catch {
    // Fail-open: bỏ qua lỗi Redis để vẫn truy vấn được DB
  }

  const freshData = await fetcher();

  const shouldCache = allowEmpty
    ? freshData !== null && freshData !== undefined
    : Array.isArray(freshData) && freshData.length > 0;

  if (shouldCache) {
    try {
      await redis.setex(cacheKey, ttlSeconds, JSON.stringify(freshData));
    } catch {
      // Bỏ qua nếu ghi cache lỗi
    }
  }

  return freshData;
}

export async function getOrSetListCache(cacheKey, ttlSeconds, fetcher) {
  return getOrSetCache(cacheKey, ttlSeconds, fetcher, { allowEmpty: false });
}

/**
 * Xóa nhiều cache key trên Redis an toàn (fail-open).
 */
export async function invalidateCache(...cacheKeys) {
  const uniqueKeys = [...new Set(cacheKeys.filter(Boolean))];
  if (uniqueKeys.length === 0) return;

  try {
    await redis.del(...uniqueKeys);
  } catch {
    // Fail-open: không làm hỏng thao tác ghi DB nếu Redis gián đoạn
  }
}

export const cachePublic = (seconds = 60) => (req, res, next) => {
  res.set(
    "Cache-Control",
    `public, max-age=${seconds}, stale-while-revalidate=${seconds * 2}`,
  );
  next();
};
