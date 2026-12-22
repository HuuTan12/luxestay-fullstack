import React, { useEffect, useState } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";

const ACTIVITIES = {
  vi: [
    { user: "Minh Anh", action: "vừa đặt Villa Hồ Bơi · Phú Quốc", time: "2 phút trước" },
    { user: "Gia Bảo", action: "vừa xem Penthouse Quận 1 · TP.HCM", time: "Vừa xong" },
    { user: "Thảo Vy", action: "vừa thanh toán VietQR · Đà Lạt", time: "5 phút trước" },
    { user: "Đức Anh", action: "vừa lưu 2 phòng yêu thích · Hội An", time: "1 phút trước" },
  ],
  en: [
    { user: "Minh Anh", action: "just booked Pool Villa · Phu Quoc", time: "2m ago" },
    { user: "Gia Bao", action: "is viewing District 1 Penthouse", time: "Just now" },
    { user: "Thao Vy", action: "completed VietQR payment · Da Lat", time: "5m ago" },
    { user: "Duc Anh", action: "saved 2 favorite stays · Hoi An", time: "1m ago" },
  ],
};

function LiveActivityPill() {
  const { lang } = useLanguage();
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;
    const timer = setInterval(() => {
      setIndex((prev) => prev + 1);
    }, 6500);
    return () => clearInterval(timer);
  }, [dismissed]);

  if (dismissed) return null;

  const list = ACTIVITIES[lang] || ACTIVITIES.vi;
  const item = list[index % list.length];

  return (
    <div key={`${lang}-${index}`} className="live-activity-pill d-none d-lg-flex">
      <span className="live-pulse-dot flex-shrink-0"></span>
      <div className="small lh-sm">
        <strong className="text-dark">{item.user}</strong>{" "}
        <span className="text-muted">{item.action}</span>
        <div className="text-airbnb fw-semibold" style={{ fontSize: "0.7rem" }}>
          {item.time}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="btn btn-sm border-0 p-0 text-muted ms-1"
        aria-label="Close"
      >
        <i className="bi bi-x"></i>
      </button>
    </div>
  );
}

export default LiveActivityPill;
