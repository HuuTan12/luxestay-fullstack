import React from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";

const MARQUEE_SPOTS_BY_LANG = {
  vi: [
    { label: "Phú Quốc · Biệt thự biển", icon: "bi-water", color: "#6366f1", keyword: "Phú Quốc" },
    { label: "Đà Lạt · Đồi thông sương mờ", icon: "bi-tree-fill", color: "#ec4899", keyword: "Đà Lạt" },
    { label: "TP. Hồ Chí Minh · Penthouse", icon: "bi-buildings-fill", color: "#7c3aed", keyword: "Hồ Chí Minh" },
    { label: "Hội An · Phố cổ đèn lồng", icon: "bi-brightness-high-fill", color: "#f59e0b", keyword: "Hội An" },
    { label: "Nha Trang · Vịnh biển xanh", icon: "bi-umbrella-fill", color: "#ff385c", keyword: "Nha Trang" },
    { label: "Đà Nẵng · Cầu Rồng & Mỹ Khê", icon: "bi-geo-alt-fill", color: "#e11d48", keyword: "Đà Nẵng" },
    { label: "Hà Nội · Hồ Hoàn Kiếm", icon: "bi-cup-hot-fill", color: "#8b5cf6", keyword: "Hà Nội" },
    { label: "Hạ Long · Di sản Vịnh xanh", icon: "bi-compass-fill", color: "#0284c7", keyword: "Hạ Long" },
    { label: "Sa Pa · Săn mây Fansipan", icon: "bi-cloud-sun-fill", color: "#10b981", keyword: "Sa Pa" },
    { label: "Vũng Tàu · Villa Bãi Sau", icon: "bi-sun-fill", color: "#f97316", keyword: "Vũng Tàu" },
  ],
  en: [
    { label: "Phu Quoc · Ocean Villas", icon: "bi-water", color: "#6366f1", keyword: "Phú Quốc" },
    { label: "Da Lat · Misty Pine Hills", icon: "bi-tree-fill", color: "#ec4899", keyword: "Đà Lạt" },
    { label: "Ho Chi Minh City · Penthouses", icon: "bi-buildings-fill", color: "#7c3aed", keyword: "Hồ Chí Minh" },
    { label: "Hoi An · Lantern Old Town", icon: "bi-brightness-high-fill", color: "#f59e0b", keyword: "Hội An" },
    { label: "Nha Trang · Turquoise Bay", icon: "bi-umbrella-fill", color: "#ff385c", keyword: "Nha Trang" },
    { label: "Da Nang · My Khe Beach", icon: "bi-geo-alt-fill", color: "#e11d48", keyword: "Đà Nẵng" },
    { label: "Hanoi · Hoan Kiem Quarter", icon: "bi-cup-hot-fill", color: "#8b5cf6", keyword: "Hà Nội" },
    { label: "Ha Long · Emerald Bay", icon: "bi-compass-fill", color: "#0284c7", keyword: "Hạ Long" },
    { label: "Sa Pa · Mountain Cabins", icon: "bi-cloud-sun-fill", color: "#10b981", keyword: "Sa Pa" },
    { label: "Vung Tau · Coastal Retreats", icon: "bi-sun-fill", color: "#f97316", keyword: "Vũng Tàu" },
  ],
};

function DestinationMarquee({ onSelectSpot }) {
  const { lang } = useLanguage();
  const spots = MARQUEE_SPOTS_BY_LANG[lang] || MARQUEE_SPOTS_BY_LANG.vi;
  const repeated = [...spots, ...spots];

  return (
    <div className="marquee-wrapper">
      <div className="marquee-track">
        {repeated.map((spot, idx) => (
          <button
            key={`${spot.keyword}-${idx}`}
            type="button"
            onClick={() => onSelectSpot?.(spot.keyword)}
            className="marquee-pill"
            style={{ "--pill-color": spot.color }}
          >
            <span
              className="marquee-icon-dot"
              style={{ backgroundColor: `${spot.color}18`, color: spot.color }}
            >
              <i className={`bi ${spot.icon}`}></i>
            </span>
            <span>{spot.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default DestinationMarquee;
