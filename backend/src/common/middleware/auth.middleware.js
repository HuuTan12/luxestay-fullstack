import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET } from "../constants/app.constants.js";
import { ForbiddenException, UnauthorizedException } from "../helpers/error.helpers.js";
import prisma from "../prisma/connect.prisma.js";
import redis from "../redis/connect.redis.js";

//Authentication: Xác thực người dùng là ai.

//Authorization: Kiểm tra người dùng có quyền thực hiện hành động không.

// 1. Middleware bảo vệ route (Xác thực đăng nhập)
export const protect = async (req, res, next) => {
  // Lấy token từ header (hỗ trợ cả Bearer Token lẫn header 'token' của CyberSoft)
  let token = null;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  } else if (req.headers.token) {
    token = req.headers.token;
  }

  // Nếu không gửi kèm token
  if (!token) {
    throw new UnauthorizedException("Vui lòng đăng nhập để thực hiện chức năng này");
  }

  // ⚡ KIỂM TRA REDIS BLACKLIST: Token này đã từng bị đăng xuất chưa?
  const isBlacklisted = await redis.get(`blacklist:${token}`);
  if (isBlacklisted) {
    throw new UnauthorizedException("Phiên đăng nhập đã kết thúc (Token đã bị thu hồi), vui lòng đăng nhập lại");
  }

  // Giải mã token (Nếu sai hoặc hết hạn, Express 5 + handleError sẽ tự động bắt)
  const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);

  // Tìm người dùng trong DB để đảm bảo tài khoản vẫn tồn tại
  const user = await prisma.nguoiDung.findUnique({
    where: { id: decoded.id },
  });

  if (!user) {
    throw new UnauthorizedException("Người dùng không còn tồn tại trong hệ thống");
  }

  // Gán thông tin user vào req để các controller phía sau dùng được (req.user)
  req.user = user;
  req.token = token;

  next();
};

// 2. Middleware phân quyền theo Vai Trò (ADMIN, USER)
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ForbiddenException("Bạn không có quyền thực hiện hành động này");
    }
    next();
  };
};
