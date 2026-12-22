import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Badge,
  Spinner,
  Modal,
  Alert,
} from "react-bootstrap";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { phongThueService } from "../services/phongThue.service.js";
import { datPhongService } from "../services/datPhong.service.js";
import { binhLuanService } from "../services/binhLuan.service.js";
import { aiService } from "../services/ai.service.js";
import { paymentService } from "../services/payment.service.js";
import { voucherService } from "../services/voucher.service.js";
import { DEFAULT_ROOM_IMAGE, getImageUrl } from "../utils/image.js";
import {
  isRoomInWishlist,
  subscribeWishlist,
  toggleWishlistRoom,
} from "../utils/wishlist.js";
import Reveal from "../components/common/Reveal.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const TIEN_NGHI_LIST = [
  { key: "wifi", label: "Wifi tốc độ cao", enLabel: "High-speed Wifi", icon: "bi-wifi" },
  { key: "dieuHoa", label: "Điều hòa nhiệt độ", enLabel: "Air conditioning", icon: "bi-snow" },
  { key: "tivi", label: "Smart Tivi", enLabel: "Smart TV", icon: "bi-tv" },
  { key: "bep", label: "Bếp nấu ăn riêng", enLabel: "Private kitchen", icon: "bi-cup-hot" },
  { key: "mayGiat", label: "Máy giặt", enLabel: "Washer", icon: "bi-moisture" },
  { key: "hoBoi", label: "Hồ bơi riêng", enLabel: "Private pool", icon: "bi-water" },
  { key: "doXe", label: "Chỗ đỗ xe miễn phí", enLabel: "Free parking", icon: "bi-car-front" },
  { key: "banLa", label: "Bàn là / Ủi đồ", enLabel: "Iron", icon: "bi-lightning" },
];

function RoomDetailPage() {
  const { id } = useParams();
  const { t, formatPrice, lang } = useLanguage();

  const [phong, setPhong] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Booking form state
  const [ngayDen, setNgayDen] = useState("");
  const [ngayDi, setNgayDi] = useState("");
  const [soLuongKhach, setSoLuongKhach] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [phuongThucTT, setPhuongThucTT] = useState("VNPAY");
  const [bookedRanges, setBookedRanges] = useState([]);
  const [publicVouchers, setPublicVouchers] = useState([]);
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [checkingVoucher, setCheckingVoucher] = useState(false);

  // Comment form state
  const [noiDung, setNoiDung] = useState("");
  const [saoBinhLuan, setSaoBinhLuan] = useState(5);
  const [isCommenting, setIsCommenting] = useState(false);

  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();

  const [aiSummary, setAiSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isLiked, setIsLiked] = useState(() => isRoomInWishlist(Number(id)));
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showConfirmBooking, setShowConfirmBooking] = useState(false);

  useEffect(() => {
    setIsLiked(isRoomInWishlist(Number(id)));
    return subscribeWishlist(() => setIsLiked(isRoomInWishlist(Number(id))));
  }, [id]);

  useEffect(() => {
    const fetchRoomDetail = async () => {
      try {
        setLoading(true);
        const [resPhong, resCmt, resBooked, resVouchers] = await Promise.all([
          phongThueService.getById(id),
          binhLuanService.getByPhong(id),
          datPhongService.getBookedDates(id).catch(() => ({ content: [] })),
          voucherService.getPublic().catch(() => ({ content: [] })),
        ]);
        setPhong(resPhong.content);
        setComments(resCmt.content || []);
        setBookedRanges(resBooked.content || []);
        setPublicVouchers(resVouchers.content || []);
      } catch (err) {
        console.error("Error fetching room detail:", err);
        toast.error("Không thể tải thông tin phòng!");
      } finally {
        setLoading(false);
      }
    };
    fetchRoomDetail();
  }, [id]);

  const todayStr = dayjs().format("YYYY-MM-DD");
  const minCheckOutStr = ngayDen
    ? dayjs(ngayDen).add(1, "day").format("YYYY-MM-DD")
    : dayjs().add(1, "day").format("YYYY-MM-DD");

  const conflictingRange =
    ngayDen && ngayDi
      ? bookedRanges.find(
          (b) =>
            dayjs(ngayDen).isBefore(dayjs(b.ngayDi).startOf("day")) &&
            dayjs(ngayDi).isAfter(dayjs(b.ngayDen).startOf("day"))
        )
      : null;

  const soDem =
    ngayDen && ngayDi ? dayjs(ngayDi).diff(dayjs(ngayDen), "day") : 0;

  const tongTien = soDem > 0 ? soDem * (phong?.giaTien || 0) : 0;
  const tienGiam = appliedVoucher?.tienGiam || 0;
  const tongTienCuoi = tongTien > 0 ? Math.max(1, tongTien - tienGiam) : 0;

  const handleApplyVoucher = async (overrideCode) => {
    const codeToTry = String(overrideCode ?? voucherCode).trim().toUpperCase();
    if (!codeToTry) {
      toast.warning("Vui lòng nhập mã giảm giá!");
      return;
    }
    if (tongTien <= 0) {
      toast.warning("Vui lòng chọn ngày nhận và trả phòng trước khi áp mã!");
      return;
    }
    try {
      setCheckingVoucher(true);
      setVoucherCode(codeToTry);
      const res = await voucherService.preview(codeToTry, tongTien);
      setAppliedVoucher(res.content);
      toast.success(
        `Đã áp dụng mã ${res.content.code} (-${formatPrice(res.content.tienGiam)})!`
      );
    } catch (err) {
      setAppliedVoucher(null);
      toast.error(err.response?.data?.message || "Mã giảm giá không hợp lệ!");
    } finally {
      setCheckingVoucher(false);
    }
  };

  const galleryPhotos = [
    {
      url: getImageUrl(phong?.hinhAnh),
      caption: phong?.tenPhong || "LuxeStay",
    },
    {
      url: getImageUrl(
        phong?.viTri?.hinhAnh,
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&q=80"
      ),
      caption: phong?.viTri ? `${phong.viTri.tenViTri}, ${phong.viTri.tinhThanh}` : "View",
    },
    {
      url: phong?.hoBoi
        ? "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1000&q=80"
        : "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1000&q=80",
      caption: "LuxeStay Signature",
    },
  ];

  const handleToggleWishlist = () => {
    if (!phong) return;
    const { added } = toggleWishlistRoom(phong);
    setIsLiked(added);
    toast[added ? "success" : "info"](
      added ? "Đã lưu vào Yêu thích!" : "Đã bỏ khỏi Yêu thích"
    );
  };

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Đã sao chép đường dẫn phòng!");
    } catch {
      toast.info("Hãy sao chép đường dẫn trên thanh địa chỉ trình duyệt.");
    }
  };

  const handleBooking = (e) => {
    e.preventDefault();
    if (!user) {
      toast.warning("Vui lòng đăng nhập để đặt phòng");
      navigate("/login");
      return;
    }
    if (soDem <= 0) {
      toast.error("Ngày trả phòng phải sau ngày nhận phòng!");
      return;
    }
    if (conflictingRange) {
      toast.error("Khoảng ngày bạn chọn đang trùng với lịch đã có khách đặt!");
      return;
    }
    setShowConfirmBooking(true);
  };

  const confirmAndSubmitBooking = async () => {
    try {
      setIsBooking(true);
      const resBooking = await datPhongService.create({
        maPhong: Number(id),
        ngayDen: new Date(ngayDen).toISOString(),
        ngayDi: new Date(ngayDi).toISOString(),
        soLuongKhach: Number(soLuongKhach),
        phuongThucTT,
        ...(appliedVoucher?.code ? { maGiamGia: appliedVoucher.code } : {}),
      });

      setShowConfirmBooking(false);

      if (phuongThucTT === "VNPAY") {
        const resPay = await paymentService.createUrl(resBooking.content.id);
        if (resPay.content.mode === "VIETQR_SIMULATOR") {
          const url = new URL(resPay.content.paymentUrl);
          navigate(`${url.pathname}${url.search}`);
        } else {
          window.location.href = resPay.content.paymentUrl;
        }
        return;
      }

      toast.success("Đặt phòng thành công! Bạn sẽ thanh toán khi nhận phòng 🎉");
      setNgayDen("");
      setNgayDi("");
      setVoucherCode("");
      setAppliedVoucher(null);
      const resBooked = await datPhongService.getBookedDates(id).catch(() => ({ content: [] }));
      setBookedRanges(resBooked.content || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Đặt phòng thất bại!");
    } finally {
      setIsBooking(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.warning("Vui lòng đăng nhập để viết đánh giá!");
      navigate("/login");
      return;
    }
    if (!noiDung.trim()) {
      toast.warning("Vui lòng nhập nội dung đánh giá!");
      return;
    }
    try {
      setIsCommenting(true);
      await binhLuanService.create({
        maPhong: Number(id),
        noiDung: noiDung.trim(),
        saoBinhLuan: Number(saoBinhLuan),
      });
      toast.success("Cảm ơn bạn đã gửi đánh giá!");
      setNoiDung("");

      const resCmt = await binhLuanService.getByPhong(id);
      setComments(resCmt.content || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Gửi bình luận thất bại!");
    } finally {
      setIsCommenting(false);
    }
  };

  const handleSummarizeReviews = async () => {
    try {
      setIsSummarizing(true);
      const summary = await aiService.summarizeReviews(
        phong?.tenPhong,
        comments
      );
      setAiSummary(summary);
    } catch {
      toast.error("Không thể tóm tắt đánh giá lúc này!");
    } finally {
      setIsSummarizing(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="danger" />
        <p className="text-muted mt-2">Đang tải thông tin phòng...</p>
      </Container>
    );
  }

  return (
    <div>
      {/* HEADER BANNER NHẸ ĐỒNG BỘ */}
      <div className="luxe-page-banner py-4 mb-4">
        <Container>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <Link
              to="/"
              className="filter-chip-btn text-decoration-none"
            >
              <i className="bi bi-arrow-left"></i>
              <span>{t.detail.back}</span>
            </Link>

            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={handleShareLink}
                className="filter-chip-btn"
              >
                <i className="bi bi-share"></i>
                <span>{t.detail.share}</span>
              </button>
              <button
                type="button"
                onClick={handleToggleWishlist}
                className={`filter-chip-btn ${isLiked ? "active" : ""}`}
              >
                <i className={`bi ${isLiked ? "bi-heart-fill" : "bi-heart"}`}></i>
                <span>{isLiked ? t.detail.saved : t.detail.save}</span>
              </button>
            </div>
          </div>

          <h1 className="fw-bold mb-2 fs-2 text-dark">
            {phong?.tenPhong || `Room #${id}`}
          </h1>

          <div className="d-flex flex-wrap align-items-center gap-3 text-muted small">
            <span className="badge bg-white text-dark border rounded-pill px-3 py-2 shadow-sm">
              <i className="bi bi-star-fill text-warning me-1"></i>
              <strong>4.9</strong> ({comments.length} {t.detail.reviews})
            </span>
            <span className="badge bg-white text-dark border rounded-pill px-3 py-2 shadow-sm">
              <i className="bi bi-geo-alt-fill text-airbnb me-1"></i>
              {phong?.viTri
                ? `${phong.viTri.tenViTri}, ${phong.viTri.tinhThanh}, ${phong.viTri.quocGia}`
                : "Vietnam"}
            </span>
            <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 fw-semibold">
              <i className="bi bi-patch-check-fill me-1"></i>
              {t.detail.verified}
            </span>
          </div>
        </Container>
      </div>

      <Container className="pb-5">
        {/* ẢNH ĐẠI DIỆN PHÒNG BENTO 3 KHUNG + CLICK MỞ LIGHTBOX */}
        <Reveal direction="zoom">
          <div className="detail-bento-grid shadow-lg mb-5">
            <div
              className="detail-bento-main shine-card bg-light"
              style={{ cursor: "zoom-in" }}
              onClick={() => setLightboxIndex(0)}
            >
              <img
                src={galleryPhotos[0].url}
                alt={galleryPhotos[0].caption}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_ROOM_IMAGE;
                }}
              />
              <span className="position-absolute bottom-0 start-0 m-3 badge bg-dark bg-opacity-75 text-white rounded-pill px-3 py-2">
                <i className="bi bi-arrows-fullscreen me-1 text-warning"></i>
                {t.detail.realPhoto}
              </span>
            </div>

            <div
              className="detail-bento-sub shine-card bg-light"
              style={{ cursor: "zoom-in" }}
              onClick={() => setLightboxIndex(1)}
            >
              <img
                src={galleryPhotos[1].url}
                alt={galleryPhotos[1].caption}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_ROOM_IMAGE;
                }}
              />
              <span className="position-absolute bottom-0 start-0 m-2 badge bg-white text-dark rounded-pill px-2 py-1 shadow-sm" style={{ fontSize: "0.7rem" }}>
                <i className="bi bi-geo-alt-fill text-airbnb me-1"></i>
                {phong?.viTri?.tinhThanh || "View"}
              </span>
            </div>

            <div
              className="detail-bento-sub shine-card bg-light"
              style={{ cursor: "zoom-in" }}
              onClick={() => setLightboxIndex(2)}
            >
              <img
                src={galleryPhotos[2].url}
                alt={galleryPhotos[2].caption}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = DEFAULT_ROOM_IMAGE;
                }}
              />
              <span className="position-absolute bottom-0 start-0 m-2 badge bg-white text-dark rounded-pill px-2 py-1 shadow-sm" style={{ fontSize: "0.7rem" }}>
                <i className="bi bi-stars text-airbnb me-1"></i>
                LuxeStay Signature
              </span>
            </div>
          </div>
        </Reveal>

        <Row className="g-5">
          {/* CỘT TRÁI */}
          <Col lg={7}>
            <div className="luxe-glass-card p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="section-kicker-airbnb mb-1">
                    {t.detail.spaceKicker}
                  </div>
                  <h4 className="fw-bold mb-1">{t.detail.spaceTitle}</h4>
                  <p className="text-muted mb-0 small">
                    {phong?.khach || 2} {t.room.guests} · {phong?.phongNgu || 1} {t.room.bedrooms} ·{" "}
                    {phong?.giuong || 1} {t.room.beds} · {phong?.phongTam || 1} {t.detail.bathrooms}
                  </p>
                </div>
                <div
                  className="brand-logo-icon flex-shrink-0"
                  style={{ width: "52px", height: "52px", fontSize: "1.3rem" }}
                >
                  <i className="bi bi-house-check-fill"></i>
                </div>
              </div>
            </div>

            <div className="py-3 mb-4 border-bottom">
              <h5 className="fw-bold mb-3">{t.detail.introTitle}</h5>
              <p className="text-secondary lh-lg mb-0">
                {phong?.moTa ||
                  (lang === "en"
                    ? "Modern well-equipped stay close to city highlights and coastal attractions."
                    : "Chỗ ở tiện nghi, hiện đại, gần trung tâm và các điểm du lịch nổi tiếng.")}
              </p>
            </div>

            {/* Danh sách Tiện nghi dạng Thẻ */}
            <div className="py-3 mb-4 border-bottom">
              <h5 className="fw-bold mb-3">{t.detail.amenitiesTitle}</h5>
              <Row xs={1} sm={2} className="g-3">
                {TIEN_NGHI_LIST.map((item) => {
                  const hasFeature = phong ? phong[item.key] : true;
                  return (
                    <Col key={item.key}>
                      <div
                        className={`amenity-pill-card ${
                          hasFeature
                            ? "available"
                            : "opacity-50 text-decoration-line-through bg-light"
                        }`}
                      >
                        <span className="amenity-icon-dot">
                          <i className={`bi ${item.icon}`}></i>
                        </span>
                        <span className="small fw-semibold text-dark">
                          {lang === "en" ? item.enLabel : item.label}
                        </span>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </div>

            {/* Bình luận & AI Summary */}
            <div className="py-3">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <h5 className="fw-bold mb-0">
                  <i className="bi bi-star-fill text-warning me-2"></i>
                  {t.detail.reviewsTitle} ({comments.length})
                </h5>
                <Button
                  onClick={handleSummarizeReviews}
                  disabled={isSummarizing}
                  className="btn-ai btn-sm px-3 py-2"
                >
                  <i className="bi bi-stars ai-sparkle-icon me-1"></i>
                  {isSummarizing ? t.detail.aiSummarizing : t.detail.aiSummarize}
                </Button>
              </div>

              {aiSummary && (
                <div className="p-3 rounded-4 mb-4 small luxe-tint-box">
                  <div className="fw-bold text-gradient-airbnb mb-1">
                    <i className="bi bi-stars me-1 text-primary"></i>
                    {t.detail.aiSummaryHeader}
                  </div>
                  <div className="text-dark" style={{ whiteSpace: "pre-line" }}>
                    {aiSummary}
                  </div>
                </div>
              )}

              <Card className="luxe-glass-card p-3 mb-4">
                <Form onSubmit={handleAddComment}>
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="fw-semibold small">{t.detail.yourReview}</span>
                    <div className="d-flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i
                          key={star}
                          onClick={() => setSaoBinhLuan(star)}
                          className={`bi ${
                            star <= saoBinhLuan
                              ? "bi-star-fill text-warning"
                              : "bi-star text-muted"
                          } fs-5 heart-btn-anim`}
                          style={{ cursor: "pointer" }}
                        ></i>
                      ))}
                    </div>
                  </div>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    placeholder={
                      user
                        ? t.detail.reviewPlaceholderLoggedIn
                        : t.detail.reviewPlaceholderLoggedOut
                    }
                    value={noiDung}
                    onChange={(e) => setNoiDung(e.target.value)}
                    className="rounded-3 mb-2 bg-light border-0"
                  />
                  <div className="text-end">
                    <Button
                      type="submit"
                      disabled={isCommenting}
                      className="btn-airbnb btn-sm px-4 py-2"
                    >
                      {isCommenting ? t.detail.sendingReview : t.detail.sendReview}
                    </Button>
                  </div>
                </Form>
              </Card>

              {comments.length === 0 ? (
                <p className="text-muted small">{t.detail.noReviews}</p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {comments.map((cmt) => (
                    <Card key={cmt.id} className="luxe-glass-card p-3">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <div className="account-avatar-ring">
                            <div
                              className="bg-airbnb text-white rounded-circle d-flex align-items-center justify-content-center fw-bold small"
                              style={{ width: "34px", height: "34px" }}
                            >
                              {cmt.nguoiDung?.name?.charAt(0).toUpperCase() || "K"}
                            </div>
                          </div>
                          <div>
                            <div className="fw-bold small">
                              {cmt.nguoiDung?.name || "Khách hàng"}
                            </div>
                            <div className="text-muted" style={{ fontSize: "12px" }}>
                              {cmt.ngayBinhLuan
                                ? new Date(cmt.ngayBinhLuan).toLocaleDateString("vi-VN")
                                : ""}
                            </div>
                          </div>
                        </div>
                        <Badge bg="light" text="dark" className="border rounded-pill px-2 py-1">
                          <i className="bi bi-star-fill text-warning me-1"></i>
                          {cmt.saoBinhLuan || 5}
                        </Badge>
                      </div>
                      <p className="mb-0 small text-secondary">{cmt.noiDung}</p>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </Col>

          {/* CỘT PHẢI: HỘP ĐẶT PHÒNG NỔI VIP */}
          <Col lg={5}>
            <Card className="booking-sticky-box sticky-top" style={{ top: "95px" }}>
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-baseline mb-4">
                  <div>
                    <span className="fs-2 fw-bold text-airbnb">
                      {formatPrice(phong?.giaTien || 0)}
                    </span>
                    <span className="text-muted small"> {t.room.night}</span>
                  </div>
                  <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 small fw-semibold">
                    <span className="live-pulse-dot me-2"></span>
                    {t.detail.instantBook}
                  </span>
                </div>

                <Form onSubmit={handleBooking}>
                  <Row className="g-2 mb-3">
                    <Col xs={6}>
                      <Form.Label
                        className="small fw-bold text-uppercase text-muted"
                        style={{ fontSize: "11px" }}
                      >
                        {t.detail.checkIn}
                      </Form.Label>
                      <Form.Control
                        type="date"
                        min={todayStr}
                        value={ngayDen}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNgayDen(val);
                          setAppliedVoucher(null);
                          if (ngayDi && val && !dayjs(ngayDi).isAfter(dayjs(val))) {
                            setNgayDi("");
                          }
                        }}
                        required
                        className="rounded-3"
                      />
                    </Col>
                    <Col xs={6}>
                      <Form.Label
                        className="small fw-bold text-uppercase text-muted"
                        style={{ fontSize: "11px" }}
                      >
                        {t.detail.checkOut}
                      </Form.Label>
                      <Form.Control
                        type="date"
                        min={minCheckOutStr}
                        value={ngayDi}
                        onChange={(e) => {
                          setNgayDi(e.target.value);
                          setAppliedVoucher(null);
                        }}
                        required
                        className="rounded-3"
                      />
                    </Col>
                  </Row>

                  {/* Hiển thị các ngày đã có khách đặt & cảnh báo trùng lịch tức thì */}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="small fw-bold text-muted" style={{ fontSize: "11px" }}>
                        <i className="bi bi-calendar2-week me-1 text-airbnb"></i>
                        {lang === "en" ? "Unavailable Dates" : "Lịch ngày đã kín"}
                      </span>
                      <span className="badge bg-light text-dark border rounded-pill" style={{ fontSize: "11px" }}>
                        {bookedRanges.length} {lang === "en" ? "bookings" : "lượt giữ"}
                      </span>
                    </div>
                    {bookedRanges.length === 0 ? (
                      <div className="small text-success bg-success bg-opacity-10 rounded-3 px-2 py-1">
                        <i className="bi bi-check-circle me-1"></i>
                        {lang === "en"
                          ? "All upcoming dates are available!"
                          : "Các ngày sắp tới đều đang trống lịch!"}
                      </div>
                    ) : (
                      <div className="d-flex flex-wrap gap-1">
                        {bookedRanges.map((b) => (
                          <Badge
                            key={b.id}
                            bg={b.trangThai === "PAID" ? "danger" : "warning"}
                            text={b.trangThai === "PAID" ? "light" : "dark"}
                            className="rounded-pill fw-medium"
                            style={{ fontSize: "11px" }}
                          >
                            {dayjs(b.ngayDen).format("DD/MM")} → {dayjs(b.ngayDi).format("DD/MM")}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {conflictingRange && (
                    <Alert variant="danger" className="py-2 px-3 small rounded-3 mb-3">
                      <i className="bi bi-exclamation-octagon-fill me-1"></i>
                      {lang === "en"
                        ? "Selected dates overlap with an existing booking!"
                        : `Trùng lịch đã đặt (${dayjs(conflictingRange.ngayDen).format("DD/MM/YYYY")} → ${dayjs(conflictingRange.ngayDi).format("DD/MM/YYYY")}), vui lòng chọn ngày khác!`}
                    </Alert>
                  )}

                  <Form.Group className="mb-3">
                    <Form.Label
                      className="small fw-bold text-uppercase text-muted"
                      style={{ fontSize: "11px" }}
                    >
                      {t.detail.guestsCount} {phong?.khach || 10} {t.room.guests})
                    </Form.Label>
                    <Form.Control
                      type="number"
                      min={1}
                      max={phong?.khach || 20}
                      value={soLuongKhach}
                      onChange={(e) => setSoLuongKhach(Number(e.target.value))}
                      required
                      className="rounded-3"
                    />
                  </Form.Group>

                  {soDem > 0 && (
                    <>
                      {/* Ô nhập & chọn nhanh mã giảm giá (Voucher) */}
                      <div className="mb-3">
                        <Form.Label
                          className="small fw-bold text-uppercase text-muted d-flex justify-content-between align-items-center"
                          style={{ fontSize: "11px" }}
                        >
                          <span>
                            <i className="bi bi-ticket-perforated-fill text-airbnb me-1"></i>
                            {lang === "en" ? "Promo Code" : "Mã ưu đãi / Voucher"}
                          </span>
                          {appliedVoucher && (
                            <button
                              type="button"
                              className="btn btn-link btn-sm p-0 text-danger text-decoration-none"
                              style={{ fontSize: "11px" }}
                              onClick={() => {
                                setAppliedVoucher(null);
                                setVoucherCode("");
                              }}
                            >
                              {lang === "en" ? "Remove" : "Gỡ mã"}
                            </button>
                          )}
                        </Form.Label>
                        <div className="d-flex gap-2">
                          <Form.Control
                            size="sm"
                            placeholder="VD: WELCOME10, LUXE20..."
                            value={voucherCode}
                            onChange={(e) => {
                              setVoucherCode(e.target.value.toUpperCase());
                              if (appliedVoucher) setAppliedVoucher(null);
                            }}
                            className="rounded-3 fw-semibold"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline-primary"
                            className="rounded-3 px-3 fw-semibold flex-shrink-0"
                            disabled={checkingVoucher || !voucherCode.trim()}
                            onClick={() => handleApplyVoucher()}
                          >
                            {checkingVoucher
                              ? "..."
                              : lang === "en"
                                ? "Apply"
                                : "Áp dụng"}
                          </Button>
                        </div>

                        {publicVouchers.length > 0 && (
                          <div className="d-flex flex-wrap gap-1 mt-2">
                            {publicVouchers.map((v) => {
                              const eligible = tongTien >= v.donToiThieu;
                              const isPicked = appliedVoucher?.code === v.code;
                              return (
                                <button
                                  key={v.id}
                                  type="button"
                                  disabled={!eligible || checkingVoucher}
                                  title={v.moTa || v.code}
                                  onClick={() => handleApplyVoucher(v.code)}
                                  className={`btn btn-sm rounded-pill px-2 py-0 fw-semibold ${
                                    isPicked
                                      ? "btn-success"
                                      : eligible
                                        ? "btn-outline-secondary"
                                        : "btn-outline-secondary opacity-50"
                                  }`}
                                  style={{ fontSize: "11px" }}
                                >
                                  <i className="bi bi-tag-fill me-1"></i>
                                  {v.code}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="rounded-4 p-3 mb-3 small luxe-tint-box">
                        <div className="d-flex justify-content-between mb-2">
                          <span>
                            {formatPrice(phong?.giaTien || 0)} × {soDem}{" "}
                            {t.community.nightsLabel}
                          </span>
                          <span className="fw-semibold">{formatPrice(tongTien)}</span>
                        </div>
                        {appliedVoucher && tienGiam > 0 && (
                          <div className="d-flex justify-content-between mb-2 text-success fw-semibold">
                            <span>
                              <i className="bi bi-ticket-perforated me-1"></i>
                              Ưu đãi ({appliedVoucher.code})
                            </span>
                            <span>-{formatPrice(tienGiam)}</span>
                          </div>
                        )}
                        <div className="d-flex justify-content-between fw-bold fs-6 border-top pt-2">
                          <span>{t.detail.total}</span>
                          <span className="text-airbnb">
                            {formatPrice(tongTienCuoi)}
                          </span>
                        </div>
                      </div>
                    </>
                  )}

                  <Form.Group className="mb-4">
                    <Form.Label
                      className="small fw-bold text-uppercase text-muted"
                      style={{ fontSize: "11px" }}
                    >
                      {t.detail.paymentMethod}
                    </Form.Label>
                    <Form.Select
                      value={phuongThucTT}
                      onChange={(e) => setPhuongThucTT(e.target.value)}
                      className="rounded-3 fw-semibold"
                    >
                      <option value="VNPAY">{t.detail.payOnline}</option>
                      <option value="PAY_ON_ARRIVAL">{t.detail.payArrival}</option>
                    </Form.Select>
                  </Form.Group>

                  <Button
                    type="submit"
                    disabled={isBooking || !!conflictingRange}
                    className="btn-airbnb w-100 py-3 fs-6"
                  >
                    {isBooking ? t.detail.bookingProgress : t.detail.bookNow}
                  </Button>

                  <p className="text-center text-muted small mt-2 mb-0">
                    <i className="bi bi-shield-check text-success me-1"></i>
                    {t.detail.safeNote}
                  </p>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>

      {/* Photo Lightbox Modal */}
      <Modal
        show={lightboxIndex !== null}
        onHide={() => setLightboxIndex(null)}
        size="lg"
        centered
      >
        <Modal.Header closeButton className="border-bottom">
          <Modal.Title className="fw-bold fs-6">
            {lightboxIndex !== null ? galleryPhotos[lightboxIndex]?.caption : ""}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-2 position-relative text-center">
          {lightboxIndex !== null && (
            <img
              src={galleryPhotos[lightboxIndex]?.url}
              alt={galleryPhotos[lightboxIndex]?.caption}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DEFAULT_ROOM_IMAGE;
              }}
              className="w-100 rounded-3 object-fit-cover"
              style={{ maxHeight: "72vh" }}
            />
          )}
          <div className="d-flex justify-content-between align-items-center mt-2 px-2">
            <Button
              size="sm"
              variant="outline-dark"
              className="rounded-pill px-3"
              onClick={() =>
                setLightboxIndex((prev) => (prev - 1 + galleryPhotos.length) % galleryPhotos.length)
              }
            >
              <i className="bi bi-chevron-left"></i>
            </Button>
            <span className="small text-muted fw-semibold">
              {lightboxIndex !== null ? lightboxIndex + 1 : 1} / {galleryPhotos.length}
            </span>
            <Button
              size="sm"
              variant="outline-dark"
              className="rounded-pill px-3"
              onClick={() =>
                setLightboxIndex((prev) => (prev + 1) % galleryPhotos.length)
              }
            >
              <i className="bi bi-chevron-right"></i>
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      {/* Modal Xác nhận đặt phòng trước khi tạo đơn */}
      <Modal
        show={showConfirmBooking}
        onHide={() => !isBooking && setShowConfirmBooking(false)}
        centered
      >
        <Modal.Header closeButton className="border-bottom">
          <Modal.Title className="fw-bold fs-5 d-flex align-items-center gap-2">
            <i className="bi bi-calendar2-check-fill text-airbnb"></i>
            <span>
              {lang === "en" ? "Confirm your reservation" : "Xác nhận thông tin đặt phòng"}
            </span>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <p className="small text-muted mb-3">
            {lang === "en"
              ? "Please double-check your stay details before we reserve this space:"
              : "Bạn có chắc chắn muốn đặt phòng với thông tin dưới đây không?"}
          </p>
          <div className="rounded-4 p-3 small luxe-tint-box">
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">{lang === "en" ? "Room" : "Phòng"}:</span>
              <strong className="text-end ms-2">{phong?.tenPhong}</strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">{lang === "en" ? "Dates" : "Thời gian"}:</span>
              <strong>
                {ngayDen ? dayjs(ngayDen).format("DD/MM/YYYY") : ""} →{" "}
                {ngayDi ? dayjs(ngayDi).format("DD/MM/YYYY") : ""} ({soDem}{" "}
                {lang === "en" ? "nights" : "đêm"})
              </strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">{lang === "en" ? "Guests" : "Số khách"}:</span>
              <strong>
                {soLuongKhach} {t.room.guests}
              </strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">{lang === "en" ? "Payment" : "Thanh toán"}:</span>
              <strong>
                {phuongThucTT === "VNPAY" ? t.detail.payOnline : t.detail.payArrival}
              </strong>
            </div>
            {appliedVoucher && tienGiam > 0 && (
              <div className="d-flex justify-content-between mb-2 text-success fw-semibold">
                <span>Mã ưu đãi ({appliedVoucher.code}):</span>
                <strong>-{formatPrice(tienGiam)}</strong>
              </div>
            )}
            <div className="d-flex justify-content-between fw-bold fs-6 border-top pt-2 mt-2">
              <span>{t.detail.total}</span>
              <span className="text-airbnb">{formatPrice(tongTienCuoi)}</span>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer className="border-top">
          <Button
            variant="outline-dark"
            className="rounded-pill px-4"
            disabled={isBooking}
            onClick={() => setShowConfirmBooking(false)}
          >
            {lang === "en" ? "Review again" : "Kiểm tra lại"}
          </Button>
          <Button
            className="btn-airbnb px-4 fw-bold"
            disabled={isBooking}
            onClick={confirmAndSubmitBooking}
          >
            {isBooking
              ? t.detail.bookingProgress
              : lang === "en"
                ? "Confirm & Book"
                : "Chắc chắn, Đặt phòng!"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default RoomDetailPage;
