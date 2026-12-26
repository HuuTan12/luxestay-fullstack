import React, { useEffect, useState } from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import { toast } from "react-toastify";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { DEFAULT_ROOM_IMAGE } from "../../utils/image.js";

function HeroSection({
  viTriList = [],
  totalRooms = 0,
  onQuickFilter,
  onExploreClick,
  onOpenAI,
}) {
  const [selectedCity, setSelectedCity] = useState("");
  const [ngayDen, setNgayDen] = useState("");
  const [ngayDi, setNgayDi] = useState("");
  const [guests, setGuests] = useState("2");
  const [budget, setBudget] = useState("ALL");
  const { t, lang } = useLanguage();
  const [todayStr] = useState(() => new Date().toISOString().split("T")[0]);
  const [displayCount, setDisplayCount] = useState(0);

  useEffect(() => {
    const target = totalRooms > 0 ? totalRooms : 10;
    let frameId;
    const duration = 700;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayCount(Math.max(1, Math.round(eased * target)));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [totalRooms]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((ngayDen && !ngayDi) || (!ngayDen && ngayDi)) {
      toast.warning("Vui lòng chọn đầy đủ cả ngày nhận phòng và ngày trả phòng!");
      return;
    }
    if (ngayDen && ngayDi && ngayDi <= ngayDen) {
      toast.warning("Ngày trả phòng phải sau ngày nhận phòng!");
      return;
    }
    onQuickFilter({
      viTriId: selectedCity ? Number(selectedCity) : null,
      minGuests: Number(guests) || 1,
      budget,
      ngayDen,
      ngayDi,
    });
  };

  return (
    <section className="airbnb-hero-section py-5">
      <div className="hero-orb hero-orb-1" aria-hidden="true"></div>
      <div className="hero-orb hero-orb-2" aria-hidden="true"></div>
      <div className="hero-orb hero-orb-3" aria-hidden="true"></div>

      {/* Các icon bong bóng bay nhẹ tạo cảm giác sinh động */}
      <div className="cute-floater cute-floater-1 d-none d-md-inline-flex" aria-hidden="true">
        <i className="bi bi-heart-fill"></i>
      </div>
      <div className="cute-floater cute-floater-2 d-none d-lg-inline-flex" aria-hidden="true">
        <i className="bi bi-stars"></i>
      </div>
      <div className="cute-floater cute-floater-3 d-none d-lg-inline-flex" aria-hidden="true">
        <i className="bi bi-sun-fill"></i>
      </div>
      <div className="cute-floater cute-floater-4 d-none d-xl-inline-flex" aria-hidden="true">
        <i className="bi bi-airplane-fill"></i>
      </div>

      <Container className="py-lg-2 position-relative">
        <Row className="align-items-center gy-4 mb-4">
          {/* CỘT TRÁI */}
          <Col lg={6}>
            <div className="hero-badge-pill hero-stagger hero-stagger-1 mb-3">
              <span className="live-pulse-dot"></span>
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="hero-headline hero-stagger hero-stagger-2 mb-3">
              {t.hero.titleStart}{" "}
              <span className="text-gradient-airbnb">{t.hero.titleHighlight}</span>{" "}
              {t.hero.titleEnd}
            </h1>

            <p
              className="text-muted fs-6 hero-stagger hero-stagger-3 mb-4"
              style={{ maxWidth: "520px", lineHeight: 1.7 }}
            >
              {t.hero.subtitle}
            </p>

            <div className="d-flex flex-wrap gap-3 hero-stagger hero-stagger-4 mb-4">
              <Button onClick={onExploreClick} className="btn-airbnb px-4 py-2">
                {t.hero.ctaExplore} <i className="bi bi-arrow-down-short ms-1"></i>
              </Button>
              <Button onClick={onOpenAI} className="btn-ai px-4 py-2">
                <i className="bi bi-stars ai-sparkle-icon me-2"></i>
                {t.hero.ctaAI}
              </Button>
            </div>

            <div className="hero-stats-grid hero-stagger hero-stagger-5">
              <div className="hero-stat-chip">
                <div className="fw-bold fs-5 text-dark">
                  {displayCount}+
                </div>
                <div className="text-muted small">{t.hero.statRooms}</div>
              </div>
              <div className="hero-stat-chip">
                <div className="fw-bold fs-5 text-airbnb">4.9★</div>
                <div className="text-muted small">{t.hero.statRating}</div>
              </div>
              <div className="hero-stat-chip">
                <div className="fw-bold fs-5 text-success">24/7</div>
                <div className="text-muted small">{t.hero.statSupport}</div>
              </div>
            </div>
          </Col>

          {/* CỘT PHẢI: MOSAIC ẢNH */}
          <Col lg={6}>
            <div className="hero-mosaic-grid hero-stagger hero-stagger-3">
              <div className="hero-mosaic-card tall shine-card float-slow">
                <img
                  src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=720&q=75"
                  alt="Private Pool Villa"
                  width="720"
                  height="540"
                  fetchPriority="high"
                  decoding="async"
                  className="ken-burns-ambient"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_ROOM_IMAGE;
                  }}
                />
                <span className="position-absolute top-0 start-0 m-3 badge bg-white text-dark rounded-pill px-3 py-2 shadow-sm fw-bold">
                  <i className="bi bi-fire text-airbnb me-1"></i>
                  {t.hero.bestSeller}
                </span>
                <div className="hero-mosaic-label">
                  <span>{lang === "en" ? "Private Pool Villa" : "Villa Hồ Bơi Riêng"}</span>
                  <span className="text-airbnb">
                    <i className="bi bi-star-fill text-warning me-1"></i>4.96
                  </span>
                </div>
              </div>

              <div className="hero-mosaic-card short shine-card float-slow-delayed">
                <img
                  src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=520&q=75"
                  alt="City Penthouse"
                  width="520"
                  height="360"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_ROOM_IMAGE;
                  }}
                />
                <div className="hero-mosaic-label">
                  <span>{lang === "en" ? "City Penthouse" : "Penthouse Đô Thị"}</span>
                  <i className="bi bi-heart-fill text-airbnb"></i>
                </div>
              </div>

              <div className="hero-mosaic-card short shine-card float-slow">
                <img
                  src="https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=520&q=75"
                  alt="Phu Quoc Oceanfront"
                  width="520"
                  height="360"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_ROOM_IMAGE;
                  }}
                />
                <div className="hero-mosaic-label">
                  <span>{lang === "en" ? "Phu Quoc Oceanview" : "View Biển Phú Quốc"}</span>
                  <span className="badge bg-danger bg-opacity-10 text-airbnb rounded-pill">
                    Hot
                  </span>
                </div>
              </div>
            </div>
          </Col>
        </Row>

        {/* THANH LỌC NHANH */}
        <Form onSubmit={handleSubmit} className="airbnb-filter-bar mt-2">
          <div className="airbnb-filter-cell">
            <label htmlFor="hero-city" className="airbnb-filter-label">
              {t.hero.cityLabel}
            </label>
            <Form.Select
              id="hero-city"
              aria-label={t.hero.cityLabel}
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="airbnb-filter-select"
            >
              <option value="">{t.hero.allCities}</option>
              {viTriList.map((vt) => (
                <option key={vt.id} value={vt.id}>
                  {vt.tinhThanh} — {vt.tenViTri}
                </option>
              ))}
            </Form.Select>
          </div>

          <div className="airbnb-filter-divider d-none d-xl-block"></div>

          <div className="airbnb-filter-cell">
            <label htmlFor="hero-checkin" className="airbnb-filter-label">
              {lang === "en" ? "Check-in" : "Nhận phòng"}
            </label>
            <Form.Control
              id="hero-checkin"
              type="date"
              min={todayStr}
              value={ngayDen}
              onChange={(e) => {
                const nextIn = e.target.value;
                setNgayDen(nextIn);
                if (ngayDi && nextIn && ngayDi <= nextIn) setNgayDi("");
              }}
              className="airbnb-filter-select"
            />
          </div>

          <div className="airbnb-filter-divider d-none d-xl-block"></div>

          <div className="airbnb-filter-cell">
            <label htmlFor="hero-checkout" className="airbnb-filter-label">
              {lang === "en" ? "Check-out" : "Trả phòng"}
            </label>
            <Form.Control
              id="hero-checkout"
              type="date"
              min={ngayDen || todayStr}
              value={ngayDi}
              onChange={(e) => setNgayDi(e.target.value)}
              className="airbnb-filter-select"
            />
          </div>

          <div className="airbnb-filter-divider d-none d-xl-block"></div>

          <div className="airbnb-filter-cell">
            <label htmlFor="hero-guests" className="airbnb-filter-label">
              {t.hero.guestsLabel}
            </label>
            <Form.Select
              id="hero-guests"
              aria-label={t.hero.guestsLabel}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="airbnb-filter-select"
            >
              <option value="1">{t.hero.guest1}</option>
              <option value="2">{t.hero.guest2}</option>
              <option value="4">{t.hero.guest4}</option>
              <option value="6">{t.hero.guest6}</option>
            </Form.Select>
          </div>

          <div className="airbnb-filter-divider d-none d-xl-block"></div>

          <div className="airbnb-filter-cell">
            <label htmlFor="hero-budget" className="airbnb-filter-label">
              {t.hero.budgetLabel}
            </label>
            <Form.Select
              id="hero-budget"
              aria-label={t.hero.budgetLabel}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="airbnb-filter-select"
            >
              <option value="ALL">{t.hero.allBudgets}</option>
              <option value="UNDER_80">{t.hero.under80}</option>
              <option value="80_150">{t.hero.mid80_150}</option>
              <option value="OVER_150">{t.hero.over150}</option>
            </Form.Select>
          </div>

          <div className="airbnb-filter-submit ms-xl-auto">
            <Button type="submit" className="btn-airbnb w-100 px-4 py-3 text-nowrap">
              <i className="bi bi-search me-2"></i>
              {t.hero.quickSearchBtn}
            </Button>
          </div>
        </Form>
      </Container>
    </section>
  );
}

export default HeroSection;
