import client from "prom-client";

// Registry riêng của LuxeStay để không bị đụng khi Vitest import nhiều lần
export const register = new client.Registry();

register.setDefaultLabels({ app: "luxestay-api" });

// 1. Thu thập mặc định tài nguyên Node.js (CPU, RAM Heap, Event Loop Lag, GC...)
if (process.env.NODE_ENV !== "test") {
  client.collectDefaultMetrics({
    register,
    prefix: "luxestay_",
  });
}

// 2. Đếm tổng số HTTP Request theo method, route, status_code
export const httpRequestsTotal = new client.Counter({
  name: "luxestay_http_requests_total",
  help: "Tổng số HTTP requests tới LuxeStay API",
  labelNames: ["method", "route", "status_code"],
  registers: [register],
});

// 3. Đo thời gian phản hồi API (Histogram để Grafana tính P50 / P95 / P99 Latency)
export const httpRequestDurationSeconds = new client.Histogram({
  name: "luxestay_http_request_duration_seconds",
  help: "Thời gian xử lý HTTP request (giây)",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register],
});

// 4. Business Metric: Theo dõi tỷ lệ Redis Cache HIT vs MISS
export const cacheEventsTotal = new client.Counter({
  name: "luxestay_cache_events_total",
  help: "Số lần Redis Cache HIT / MISS",
  labelNames: ["cache_key", "result"], // result: hit | miss
  registers: [register],
});

// 5. Business Metric: Đếm số đơn đặt phòng được tạo theo phương thức thanh toán
export const bookingsCreatedTotal = new client.Counter({
  name: "luxestay_bookings_created_total",
  help: "Tổng số đơn đặt phòng đã tạo",
  labelNames: ["payment_method"],
  registers: [register],
});

// Middleware gắn vào Express để tự động đo mọi API request
export const metricsMiddleware = (req, res, next) => {
  if (req.path === "/metrics") return next();

  const endTimer = httpRequestDurationSeconds.startTimer();

  res.on("finish", () => {
    // Chuẩn hóa route (VD: /api/phong-thue/:id thay vì /api/phong-thue/123 để tránh phình cardinality)
    const route = req.route?.path
      ? `${req.baseUrl}${req.route.path}`
      : req.path;
    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode),
    };

    httpRequestsTotal.inc(labels);
    endTimer(labels);
  });

  next();
};