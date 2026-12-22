import { z } from "zod";

export const viTriValidation = z.object({
  tenViTri: z
    .string({ required_error: "Vui lòng nhập tên vị trí" })
    .min(1, "Tên vị trí không được để trống"),
  tinhThanh: z
    .string({ required_error: "Vui lòng nhập tỉnh thành" })
    .min(1, "Tỉnh thành không được để trống"),
  quocGia: z
    .string({ required_error: "Vui lòng nhập quốc gia" })
    .min(1, "Quốc gia không được để trống"),
  hinhAnh: z.string().optional(),
});
