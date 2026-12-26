import React, { useEffect, useState } from "react";
import { Modal, Button, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { DEFAULT_ROOM_IMAGE, getImageUrl } from "../../utils/image.js";
import {
  isRoomInWishlist,
  subscribeWishlist,
  toggleWishlistRoom,
} from "../../utils/wishlist.js";
import { useLanguage } from "../../context/LanguageContext.jsx";

const RoomCard = ({ phong }) => {
  const [isLiked, setIsLiked] = useState(() => isRoomInWishlist(phong.id));
  const [burstKey, setBurstKey] = useState(0);
  const [showQuickView, setShowQuickView] = useState(false);
  const { lang, t, formatPrice } = useLanguage();

  useEffect(() => {
    setIsLiked(isRoomInWishlist(phong.id));
    return subscribeWishlist(() => {
      setIsLiked(isRoomInWishlist(phong.id));
    });
  }, [phong.id]);

  const handleToggleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const { added } = toggleWishlistRoom(phong);
    setIsLiked(added);
    if (added) {
      setBurstKey((prev) => prev + 1);
      toast.success(`${t.room.savedPrefix} "${phong.tenPhong}" ${t.room.savedToast}`);
    } else {
      toast.info(`${t.room.removedPrefix} "${phong.tenPhong}" ${t.room.removedSuffix}`);
    }
  };

  const handleOpenQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowQuickView(true);
  };

  return (
    <>
      <Link
        to={`/detail/${phong.id}`}
        className="text-decoration-none text-dark d-block card-room"
      >
        {/* 1. KHUNG ẢNH PHÒNG */}
        <div className="card-room-img-wrapper shine-card mb-2 shadow-sm">
          <img
            src={getImageUrl(phong.hinhAnh, DEFAULT_ROOM_IMAGE, 600)}
            alt={phong.tenPhong}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = DEFAULT_ROOM_IMAGE;
            }}
            className="card-room-img"
          />

          {phong.giaTien >= 120 && (
            <span className="position-absolute top-0 start-0 m-3 badge bg-white text-dark rounded-pill px-3 py-2 shadow-sm fw-semibold">
              {t.room.guestFavorite}
            </span>
          )}

          <button
            type="button"
            onClick={handleToggleLike}
            className="btn position-absolute top-0 end-0 m-2 p-2 border-0 bg-transparent heart-btn-anim"
            aria-label="Favorite"
          >
            {burstKey > 0 && isLiked && (
              <span key={burstKey} className="heart-burst-particles" aria-hidden="true">
                <i className="b1">♥</i>
                <i className="b2">✦</i>
                <i className="b3">♥</i>
                <i className="b4">★</i>
                <i className="b5">♥</i>
                <i className="b6">✦</i>
              </span>
            )}
            <i
              className={`bi ${
                isLiked ? "bi-heart-fill text-airbnb heart-pop" : "bi-heart text-white"
              } fs-5`}
              style={{ textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}
            ></i>
          </button>

          {/* Thanh tiện nghi & Xem nhanh trượt lên khi hover */}
          <div className="room-hover-overlay">
            <div className="d-flex align-items-center gap-2 small">
              {phong.wifi && <i className="bi bi-wifi" title="Wifi"></i>}
              {phong.hoBoi && <i className="bi bi-water" title="Pool"></i>}
              {phong.dieuHoa && <i className="bi bi-snow" title="AC"></i>}
              {phong.bep && <i className="bi bi-cup-hot" title="Kitchen"></i>}
            </div>
            <button
              type="button"
              onClick={handleOpenQuickView}
              className="room-quick-btn"
            >
              <i className="bi bi-eye me-1"></i>
              {lang === "en" ? "Quick view" : "Xem nhanh"}
            </button>
          </div>
        </div>

        {/* 2. THÔNG TIN PHÒNG */}
        <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
          <h6 className="fw-bold mb-0 text-truncate text-dark" style={{ fontSize: "0.95rem", lineHeight: 1.35 }}>
            {phong.tenPhong}
          </h6>
          <span className="small fw-semibold d-flex align-items-center gap-1 flex-shrink-0">
            <i className="bi bi-star-fill text-warning"></i> 4.9
          </span>
        </div>

        <p className="text-secondary small fw-medium mb-1 text-truncate">
          <i className="bi bi-geo-alt-fill me-1 text-airbnb"></i>
          {phong.viTri
            ? `${phong.viTri.tenViTri}, ${phong.viTri.tinhThanh}`
            : "Việt Nam"}
        </p>

        <p className="text-muted mb-1" style={{ fontSize: "0.78rem" }}>
          {phong.khach} {t.room.guests} · {phong.phongNgu} {t.room.bedrooms} ·{" "}
          {phong.giuong} {t.room.beds}
        </p>

        <div className="d-flex justify-content-between align-items-baseline mt-2 pt-2 border-top border-opacity-25">
          <div>
            <span className="fw-bold text-airbnb fs-6">{formatPrice(phong.giaTien)}</span>{" "}
            <span className="text-muted small">{t.room.night}</span>
          </div>
          <span className="text-muted" style={{ fontSize: "0.72rem" }}>
            {lang === "en" ? "Instant lock" : "Giữ chỗ tức thì"}
          </span>
        </div>
      </Link>

      {/* Modal Xem Nhanh Phòng */}
      <Modal
        show={showQuickView}
        onHide={() => setShowQuickView(false)}
        centered
        size="lg"
      >
        <Modal.Header closeButton className="border-bottom">
          <Modal.Title className="fw-bold fs-5 text-truncate pe-3">
            {phong.tenPhong}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <div className="row g-4 align-items-center">
            <div className="col-md-6">
              <div className="rounded-4 overflow-hidden shadow-sm" style={{ height: "250px" }}>
                <img
                  src={getImageUrl(phong.hinhAnh)}
                  alt={phong.tenPhong}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_ROOM_IMAGE;
                  }}
                  className="w-100 h-100 object-fit-cover"
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="small text-muted mb-2">
                <i className="bi bi-geo-alt-fill text-airbnb me-1"></i>
                {phong.viTri
                  ? `${phong.viTri.tenViTri}, ${phong.viTri.tinhThanh}`
                  : "Vietnam"}
              </div>
              <div className="d-flex flex-wrap gap-2 mb-3">
                <Badge bg="light" text="dark" className="border rounded-pill px-3 py-2">
                  {phong.khach} {t.room.guests}
                </Badge>
                <Badge bg="light" text="dark" className="border rounded-pill px-3 py-2">
                  {phong.phongNgu} {t.room.bedrooms}
                </Badge>
                {phong.hoBoi && (
                  <Badge bg="light" text="dark" className="border rounded-pill px-3 py-2">
                    {t.showcase.pool}
                  </Badge>
                )}
              </div>
              <p className="text-muted small mb-3" style={{ lineHeight: 1.65 }}>
                {phong.moTa ||
                  (lang === "en"
                    ? "Modern private stay with curated amenities and instant booking lock."
                    : "Không gian riêng tư hiện đại, đầy đủ tiện nghi và hỗ trợ đặt phòng tức thì.")}
              </p>
              <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                <div>
                  <span className="fs-4 fw-bold text-airbnb">
                    {formatPrice(phong.giaTien)}
                  </span>
                  <span className="text-muted small"> {t.room.night}</span>
                </div>
                <Button
                  as={Link}
                  to={`/detail/${phong.id}`}
                  className="btn-airbnb px-4 py-2 text-decoration-none"
                >
                  {t.showcase.viewDetail} <i className="bi bi-arrow-right ms-1"></i>
                </Button>
              </div>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default React.memo(RoomCard);
