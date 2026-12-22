import { ROLE } from "../common/constants/app.constants.js";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";

// Thông tin chi tiết kèm theo (tên và avatar người bình luận, tên phòng)
const INCLUDE_DETAIL = {
  nguoiDung: {
    select: {
      id: true,
      name: true,
      avatar: true,
    },
  },
  phong: {
    select: {
      id: true,
      tenPhong: true,
    },
  },
};

export const binhLuanService = {
  // 1. Lấy tất cả bình luận (Public)
  async getAll() {
    return prisma.binhLuan.findMany({
      include: INCLUDE_DETAIL,
      orderBy: { id: "desc" },
    });
  },

  // 2. Lấy bình luận theo ID
  async getById(id) {
    const binhLuan = await prisma.binhLuan.findUnique({
      where: { id: Number(id) },
      include: INCLUDE_DETAIL,
    });

    if (!binhLuan) {
      throw new NotFoundException(`Không tìm thấy bình luận với ID: ${id}`);
    }

    return binhLuan;
  },

  // 3. Lấy bình luận theo phòng (/lay-binh-luan-theo-phong/:MaPhong)
  async getByPhong(maPhong) {
    return prisma.binhLuan.findMany({
      where: { maPhong: Number(maPhong) },
      include: INCLUDE_DETAIL,
      orderBy: { id: "desc" },
    });
  },

  // 4. Tạo bình luận mới
  async create(body, currentUser) {
    const { maPhong, noiDung, saoBinhLuan = 5 } = body;

    // Kiểm tra xem phòng có tồn tại thật trong DB không
    const phong = await prisma.phong.findUnique({
      where: { id: Number(maPhong) },
    });
    if (!phong) {
      throw new NotFoundException(`Phòng có ID ${maPhong} không tồn tại`);
    }
    // Chỉ cho phép đánh giá nếu người dùng đã từng đặt phòng này
    if (currentUser.role !== ROLE.ADMIN) {
      const hasBooking = await prisma.datPhong.findFirst({
        where: {
          maPhong: Number(maPhong),
          maNguoiDung: currentUser.id,
          trangThai: { not: "CANCELLED" },
        },
      });
       if (!hasBooking) {
        throw new BadRequestException(
          "Bạn chỉ có thể đánh giá sau khi đã đặt trải nghiệm phòng này!"
        );
      }
      // Chống spam đánh giá lặp lại cùng 1 phòng
      const alreadyReviewed = await prisma.binhLuan.findFirst({
        where: {
          maPhong: Number(maPhong),
          maNguoiBinhLuan: currentUser.id,
        },
      });
      if (alreadyReviewed) {
        throw new BadRequestException("Bạn đã gửi đánh giá cho phòng này rồi!");
      }

    }

    const newComment = await prisma.binhLuan.create({
      data: {
        maPhong: Number(maPhong),
        maNguoiBinhLuan: currentUser.id, // Lấy ID người đăng nhập từ token
        noiDung: String(noiDung).trim(),
        saoBinhLuan: Number(saoBinhLuan),
      },
      include: INCLUDE_DETAIL,
    });

    return newComment;
  },

  // 5. Cập nhật bình luận
  async update(id, body, currentUser) {
    const comment = await this.getById(id);

    // Bảo mật: Chỉ chính chủ viết bình luận hoặc ADMIN mới được sửa
    if (
      currentUser.role !== ROLE.ADMIN &&
      comment.maNguoiBinhLuan !== currentUser.id
    ) {
      throw new ForbiddenException(
        "Bạn không có quyền chỉnh sửa bình luận của người khác",
      );
    }

    const updated = await prisma.binhLuan.update({
      where: { id: Number(id) },
      data: {
        noiDung: body.noiDung ? String(body.noiDung).trim() : comment.noiDung,
        saoBinhLuan: body.saoBinhLuan
          ? Number(body.saoBinhLuan)
          : comment.saoBinhLuan,
      },
      include: INCLUDE_DETAIL,
    });

    return updated;
  },

  // 6. Xóa bình luận
  async remove(id, currentUser) {
    const comment = await this.getById(id);

    // Bảo mật: Chỉ chính chủ hoặc ADMIN mới được xóa
    if (
      currentUser.role !== ROLE.ADMIN &&
      comment.maNguoiBinhLuan !== currentUser.id
    ) {
      throw new ForbiddenException(
        "Bạn không có quyền xóa bình luận của người khác",
      );
    }

    await prisma.binhLuan.delete({
      where: { id: Number(id) },
    });

    return true;
  },
};
