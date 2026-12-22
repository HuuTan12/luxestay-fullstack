import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";

const DEFAULT_VOUCHERS = [
  {
    code: "WELCOME10",
    moTa: "Giảm 10% tối đa $30 cho khách mới (đơn từ $50)",
    loaiGiam: "PERCENT",
    giaTri: 10,
    giamToiDa: 30,
    donToiThieu: 50,
    soLuong: 200,
    ngayHetHan: new Date("2027-12-31T23:59:59.000Z"),
  },
  {
    code: "LUXE20",
    moTa: "Giảm 20% tối đa $80 cho kỳ nghỉ cao cấp (đơn từ $150)",
    loaiGiam: "PERCENT",
    giaTri: 20,
    giamToiDa: 80,
    donToiThieu: 150,
    soLuong: 100,
    ngayHetHan: new Date("2027-12-31T23:59:59.000Z"),
  },
  {
    code: "VIP50",
    moTa: "Giảm thẳng $50 cho đơn đặt villa từ $250",
    loaiGiam: "FIXED",
    giaTri: 50,
    giamToiDa: null,
    donToiThieu: 250,
    soLuong: 50,
    ngayHetHan: new Date("2027-12-31T23:59:59.000Z"),
  },
];

let seededDefaults = false;

export const voucherService = {
  // Tự động nạp 3 mã mẫu nếu bảng đang trống (chạy 1 lần)
  async ensureDefaultVouchers() {
    if (seededDefaults) return;
    const count = await prisma.maGiamGia.count();
    if (count === 0) {
      await prisma.maGiamGia.createMany({
        data: DEFAULT_VOUCHERS,
        skipDuplicates: true,
      });
    }
    seededDefaults = true;
  },

  // Tính số tiền giảm thực tế (USD nguyên, không vượt quá tổng tiền gốc)
  calculateDiscount(voucher, tongTienGoc) {
    const subtotal = Math.max(0, Number(tongTienGoc) || 0);
    let tienGiam = 0;

    if (voucher.loaiGiam === "PERCENT") {
      tienGiam = Math.round((subtotal * voucher.giaTri) / 100);
      if (voucher.giamToiDa && tienGiam > voucher.giamToiDa) {
        tienGiam = voucher.giamToiDa;
      }
    } else {
      tienGiam = voucher.giaTri;
    }

    // Đảm bảo tổng cuối tối thiểu còn $1 (không bị âm tiền)
    return Math.min(tienGiam, Math.max(0, subtotal - 1));
  },

  // Kiểm tra điều kiện hợp lệ của voucher
  assertValidVoucher(voucher, tongTienGoc) {
    if (!voucher || !voucher.isActive) {
      throw new NotFoundException(
        "Mã giảm giá không tồn tại hoặc đã ngừng áp dụng!"
      );
    }
    if (new Date(voucher.ngayHetHan) < new Date()) {
      throw new BadRequestException("Mã giảm giá này đã hết hạn sử dụng!");
    }
    if (voucher.daDung >= voucher.soLuong) {
      throw new BadRequestException("Mã giảm giá này đã hết lượt sử dụng!");
    }
    if (Number(tongTienGoc) < voucher.donToiThieu) {
      throw new BadRequestException(
        `Đơn hàng tối thiểu $${voucher.donToiThieu} mới áp dụng được mã ${voucher.code}!`
      );
    }
  },

  // 1. Lấy danh sách mã còn hiệu lực (Public để gợi ý trên trang đặt phòng)
  async getPublicVouchers() {
    await this.ensureDefaultVouchers();
    const list = await prisma.maGiamGia.findMany({
      where: {
        isActive: true,
        ngayHetHan: { gt: new Date() },
      },
      orderBy: { donToiThieu: "asc" },
    });
    return list.filter((v) => v.daDung < v.soLuong);
  },

  // 2. Lấy toàn bộ mã (Admin)
  async getAllAdmin() {
    await this.ensureDefaultVouchers();
    return prisma.maGiamGia.findMany({ orderBy: { id: "desc" } });
  },

  // 3. Kiểm tra & tính trước tiền giảm (Preview khi khách bấm "Áp dụng")
  async validateAndPreview(rawCode, tongTienGoc) {
    await this.ensureDefaultVouchers();
    const code = String(rawCode || "").trim().toUpperCase();
    if (!code) {
      throw new BadRequestException("Vui lòng nhập mã giảm giá!");
    }

    const subtotal = Number(tongTienGoc);
    if (!subtotal || subtotal <= 0) {
      throw new BadRequestException("Tổng tiền đơn hàng không hợp lệ!");
    }

    const voucher = await prisma.maGiamGia.findUnique({ where: { code } });
    this.assertValidVoucher(voucher, subtotal);

    const tienGiam = this.calculateDiscount(voucher, subtotal);
    return {
      code: voucher.code,
      moTa: voucher.moTa,
      loaiGiam: voucher.loaiGiam,
      giaTri: voucher.giaTri,
      tongTienGoc: subtotal,
      tienGiam,
      tongTienSauGiam: subtotal - tienGiam,
    };
  },

  // 4. Tạo mã giảm giá mới (Admin)
  async create(body) {
    const code = String(body.code || "").trim().toUpperCase();
    if (!code || code.length < 3) {
      throw new BadRequestException("Mã voucher phải có ít nhất 3 ký tự!");
    }

    const existed = await prisma.maGiamGia.findUnique({ where: { code } });
    if (existed) {
      throw new ConflictException(`Mã giảm giá ${code} đã tồn tại!`);
    }

    const loaiGiam = body.loaiGiam === "FIXED" ? "FIXED" : "PERCENT";
    const giaTri = Number(body.giaTri);
    if (!giaTri || giaTri <= 0 || (loaiGiam === "PERCENT" && giaTri > 90)) {
      throw new BadRequestException(
        loaiGiam === "PERCENT"
          ? "Phần trăm giảm phải từ 1% đến 90%!"
          : "Số tiền giảm phải lớn hơn 0!"
      );
    }

    return prisma.maGiamGia.create({
      data: {
        code,
        moTa: body.moTa || "",
        loaiGiam,
        giaTri,
        giamToiDa: body.giamToiDa ? Number(body.giamToiDa) : null,
        donToiThieu: Number(body.donToiThieu) || 0,
        soLuong: Math.max(1, Number(body.soLuong) || 50),
        ngayHetHan: new Date(body.ngayHetHan || "2027-12-31T23:59:59.000Z"),
        isActive: true,
      },
    });
  },

  // 5. Xóa mã giảm giá (Admin)
  async remove(id) {
    const voucherId = Number(id);
    const existed = await prisma.maGiamGia.findUnique({
      where: { id: voucherId },
    });
    if (!existed) {
      throw new NotFoundException(`Không tìm thấy voucher #${voucherId}`);
    }
    await prisma.maGiamGia.delete({ where: { id: voucherId } });
    return true;
  },
};
