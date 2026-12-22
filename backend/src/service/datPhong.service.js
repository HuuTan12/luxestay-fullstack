import { ROLE } from "../common/constants/app.constants.js";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "../common/helpers/error.helpers.js";
import { mailService } from "../common/mail/mail.service.js";
import { voucherService } from "./voucher.service.js";
import prisma from "../common/prisma/connect.prisma.js";
import redis from "../common/redis/connect.redis.js"
import {
  ROUTING_KEYS,
  publishEvent,
  scheduleBookingExpiration,
} from "../common/rabbitmq/connect.rabbitmq.js";

import crypto from "crypto";
const RELEASE_LOCK_LUA = `
  if redis.call("get", KEYS[1]) == ARGV[1] then
    return redis.call("del", KEYS[1])
  else
    return 0
  end
`;

// Thông tin chi tiết kèm theo khi lấy đơn đặt phòng
const INCLUDE_DETAIL = {
  phong: {
    select: {
      id: true,
      tenPhong: true,
      giaTien: true,
      hinhAnh: true,
      khach: true,
    },
  },
  nguoiDung: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
};

export const datPhongService = {
  // 1. Lấy tất cả đơn đặt phòng (Admin)
  async getAll() {
    const getListPhong = await prisma.datPhong.findMany({
      include: INCLUDE_DETAIL,
      orderBy: { id: "desc" },
    });
    return getListPhong;
  },

  // 2. Lấy phòng theo ID (hỗ trợ cả getById lẫn getPhongByID)
  async getById(id, currentUser) {
    const bookingID = await prisma.datPhong.findUnique({
      where: { id: Number(id) },
      include: INCLUDE_DETAIL,
    });
    if (!bookingID) {
      throw new NotFoundException(`Không tìm thấy đơn đặt phòng với ID: ${id}`);
    }
    // Người đặt hoặc Admin mới có quyền xem
    if (
      currentUser.role !== ROLE.ADMIN &&
      bookingID.maNguoiDung !== currentUser.id
    ) {
      throw new ForbiddenException(
        "Bạn không có quyền xem đơn đặt phòng của người khác"
      );
    }
    return bookingID;
  },

  // Alias để không bao giờ bị lệch tên hàm
  async getPhongByID(id, currentUser) {
    return this.getById(id, currentUser);
  },

  // 3. Lấy lịch sử đặt phòng theo người dùng
  async getByUser(maNguoiDung, currentUser) {
    if (
      currentUser.role !== ROLE.ADMIN &&
      Number(maNguoiDung) !== currentUser.id
    ) {
      throw new ForbiddenException(
        "Bạn không có quyền xem lịch sử đặt phòng của người này"
      );
    }
    const listBooking = await prisma.datPhong.findMany({
      where: { maNguoiDung: Number(maNguoiDung) },
      include: INCLUDE_DETAIL,
      orderBy: { id: "desc" },
    });
    return listBooking;
  },

  async create(body, currentUser) {
  const {
    maPhong,
    ngayDen,
    ngayDi,
    soLuongKhach,
    phuongThucTT = "VNPAY",
    maGiamGia,
  } = body;
  const checkIn = new Date(ngayDen);
  const checkOut = new Date(ngayDi);

  // 1. Kiểm tra ngày hợp lệ
  if (checkIn >= checkOut) {
    throw new BadRequestException("Ngày đi (ngayDi) phải sau ngày đến (ngayDen)");
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (checkIn < today) {
    throw new BadRequestException("Ngày đến không được ở trong quá khứ");
  }
  if (phuongThucTT !== "PAY_ON_ARRIVAL") {
    const pendingCount = await prisma.datPhong.count({
      where: {
        maNguoiDung: currentUser.id,
        trangThai: "PENDING",
        phuongThucTT: { not: "PAY_ON_ARRIVAL" },
      },
    });

    if (pendingCount >= 2) {
      throw new BadRequestException(
        "Bạn đang có 2 đơn chờ thanh toán QR chưa hoàn tất. Vui lòng thanh toán hoặc hủy bớt trước khi đặt thêm!"
      );
    }
  }
  // 2. 🔐 REDIS DISTRIBUTED LOCK: Chống 2 người đặt cùng 1 phòng tại cùng 1 mili-giây
   const lockKey = `lock:room:${Number(maPhong)}`;
  const lockToken = crypto.randomUUID();
  const acquiredLock = await redis.set(lockKey, lockToken, "EX", 10, "NX");
  if (!acquiredLock) {
    throw new ConflictException(
      "Phòng này đang có khách khác tiến hành đặt cùng lúc, vui lòng thử lại sau vài giây!"
    );
  }

  try {
    // 3. Kiểm tra phòng tồn tại & Sức chứa tối đa
    const phong = await prisma.phong.findUnique({
      where: { id: Number(maPhong) },
    });
    if (!phong) {
      throw new NotFoundException(`Phòng có ID ${maPhong} không tồn tại`);
    }
    if (Number(soLuongKhach) > phong.khach) {
      throw new BadRequestException(
        `Phòng này chỉ chứa tối đa ${phong.khach} khách`
      );
    }

    // 4. Kiểm tra trùng lịch (chỉ tính các đơn CHƯA BỊ HỦY)
    const existingBooking = await prisma.datPhong.findFirst({
      where: {
        maPhong: Number(maPhong),
        trangThai: { not: "CANCELLED" },
        AND: [{ ngayDen: { lt: checkOut } }, { ngayDi: { gt: checkIn } }],
      },
    });
    if (existingBooking) {
      throw new ConflictException(
        "Phòng đã có người đặt trong khoảng thời gian này, vui lòng chọn ngày khác!"
      );
    }

    // 5. Tính số đêm & tổng tiền trực tiếp từ giá gốc trong Database (chống sửa giá ở Client)
    const soDem = Math.max(
      1,
      Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
    );
    const tongTienGoc = soDem * phong.giaTien;

    // 5b. Áp dụng mã giảm giá (nếu có) và trừ lượt dùng nguyên tử trong Prisma Transaction
    let appliedCode = null;
    let tienGiam = 0;
    let appliedVoucher = null;

    if (maGiamGia && String(maGiamGia).trim()) {
      await voucherService.ensureDefaultVouchers();
      const normalizedCode = String(maGiamGia).trim().toUpperCase();
      appliedVoucher = await prisma.maGiamGia.findUnique({
        where: { code: normalizedCode },
      });
      voucherService.assertValidVoucher(appliedVoucher, tongTienGoc);
      tienGiam = voucherService.calculateDiscount(appliedVoucher, tongTienGoc);
      appliedCode = appliedVoucher.code;
    }

    const tongTien = Math.max(1, tongTienGoc - tienGiam);

    const maNguoiDung =
      currentUser.role === ROLE.ADMIN && body.maNguoiDung
        ? Number(body.maNguoiDung)
        : currentUser.id;

    // 6. Lưu đơn đặt phòng & trừ lượt Voucher trong cùng 1 Transaction (chống 2 người giành lượt cuối)
    const newBooking = await prisma.$transaction(async (tx) => {
      if (appliedVoucher) {
        const updatedVoucher = await tx.maGiamGia.updateMany({
          where: {
            id: appliedVoucher.id,
            isActive: true,
            daDung: { lt: appliedVoucher.soLuong },
          },
          data: { daDung: { increment: 1 } },
        });
        if (updatedVoucher.count === 0) {
          throw new ConflictException(
            `Mã giảm giá ${appliedVoucher.code} vừa hết lượt sử dụng!`
          );
        }
      }

      return tx.datPhong.create({
        data: {
          maPhong: Number(maPhong),
          ngayDen: checkIn,
          ngayDi: checkOut,
          soLuongKhach: Number(soLuongKhach),
          maNguoiDung,
          tongTien,
          maGiamGia: appliedCode,
          tienGiam,
          phuongThucTT,
          trangThai: "PENDING", // Chờ thanh toán (hoặc nhận phòng)
        },
        include: INCLUDE_DETAIL,
      });
    });
        // Đẩy job gửi Email vào RabbitMQ (có Retry + DLQ); nếu RabbitMQ tắt thì fallback gửi trực tiếp
    const emailQueued = await publishEvent(ROUTING_KEYS.EMAIL_SEND, {
      bookingId: newBooking.id,
      type: "BOOKING_CREATED",
    });
    if (!emailQueued) {
      mailService
        .sendBookingConfirmation(newBooking, "BOOKING_CREATED")
        .catch((err) => console.error("❌ Lỗi gửi email đặt phòng:", err.message));
    }

    // Lên lịch tự động hủy đơn PENDING quá hạn nếu chọn thanh toán Online/QR
    if (phuongThucTT !== "PAY_ON_ARRIVAL") {
      await scheduleBookingExpiration(newBooking.id);
    }

    return newBooking;
  } finally {
    // Mở khóa nguyên tử bằng Lua Script (chỉ giải phóng đúng lock của request này)
    await redis.eval(RELEASE_LOCK_LUA, 1, lockKey, lockToken);
  }
},

  // Alias createPhong
  async createPhong(body, currentUser) {
    return this.create(body, currentUser);
  },

  // 5. Cập nhật đơn đặt phòng
  async update(id, body, currentUser) {
    const booking = await this.getById(id, currentUser);
        if (booking.trangThai !== "PENDING") {
      throw new BadRequestException(
        "Chỉ có thể thay đổi ngày hoặc phòng khi đơn đang ở trạng thái chờ (PENDING)"
      );
    }
    const checkIn = body.ngayDen ? new Date(body.ngayDen) : booking.ngayDen;
    const checkOut = body.ngayDi ? new Date(body.ngayDi) : booking.ngayDi;

    if (checkIn >= checkOut) {
      throw new BadRequestException("Ngày đi phải sau ngày đến");
    }

    const maPhong = body.maPhong ? Number(body.maPhong) : booking.maPhong;

    // Kiểm tra trùng lịch (loại trừ chính đơn đặt phòng đang sửa id này)
    const existingBooking = await prisma.datPhong.findFirst({
      where: {
        id: { not: Number(id) },
        maPhong,
        AND: [{ ngayDen: { lt: checkOut } }, { ngayDi: { gt: checkIn } }],
        trangThai: { not: "CANCELLED" },
      },
    });

    if (existingBooking) {
      throw new ConflictException(
        "Khoảng thời gian mới đã bị trùng với lịch của khách khác"
      );
    }

    const phong = await prisma.phong.findUnique({ where: { id: maPhong } });
    if (!phong) {
      throw new NotFoundException(`Phòng có ID ${maPhong} không tồn tại`);
    }
    const nextGuests = body.soLuongKhach
      ? Number(body.soLuongKhach)
      : booking.soLuongKhach;
    if (nextGuests > phong.khach) {
      throw new BadRequestException(
        `Phòng này chỉ chứa tối đa ${phong.khach} khách`
      );
    }
    const soDem = Math.max(
      1,
      Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
    );
    const tongTienGoc = soDem * phong.giaTien;
     // Tính lại giảm giá nếu đơn đang dùng Voucher
    let nextMaGiamGia = booking.maGiamGia || null;
    let nextTienGiam = 0;
    let shouldRefundVoucher = false;

     if (booking.maGiamGia) {
      const voucher = await prisma.maGiamGia.findUnique({
        where: { code: booking.maGiamGia },
      });
      if (voucher && tongTienGoc >= voucher.donToiThieu) {
        nextTienGiam = voucherService.calculateDiscount(voucher, tongTienGoc);
      } else {
        // Giảm đêm làm tổng tụt dưới đơn tối thiểu -> gỡ mã & hoàn 1 lượt
        nextMaGiamGia = null;
        nextTienGiam = 0;
        shouldRefundVoucher = true;
      }
    }

    const tongTien = Math.max(1, tongTienGoc - nextTienGiam);

    const updated = await prisma.$transaction(async (tx) => {
      if (shouldRefundVoucher && booking.maGiamGia) {
        await tx.maGiamGia.updateMany({
          where: { code: booking.maGiamGia, daDung: { gt: 0 } },
          data: { daDung: { decrement: 1 } },
        });
      }

      return tx.datPhong.update({
        where: { id: Number(id) },
        data: {
          maPhong,
          ngayDen: checkIn,
          ngayDi: checkOut,
          soLuongKhach: nextGuests,
          tongTien,
          maGiamGia: nextMaGiamGia,
          tienGiam: nextTienGiam,
        },
        include: INCLUDE_DETAIL,
      });
    });
    return updated;
  },

  // 6. Hủy đặt phòng theo chính sách thực tế
  async remove(id, currentUser) {
    const booking = await this.getById(id, currentUser);

    if (booking.trangThai === "CANCELLED") {
      throw new BadRequestException("Đơn đặt phòng này đã được hủy trước đó rồi!");
    }

    const now = new Date();
    if (currentUser.role !== ROLE.ADMIN) {
      if (new Date(booking.ngayDen) <= now) {
        throw new BadRequestException(
          "Đã qua thời gian nhận phòng, bạn không thể tự hủy đơn này!"
        );
      }
      const hoursLeft = (new Date(booking.ngayDen) - now) / (1000 * 60 * 60);
      if (booking.trangThai === "PAID" && hoursLeft < 24) {
        throw new BadRequestException(
          "Đơn đã thanh toán trong vòng 24 giờ trước khi nhận phòng không thể tự hủy online. Vui lòng liên hệ CSKH!"
        );
      }
    }

        await prisma.$transaction(async (tx) => {
      await tx.datPhong.update({
        where: { id: Number(id) },
        data: { trangThai: "CANCELLED" },
      });

      // Nếu hủy đơn đang PENDING có dùng Voucher -> hoàn lại 1 lượt dùng
      if (booking.maGiamGia && booking.trangThai === "PENDING") {
        await tx.maGiamGia.updateMany({
          where: { code: booking.maGiamGia, daDung: { gt: 0 } },
          data: { daDung: { decrement: 1 } },
        });
      }
    });
    await redis.del(`checkout_lock:user:${booking.maNguoiDung}`);
    const emailQueued = await publishEvent(ROUTING_KEYS.EMAIL_SEND, {
      bookingId: Number(id),
      type: "BOOKING_CANCELLED",
    });
    if (!emailQueued) {
      mailService
        .sendBookingConfirmation(booking, "BOOKING_CANCELLED")
        .catch((err) => console.error("❌ Lỗi gửi email hủy phòng:", err.message));
    }
    return true;
  },

  // 7. Lấy danh sách khoảng ngày đã được đặt để hiển thị lịch kín
  async getBookedDatesByRoom(maPhong) {
     const today = new Date();
    today.setHours(0, 0, 0, 0);

    return prisma.datPhong.findMany({
      where: {
        maPhong: Number(maPhong),
        trangThai: { not: "CANCELLED" },
        ngayDi: { gt: today },
      },
      select: {
        id: true,
        ngayDen: true,
        ngayDi: true,
        trangThai: true,
      },
      orderBy: { ngayDen: "asc" },
    });

  },
    // 8. Lễ tân (Admin) xác nhận đã thu tiền tại quầy (PENDING -> PAID)
  async confirmPaidByAdmin(id) {
     const bookingId = Number(id);
    const booking = await prisma.datPhong.findUnique({
      where: { id: bookingId },
      include: INCLUDE_DETAIL,
    });
     if (!booking) {
      throw new NotFoundException(`Không tìm thấy đơn đặt phòng #${bookingId}`);
    }
    if (booking.trangThai === "PAID") {
      throw new BadRequestException("Đơn đặt phòng này đã được thanh toán rồi!");
    }
    if (booking.trangThai === "CANCELLED") {
      throw new BadRequestException(
        "Không thể xác nhận thanh toán cho đơn đã bị hủy!"
      );
    }

    const updated = await prisma.datPhong.update({
      where: { id: bookingId },
      data: {
        trangThai: "PAID",
        maGiaoDich: booking.maGiaoDich || `DESK_${bookingId}_${Date.now()}`,
      },
      include: INCLUDE_DETAIL,
    });

    // Mở khóa checkout Redis (nếu khách từng mở phiên QR trước đó)
    await redis.del(`checkout_lock:user:${updated.maNguoiDung}`);

    // Gửi email hóa đơn thanh toán qua RabbitMQ (fallback trực tiếp nếu tắt Rabbit)
    const emailQueued = await publishEvent(ROUTING_KEYS.EMAIL_SEND, {
      bookingId: updated.id,
      type: "PAYMENT_PAID",
    });
    if (!emailQueued) {
      mailService
        .sendBookingConfirmation(updated, "PAYMENT_PAID")
        .catch((err) =>
          console.error("❌ Lỗi gửi email xác nhận thu tiền:", err.message)
        );
    }

    return updated;
  },

  
};
