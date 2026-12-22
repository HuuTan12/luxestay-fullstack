import { z } from "zod";

const BAD_TLD_REGEX = /\.(vom|con|cpm|comm|cim|xom|coom|cm|ney|ogr)$/i;
const TYPO_HOST_REGEX =
  /^(gmal|gmial|gnail|gmaill|yaho|yahooo|hotmal|outlok)\.|^gmail\.(?!com$)/i;

const strictEmailSchema = z
  .string({ required_error: "Vui lòng nhập email" })
  .trim()
  .email("Email không đúng định dạng")
  .refine((val) => {
    const domain = val.split("@")[1]?.toLowerCase() || "";
    return !BAD_TLD_REGEX.test(domain) && !TYPO_HOST_REGEX.test(domain);
  }, "Email có vẻ bị gõ nhầm đuôi tên miền (VD: @gmail.com), vui lòng kiểm tra lại!");

//kiểm tra dữ liệu đăng kí tài khoản + gửi OTP
export const registerValidation = z.object({
  name: z
    .string({ required_error: "Vui lòng nhập đầy đủ họ tên" })
    .min(2, "Họ tên phải có ít nhất 2 kí tự"),
  email: strictEmailSchema,
  password: z
    .string({ required_error: "Vui lòng nhập mật khẩu" })
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  phone: z.string().optional(),
  birthday: z.string().optional(),
  gender: z.boolean().optional(),
});

//kiểm tra dữ liệu xác thực OTP đăng ký
export const verifyRegisterOtpValidation = z.object({
  email: strictEmailSchema,
  otp: z
    .string({ required_error: "Vui lòng nhập mã OTP" })
    .trim()
    .regex(/^\d{6}$/, "Mã OTP phải gồm đúng 6 chữ số"),
});

//kiểm tra dữ liệu đăng nhập
export const loginValidation = z.object({
  email: z
    .string({ required_error: "Vui lòng nhập email" })
    .email("Email không đúng định dạng"),
  password: z
    .string({ required_error: "Vui lòng nhập mật khẩu" })
    .min(1, "Vui lòng nhập mật khẩu"),
});

// Kiểm tra yêu cầu gửi OTP quên mật khẩu
export const forgotPasswordValidation = z.object({
  email: z
    .string({ required_error: "Vui lòng nhập email" })
    .trim()
    .email("Email không đúng định dạng"),
});

// Kiểm tra xác nhận OTP & mật khẩu mới
export const resetPasswordValidation = z.object({
  email: z
    .string({ required_error: "Vui lòng nhập email" })
    .trim()
    .email("Email không đúng định dạng"),
  otp: z
    .string({ required_error: "Vui lòng nhập mã OTP" })
    .trim()
    .regex(/^\d{6}$/, "Mã OTP phải gồm đúng 6 chữ số"),
  newPassword: z
    .string({ required_error: "Vui lòng nhập mật khẩu mới" })
    .min(6, "Mật khẩu mới phải có ít nhất 6 ký tự"),
});

export const changePasswordValidation = z.object({
   currentPassword: z
      .string({ required_error: "Vui lòng nhập mật khẩu hiện tại" })
      .min(1, "Vui lòng nhập mật khẩu hiện tại"),
    newPassword: z
      .string({ required_error: "Vui lòng nhập mật khẩu mới" })
      .min(6, "Mật khẩu mới phải có ít nhất 6 ký tự"),
}).refine((data) => data.currentPassword !== data.newPassword, {
    message: "Mật khẩu mới phải khác mật khẩu hiện tại!",
    path: ["newPassword"],
  });
