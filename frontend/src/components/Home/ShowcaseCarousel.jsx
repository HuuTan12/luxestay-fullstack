import React, { useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { DEFAULT_ROOM_IMAGE, getImageUrl } from "../../utils/image.js";
import { useLanguage } from "../../context/LanguageContext.jsx";
import Reveal from "../common/Reveal.jsx";
import InteractiveTiltCard from "../common/InteractiveTiltCard.jsx";

function ShowcaseCarousel({ phongList = [] }) {
  const { t, formatPrice } = useLanguage();
  const slides = useMemo(() => {
    if (!phongList.length) return [];
    return [...phongList]
      .sort((a, b) => (b.giaTien || 0) - (a.giaTien || 0))
      .slice(0, 5);
  }, [phongList]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  if (slides.length === 0) return null;

  const safeIndex = activeIndex % slides.length;
  const current = slides[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="py-5">
      <Container>
        <Reveal>
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            <div>
              <div className="section-kicker-airbnb mb-1">
                <i className="bi bi-award-fill"></i>
                {t.showcase.kicker}
              </div>
              <h2 className="section-title-modern mb-0">
                {t.showcase.titleStart}{" "}
                <span className="text-gradient-airbnb">{t.showcase.titleHighlight}</span>
              </h2>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                className="spotlight-ctrl-btn"
                aria-label="Previous"
              >
                <i className="bi bi-arrow-left"></i>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="spotlight-ctrl-btn"
                aria-label="Next"
              >
                <i className="bi bi-arrow-right"></i>
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal direction="zoom">
          <InteractiveTiltCard maxTilt={2.5} className="rounded-4">
          <div
            className="spotlight-card luxe-glass-card"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <Row className="g-0 align-items-stretch">
              <Col lg={7}>
                <div className="spotlight-media shine-card h-100">
                  <img
                    key={current.id}
                    src={getImageUrl(current.hinhAnh)}
                    alt={current.tenPhong}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_ROOM_IMAGE;
                    }}
                    className="spotlight-img"
                  />
                  <span className="position-absolute top-0 start-0 m-3 badge bg-white text-dark rounded-pill px-3 py-2 shadow-sm fw-bold d-inline-flex align-items-center gap-2">
                    <span className="live-pulse-dot"></span>
                    4.95★ · {t.showcase.trendingBadge}
                  </span>
                </div>
              </Col>

              <Col lg={5}>
                <div
                  key={current.id}
                  className="p-4 p-lg-5 d-flex flex-column h-100 justify-content-between spotlight-info-fade"
                >
                  <div>
                    <div className="d-flex align-items-center gap-2 text-muted small mb-2">
                      <i className="bi bi-geo-alt-fill text-airbnb"></i>
                      <span>
                        {current.viTri
                          ? `${current.viTri.tenViTri}, ${current.viTri.tinhThanh}`
                          : "Vietnam"}
                      </span>
                    </div>

                    <h3 className="fw-bold text-dark mb-3">{current.tenPhong}</h3>

                    <p className="text-muted small mb-4" style={{ lineHeight: 1.7 }}>
                      {current.moTa ||
                        "Luxury stay featuring complete modern amenities, prime location, and instant booking confirmation."}
                    </p>

                    <div className="d-flex flex-wrap gap-2 mb-4">
                      <Badge bg="light" text="dark" className="border rounded-pill px-3 py-2 fw-medium">
                        <i className="bi bi-people me-1 text-airbnb"></i>
                        {current.khach} {t.room.guests}
                      </Badge>
                      <Badge bg="light" text="dark" className="border rounded-pill px-3 py-2 fw-medium">
                        <i className="bi bi-door-open me-1 text-airbnb"></i>
                        {current.phongNgu} {t.room.bedrooms}
                      </Badge>
                      {current.hoBoi && (
                        <Badge bg="light" text="dark" className="border rounded-pill px-3 py-2 fw-medium">
                          <i className="bi bi-water me-1 text-primary"></i>
                          {t.showcase.pool}
                        </Badge>
                      )}
                      {current.wifi && (
                        <Badge bg="light" text="dark" className="border rounded-pill px-3 py-2 fw-medium">
                          <i className="bi bi-wifi me-1 text-success"></i>
                          Wifi
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top mb-3">
                      <div>
                        <span className="fs-3 fw-bold text-airbnb">
                          {formatPrice(current.giaTien)}
                        </span>
                        <span className="text-muted small"> {t.room.night}</span>
                      </div>

                      <Link
                        to={`/detail/${current.id}`}
                        className="btn btn-airbnb px-4 py-2 text-decoration-none"
                      >
                        {t.showcase.viewDetail} <i className="bi bi-arrow-right ms-1"></i>
                      </Link>
                    </div>

                    <div className="d-flex gap-2 overflow-auto pt-1">
                      {slides.map((room, idx) => (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`spotlight-thumb-btn flex-shrink-0 ${
                            idx === safeIndex ? "active" : ""
                          }`}
                          title={room.tenPhong}
                        >
                          <img
                            src={getImageUrl(room.hinhAnh)}
                            alt={room.tenPhong}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = DEFAULT_ROOM_IMAGE;
                            }}
                          />
                        </button>
                      ))}
                    </div>

                    {slides.length > 1 && (
                      <div className="spotlight-progress-track mt-3" aria-hidden="true">
                        <div
                          key={safeIndex}
                          className={`spotlight-progress-fill ${isPaused ? "paused" : ""}`}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </Col>
            </Row>
          </div>
          </InteractiveTiltCard>
        </Reveal>
      </Container>
    </section>
  );
}

export default ShowcaseCarousel;
