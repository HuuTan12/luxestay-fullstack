import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";
import { DATABASE_URL } from "../constants/app.constants.js";

const dbUrl = new URL(DATABASE_URL);
const sslParam = dbUrl.searchParams.get("ssl");
const sslMode =
  dbUrl.searchParams.get("ssl-mode") || dbUrl.searchParams.get("sslmode");
const sslAccept = dbUrl.searchParams.get("sslaccept");

let sslConfig;
if (sslParam) {
  try {
    sslConfig = JSON.parse(sslParam);
  } catch {
    sslConfig = sslParam === "false" ? false : { rejectUnauthorized: false };
  }
} else if (sslAccept) {
  sslConfig = { rejectUnauthorized: sslAccept === "strict" };
} else if (sslMode && sslMode.toUpperCase() !== "DISABLED") {
  sslConfig = {
    rejectUnauthorized: process.env.MYSQL_SSL_REJECT_UNAUTHORIZED === "true",
  };
} else if (process.env.MYSQL_SSL === "true") {
  sslConfig = {
    rejectUnauthorized: process.env.MYSQL_SSL_REJECT_UNAUTHORIZED === "true",
  };
}

const adapter = new PrismaMariaDb({
  host: dbUrl.hostname,
  user: decodeURIComponent(dbUrl.username),
  password: decodeURIComponent(dbUrl.password),
  database: dbUrl.pathname.slice(1),
  port: Number(dbUrl.port) || 3307,
  allowPublicKeyRetrieval: true,
  ...(sslConfig !== undefined ? { ssl: sslConfig } : {}),
});

export const prisma = new PrismaClient({
  adapter,
  omit: {
    nguoiDung: { password: true },
  },
});

try {
  await prisma.$queryRaw`SELECT 1 + 1 AS result`;
  console.log("✅ Kết nối Prisma MySQL thành công!");
} catch (error) {
  console.error("❌ Kết nối Prisma MySQL thất bại:", error);
}

export default prisma;