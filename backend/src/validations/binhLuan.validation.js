import { z } from "zod";

export const binhLuanValidation = z.object({
  maPhong: z
    .number({ required_error: "Vui lòng chọn phòng cần bình luận" })
    .int(),
  noiDung: z
    .string({ required_error: "Nội dung bình luận không được để trống" })
    .min(1, "Nội dung bình luận không được để trống"),
  saoBinhLuan: z
    .number()
    .int()
    .min(1, "Số sao tối thiểu là 1")
    .max(5, "Số sao tối đa là 5")
    .optional()
    .default(5),
});
