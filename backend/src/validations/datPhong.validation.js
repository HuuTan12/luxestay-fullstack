import { z } from "zod";

export const datPhongValidation = z.object({
  maPhong: z.number({ required_error: "Vui lòng chọn phòng" }).int(),
  ngayDen: z.string({ required_error: "Vui lòng nhập ngày đến" }),
  ngayDi: z.string({ required_error: "Vui lòng nhập ngày đi" }),
  soLuongKhach: z
    .number({ required_error: "Vui lòng nhập số lượng khách" })
    .int()
    .min(1, "Số lượng khách tối thiểu là 1"),
  maNguoiDung: z.number().int().optional(), // Nếu là User thì tự lấy từ token, Admin có thể truyền hộ
  phuongThucTT: z.enum(["VNPAY", "PAY_ON_ARRIVAL"]).optional().default("VNPAY"),
  maGiamGia: z.string().trim().max(50).optional().nullable(),
});
