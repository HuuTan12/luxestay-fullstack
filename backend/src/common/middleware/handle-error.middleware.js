import jwt from "jsonwebtoken";
import multer from "multer";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { responseError } from "../helpers/respone.helpers.js";
import { logger } from "../logger/logger.js";

// Hàm phân loại lỗi để trả về đúng StatusCode và Message
const getStatusAndMessage = (err) => {
  // 1. Lỗi nghiệp vụ được định nghĩa sẵn (AppException: BadRequest, NotFound...)
  if (err.statusCode) {
    return [err.statusCode, err.message];
  }

  // 2. Lỗi do kiểm tra dữ liệu bằng Zod (ZodError)
  if (err instanceof ZodError) {
    const issues = err.issues || err.errors || [];
    const errorDetails = issues.map((e) => `${e.path.join(".")}: ${e.message}`).join(", ");
    return [400, `Dữ liệu không hợp lệ: ${errorDetails}`];
  }

  // 3. Lỗi Token JWT
  if (err instanceof jwt.TokenExpiredError) {
    return [401, "Token đã hết hạn, vui lòng đăng nhập lại hoặc refresh token"];
  }
  if (err instanceof jwt.JsonWebTokenError) {
    return [401, "Token không hợp lệ"];
  }

  // 4. Lỗi Upload ảnh Multer (file quá lớn, sai định dạng)
  if (err instanceof multer.MulterError) {
    return [400, `Lỗi upload file: ${err.message}`];
  }

  // 5. Lỗi Database Prisma
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return [400, "Dữ liệu này đã tồn tại trong hệ thống (trùng lặp)"];
    if (err.code === "P2003") return [400, "Dữ liệu khóa ngoại liên kết không tồn tại"];
    if (err.code === "P2025") return [404, "Không tìm thấy dữ liệu trong Database"];
  }

  // 6. Lỗi Parse JSON body
  if (err.type === "entity.parse.failed") {
    return [400, "Body JSON gửi lên bị sai cú pháp"];
  }

  // 7. Lỗi chưa xác định (500)
  return [500, "Lỗi máy chủ nội bộ (Internal Server Error)"];
};

// Middleware bắt lỗi của Express (Phải có đủ 4 tham số: err, req, res, next)
export const handleError = (err, req, res, next) => {
  const [statusCode, message] = getStatusAndMessage(err);

  if (statusCode === 500) {
    logger.error( { requestId: req.requestId, path: req.originalUrl, err }, "Unhandled server error")
  }
   const isProd = process.env.NODE_ENV === "production";

  res.status(statusCode).json(responseError(message, statusCode, isProd ? undefined : err.stack));
};

