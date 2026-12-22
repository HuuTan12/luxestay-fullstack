import React, { useState } from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";
import Reveal from "../common/Reveal.jsx";

const TESTIMONIALS_BY_LANG = {
  vi: [
    {
      id: 1,
      name: "Minh Anh Trần",
      trip: "Villa Hồ Bơi · Phú Quốc",
      avatar: "https://i.pravatar.cc/120?img=47",
      quote:
        "Đặt phòng cực nhanh, mã QR thanh toán hiện tức thì và thông tin phòng chuẩn 100% như ảnh. Chuyến đi Phú Quốc trọn vẹn ngoài mong đợi!",
      rating: "5.0",
    },
    {
      id: 2,
      name: "Hoàng Nam Lê",
      trip: "Studio Rừng Thông · Đà Lạt",
      avatar: "https://i.pravatar.cc/120?img=12",
      quote:
        "Mình dùng Trợ lý Du lịch gợi ý phòng theo đúng ngân sách dưới $80 cho 4 người mà chọn được căn view thung lũng quá đỉnh.",
      rating: "4.9",
    },
    {
      id: 3,
      name: "Khánh Vy Nguyễn",
      trip: "Penthouse Quận 1 · TP.HCM",
      avatar: "https://i.pravatar.cc/120?img=32",
      quote:
        "Giao diện trực quan, thả tim lưu danh sách phòng yêu thích để cả nhóm cùng bàn bạc rất tiện lợi. Sẽ quay lại đặt tiếp!",
      rating: "5.0",
    },
  ],
  en: [
    {
      id: 1,
      name: "Minh Anh Tran",
      trip: "Pool Villa · Phu Quoc",
      avatar: "https://i.pravatar.cc/120?img=47",
      quote:
        "Super smooth booking flow, instant QR checkout, and the villa matched every single photo. Our Phu Quoc trip was unforgettable!",
      rating: "5.0",
    },
    {
      id: 2,
      name: "Hoang Nam Le",
      trip: "Pine Forest Studio · Da Lat",
      avatar: "https://i.pravatar.cc/120?img=12",
      quote:
        "Used the AI Travel Assistant to find a stay under $80 for 4 guests and scored an incredible valley-view studio in seconds.",
      rating: "4.9",
    },
    {
      id: 3,
      name: "Khanh Vy Nguyen",
      trip: "District 1 Penthouse · HCMC",
      avatar: "https://i.pravatar.cc/120?img=32",
      quote:
        "Clean interface, real-time availability, and saving favorites with the heart button made planning with friends effortless!",
      rating: "5.0",
    },
  ],
};

function GuestStoriesAndHost() {
  const [nightsPerMonth, setNightsPerMonth] = useState(14);
  const { lang, t, formatPrice } = useLanguage();
  const avgNightPrice = 95;
  const estimatedIncome = nightsPerMonth * avgNightPrice;
  const reviews = TESTIMONIALS_BY_LANG[lang] || TESTIMONIALS_BY_LANG.vi;

  return (
    <section className="py-5 testimonial-host-section">
      <Container>
        <Reveal>
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            <div>
              <div className="section-kicker-airbnb mb-1">
                <i className="bi bi-chat-heart-fill"></i>
                {t.community.kicker}
              </div>
              <h2 className="section-title-modern mb-0">
                {t.community.titleStart}{" "}
                <span className="text-gradient-airbnb">
                  {t.community.titleHighlight}
                </span>
              </h2>
            </div>
            <span className="badge bg-white text-dark border rounded-pill px-3 py-2 shadow-sm">
              <i className="bi bi-star-fill text-warning me-1"></i>
              4.94 / 5.0 · {t.community.verifiedBadge}
            </span>
          </div>
        </Reveal>

        <Row xs={1} md={3} className="g-4 mb-5">
          {reviews.map((item, idx) => (
            <Col key={item.id}>
              <Reveal delay={idx * 90} direction="up" className="h-100">
                <div className="testimonial-card h-100">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={item.avatar}
                        alt={item.name}
                        className="rounded-circle object-fit-cover border"
                        style={{ width: "46px", height: "46px" }}
                      />
                      <div>
                        <div className="fw-bold text-dark small">{item.name}</div>
                        <div className="text-muted" style={{ fontSize: "0.76rem" }}>
                          {item.trip}
                        </div>
                      </div>
                    </div>
                    <span className="badge bg-danger bg-opacity-10 text-airbnb rounded-pill px-2 py-1 fw-bold">
                      <i className="bi bi-star-fill text-warning me-1"></i>
                      {item.rating}
                    </span>
                  </div>

                  <p className="text-secondary small mb-0" style={{ lineHeight: 1.7 }}>
                    “{item.quote}”
                  </p>
                </div>
              </Reveal>
            </Col>
          ))}
        </Row>

        <Reveal direction="zoom">
          <div className="host-estimator-card p-4 p-lg-5">
            <Row className="align-items-center gy-4">
              <Col lg={6}>
                <span className="badge bg-danger bg-opacity-10 text-airbnb rounded-pill px-3 py-2 mb-3 fw-bold">
                  <i className="bi bi-house-add-fill me-1"></i>
                  {t.community.hostBadge}
                </span>
                <h2 className="fw-bold text-dark mb-2">
                  {t.community.hostTitleStart}{" "}
                  <span className="text-gradient-airbnb">
                    {t.community.hostTitleHighlight}
                  </span>{" "}
                  {t.community.hostTitleEnd}
                </h2>
                <p className="text-muted small mb-4" style={{ lineHeight: 1.7 }}>
                  {t.community.hostDesc}
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <Link
                    to="/register"
                    className="btn btn-airbnb px-4 py-2 text-decoration-none"
                  >
                    {t.community.hostRegister}{" "}
                    <i className="bi bi-arrow-right ms-1"></i>
                  </Link>
                  <Button
                    as={Link}
                    to="/profile"
                    variant="outline-dark"
                    className="rounded-pill px-4 py-2 fw-semibold"
                  >
                    {t.community.hostManage}
                  </Button>
                </div>
              </Col>

              <Col lg={6}>
                <div className="estimator-box p-4">
                  <div className="text-center mb-3">
                    <div className="small text-uppercase fw-bold text-muted mb-1">
                      {t.community.estIncome}
                    </div>
                    <div className="display-5 fw-extrabold text-gradient-airbnb">
                      {formatPrice(estimatedIncome)}
                    </div>
                    <div className="small text-muted mt-1">
                      <strong className="text-dark">
                        {nightsPerMonth} {t.community.nightsLabel}
                      </strong>{" "}
                      × {t.community.avgLabel}{" "}
                      <strong className="text-dark">
                        {formatPrice(avgNightPrice)}/{t.community.nightUnit}
                      </strong>
                    </div>
                  </div>

                  <Form.Range
                    min={1}
                    max={30}
                    value={nightsPerMonth}
                    onChange={(e) => setNightsPerMonth(Number(e.target.value))}
                    className="luxe-range-slider mb-2"
                  />

                  <div className="d-flex justify-content-between small text-muted fw-semibold">
                    <span>1 {t.community.nightUnit}</span>
                    <span>15 {t.community.nightsLabel}</span>
                    <span>30 {t.community.nightsLabel}</span>
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export default GuestStoriesAndHost;
