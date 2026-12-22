import { z } from "zod";

export const phongValidation = z.object({
  tenPhong: z
    .string({ required_error: "Vui lòng nhập tên phòng" })
    .min(3, "Tên phòng phải có ít nhất 3 ký tự"),
  khach: z
    .number()
    .int()
    .min(1, "Số khách tối thiểu là 1")
    .optional()
    .default(1),
  phongNgu: z
    .number()
    .int()
    .min(1, "Số phòng ngủ tối thiểu là 1")
    .optional()
    .default(1),
  giuong: z
    .number()
    .int()
    .min(1, "Số giường tối thiểu là 1")
    .optional()
    .default(1),
  phongTam: z
    .number()
    .int()
    .min(1, "Số phòng tắm tối thiểu là 1")
    .optional()
    .default(1),
  moTa: z.string().optional(),
  giaTien: z
    .number({ required_error: "Vui lòng nhập giá tiền" })
    .min(0, "Giá tiền không được âm"),
  mayGiat: z.boolean().optional().default(false),
  banLa: z.boolean().optional().default(false),
  tivi: z.boolean().optional().default(false),
  dieuHoa: z.boolean().optional().default(false),
  wifi: z.boolean().optional().default(false),
  bep: z.boolean().optional().default(false),
  doXe: z.boolean().optional().default(false),
  hoBoi: z.boolean().optional().default(false),
  banUi: z.boolean().optional().default(false),
  hinhAnh: z.string().optional(),
  maViTri: z.number().int({ required_error: "Vui lòng chọn vị trí cho phòng" }),
});
