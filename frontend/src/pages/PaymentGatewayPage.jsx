import React, { useEffect, useState } from "react";
import { Container, Card, Button, Badge, ProgressBar, Alert } from "react-bootstrap";
import { useNavigate, useSearchParams } from "react-router-dom";
import CheckoutStepper from "../components/common/CheckoutStepper.jsx";

function PaymentGatewayPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const bookingId = searchParams.get("bookingId");
  const amountVND = Number(searchParams.get("amountVND") || 0);
  const txnRef = searchParams.get("txnRef") || "";
  const expiresAt = Number(searchParams.get("expiresAt") || 0);

  const calcSecondsLeft = () => {
    if (!expiresAt) return 300;
    return Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  };

  const [secondsLeft, setSecondsLeft] = useState(calcSecondsLeft);

  useEffect(() => {
    setSecondsLeft(calcSecondsLeft());
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (expiresAt ? calcSecondsLeft() : Math.max(0, prev - 1)));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const isExpired = secondsLeft <= 0;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  // Tạo mã QR Sandbox từ mã đơn hàng (không lộ thông tin ngân hàng cá nhân)
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
    `LUXESTAY-SANDBOX|ORDER:${bookingId}|TXN:${txnRef}|AMOUNT:${amountVND}`
  )}`;

  const handleSimulateResult = (statusCode) => {
    const params = new URLSearchParams(searchParams);
    params.set("status", statusCode);
    navigate(`/payment-result?${params.toString()}`);
  };

  return (
    <div className="auth-mesh-bg py-5 d-flex justify-content-center align-items-center min-vh-100">
      <Container className="d-flex justify-content-center">
        <Card
          className="luxe-glass-card p-4 w-100 text-center"
          style={{ maxWidth: "490px" }}
        >
          <Card.Body>
            <CheckoutStepper activeStep={2} />
            <Badge bg="warning" text="dark" className="rounded-pill px-3 py-2 mb-3 fw-bold">
              <i className="bi bi-shield-lock me-1"></i>SANDBOX DEMO — KHÔNG TRỪ TIỀN THẬT
            </Badge>

            <h4 className="fw-bold mb-1">
              <span className="text-gradient-airbnb">LuxeStay Pay</span> · VietQR / VNPay
            </h4>
            <p className="text-muted small mb-3">
              Đơn đặt phòng <strong>#{bookingId}</strong> · Mã GD: <code>{txnRef}</code>
            </p>

            {/* Đồng hồ đếm ngược 5 phút & trạng thái khóa bảo mật phiên */}
            <div
              className="rounded-4 p-3 mb-4 text-start"
              style={{
                background: isExpired
                  ? "rgba(220, 53, 69, 0.08)"
                  : "linear-gradient(135deg, rgba(255,56,92,0.08), rgba(139,92,246,0.08))",
                border: `1px solid ${isExpired ? "rgba(220,53,69,0.3)" : "rgba(255,56,92,0.18)"}`,
              }}
            >
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small fw-semibold">
                  <i className="bi bi-lock-fill text-airbnb me-1"></i>
                  Khóa bảo mật đăng nhập 5 phút
                </span>
                <Badge bg={isExpired ? "danger" : secondsLeft <= 60 ? "warning" : "dark"} text={secondsLeft <= 60 && !isExpired ? "dark" : "light"} className="rounded-pill px-3 py-1 fs-6">
                  <i className="bi bi-stopwatch me-1"></i>
                  {isExpired ? "HẾT HẠN" : `${mins}:${secs}`}
                </Badge>
              </div>
              <ProgressBar
                now={(secondsLeft / 300) * 100}
                variant={isExpired ? "secondary" : secondsLeft <= 60 ? "warning" : "danger"}
                style={{ height: "6px" }}
              />
            </div>

            {isExpired && (
              <Alert variant="danger" className="rounded-4 small text-start py-2">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                Phiên thanh toán QR 5 phút đã hết hạn. Vui lòng hủy giao dịch này và tạo lại mã QR mới từ trang Hồ sơ!
              </Alert>
            )}

            {/* Khung mã QR phát sáng nhẹ */}
            <div className="qr-frame-glow mb-4 position-relative d-inline-block">
              <img
                src={qrImageUrl}
                alt="QR Thanh toán Sandbox"
                className="rounded-3 bg-white p-1"
                style={{
                  filter: isExpired ? "blur(4px) grayscale(1)" : "none",
                  opacity: isExpired ? 0.5 : 1,
                }}
              />
              {isExpired && (
                <Badge
                  bg="danger"
                  className="position-absolute top-50 start-50 translate-middle px-3 py-2 rounded-pill shadow"
                >
                  QR ĐÃ HẾT HẠN
                </Badge>
              )}
            </div>

            <div className="mb-4">
              <div className="text-muted small">Số tiền cần thanh toán</div>
              <div className="fs-2 fw-bold text-gradient-airbnb">
                {amountVND.toLocaleString("vi-VN")} VNĐ
              </div>
            </div>

            <div className="d-grid gap-2">
              <Button
                className="btn-airbnb py-2 fw-bold"
                disabled={isExpired}
                onClick={() => handleSimulateResult("00")}
              >
                <i className="bi bi-check-circle me-2"></i>
                {isExpired ? "Phiên QR đã hết hạn" : "Xác nhận Thanh toán thành công"}
              </Button>
              <Button
                variant="outline-danger"
                className="rounded-pill py-2"
                onClick={() => handleSimulateResult("24")}
              >
                <i className="bi bi-x-circle me-2"></i>Hủy giao dịch & Mở khóa tài khoản
              </Button>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}

export default PaymentGatewayPage;
