import React, { useRef } from "react";
import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";
import Reveal from "../common/Reveal.jsx";

const FEATURES_BY_LANG = {
  vi: [
    {
      id: 1,
      icon: "bi-shield-check",
      iconBg: "linear-gradient(135deg, #ff385c, #e11d48)",
      badge: "An toàn & Minh bạch",
      title: "Thanh toán VietQR & VNPay linh hoạt",
      desc: "Chủ động chọn quét mã QR online tức thì hoặc thanh toán trực tiếp khi đến nhận phòng, không phát sinh phí ẩn.",
      cta: "Kiểm tra đơn đặt",
      actionType: "route",
      route: "/profile",
    },
    {
      id: 2,
      icon: "bi-calendar2-check-fill",
      iconBg: "linear-gradient(135deg, #fb7185, #f97316)",
      badge: "Đặt chỗ chính xác",
      title: "Xác nhận phòng trống theo thời gian thực",
      desc: "Lịch phòng được đồng bộ liên tục theo từng giây, đảm bảo ngày bạn chọn luôn được giữ chỗ chính xác tuyệt đối.",
      cta: "Tìm phòng trống",
      actionType: "scroll",
    },
    {
      id: 3,
      icon: "bi-stars",
      iconBg: "linear-gradient(135deg, #ec4899, #8b5cf6)",
      badge: "Trợ lý du lịch riêng",
      title: "Gợi ý phòng theo gu & ngân sách",
      desc: "Chỉ cần mô tả chuyến đi mong muốn, trợ lý thông minh sẽ gợi ý ngay các căn hộ phù hợp nhất cho bạn.",
      cta: "Hỏi Trợ lý ngay",
      actionType: "ai",
    },
    {
      id: 4,
      icon: "bi-mic-fill",
      iconBg: "linear-gradient(135deg, #7c3aed, #6366f1)",
      badge: "Tiện lợi trên mọi thiết bị",
      title: "Tìm kiếm nhanh bằng từ khóa & giọng nói",
      desc: "Hỗ trợ tìm kiếm tiếng Việt tự nhiên hoặc bấm biểu tượng micro ở thanh tìm kiếm để chọn điểm đến trong tích tắc.",
      cta: "Thử lọc Villa",
      actionType: "keyword",
      keyword: "Villa",
    },
  ],
  en: [
    {
      id: 1,
      icon: "bi-shield-check",
      iconBg: "linear-gradient(135deg, #ff385c, #e11d48)",
      badge: "Safe & Transparent",
      title: "Flexible VietQR & VNPay Payments",
      desc: "Choose instant QR checkout online or pay upon arrival — clear pricing with zero hidden fees.",
      cta: "Check bookings",
      actionType: "route",
      route: "/profile",
    },
    {
      id: 2,
      icon: "bi-calendar2-check-fill",
      iconBg: "linear-gradient(135deg, #fb7185, #f97316)",
      badge: "Accurate Availability",
      title: "Real-Time Room Lock Guarantee",
      desc: "Calendars synchronize instantaneously so your chosen check-in and check-out dates are safely reserved.",
      cta: "Find available stays",
      actionType: "scroll",
    },
    {
      id: 3,
      icon: "bi-stars",
      iconBg: "linear-gradient(135deg, #ec4899, #8b5cf6)",
      badge: "Personal Concierge",
      title: "Tailored Picks by Style & Budget",
      desc: "Simply describe your trip in plain language and get matched with verified villas and apartments right away.",
      cta: "Ask Assistant",
      actionType: "ai",
    },
    {
      id: 4,
      icon: "bi-mic-fill",
      iconBg: "linear-gradient(135deg, #7c3aed, #6366f1)",
      badge: "Effortless Search",
      title: "Instant Keyword & Voice Search",
      desc: "Type or speak naturally into the top search bar to narrow down dream stays within seconds.",
      cta: "Filter Villas",
      actionType: "keyword",
      keyword: "Villa",
    },
  ],
};

function PerksCarousel({ onScrollToCatalog, onOpenAI }) {
  const railRef = useRef(null);
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const features = FEATURES_BY_LANG[lang] || FEATURES_BY_LANG.vi;

  const handleSlide = (dir) => {
    if (!railRef.current) return;
    railRef.current.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  const handleAction = (item) => {
    if (item.actionType === "route") {
      navigate(item.route);
    } else if (item.actionType === "ai") {
      onOpenAI?.();
    } else if (item.actionType === "keyword") {
      navigate(`/?keyword=${encodeURIComponent(item.keyword)}`);
    } else {
      onScrollToCatalog?.();
    }
  };

  return (
    <section className="py-5 luxe-frosted-band">
      <Container>
        <Reveal>
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
            <div>
              <div className="section-kicker-airbnb mb-1">
                <i className="bi bi-patch-check-fill"></i>
                {t.perks.kicker}
              </div>
              <h2 className="section-title-modern mb-0">
                {t.perks.titleStart}{" "}
                <span className="text-gradient-airbnb">{t.perks.titleHighlight}</span>
              </h2>
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={() => handleSlide(-1)}
                className="spotlight-ctrl-btn"
                aria-label="Scroll left"
              >
                <i className="bi bi-chevron-left"></i>
              </button>
              <button
                type="button"
                onClick={() => handleSlide(1)}
                className="spotlight-ctrl-btn"
                aria-label="Scroll right"
              >
                <i className="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        </Reveal>

        <div ref={railRef} className="perks-rail hide-scrollbar">
          {features.map((item, idx) => (
            <Reveal
              key={item.id}
              delay={idx * 90}
              direction="up"
              className="d-flex flex-shrink-0"
            >
              <div className="perk-modern-card">
                <div
                  className="perk-icon-box text-white shadow-sm"
                  style={{ background: item.iconBg }}
                >
                  <i className={`bi ${item.icon}`}></i>
                </div>

                <span className="small fw-bold text-uppercase text-muted mb-1">
                  {item.badge}
                </span>
                <h5 className="fw-bold text-dark mb-2">{item.title}</h5>
                <p className="text-muted small mb-4" style={{ lineHeight: 1.65 }}>
                  {item.desc}
                </p>

                <button
                  type="button"
                  onClick={() => handleAction(item)}
                  className="btn btn-outline-dark btn-sm rounded-pill px-3 mt-auto align-self-start fw-semibold"
                >
                  {item.cta} <i className="bi bi-arrow-right ms-1"></i>
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default PerksCarousel;
