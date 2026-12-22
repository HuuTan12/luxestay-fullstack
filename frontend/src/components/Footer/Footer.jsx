import React, { useState } from "react";
import { Button, Col, Container, Form, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useLanguage } from "../../context/LanguageContext.jsx";

function Footer() {
  const [email, setEmail] = useState("");
  const { lang, currency, t, toggleLanguage, toggleCurrency } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.warning(
        lang === "en" ? "Please enter your email!" : "Vui lòng nhập email của bạn!"
      );
      return;
    }
    toast.success(
      lang === "en"
        ? "Subscribed! Exclusive getaway deals are on the way 🎉"
        : "Đăng ký thành công! Ưu đãi mới sẽ được gửi tới bạn 🎉"
    );
    setEmail("");
  };

  return (
    <footer className="footer-enterprise pt-4 pb-3 mt-auto">
      <div className="footer-glow-orb footer-glow-left" aria-hidden="true"></div>
      <div className="footer-glow-orb footer-glow-right" aria-hidden="true"></div>
      <div className="footer-watermark" aria-hidden="true">
        LuxeStay
      </div>

      <Container className="position-relative">
        {/* 1. DẢI ĐĂNG KÝ ƯU ĐÃI 1 HÀNG GỌN NHẸ */}
        <div className="footer-newsletter-card px-4 py-3 mb-4">
          <Row className="align-items-center gy-2">
            <Col lg={6}>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <span className="live-pulse-dot"></span>
                <span className="fw-bold text-white">{t.footer.promoTitle}</span>
                <span className="text-secondary small d-none d-sm-inline">
                  {t.footer.promoSub}
                </span>
              </div>
            </Col>

            <Col lg={6}>
              <Form onSubmit={handleSubscribe}>
                <div className="footer-input-pill py-1">
                  <i className="bi bi-envelope text-secondary small"></i>
                  <Form.Control
                    type="email"
                    size="sm"
                    placeholder={t.footer.emailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="btn-airbnb px-3 py-1 flex-shrink-0"
                  >
                    {t.footer.subscribeBtn}{" "}
                    <i className="bi bi-send-fill ms-1 small"></i>
                  </Button>
                </div>
              </Form>
            </Col>
          </Row>
        </div>

        {/* 2. THƯƠNG HIỆU & 3 CỘT LIÊN KẾT GỌN GÀNG */}
        <Row className="gy-3 pb-4 border-bottom border-secondary border-opacity-25">
          <Col lg={4} md={6}>
            <Link
              to="/"
              onClick={scrollToTop}
              className="brand-logo mb-2 d-inline-flex"
            >
              <span className="brand-logo-icon" style={{ width: "36px", height: "36px", borderRadius: "11px" }}>
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 10.5L12 3.5L20.5 10.5V19.5C20.5 20.3284 19.8284 21 19 21H5C4.17157 21 3.5 20.3284 3.5 19.5V10.5Z"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 8.5L13.15 11.1L15.9 11.4L13.85 13.25L14.4 16L12 14.55L9.6 16L10.15 13.25L8.1 11.4L10.85 11.1L12 8.5Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <span className="brand-wordmark">
                <span className="text-white fw-bold fs-5">LuxeStay</span>
                <span className="brand-logo-sub text-white-50">PREMIER STAYS</span>
              </span>
            </Link>
            <p className="small text-secondary mb-3" style={{ maxWidth: "310px", lineHeight: 1.55 }}>
              {t.footer.brandDesc}
            </p>
            <div className="d-flex flex-wrap gap-2">
              <span className="footer-tech-pill">
                <i className="bi bi-qr-code-scan text-danger"></i>
                VietQR
              </span>
              <span className="footer-tech-pill">
                <i className="bi bi-credit-card-2-front text-info"></i>
                VNPay
              </span>
              <span className="footer-tech-pill">
                <i className="bi bi-shield-check text-success"></i>
                {t.footer.secureBadge}
              </span>
            </div>
          </Col>

          <Col lg={2} md={6} xs={6}>
            <div className="footer-heading mb-2">{t.footer.colDestinations}</div>
            <ul className="list-unstyled d-flex flex-column gap-1 mb-0">
              <li>
                <Link to="/?keyword=Hồ Chí Minh" className="footer-link small">
                  TP. Hồ Chí Minh
                </Link>
              </li>
              <li>
                <Link to="/?keyword=Đà Lạt" className="footer-link small">
                  Đà Lạt
                </Link>
              </li>
              <li>
                <Link to="/?keyword=Phú Quốc" className="footer-link small">
                  Phú Quốc
                </Link>
              </li>
              <li>
                <Link to="/?keyword=Nha Trang" className="footer-link small">
                  Nha Trang
                </Link>
              </li>
            </ul>
          </Col>

          <Col lg={3} md={6} xs={6}>
            <div className="footer-heading mb-2">{t.footer.colAccount}</div>
            <ul className="list-unstyled d-flex flex-column gap-1 mb-0">
              <li>
                <Link to="/profile" className="footer-link small">
                  {t.footer.profileLink}
                </Link>
              </li>
              <li>
                <Link to="/login" className="footer-link small">
                  {t.footer.loginLink}
                </Link>
              </li>
              <li>
                <Link to="/register" className="footer-link small">
                  {t.footer.registerLink}
                </Link>
              </li>
            </ul>
          </Col>

          <Col lg={3} md={6}>
            <div className="footer-heading mb-2">{t.footer.colSupport}</div>
            <ul className="list-unstyled d-flex flex-column gap-1 mb-3">
              <li>
                <Link to="/" className="footer-link small">
                  {t.footer.cancelPolicy}
                </Link>
              </li>
              <li>
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTop();
                  }}
                  className="footer-link small"
                >
                  {t.footer.helpCenter}
                </a>
              </li>
            </ul>

            <div className="d-flex gap-2">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn fb"
                style={{ width: "34px", height: "34px", fontSize: "0.9rem" }}
                aria-label="Facebook"
              >
                <i className="bi bi-facebook"></i>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn tw"
                style={{ width: "34px", height: "34px", fontSize: "0.9rem" }}
                aria-label="X"
              >
                <i className="bi bi-twitter-x"></i>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn ig"
                style={{ width: "34px", height: "34px", fontSize: "0.9rem" }}
                aria-label="Instagram"
              >
                <i className="bi bi-instagram"></i>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="footer-social-btn yt"
                style={{ width: "34px", height: "34px", fontSize: "0.9rem" }}
                aria-label="YouTube"
              >
                <i className="bi bi-youtube"></i>
              </a>
            </div>
          </Col>
        </Row>

        {/* 3. THANH ĐÁY: BẢN QUYỀN, ĐỔI NGÔN NGỮ VI/EN, ĐỔI TIỀN TỆ & LÊN ĐẦU TRANG */}
        <Row className="align-items-center pt-3 gy-2 small">
          <Col md={6} className="d-flex flex-wrap gap-3 align-items-center text-secondary">
            <span className="fw-semibold text-white">© 2026 LuxeStay Hospitality, Inc.</span>
            <span>·</span>
            <Link to="/" className="footer-link small">
              {t.footer.privacy}
            </Link>
            <span>·</span>
            <Link to="/" className="footer-link small">
              {t.footer.terms}
            </Link>
          </Col>

          <Col
            md={6}
            className="d-flex flex-wrap justify-content-md-end gap-2 align-items-center"
          >
            <button
              type="button"
              onClick={toggleLanguage}
              className="footer-locale-pill py-1"
              title={
                lang === "vi"
                  ? "Click to switch to English"
                  : "Bấm để chuyển sang Tiếng Việt"
              }
            >
              <i className="bi bi-globe text-airbnb"></i>
              <span>{t.footer.langLabel}</span>
              <i className="bi bi-arrow-left-right opacity-50" style={{ fontSize: "10px" }}></i>
            </button>
            <button
              type="button"
              onClick={toggleCurrency}
              className="footer-locale-pill py-1"
              title="Bấm để chuyển đổi đơn vị tiền tệ"
            >
              <i className="bi bi-currency-exchange text-success"></i>
              <span>{currency === "VND" ? "VNĐ" : "USD"}</span>
            </button>
            <button
              type="button"
              onClick={scrollToTop}
              className="back-to-top-btn py-1"
              title={t.footer.backToTop}
            >
              <span>{t.footer.backToTop}</span>
              <i className="bi bi-arrow-up-short fs-6"></i>
            </button>
          </Col>
        </Row>
      </Container>
    </footer>
  );
}

export default Footer;
