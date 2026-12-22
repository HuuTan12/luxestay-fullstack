import { z } from "zod";

// 1. Kiểm tra khi Admin tạo người dùng mới
export const createUserValidation = z.object({
  name: z
    .string({ required_error: "Vui lòng nhập họ tên" })
    .min(2, "Họ tên phải có ít nhất 2 ký tự"),
  email: z
    .string({ required_error: "Vui lòng nhập email" })
    .email("Email không đúng định dạng"),
  password: z
    .string({ required_error: "Vui lòng nhập mật khẩu" })
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  phone: z.string().optional(),
  birthday: z.string().optional(),
  gender: z.boolean().optional(),
  role: z.enum(["USER", "ADMIN"]).optional().default("USER"),
});

// 2. Kiểm tra khi Cập nhật thông tin (các trường đều là optional)
export const updateUserValidation = z.object({
  name: z.string().min(2, "Họ tên phải có ít nhất 2 ký tự").optional(),
  email: z.string().email("Email không đúng định dạng").optional(),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự").optional(),
  phone: z.string().optional(),
  birthday: z.string().optional(),
  gender: z.boolean().optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
});
