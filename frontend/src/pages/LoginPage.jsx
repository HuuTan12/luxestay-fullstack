import React, { useEffect, useState } from "react";
import { Container, Card, Form, Button, InputGroup, Modal, Badge, ProgressBar } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-toastify";
import { authService } from "../services/auth.service.js";
import { setLoginSuccess } from "../redux/slices/authSlice.js";

// 1. Khai báo luật kiểm tra form bằng Zod
const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Vui lòng nhập email")
    .email("Email không đúng định dạng"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState("EMAIL"); // "EMAIL" | "RESET"
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [sendingForgot, setSendingForgot] = useState(false);
  const [resettingPass, setResettingPass] = useState(false);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(300);
  const [resendCooldown, setResendCooldown] = useState(0);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Đồng hồ đếm ngược 5 phút (300s) & cooldown 60s cho Modal Quên mật khẩu
  useEffect(() => {
    if (!showForgotModal || forgotStep !== "RESET") return;
    const timer = setInterval(() => {
      setOtpSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [showForgotModal, forgotStep]);

  const formatCountdown = (totalSeconds) => {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const secs = String(totalSeconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const openForgotModal = () => {
    setForgotStep("EMAIL");
    setResetOtp("");
    setNewPassword("");
    setShowForgotModal(true);
  };

  // Gửi mã OTP khôi phục mật khẩu tới email tài khoản
  const handleSendForgotOtp = async (e) => {
    if (e) e.preventDefault();
    if (!forgotEmail.trim()) {
      return toast.warning("Vui lòng nhập email tài khoản!");
    }
    try {
      setSendingForgot(true);
      const res = await authService.forgotPassword({
        email: forgotEmail.trim().toLowerCase(),
      });
       setResetOtp("");
      setOtpSecondsLeft(res.content?.expiresIn || 300);
      setResendCooldown(res.content?.cooldown || 60);
      setForgotStep("RESET");
      toast.success("Đã gửi mã OTP 6 số về Gmail của bạn!");

    }
    catch (err) {
      toast.error(err.response?.data?.message || "Không thể gửi OTP!");
    } finally {
      setSendingForgot(false);
    }
  };

  // Xác thực OTP 6 số và cập nhật mật khẩu mới
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (resetOtp.length !== 6) {
      return toast.warning("Vui lòng nhập đủ 6 chữ số OTP!");
    }
    try {
      setResettingPass(true);
      await authService.resetPassword({
        email: forgotEmail.trim().toLowerCase(),
        otp: resetOtp,
        newPassword,
      });
      toast.success("Đổi mật khẩu thành công! Hãy đăng nhập bằng mật khẩu mới.");
      setShowForgotModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Đặt lại mật khẩu thất bại!");
    } finally {
      setResettingPass(false);
    }
  };

  // 2. Khởi tạo React Hook Form gắn với Zod
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onTouched", // Bắt lỗi ngay khi người dùng rời khỏi ô nhập
  });

  // 3. Chỉ chạy vào đây khi dữ liệu đã vượt qua vòng kiểm tra của Zod
  const onSubmit = async (data) => {
    try {
      const res = await authService.login(data);
      dispatch(setLoginSuccess(res.content));
      toast.success(`Chào mừng ${res.content.user.name} quay trở lại!`);
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Đăng nhập thất bại!");
    }
  };

  return (
    <div className="auth-mesh-bg position-relative overflow-hidden min-vh-100 d-flex align-items-center py-5">
      <div className="hero-orb hero-orb-1" aria-hidden="true"></div>
      <div className="hero-orb hero-orb-2" aria-hidden="true"></div>
      <Container className="d-flex justify-content-center align-items-center position-relative">
        <Card className="auth-glass-card w-100" style={{ maxWidth: "450px" }}>
          <Card.Body className="p-4 p-md-5">
            <div className="mb-3">
              <Link to="/" className="filter-chip-btn text-decoration-none">
                <i className="bi bi-arrow-left"></i>
                <span>Trang chủ</span>
              </Link>
            </div>
            <div className="text-center mb-4">
              <Link to="/" className="text-decoration-none d-inline-flex align-items-center gap-2">
                <span className="brand-logo-icon" style={{ width: "40px", height: "40px" }}>
                  <i className="bi bi-stars"></i>
                </span>
                <span className="brand-logo-text fs-3">LuxeStay</span>
              </Link>
              <h4 className="fw-bold mt-2">Đăng nhập tài khoản</h4>
              <p className="text-muted small">Chào mừng bạn quay lại với LuxeStay Hospitality</p>
            </div>

          <Form noValidate onSubmit={handleSubmit(onSubmit)}>
            {/* Ô Email */}
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="name@example.com"
                isInvalid={!!errors.email}
                className="rounded-3 py-2"
                {...register("email")}
              />
              <Form.Control.Feedback type="invalid">
                {errors.email?.message}
              </Form.Control.Feedback>
            </Form.Group>

            {/* Ô Mật khẩu */}
            <Form.Group className="mb-2">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <Form.Label className="small fw-semibold mb-0">Mật khẩu</Form.Label>
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="btn btn-link btn-sm p-0 text-decoration-none text-airbnb fw-semibold"
                >
                  Quên mật khẩu?
                </button>
              </div>
              <InputGroup hasValidation>
                <Form.Control
                  type={showPass ? "text" : "password"}
                  placeholder="Nhập mật khẩu"
                  isInvalid={!!errors.password}
                  className="py-2"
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

            <Button type="submit" disabled={isSubmitting} className="btn-airbnb w-100 py-2 mt-3">
              {isSubmitting ? "Đang xác thực..." : "Đăng nhập"}
            </Button>
          </Form>

          <div className="text-center mt-4 small">
            Chưa có tài khoản?{" "}
            <Link to="/register" className="text-airbnb fw-bold text-decoration-none">
              Đăng ký ngay
            </Link>
          </div>
          </Card.Body>
        </Card>
      </Container>

      {/* Modal Quên mật khẩu qua OTP Gmail */}
      <Modal show={showForgotModal} onHide={() => setShowForgotModal(false)} centered>
        <Modal.Header closeButton className="border-bottom">
          <Modal.Title className="fw-bold fs-5 d-flex align-items-center gap-2">
            <i className="bi bi-shield-lock-fill text-airbnb"></i>
            <span>Khôi phục mật khẩu</span>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {forgotStep === "EMAIL" ? (
            <Form onSubmit={handleSendForgotOtp}>
              <p className="text-muted small mb-3">
                Nhập email tài khoản của bạn. LuxeStay sẽ gửi mã OTP 6 số có hiệu lực trong 5 phút về Gmail.
              </p>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Email tài khoản</Form.Label>
                <Form.Control
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="rounded-3 py-2"
                />
              </Form.Group>
              <Button
                type="submit"
                disabled={sendingForgot || !forgotEmail.trim()}
                className="btn-airbnb w-100 py-2 fw-bold"
              >
                {sendingForgot ? "Đang gửi mã OTP..." : "Gửi mã OTP qua Gmail"}
              </Button>
            </Form>
          ) : (
            <Form onSubmit={handleResetPassword}>
              <div
                className="rounded-4 p-3 mb-3 text-center"
                style={{
                  background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(236,72,153,0.08))",
                  border: "1px solid rgba(99,102,241,0.2)",
                }}
              >
                <div className="small text-muted">Mã OTP đã gửi về</div>
                <div className="fw-bold text-break mb-2">{forgotEmail}</div>
                <Badge bg={otpSecondsLeft > 60 ? "dark" : "danger"} className="rounded-pill px-3 py-2">
                  <i className="bi bi-clock-history me-1"></i>
                  {otpSecondsLeft > 0
                    ? `Hết hạn sau ${formatCountdown(otpSecondsLeft)}`
                    : "Mã OTP đã hết hạn"}
                </Badge>
                <ProgressBar
                  now={(otpSecondsLeft / 300) * 100}
                  variant={otpSecondsLeft > 60 ? "primary" : "warning"}
                  className="mt-3"
                  style={{ height: "6px" }}
                />
              </div>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Mã OTP (6 chữ số)</Form.Label>
                <Form.Control
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="••••••"
                  className="text-center fw-bold fs-4 py-2"
                  style={{ letterSpacing: "8px" }}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Mật khẩu mới</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showNewPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                  />
                  <Button variant="outline-secondary" onClick={() => setShowNewPass(!showNewPass)}>
                    <i className={`bi ${showNewPass ? "bi-eye-slash" : "bi-eye"}`}></i>
                  </Button>
                </InputGroup>
              </Form.Group>

              <Button
                type="submit"
                disabled={resettingPass || resetOtp.length !== 6 || newPassword.length < 6 || otpSecondsLeft <= 0}
                className="btn-airbnb w-100 py-2 fw-bold"
              >
                {resettingPass ? "Đang cập nhật..." : "Xác nhận đổi mật khẩu"}
              </Button>

              <div className="d-flex justify-content-between align-items-center mt-3">
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="text-decoration-none text-muted p-0"
                  onClick={() => setForgotStep("EMAIL")}
                >
                  <i className="bi bi-arrow-left me-1"></i>Đổi email
                </Button>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="text-decoration-none text-airbnb fw-semibold p-0"
                  disabled={resendCooldown > 0 || sendingForgot}
                  onClick={handleSendForgotOtp}
                >
                  {resendCooldown > 0 ? `Gửi lại sau ${resendCooldown}s` : "Gửi lại mã OTP"}
                </Button>
              </div>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default LoginPage;