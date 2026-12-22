import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import Reveal from "../common/Reveal.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";

const COLLECTIONS_BY_LANG = {
  vi: [
    {
      id: "pool",
      title: "Hồ bơi riêng tư",
      subtitle: "Thư giãn trọn vẹn dưới nắng",
      image: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=900&q=80",
      tag: "Yêu thích nhất",
      accent: "#ff385c",
      glow: "rgba(255, 56, 92, 0.25)",
      filter: { type: "amenity", key: "hoBoi", label: "Có hồ bơi riêng" },
    },
    {
      id: "kitchen",
      title: "Bếp riêng ấm cúng",
      subtitle: "Tự tay chuẩn bị bữa tối gia đình",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80",
      tag: "Gia đình",
      accent: "#f97316",
      glow: "rgba(249, 115, 22, 0.25)",
      filter: { type: "amenity", key: "bep", label: "Có bếp nấu riêng" },
    },
    {
      id: "luxury",
      title: "Penthouse & Villa hạng sang",
      subtitle: "Không gian thiết kế kiến trúc nổi bật",
      image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=900&q=80",
      tag: "Từ $150/đêm",
      accent: "#ec4899",
      glow: "rgba(236, 72, 153, 0.25)",
      filter: { type: "budget", budget: "OVER_150", label: "Phòng hạng sang ≥ $150" },
    },
    {
      id: "coastal",
      title: "Nghỉ dưỡng biển Phú Quốc",
      subtitle: "Chỉ vài bước chân ra bờ cát trắng",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80",
      tag: "Biển xanh",
      accent: "#6366f1",
      glow: "rgba(99, 102, 241, 0.25)",
      filter: { type: "keyword", keyword: "Phú Quốc" },
    },
    {
      id: "highland",
      title: "Homestay se lạnh Đà Lạt",
      subtitle: "Đón sương sớm giữa rừng thông",
      image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900&q=80",
      tag: "View đồi núi",
      accent: "#8b5cf6",
      glow: "rgba(139, 92, 246, 0.25)",
      filter: { type: "keyword", keyword: "Đà Lạt" },
    },
    {
      id: "workation",
      title: "Workation & Wifi siêu tốc",
      subtitle: "Vừa du lịch vừa làm việc hiệu quả",
      image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80",
      tag: "Remote Work",
      accent: "#e11d48",
      glow: "rgba(225, 29, 72, 0.25)",
      filter: { type: "amenity", key: "wifi", label: "Wifi tốc độ cao" },
    },
  ],
  en: [
    {
      id: "pool",
      title: "Private Pool Villas",
      subtitle: "Unwind completely under the sun",
      image: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=900&q=80",
      tag: "Top Pick",
      accent: "#ff385c",
      glow: "rgba(255, 56, 92, 0.25)",
      filter: { type: "amenity", key: "hoBoi", label: "Private pool" },
    },
    {
      id: "kitchen",
      title: "Cozy Private Kitchen",
      subtitle: "Cook family dinners together at ease",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80",
      tag: "Family",
      accent: "#f97316",
      glow: "rgba(249, 115, 22, 0.25)",
      filter: { type: "amenity", key: "bep", label: "Private kitchen" },
    },
    {
      id: "luxury",
      title: "Luxury Penthouses & Villas",
      subtitle: "Architectural spaces crafted to inspire",
      image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=900&q=80",
      tag: "From $150/night",
      accent: "#ec4899",
      glow: "rgba(236, 72, 153, 0.25)",
      filter: { type: "budget", budget: "OVER_150", label: "Luxury stays ≥ $150" },
    },
    {
      id: "coastal",
      title: "Phu Quoc Beachfront",
      subtitle: "Just steps away from white sandy beaches",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=80",
      tag: "Island",
      accent: "#6366f1",
      glow: "rgba(99, 102, 241, 0.25)",
      filter: { type: "keyword", keyword: "Phú Quốc" },
    },
    {
      id: "highland",
      title: "Misty Da Lat Retreats",
      subtitle: "Wake up surrounded by pine forests",
      image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900&q=80",
      tag: "Highlands",
      accent: "#8b5cf6",
      glow: "rgba(139, 92, 246, 0.25)",
      filter: { type: "keyword", keyword: "Đà Lạt" },
    },
    {
      id: "workation",
      title: "Workation & Fast Wifi",
      subtitle: "Blend productive remote work with travel",
      image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=80",
      tag: "Remote Work",
      accent: "#e11d48",
      glow: "rgba(225, 29, 72, 0.25)",
      filter: { type: "amenity", key: "wifi", label: "High-speed Wifi" },
    },
  ],
};

function ExperienceBento({ onSelectExperience }) {
  const { lang, t } = useLanguage();
  const items = COLLECTIONS_BY_LANG[lang] || COLLECTIONS_BY_LANG.vi;

  return (
    <section className="bento-collection-section py-5">
      <Container className="py-2">
        <Reveal>
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            <div>
              <div className="section-kicker-airbnb mb-1">
                <i className="bi bi-compass"></i>
                {t.bento.kicker}
              </div>
              <h2 className="section-title-modern mb-0">
                {t.bento.titleStart}{" "}
                <span className="text-gradient-airbnb">{t.bento.titleHighlight}</span>{" "}
                {t.bento.titleEnd}
              </h2>
            </div>
            <p className="text-muted small mb-0" style={{ maxWidth: "400px" }}>
              {t.bento.subtitle}
            </p>
          </div>
        </Reveal>

        <Row xs={1} sm={2} lg={3} className="g-4">
          {items.map((item, idx) => (
            <Col key={item.id}>
              <Reveal delay={idx * 75} direction="up">
                <button
                  type="button"
                  onClick={() => onSelectExperience(item.filter)}
                  className="bento-tile bento-tile-glow shine-card w-100 text-start p-0"
                  style={{
                    "--tile-accent": item.accent,
                    "--tile-glow": item.glow,
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="bento-tile-img"
                  />
                  <div className="bento-tile-overlay"></div>

                  <span
                    className="bento-tile-pill"
                    style={{ borderLeft: `4px solid ${item.accent}` }}
                  >
                    {item.tag}
                  </span>
                  <span className="bento-tile-circle-arrow">
                    <i className="bi bi-arrow-up-right"></i>
                  </span>

                  <div className="bento-tile-body">
                    <h5 className="fw-bold mb-1 text-white">{item.title}</h5>
                    <p
                      className="small mb-0"
                      style={{ color: "rgba(255, 255, 255, 0.88)" }}
                    >
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              </Reveal>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  );
}

export default ExperienceBento;
