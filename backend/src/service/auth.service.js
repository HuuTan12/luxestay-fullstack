// Service xử lý xác thực, mã hóa mật khẩu Bcrypt, cấp/xoay vòng JWT và lưu phiên trên Redis

import bcrypt from "bcryptjs";
import crypto from "crypto";
import dns from "dns/promises";
import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_EXPIRES,
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_EXPIRES,
  REFRESH_TOKEN_SECRET,
  ROLE,
} from "../common/constants/app.constants.js";
import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from "../common/helpers/error.helpers.js";
import { mailService } from "../common/mail/mail.service.js";
import prisma from "../common/prisma/connect.prisma.js";
import redis from "../common/redis/connect.redis.js";

const SALT_ROUND = 10;
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 ngày cho redis

// Khởi tạo cặp Access Token & Refresh Token
const generateAccessToken = (userId) => {
  const accessToken = jwt.sign({ id: userId }, ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES,
  });

  const refreshToken = jwt.sign({ id: userId }, REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES,
  });
  return {
    accessToken,
    refreshToken,
  };
};

const validateEmailDomain = async (email) => {
  const domain = email?.split("@")[1];
  if (!domain || process.env.NODE_ENV === "test") return;
  try {
    const mxRecords = await dns.resolveMx(domain);
    if (!mxRecords || mxRecords.length === 0) {
      throw new BadRequestException("Tên miền email không tồn tại!");
    }
  } catch (err) {
    if (err instanceof BadRequestException) throw err;
    if (["ENOTFOUND", "ENODATA", "EBADNAME"].includes(err.code)) {
      throw new BadRequestException(
        "Tên miền email không tồn tại trên thực tế, vui lòng kiểm tra lại (VD: @gmail.com)!"
      );
    }
  }
};

export const authService = {
  //đăng kí tài khoản
  async register(body) {
    const { name, password, phone, birthday, gender } = body;
    const email = body.email.trim().toLowerCase();
    await validateEmailDomain(email);

    const userExits = await prisma.nguoiDung.findUnique({
      where: {
        email,
      },
    });
    //kiểm tra email
    if (userExits) {
      throw new BadRequestException("Email đã được sử dụng");
    }
    //băm mật khẩu
    const hashPassword = await bcrypt.hash(password, SALT_ROUND);
    //tạo user mới
    const newUser = await prisma.nguoiDung.create({
      data: {
        name,
        email,
        password: hashPassword,
        phone,
        birthday,
        gender,
        role: ROLE.USER,
      },
    });
    const { password: _, ...userInfo } = newUser;
    return userInfo;
  },

  //đăng nhập
  async login(body) {
    const { email, password } = body;

    // Tìm người dùng theo email kèm mật khẩu đã băm để đối chiếu
    const user = await prisma.nguoiDung.findUnique({
      where: {
        email,
      },
      omit: {
        password: false,
      },
    });
    const isPasswordValid =
      user && (await bcrypt.compare(password, user.password));
    if (!isPasswordValid) {
      throw new BadRequestException("Email hoặc mật khẩu không chính xác");
    }
    // Chặn thiết bị khác đăng nhập khi tài khoản đang mở QR thanh toán (5 phút)
    const checkoutTtl = await redis.ttl(`checkout_lock:user:${user.id}`);
    if (checkoutTtl > 0) {
      throw new ConflictException(
        `Tài khoản đang thực hiện thanh toán QR trên thiết bị khác! Vui lòng hoàn tất giao dịch hoặc thử lại sau ${checkoutTtl} giây.`
      );
    }
    //tạo token mới
    const token = generateAccessToken(user.id);
    //lưu vào redis
    await redis.setex(
      `refresh_token:${user.id}`,
      REFRESH_TOKEN_TTL,
      token.refreshToken,
    );
    // Giấu mật khẩu trước khi trả về cho client
    const { password: _, ...userInfo } = user;
    return {
      user: userInfo,
      ...token,
    };
  },
  // 3. REFRESH TOKEN (Cấp mới Access Token khi hết hạn)
  async refreshToken(refreshToken) {
    if (!refreshToken) {
      throw new UnauthorizedException("Vui lòng cung cấp Refresh Token");
    }
    // Giải mã và kiểm tra hạn của Refresh Token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
    } catch (err) {
      throw new UnauthorizedException(
        "Refresh Token không hợp lệ hoặc đã hết hạn",
      );
    }
    // Kiểm tra xem token này có khớp với token đang lưu trong Redis không
    const savedToken = await redis.get(`refresh_token:${decoded.id}`);
    if (savedToken !== refreshToken) {
      throw new UnauthorizedException(
        "Refresh Token đã bị thu hồi hoặc không chính xác",
      );
    }
    // Tạo cặp token mới (Token Rotation - xoay vòng bảo mật)
    const newTokens = generateAccessToken(decoded.id);
    // Cập nhật Refresh Token mới vào Redis
    await redis.setex(
      `refresh_token:${decoded.id}`,
      REFRESH_TOKEN_TTL,
      newTokens.refreshToken,
    );
    return newTokens;
  },
  // 4. ĐĂNG XUẤT (Xóa Refresh Token & Đưa Access Token vào Blacklist Redis)
  async logout(userId, accessToken) {
    // 1. Xóa Refresh Token khỏi Redis
    await redis.del(`refresh_token:${userId}`);
    // 2. Đưa Access Token cũ vào Blacklist Redis (chặn không cho dùng lại trong 15 phút)
    if (accessToken) {
      await redis.setex(`blacklist:${accessToken}`, 15 * 60, "revoked");
    }
    return true;
  },

  //đăng kí gửi otp 6 số về email , lưu redis 5p
  async sendRegisterOtp(body) {
    const { name, password, phone, birthday, gender } = body;
    const email = body.email.trim().toLowerCase();
    await validateEmailDomain(email);

    const userExists = await prisma.nguoiDung.findUnique({ where: { email } });
    if (userExists) {
      throw new BadRequestException("Email đã được sử dụng");
    }

    const cooldownTtl = await redis.ttl(`otp_cooldown:register:${email}`);
    if (cooldownTtl > 0) {
      throw new BadRequestException(
        `Vui lòng đợi ${cooldownTtl} giây trước khi gửi lại mã OTP`
      );
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const hashPassword = await bcrypt.hash(password, SALT_ROUND);

    await redis.setex(
      `pending_register:${email}`,
      300,
      JSON.stringify({
        name,
        email,
        password: hashPassword,
        phone,
        birthday,
        gender,
        otp,
        attempts: 0,
      })
    );
    await redis.setex(`otp_cooldown:register:${email}`, 60, "1");

    try {
      await mailService.sendRegisterOTP(email, name, otp);
    } catch (err) {
      await redis.del(
        `pending_register:${email}`,
        `otp_cooldown:register:${email}`
      );
      throw new BadRequestException(
        "Không thể gửi email OTP, vui lòng kiểm tra lại địa chỉ email!"
      );
    }

    return { email, expiresIn: 300, cooldown: 60 };
  },

  // Bước 2 Đăng ký: Kiểm tra OTP trong Redis & tạo tài khoản vào MySQL
  async verifyRegisterOtp(body) {
    const email = body.email.trim().toLowerCase();
    const otp = String(body.otp).trim();

    const raw = await redis.get(`pending_register:${email}`);
    if (!raw) {
      throw new BadRequestException(
        "Mã OTP đã hết hạn hoặc chưa được yêu cầu, vui lòng đăng ký lại!"
      );
    }

    const pending = JSON.parse(raw);

    if (pending.otp !== otp) {
      const nextAttempts = (pending.attempts || 0) + 1;
      if (nextAttempts >= 5) {
        await redis.del(`pending_register:${email}`);
        throw new BadRequestException(
          "Bạn đã nhập sai OTP quá 5 lần, vui lòng gửi lại mã mới!"
        );
      }
      const ttl = await redis.ttl(`pending_register:${email}`);
      await redis.setex(
        `pending_register:${email}`,
        Math.max(ttl, 1),
        JSON.stringify({ ...pending, attempts: nextAttempts })
      );
      throw new BadRequestException(
        `Mã OTP không đúng! Bạn còn ${5 - nextAttempts} lần thử.`
      );
    }

    const userExists = await prisma.nguoiDung.findUnique({ where: { email } });
    if (userExists) {
      await redis.del(`pending_register:${email}`);
      throw new BadRequestException("Email đã được sử dụng");
    }

    const newUser = await prisma.nguoiDung.create({
      data: {
        name: pending.name,
        email: pending.email,
        password: pending.password,
        phone: pending.phone,
        birthday: pending.birthday,
        gender: pending.gender,
        role: ROLE.USER,
      },
    });

    await redis.del(
      `pending_register:${email}`,
      `otp_cooldown:register:${email}`
    );

    const { password: _, ...userInfo } = newUser;
    return userInfo;
  },
    // Bước 1 Quên mật khẩu: Gửi OTP 6 số qua Gmail & lưu Redis 5 phút
  async forgotPassword(body) {
    const email = body.email.trim().toLowerCase();
    const user = await prisma.nguoiDung.findUnique({ where: { email } });
    if (!user) {
      throw new BadRequestException("Không tìm thấy tài khoản với email này!");
    }

    const cooldownTtl = await redis.ttl(`otp_cooldown:reset:${email}`);
    if (cooldownTtl > 0) {
      throw new BadRequestException(
        `Vui lòng đợi ${cooldownTtl} giây trước khi gửi lại mã OTP`
      );
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    await redis.setex(
      `reset_otp:${email}`,
      300,
      JSON.stringify({ otp, attempts: 0 })
    );
    await redis.setex(`otp_cooldown:reset:${email}`, 60, "1");

    try {
      await mailService.sendResetPasswordOTP(user.email, user.name, otp);
    } catch (err) {
      await redis.del(`reset_otp:${email}`, `otp_cooldown:reset:${email}`);
      throw new BadRequestException("Không thể gửi email OTP lúc này, vui lòng thử lại!");
    }

    return { email, expiresIn: 300, cooldown: 60 };
  },

  // Bước 2 Quên mật khẩu: Kiểm tra OTP, đổi mật khẩu & thu hồi Refresh Token cũ
  async resetPassword(body) {
    const email = body.email.trim().toLowerCase();
    const otp = String(body.otp).trim();
    const { newPassword } = body;

    const raw = await redis.get(`reset_otp:${email}`);
    if (!raw) {
      throw new BadRequestException("Mã OTP đã hết hạn hoặc chưa được yêu cầu!");
    }

    const saved = JSON.parse(raw);
    if (saved.otp !== otp) {
      const nextAttempts = (saved.attempts || 0) + 1;
      if (nextAttempts >= 5) {
        await redis.del(`reset_otp:${email}`);
        throw new BadRequestException("Nhập sai OTP quá 5 lần, vui lòng yêu cầu mã mới!");
      }
      const ttl = await redis.ttl(`reset_otp:${email}`);
      await redis.setex(
        `reset_otp:${email}`,
        Math.max(ttl, 1),
        JSON.stringify({ ...saved, attempts: nextAttempts })
      );
      throw new BadRequestException(
        `Mã OTP không đúng! Bạn còn ${5 - nextAttempts} lần thử.`
      );
    }

    const user = await prisma.nguoiDung.findUnique({ where: { email } });
    if (!user) {
      throw new BadRequestException("Tài khoản không tồn tại!");
    }

    const hashPassword = await bcrypt.hash(newPassword, SALT_ROUND);
    await prisma.nguoiDung.update({
      where: { id: user.id },
      data: { password: hashPassword },
    });

    // Xóa OTP & thu hồi Refresh Token cũ trên Redis để bảo mật phiên đăng nhập
    await redis.del(
      `reset_otp:${email}`,
      `otp_cooldown:reset:${email}`,
      `refresh_token:${user.id}`
    );

    return true;
  },
    // 6. Đổi mật khẩu khi đã đăng nhập (kiểm tra pass cũ & xoay vòng Refresh Token)
  async changePassword(userId, body) {
    const { currentPassword, newPassword } = body;

    const user = await prisma.nguoiDung.findUnique({
      where: { id: Number(userId) },
      omit: { password: false },
    });
    if (!user) {
      throw new BadRequestException("Không tìm thấy tài khoản!");
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException("Mật khẩu hiện tại không chính xác!");
    }

    const hashPassword = await bcrypt.hash(newPassword, SALT_ROUND);
    await prisma.nguoiDung.update({
      where: { id: user.id },
      data: { password: hashPassword },
    });

    // Xoay vòng token mới cho phiên hiện tại & vô hiệu hóa Refresh Token cũ trên các máy khác
    const newTokens = generateAccessToken(user.id);
    await redis.setex(
      `refresh_token:${user.id}`,
      REFRESH_TOKEN_TTL,
      newTokens.refreshToken
    );

    return newTokens;
  },

};
