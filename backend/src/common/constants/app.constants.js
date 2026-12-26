import "dotenv/config";

// Cổng chạy server
export const PORT = process.env.PORT || 3069;

// Database MySQL (có fallback mặc định khi chạy trong môi trường CI/CD)
export const DATABASE_URL =
  process.env.DATABASE_URL ||
  "mysql://root:root@localhost:3307/database_airBNB";

// Redis Cache & Rate Limit
export const REDIS_URL = process.env.REDIS_URL || "";
export const REDIS_HOST = process.env.REDIS_HOST || "127.0.0.1";
export const REDIS_PORT = Number(process.env.REDIS_PORT) || 6379;
export const REDIS_PASSWORD = process.env.REDIS_PASSWORD || undefined;
const isProd = process.env.NODE_ENV === "production";

// Elasticsearch
export const ELASTICSEARCH_NODE =
  process.env.ELASTICSEARCH_NODE || (isProd ? "" : "http://127.0.0.1:9200");

// JWT Secret Key & Thời hạn
export const ACCESS_TOKEN_SECRET =
  process.env.ACCESS_TOKEN_SECRET ||
  "airbnb_super_access_token_secret_key_2026";
export const ACCESS_TOKEN_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES || "15m";
export const REFRESH_TOKEN_SECRET =
  process.env.REFRESH_TOKEN_SECRET ||
  "airbnb_super_refresh_token_secret_key_2026";
export const REFRESH_TOKEN_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES || "7d";

// Vai trò phân quyền
export const ROLE = {
  ADMIN: "ADMIN",
  USER: "USER",
};

export const VNP_TMN_CODE = process.env.VNP_TMN_CODE || "";
export const VNP_HASH_SECRET =
  process.env.VNP_HASH_SECRET || "vnpay_airbnb_enterprise_secret_2026";
export const VNP_URL =
  process.env.VNP_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
export const VNP_RETURN_URL =
  process.env.VNP_RETURN_URL || "http://localhost:5173/payment-result";

export const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
export const SMTP_PORT = Number(process.env.SMTP_PORT) || 587;
export const SMTP_USER = process.env.SMTP_USER || "";
export const SMTP_PASS = process.env.SMTP_PASS || "";
export const MAIL_FROM =
  process.env.MAIL_FROM || '"LuxeStay Hospitality" <no-reply@luxestay.vn>';

export const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
export const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-flash-lite-latest";

export const RABBITMQ_URL =
  process.env.RABBITMQ_URL || (isProd ? "" : "amqp://guest:guest@localhost:5672");
export const BOOKING_HOLD_MINUTES =
  Number(process.env.BOOKING_HOLD_MINUTES) || 15;

export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "";
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || "";
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || "";

// Danh sách domain Frontend được phép gọi API (phân cách bằng dấu phẩy khi deploy Vercel)
export const CORS_ORIGINS = (
  process.env.CORS_ORIGINS || "http://localhost:3000,http://localhost:5173"
)
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);

//token bảo vệ endpoint trên production
export const METRICS_TOKEN = process.env.METRICS_TOKEN || "";
// Fail-fast: Chặn khởi động server nếu lên Production mà quên đặt JWT Secret
if (process.env.NODE_ENV === "production") {
  if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
    throw new Error(
      "❌ CRITICAL: Thiếu ACCESS_TOKEN_SECRET hoặc REFRESH_TOKEN_SECRET trong môi trường production!",
    );
  }
}
