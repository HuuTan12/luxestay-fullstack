import React, { useEffect, useState } from "react";
import { Container, Card, Spinner, Button } from "react-bootstrap";
import { Link, useLocation } from "react-router-dom";
import { paymentService } from "../services/payment.service.js";
import CheckoutStepper from "../components/common/CheckoutStepper.jsx";
import InvoiceModal from "../components/common/InvoiceModal.jsx";

function PaymentResultPage() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState({ success: false, message: "", booking: null });
  const [showInvoice, setShowInvoice] = useState(false);

  useEffect(() => {
    const verify = async () => {
      try {
        setLoading(true);
        const res = await paymentService.verifyReturn(location.search);
        setResult(res.content);
      } catch (err) {
        setResult({
          success: false,
          message: err.response?.data?.message || "Xác thực thanh toán thất bại!",
          booking: null,
        });
      } finally {
        setLoading(false);
      }
    };

    if (location.search) verify();
    else setLoading(false);
  }, [location.search]);

  return (
    <div className="auth-mesh-bg py-5 d-flex justify-content-center align-items-center min-vh-100">
      <Container className="d-flex justify-content-center">
        <Card
          className="luxe-glass-card p-4 w-100 text-center"
          style={{ maxWidth: "480px" }}
        >
          <Card.Body>
            <CheckoutStepper activeStep={result.success ? 3 : 2} />
            {loading ? (
              <div className="py-5">
                <Spinner animation="border" variant="danger" />
                <p className="text-muted mt-3">Đang xác thực giao dịch an toàn...</p>
              </div>
            ) : result.success ? (
              <>
                <i className="bi bi-check-circle-fill text-success" style={{ fontSize: "64px" }}></i>
                <h3 className="fw-bold mt-3 text-success">Thanh toán thành công!</h3>
                <p className="text-muted small mb-4">
                  Đơn đặt phòng <strong>#{result.booking?.id}</strong> (
                  {result.booking?.phong?.tenPhong}) đã được xác nhận thanh toán.
                </p>
                <div className="rounded-4 p-3 text-start small mb-4 luxe-tint-box">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Mã giao dịch:</span>
                    <strong className="text-dark">{result.booking?.maGiaoDich}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Tổng thanh toán:</span>
                    <strong className="text-airbnb">${result.booking?.tongTien}</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Trạng thái:</span>
                    <strong className="text-success">ĐÃ THANH TOÁN (PAID)</strong>
                  </div>
                </div>
                <div className="d-flex gap-2 justify-content-center flex-wrap">
                  {result.booking && (
                    <Button
                      variant="outline-success"
                      className="rounded-pill px-4 fw-semibold"
                      onClick={() => setShowInvoice(true)}
                    >
                      <i className="bi bi-receipt me-2"></i>Xem & In hóa đơn
                    </Button>
                  )}
                  <Link to="/profile" className="btn btn-airbnb px-4 text-decoration-none">
                    Xem chuyến đi của tôi
                  </Link>
                  <Link to="/" className="btn btn-outline-dark rounded-pill px-4">
                    Về trang chủ
                  </Link>
                </div>
              </>
            ) : (
              <>
                <i className="bi bi-x-circle-fill text-danger" style={{ fontSize: "64px" }}></i>
                <h3 className="fw-bold mt-3 text-danger">Thanh toán không thành công</h3>
                <p className="text-muted small mb-4">{result.message}</p>
                <div className="d-flex gap-2 justify-content-center flex-wrap">
                  <Link to="/profile" className="btn btn-airbnb px-4 text-decoration-none">
                    Thanh toán lại ở Hồ sơ
                  </Link>
                  <Link to="/" className="btn btn-outline-dark rounded-pill px-4">
                    Về trang chủ
                  </Link>
                </div>
              </>
            )}
          </Card.Body>
        </Card>
      </Container>

      <InvoiceModal
        show={showInvoice}
        onHide={() => setShowInvoice(false)}
        booking={result.booking}
      />
    </div>
  );
}

export default PaymentResultPage;
