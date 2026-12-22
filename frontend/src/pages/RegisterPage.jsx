import React, { useEffect, useState } from "react";
import { Container, Card, Form, Button, InputGroup, Badge, ProgressBar } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { z } from "zod";
import { authService } from "../services/auth.service.js";

const BAD_TLD_REGEX = /\.(vom|con|cpm|comm|cim|xom|coom|cm|ney|ogr)$/i;
const TYPO_HOST_REGEX =
  /^(gmal|gmial|gnail|gmaill|yaho|yahooo|hotmal|outlok)\.|^gmail\.(?!com$)/i;

// Luật bắt lỗi Đăng ký bằng Zod
const registerSchema = z.object({
  name: z.string().min(2, "Họ tên phải có ít nhất 2 ký tự"),
  email: z
    .string()
    .min(1, "Vui lòng nhập email")
    .trim()
    .email("Email không đúng định dạng")
    .refine((val) => {
      const domain = val.split("@")[1]?.toLowerCase() || "";
      return !BAD_TLD_REGEX.test(domain) && !TYPO_HOST_REGEX.test(domain);
    }, "Email có vẻ bị gõ nhầm đuôi tên miền (VD: @gmail.com), vui lòng kiểm tra lại!"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^0\d{9}$/.test(val),
      "Số điện thoại phải gồm 10 số, bắt đầu bằng số 0",
    ),
  gender: z.enum(["true", "false"]),
});

function RegisterPage() {
  const [showPass, setShowPass] = useState(false);
  const [step, setStep] = useState("FORM"); // "FORM" | "OTP"
  const [formSnapshot, setFormSnapshot] = useState(null);
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(300);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { gender: "true" },
    mode: "onTouched",
  });

  // Đồng hồ đếm ngược 5 phút (300s) & cooldown gửi lại 60s trên giao diện OTP
  useEffect(() => {
    if (step !== "OTP") return;
    const timer = setInterval(() => {
      setOtpSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const formatCountdown = (totalSeconds) => {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const secs = String(totalSeconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  };

  // Gửi OTP 6 số về Gmail khi đăng ký
  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        gender: data.gender === "true",
      };
      const res = await authService.sendRegisterOtp(payload);
      setFormSnapshot(payload);
      setPendingEmail(res.content?.email || data.email.trim().toLowerCase());
      setOtpCode("");
      setOtpSecondsLeft(res.content?.expiresIn || 300);
      setResendCooldown(res.content?.cooldown || 60);
      setStep("OTP");
      toast.success("Đã gửi mã OTP 6 số về Gmail của bạn!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Gửi OTP thất bại!");
    }
  };

  // Xác thực OTP 6 số và tạo tài khoản
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      return toast.warning("Vui lòng nhập đủ 6 chữ số OTP!");
    }
    try {
      setVerifyingOtp(true);
      await authService.verifyRegisterOtp({
        email: pendingEmail,
        otp: otpCode,
      });
      toast.success("Xác thực thành công! Vui lòng đăng nhập.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Mã OTP không hợp lệ!");
    } finally {
      setVerifyingOtp(false);
    }
  };

  // Gửi lại OTP khi hết thời gian chờ 60s
  const handleResendOtp = async () => {
    if (!formSnapshot || resendCooldown > 0) return;
    try {
      setResendingOtp(true);
      const res = await authService.sendRegisterOtp(formSnapshot);
      setOtpCode("");
      setOtpSecondsLeft(res.content?.expiresIn || 300);
      setResendCooldown(res.content?.cooldown || 60);
      toast.success("Đã gửi lại mã OTP mới về Gmail!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Chưa thể gửi lại OTP!");
    } finally {
      setResendingOtp(false);
    }
  };

  return (
    <div className="auth-mesh-bg position-relative overflow-hidden min-vh-100 d-flex align-items-center py-5">
      <div className="hero-orb hero-orb-1" aria-hidden="true"></div>
      <div className="hero-orb hero-orb-2" aria-hidden="true"></div>
      <Container className="d-flex justify-content-center align-items-center position-relative">
        <Card className="auth-glass-card w-100" style={{ maxWidth: "490px" }}>
          <Card.Body className="p-4 p-md-5">
            <div className="mb-3 d-flex justify-content-between align-items-center">
              <Link to="/" className="filter-chip-btn text-decoration-none">
                <i className="bi bi-arrow-left"></i>
                <span>Trang chủ</span>
              </Link>
              <Badge bg="light" text="dark" className="border rounded-pill px-3 py-2">
                {step === "FORM" ? "Bước 1/2 · Thông tin" : "Bước 2/2 · Xác thực OTP"}
              </Badge>
            </div>
            <div className="text-center mb-4">
              <Link
                to="/"
                className="text-decoration-none d-inline-flex align-items-center gap-2"
              >
                <span
                  className="brand-logo-icon"
                  style={{ width: "40px", height: "40px" }}
                >
                  <i className="bi bi-stars"></i>
                </span>
                <span className="brand-logo-text fs-3">LuxeStay</span>
              </Link>
              <h4 className="fw-bold mt-2">
                {step === "FORM" ? "Tạo tài khoản mới" : "Xác thực Email OTP"}
              </h4>
              <p className="text-muted small mb-0">
                {step === "FORM"
                  ? "Trải nghiệm đặt phòng đẳng cấp cùng LuxeStay"
                  : "Nhập mã 6 số vừa gửi tới Gmail của bạn"}
              </p>
            </div>

          {step === "FORM" ? (
          <Form noValidate onSubmit={handleSubmit(onSubmit)}>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Họ và tên</Form.Label>
              <Form.Control
                type="text"
                placeholder="Nguyễn Văn A"
                isInvalid={!!errors.name}
                {...register("name")}
              />
              <Form.Control.Feedback type="invalid">
                {errors.name?.message}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="name@gmail.com"
                isInvalid={!!errors.email}
                {...register("email")}
              />
              <Form.Control.Feedback type="invalid">
                {errors.email?.message}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Mật khẩu</Form.Label>
              <InputGroup hasValidation>
                <Form.Control
                  type={showPass ? "text" : "password"}
                  placeholder="Tối thiểu 6 ký tự"
                  isInvalid={!!errors.password}
                  {...register("password")}
                />
                <Button variant="outline-secondary" onClick={() => setShowPass(!showPass)}>
                  <i className={`bi ${showPass ? "bi-eye-slash" : "bi-eye"}`}></i>
                </Button>
                <Form.Control.Feedback type="invalid">
                  {errors.password?.message}
                </Form.Control.Feedback>
              </InputGroup>
            </Form.Group>

            <div className="row g-2 mb-3">
              <Form.Group className="col-md-6">
                <Form.Label className="small fw-semibold">Số điện thoại</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="0901234567"
                  isInvalid={!!errors.phone}
                  {...register("phone")}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.phone?.message}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group className="col-md-6">
                <Form.Label className="small fw-semibold">Giới tính</Form.Label>
                <Form.Select {...register("gender")}>
                  <option value="true">Nam</option>
                  <option value="false">Nữ</option>
                </Form.Select>
              </Form.Group>
            </div>

            <Button type="submit" disabled={isSubmitting} className="btn-airbnb w-100 py-2 mt-2">
              {isSubmitting ? "Đang gửi mã OTP..." : "Nhận mã OTP qua Email"}
            </Button>
          </Form>
          ) : (
            <Form onSubmit={handleVerifyOtp}>
              <div
                className="rounded-4 p-3 mb-3 text-center"
                style={{
                  background: "linear-gradient(135deg, rgba(255,56,92,0.08), rgba(139,92,246,0.08))",
                  border: "1px solid rgba(255,56,92,0.18)",
                }}
              >
                <div className="small text-muted mb-1">Mã OTP đã được gửi đến</div>
                <div className="fw-bold text-dark text-break">{pendingEmail}</div>
                <div className="mt-2 d-flex justify-content-center align-items-center gap-2">
                  <Badge
                    bg={otpSecondsLeft > 60 ? "dark" : "danger"}
                    className="rounded-pill px-3 py-2"
                  >
                    <i className="bi bi-clock-history me-1"></i>
                    {otpSecondsLeft > 0
                      ? `Hết hạn sau ${formatCountdown(otpSecondsLeft)}`
                      : "Mã OTP đã hết hạn"}
                  </Badge>
                </div>
                <ProgressBar
                  now={(otpSecondsLeft / 300) * 100}
                  variant={otpSecondsLeft > 60 ? "danger" : "warning"}
                  className="mt-3"
                  style={{ height: "6px" }}
                />
              </div>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Mã xác thực OTP (6 chữ số)</Form.Label>
                <Form.Control
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="••••••"
                  className="text-center fw-bold fs-3 py-2"
                  style={{ letterSpacing: "10px" }}
                  autoFocus
                />
              </Form.Group>

              <Button
                type="submit"
                disabled={verifyingOtp || otpCode.length !== 6 || otpSecondsLeft <= 0}
                className="btn-airbnb w-100 py-2 fw-bold"
              >
                {verifyingOtp ? "Đang xác thực..." : "Xác nhận OTP & Tạo tài khoản"}
              </Button>

              <div className="d-flex justify-content-between align-items-center mt-3">
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="text-decoration-none text-muted p-0"
                  onClick={() => setStep("FORM")}
                >
                  <i className="bi bi-pencil-square me-1"></i>Sửa thông tin
                </Button>

                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="text-decoration-none text-airbnb fw-semibold p-0"
                  disabled={resendCooldown > 0 || resendingOtp}
                  onClick={handleResendOtp}
                >
                  {resendingOtp
                    ? "Đang gửi lại..."
                    : resendCooldown > 0
                      ? `Gửi lại sau ${resendCooldown}s`
                      : "Gửi lại mã OTP"}
                </Button>
              </div>
            </Form>
          )}

            <div className="text-center mt-4 small">
              Đã có tài khoản?{" "}
              <Link
                to="/login"
                className="text-airbnb fw-bold text-decoration-none"
              >
                Đăng nhập ngay
              </Link>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default RegisterPage;
