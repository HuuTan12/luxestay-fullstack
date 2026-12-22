import bcrypt from "bcryptjs";
import { ROLE } from "../common/constants/app.constants.js";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";
import redis from "../common/redis/connect.redis.js";

const SALT_ROUND = 10;

export const userService = {
  // 1. Lấy tất cả người dùng (Chỉ ADMIN)
  async getAll() {
    const listUser = await prisma.nguoiDung.findMany({
      orderBy: { id: "desc" },
    });
    return listUser;
  },

  // 2. Lấy người dùng theo ID (Chính chủ hoặc ADMIN)
  async getById(id, currentUser) {
    const targetId = Number(id);

    if (currentUser.role !== ROLE.ADMIN && currentUser.id !== targetId) {
      throw new ForbiddenException(
        "Bạn không có quyền xem thông tin của người khác"
      );
    }

    const user = await prisma.nguoiDung.findUnique({
      where: { id: targetId },
    });
    if (!user) {
      throw new NotFoundException(`Không tìm thấy người dùng với ID: ${id}`);
    }
    return user;
  },

  // 3. Phân trang tìm kiếm người dùng (Chỉ ADMIN)
  async getPaging({ pageIndex = 1, pageSize = 10, keyword = "" } = {}) {
    const page = Math.max(1, Number(pageIndex) || 1);
    const size = Math.max(1, Number(pageSize) || 10);
    const skip = (page - 1) * size;

    const where = keyword
      ? {
          OR: [
            { name: { contains: keyword } },
            { email: { contains: keyword } },
          ],
        }
      : {};

    const [totalRow, data] = await Promise.all([
      prisma.nguoiDung.count({ where }),
      prisma.nguoiDung.findMany({
        where,
        skip,
        take: size,
        orderBy: { id: "desc" },
      }),
    ]);

    return {
      pageIndex: page,
      pageSize: size,
      totalRow,
      keyword,
      data,
    };
  },

  // 4. Tìm kiếm người dùng theo tên (/search/:TenNguoiDung)
  async searchByName(name) {
    return prisma.nguoiDung.findMany({
      where: {
        name: { contains: name },
      },
      orderBy: { id: "desc" },
    });
  },

  // 5. Thêm người dùng mới (Chỉ ADMIN)
  async create(body) {
    const {
      name,
      email,
      password,
      phone,
      birthday,
      gender,
      role = ROLE.USER,
    } = body;

    // Kiểm tra trùng email
    const existingUser = await prisma.nguoiDung.findUnique({
      where: { email },
    });
    if (existingUser) {
      throw new BadRequestException("Email này đã được sử dụng");
    }

    // Băm mật khẩu bằng bcrypt
    const hashedPassword = await bcrypt.hash(password, SALT_ROUND);

    const newUser = await prisma.nguoiDung.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        birthday,
        gender,
        role,
      },
    });
    return newUser;
  },

  // 6. Cập nhật thông tin người dùng (Chính chủ hoặc ADMIN)
  async update(id, body, currentUser) {
    const targetId = Number(id);

    if (currentUser.role !== ROLE.ADMIN && currentUser.id !== targetId) {
      throw new ForbiddenException(
        "Bạn không có quyền chỉnh sửa thông tin người khác"
      );
    }

    const user = await prisma.nguoiDung.findUnique({
      where: { id: targetId },
    });
    if (!user) {
      throw new NotFoundException(`Không tìm thấy người dùng với ID: ${id}`);
    }

    // Nếu có đổi email -> Kiểm tra trùng email với tài khoản khác
    if (body.email && body.email !== user.email) {
      const emailExisted = await prisma.nguoiDung.findUnique({
        where: { email: body.email },
      });
      if (emailExisted) {
        throw new BadRequestException(
          "Email mới đã được sử dụng bởi người khác"
        );
      }
    }

    // Chuẩn bị dữ liệu cập nhật
    const updateData = { ...body };

    // Nếu người dùng có gửi mật khẩu mới -> Băm lại mật khẩu
    if (body.password) {
      updateData.password = await bcrypt.hash(body.password, SALT_ROUND);
    }

    // Không cho phép user thường tự thăng hạng thành ADMIN
    if (currentUser.role !== ROLE.ADMIN && body.role) {
      delete updateData.role;
    }

    const updatedUser = await prisma.nguoiDung.update({
      where: { id: targetId },
      data: updateData,
    });
    return updatedUser;
  },

  // 7. Xóa người dùng (Chỉ ADMIN)
  async remove(id, currentUser) {
    const targetId = Number(id);

    // Không cho Admin tự xóa chính mình
    if (currentUser.id === targetId) {
      throw new BadRequestException(
        "Bạn không thể tự xóa tài khoản của chính mình"
      );
    }

    const user = await prisma.nguoiDung.findUnique({
      where: { id: targetId },
    });
    if (!user) {
      throw new NotFoundException(`Không tìm thấy người dùng với ID: ${id}`);
    }

    await prisma.nguoiDung.delete({
      where: { id: targetId },
    });

    // Thu hồi Refresh Token trên Redis để kết thúc phiên đăng nhập ngay lập tức
    await redis.del(`refresh_token:${targetId}`);

    return true;
  },

  // 8. Upload Avatar cho người dùng
  async uploadAvatar(currentUser, filePath) {
    const updatedUser = await prisma.nguoiDung.update({
      where: { id: currentUser.id },
      data: { avatar: filePath },
    });
    return updatedUser;
  },
};
