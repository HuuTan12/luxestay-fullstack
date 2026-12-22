import React from "react";
import { Container, Row, Col, Button } from "react-bootstrap";
import { useLanguage } from "../../context/LanguageContext.jsx";
import Reveal from "../common/Reveal.jsx";

function EditorialHighlights({ onOpenAI, onExploreAll }) {
  const { t } = useLanguage();

  return (
    <section className="py-4">
      <Container>
        <Reveal direction="zoom">
          <div className="ai-banner-card p-4 p-lg-5">
            <div className="ai-banner-glow"></div>
            <Row className="align-items-center gy-4 position-relative">
              <Col lg={8}>
                <span className="badge bg-white bg-opacity-10 text-white rounded-pill px-3 py-2 mb-3">
                  <i className="bi bi-stars text-warning me-2"></i>
                  {t.banner.badge}
                </span>
                <h2 className="fw-bold mb-2">{t.banner.title}</h2>
                <p
                  className="text-white-50 mb-0"
                  style={{ maxWidth: "600px", lineHeight: 1.65 }}
                >
                  {t.banner.desc}
                </p>
              </Col>

              <Col lg={4} className="d-flex flex-wrap gap-2 justify-content-lg-end">
                <Button onClick={onOpenAI} className="btn-ai px-4 py-3">
                  <i className="bi bi-stars ai-sparkle-icon me-2"></i>
                  {t.banner.ctaAI}
                </Button>
                <Button
                  variant="outline-light"
                  onClick={onExploreAll}
                  className="rounded-pill px-4 py-3 fw-semibold"
                >
                  {t.banner.ctaAll}
                </Button>
              </Col>
            </Row>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export default EditorialHighlights;
