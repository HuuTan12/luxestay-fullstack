import React, { useEffect, useState } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import AIConciergeModal from "../AIConcierge/AIConciergeModal.jsx";

function FloatingConcierge() {
  const [showTop, setShowTop] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const { lang, t } = useLanguage();

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="floating-dock">
        <div className="floating-ai-wrap">
          <span className="floating-cute-tooltip">
            {lang === "en" ? "Need cozy stay picks? ✨" : "Tìm phòng xinh cùng mình nha ✨"}
          </span>
          <button
            type="button"
            onClick={() => setShowAI(true)}
            className="floating-ai-fab"
            title={t.floating.askAI}
          >
            <i className="bi bi-stars ai-sparkle-icon fs-5"></i>
            <span className="d-none d-sm-inline small fw-bold">{t.floating.askAI}</span>
          </button>
        </div>

        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="floating-top-fab"
            title={t.floating.toTop}
            aria-label={t.floating.toTop}
          >
            <i className="bi bi-arrow-up fs-5"></i>
          </button>
        )}
      </div>

      <AIConciergeModal show={showAI} onHide={() => setShowAI(false)} />
    </>
  );
}

export default FloatingConcierge;
