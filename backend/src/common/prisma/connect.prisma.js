import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";
import { DATABASE_URL } from "../constants/app.constants.js";

const dbUrl = new URL(DATABASE_URL);

const adapter = new PrismaMariaDb({
  host: dbUrl.hostname,
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.slice(1),
  port: Number(dbUrl.port) || 3307,
  allowPublicKeyRetrieval: true,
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