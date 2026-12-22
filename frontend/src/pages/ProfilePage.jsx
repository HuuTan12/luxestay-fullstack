import React, { useEffect, useMemo, useState } from "react";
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
  InputGroup,
} from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { datPhongService } from "../services/datPhong.service.js";
import { userService } from "../services/user.service.js";
import { logoutUser, updateUserInfo } from "../redux/slices/authSlice.js";
import { paymentService } from "../services/payment.service.js";
import { getImageUrl } from "../utils/image.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import { authService } from "../services/auth.service.js";
import InvoiceModal from "../components/common/InvoiceModal.jsx";

const TRIP_TABS = [
  { id: "ALL", label: "Tất cả" },
  { id: "PENDING", label: "Chờ thanh toán" },
  { id: "PAID", label: "Đã thanh toán" },
  { id: "CANCELLED", label: "Đã hủy" },
];

function ProfilePage() {
  const { t, formatPrice } = useLanguage();
  const user = useSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tripFilter, setTripFilter] = useState("ALL");
  const [avatarError, setAvatarError] = useState(false);

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [birthday, setBirthday] = useState(user?.birthday || "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // State Modal Đổi ngày / Dời lịch & Hủy đặt phòng
  const [editBooking, setEditBooking] = useState(null);
  const [newCheckIn, setNewCheckIn] = useState("");
  const [newCheckOut, setNewCheckOut] = useState("");
  const [newGuests, setNewGuests] = useState(1);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  // State Modal Đổi mật khẩu
  const [showPassModal, setShowPassModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [invoiceBooking, setInvoiceBooking] = useState(null);

  const storageKey = user?.id ? `luxestay_hidden_cancelled_${user.id}` : null;
  const [hiddenCancelledIds, setHiddenCancelledIds] = useState(() => {
    if (!user?.id) return [];
    try {
      return JSON.parse(localStorage.getItem(`luxestay_hidden_cancelled_${user.id}`) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!storageKey) return;
    try {
      setHiddenCancelledIds(JSON.parse(localStorage.getItem(storageKey) || "[]"));
    } catch {
      setHiddenCancelledIds([]);
    }
  }, [storageKey]);

  const saveHiddenIds = (ids) => {
    setHiddenCancelledIds(ids);
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(ids));
    }
  };

  const handleDismissCancelled = (bookingId) => {
    if (hiddenCancelledIds.includes(bookingId)) return;
    saveHiddenIds([...hiddenCancelledIds, bookingId]);
    toast.info("Đã dọn đơn đã hủy khỏi danh sách!");
  };

  const handleClearAllCancelled = () => {
    const cancelledIds = bookings
      .filter((b) => b.trangThai === "CANCELLED")
      .map((b) => b.id);
    if (cancelledIds.length === 0) return;
    const merged = [...new Set([...hiddenCancelledIds, ...cancelledIds])];
    saveHiddenIds(merged);
    toast.info(`Đã dọn ${cancelledIds.length} đơn đã hủy khỏi giao diện!`);
  };

  const handleRestoreHiddenCancelled = () => {
    saveHiddenIds([]);
    toast.info("Đã khôi phục toàn bộ lịch sử đơn đã hủy!");
  };

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const fetchBookings = async () => {
      try {
        setLoading(true);
        const res = await datPhongService.getByUser(user.id);
        setBookings(res.content || []);
      } catch (err) {
        console.error("Error fetching bookings:", err);
        if (err.response?.status === 401) {
          toast.warning("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!");
          dispatch(logoutUser());
          navigate("/login");
        } else {
          toast.error("Lỗi khi tải danh sách đặt phòng");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [user?.id, navigate]);

  const handleUploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("formFile", file);

    try {
      setIsUploading(true);
      const res = await userService.uploadAvatar(formData);
      dispatch(updateUserInfo(res.content));
      setAvatarError(false);
      toast.success("Cập nhật ảnh đại diện thành công!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload ảnh thất bại!");
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      const res = await userService.update(user.id, { name, phone, birthday });
      dispatch(updateUserInfo(res.content));
      toast.success("Cập nhật hồ sơ thành công!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Cập nhật thất bại!");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelBooking = (booking) => {
    setCancelTarget(booking);
  };

  const confirmCancelBooking = async () => {
    if (!cancelTarget) return;
    try {
      setIsCancelling(true);
      await datPhongService.remove(cancelTarget.id);
      setBookings((prev) =>
        prev.map((item) =>
          item.id === cancelTarget.id ? { ...item, trangThai: "CANCELLED" } : item
        )
      );
      toast.success("Đã hủy đặt phòng thành công!");
      setCancelTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Hủy đặt phòng thất bại!");
    } finally {
      setIsCancelling(false);
    }
  };

  const openRescheduleModal = (booking) => {
    setEditBooking(booking);
    setNewCheckIn(new Date(booking.ngayDen).toISOString().slice(0, 10));
    setNewCheckOut(new Date(booking.ngayDi).toISOString().slice(0, 10));
    setNewGuests(booking.soLuongKhach || 1);
  };

  // Gọi API đổi ngày đặt phòng và đồng bộ lại trạng thái đơn
  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!editBooking) return;
    if (new Date(newCheckIn) >= new Date(newCheckOut)) {
      return toast.error("Ngày trả mới phải sau ngày nhận mới!");
    }
    try {
      setIsRescheduling(true);
      const res = await datPhongService.update(editBooking.id, {
        ngayDen: new Date(newCheckIn).toISOString(),
        ngayDi: new Date(newCheckOut).toISOString(),
        soLuongKhach: Number(newGuests),
      });
      setBookings((prev) =>
        prev.map((item) => (item.id === editBooking.id ? res.content : item))
      );
      toast.success("Đổi lịch đặt phòng thành công!");
      setEditBooking(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể đổi lịch!");
    } finally {
      setIsRescheduling(false);
    }
  };

  const openChangePassModal = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setShowPassModal(true);
  };

  // Đổi mật khẩu và thu hồi phiên đăng nhập trên các thiết bị khác
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if(newPassword !== confirmNewPassword) return toast.error("Mật khẩu mới không khớp!")

    try {
      setIsChangingPass(true);
      const res = await authService.changePassword({
        currentPassword,
        newPassword
      })
      
      if (res.content?.accessToken) {
        localStorage.setItem("accessToken", res.content.accessToken);
      }
      localStorage.removeItem("refreshToken");
      toast.success(
        "Đổi mật khẩu thành công! Phiên trên thiết bị khác đã được thu hồi."
      );
      setShowPassModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Đổi mật khẩu thất bại!");
    } finally {
      setIsChangingPass(false);
    }
      
    
  };

  const handlePayNow = async (bookingId) => {
    try {
      const resPay = await paymentService.createUrl(bookingId);
      if (resPay.content.mode === "VIETQR_SIMULATOR") {
        const url = new URL(resPay.content.paymentUrl);
        navigate(`${url.pathname}${url.search}`);
      } else {
        window.location.href = resPay.content.paymentUrl;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Không thể tạo cổng thanh toán!");
    }
  };

  const visibleBookings = useMemo(
    () =>
      bookings.filter(
        (b) => !(b.trangThai === "CANCELLED" && hiddenCancelledIds.includes(b.id))
      ),
    [bookings, hiddenCancelledIds]
  );

  const tabCounts = useMemo(
    () => ({
      ALL: visibleBookings.length,
      PENDING: visibleBookings.filter((b) => (b.trangThai || "PENDING") === "PENDING").length,
      PAID: visibleBookings.filter((b) => b.trangThai === "PAID").length,
      CANCELLED: visibleBookings.filter((b) => b.trangThai === "CANCELLED").length,
    }),
    [visibleBookings]
  );

  const hiddenCancelledCount = useMemo(
    () =>
      bookings.filter(
        (b) => b.trangThai === "CANCELLED" && hiddenCancelledIds.includes(b.id)
      ).length,
    [bookings, hiddenCancelledIds]
  );

  const filteredBookings = useMemo(() => {
    if (tripFilter === "ALL") return visibleBookings;
    return visibleBookings.filter((b) => (b.trangThai || "PENDING") === tripFilter);
  }, [visibleBookings, tripFilter]);

  const paidCount = useMemo(
    () => bookings.filter((b) => b.trangThai === "PAID").length,
    [bookings]
  );

  if (!user) {
    return (
      <div className="auth-mesh-bg py-5">
        <Container className="py-5 text-center">
          <Card className="luxe-glass-card p-5 mx-auto" style={{ maxWidth: "460px" }}>
            <i className="bi bi-person-lock fs-1 text-airbnb mb-3"></i>
            <h4 className="fw-bold mb-2">Bạn chưa đăng nhập</h4>
            <p className="text-muted small mb-4">
              Vui lòng đăng nhập để xem hồ sơ cá nhân và lịch sử đặt phòng của bạn.
            </p>
            <Link to="/login" className="btn btn-airbnb px-4 py-2 text-decoration-none">
              Đi tới trang Đăng nhập
            </Link>
          </Card>
        </Container>
      </div>
    );
  }

  const avatarSrc = !avatarError && user.avatar ? getImageUrl(user.avatar, null) : null;

  return (
    <div>
      {/* BANNER ĐẦU TRANG HỒ SƠ */}
      <div className="luxe-page-banner py-4 mb-4">
        <Container>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <div className="section-kicker-airbnb mb-1">
                <i className="bi bi-person-badge-fill"></i>
                {t.profile.accountKicker}
              </div>
              <h2 className="fw-bold mb-0">
                {t.profile.hello}{" "}
                <span className="text-gradient-airbnb">{user.name}</span>
              </h2>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <div className="hero-stat-chip py-2 px-3">
                <span className="small text-muted me-2">{t.profile.totalTrips}</span>
                <strong className="text-dark">{bookings.length}</strong>
              </div>
              <div className="hero-stat-chip py-2 px-3">
                <span className="small text-muted me-2">{t.profile.paidTrips}</span>
                <strong className="text-success">{paidCount}</strong>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <Container className="pb-5">
        <Row className="g-4">
          {/* CỘT TRÁI: THẺ HỒ SƠ */}
          <Col lg={4}>
            <Card className="luxe-glass-card luxe-glass-card-top p-4">
              <div className="text-center mb-4">
                <div className="position-relative d-inline-block mb-3">
                  <div className="account-avatar-ring p-1">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={user.name}
                        className="rounded-circle object-fit-cover bg-white"
                        style={{ width: "110px", height: "110px" }}
                        onError={() => setAvatarError(true)}
                      />
                    ) : (
                      <div
                        className="bg-airbnb text-white rounded-circle d-flex align-items-center justify-content-center fw-bold fs-1"
                        style={{ width: "110px", height: "110px" }}
                      >
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <label
                    htmlFor="avatar-upload"
                    className="position-absolute bottom-0 end-0 bg-white border rounded-circle shadow d-flex align-items-center justify-content-center heart-btn-anim"
                    style={{ width: "36px", height: "36px", cursor: "pointer" }}
                    title="Đổi ảnh đại diện"
                  >
                    {isUploading ? (
                      <Spinner animation="border" size="sm" variant="danger" />
                    ) : (
                      <i className="bi bi-camera-fill text-airbnb small"></i>
                    )}
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="d-none"
                    onChange={handleUploadAvatar}
                  />
                </div>

                <h5 className="fw-bold mb-1">{user.name}</h5>
                <p className="text-muted small mb-2">{user.email}</p>
                <Badge
                  bg={user.role === "ADMIN" ? "danger" : "dark"}
                  className="rounded-pill px-3 py-2"
                >
                  {user.role || "USER"}
                </Badge>
              </div>

              <hr />

              <Form onSubmit={handleUpdateProfile}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">
                    <i className="bi bi-person-fill text-airbnb me-2"></i>{t.profile.fullName}
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="rounded-3 bg-white"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">
                    <i className="bi bi-telephone-fill text-airbnb me-2"></i>{t.profile.phone}
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0901234567"
                    className="rounded-3 bg-white"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">
                    <i className="bi bi-cake2-fill text-airbnb me-2"></i>{t.profile.birthday}
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                    placeholder="01/01/2000"
                    className="rounded-3 bg-white"
                  />
                </Form.Group>

                <Button type="submit" disabled={isUpdating} className="btn-airbnb w-100 py-2">
                  {isUpdating ? t.profile.savingBtn : t.profile.updateBtn}
                </Button>
              </Form>

              <Button
                type="button"
                variant="outline-dark"
                onClick={openChangePassModal}
                className="w-100 py-2 mt-2 rounded-pill fw-semibold"
              >
                <i className="bi bi-shield-lock me-2 text-airbnb"></i>Đổi mật khẩu
              </Button>
            </Card>
          </Col>

          {/* CỘT PHẢI: LỊCH SỬ ĐẶT PHÒNG & BỘ LỌC TRẠNG THÁI */}
          <Col lg={8}>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <h3 className="fw-bold mb-0">
                <i className="bi bi-suitcase-lg-fill text-airbnb me-2"></i>
                {t.profile.tripsTitle} ({visibleBookings.length})
              </h3>
              <Link to="/" className="btn btn-airbnb btn-sm px-3 py-2 text-decoration-none">
                {t.profile.addMoreBtn}
              </Link>
            </div>

            <div className="luxe-toolbar-glass d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
              <div className="d-flex flex-wrap gap-2">
                {TRIP_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTripFilter(tab.id)}
                    className={`filter-chip-btn ${tripFilter === tab.id ? "active" : ""}`}
                  >
                    <span>{t.profile.tabs[tab.id] || tab.label}</span>
                    <span className="badge rounded-pill bg-dark bg-opacity-25 ms-1" style={{ fontSize: "0.7rem" }}>
                      {tabCounts[tab.id] ?? 0}
                    </span>
                  </button>
                ))}
              </div>

              {tabCounts.CANCELLED > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllCancelled}
                  className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-semibold"
                >
                  <i className="bi bi-trash3 me-1"></i>Dọn đơn đã hủy ({tabCounts.CANCELLED})
                </button>
              )}
            </div>

            {loading ? (
              <div className="text-center py-5">
                <Spinner animation="border" variant="danger" />
                <p className="text-muted mt-2">Loading...</p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <Card className="luxe-glass-card luxe-glass-card-top p-5 text-center">
                <div
                  className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    width: "76px",
                    height: "76px",
                    background: "linear-gradient(135deg, rgba(255,56,92,0.14), rgba(139,92,246,0.14))",
                  }}
                >
                  <i className="bi bi-calendar-heart fs-2 text-airbnb"></i>
                </div>
                <h5 className="fw-bold">{t.profile.emptyTitle}</h5>
                <p className="text-muted small mb-4">{t.profile.emptySub}</p>
                <div>
                  <Link to="/" className="btn btn-airbnb px-4 py-2 text-decoration-none">
                    {t.profile.exploreBtn}
                  </Link>
                </div>
              </Card>
            ) : (
              <div className="d-flex flex-column gap-3">
                {filteredBookings.map((item) => {
                  const nights = Math.max(
                    1,
                    Math.round(
                      (new Date(item.ngayDi) - new Date(item.ngayDen)) /
                        (1000 * 60 * 60 * 24)
                    )
                  );
                  const isCancelled = item.trangThai === "CANCELLED";

                  return (
                  <Card
                    key={item.id}
                    className={`trip-card-pro position-relative ${isCancelled ? "opacity-75" : ""}`}
                  >
                    <Row className="g-0 align-items-stretch">
                      <Col sm={4} className="position-relative overflow-hidden" style={{ minHeight: "185px" }}>
                        <img
                          src={getImageUrl(item.phong?.hinhAnh)}
                          alt={item.phong?.tenPhong}
                          className="w-100 h-100 object-fit-cover"
                        />
                        <Badge
                          bg="dark"
                          className="position-absolute top-0 start-0 m-2 rounded-pill bg-opacity-75"
                        >
                          #{item.id}
                        </Badge>
                      </Col>
                      <Col sm={8}>
                        <Card.Body className="p-3 p-md-4 d-flex flex-column h-100 justify-content-between">
                          <div>
                            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                              <h6 className="fw-bold mb-0">
                                {item.phong?.tenPhong || `Room #${item.maPhong}`}
                              </h6>
                              <div className="d-flex align-items-center gap-2 flex-shrink-0">
                                {item.trangThai === "PAID" ? (
                                  <Badge bg="success" className="rounded-pill px-3 py-1">
                                    {t.profile.statusPaid}
                                  </Badge>
                                ) : isCancelled ? (
                                  <Badge bg="secondary" className="rounded-pill px-3 py-1">
                                    {t.profile.statusCancelled}
                                  </Badge>
                                ) : (
                                  <Badge bg="warning" text="dark" className="rounded-pill px-3 py-1">
                                    {item.phuongThucTT === "PAY_ON_ARRIVAL"
                                      ? t.profile.statusArrival
                                      : t.profile.statusPending}
                                  </Badge>
                                )}

                                {isCancelled && (
                                  <button
                                    type="button"
                                    onClick={() => handleDismissCancelled(item.id)}
                                    className="btn btn-sm btn-outline-secondary rounded-circle d-inline-flex align-items-center justify-content-center p-0"
                                    style={{ width: "26px", height: "26px" }}
                                    title="Xóa đơn đã hủy khỏi danh sách"
                                    aria-label="Xóa đơn đã hủy khỏi danh sách"
                                  >
                                    <i className="bi bi-x-lg" style={{ fontSize: "11px" }}></i>
                                  </button>
                                )}
                              </div>
                            </div>

                            <p className="text-muted small mb-2">
                              <i className="bi bi-calendar3 me-1 text-airbnb"></i>
                              {new Date(item.ngayDen).toLocaleDateString("vi-VN")} →{" "}
                              {new Date(item.ngayDi).toLocaleDateString("vi-VN")}{" "}
                              <span className="mx-1">·</span> {nights} đêm
                              <span className="mx-1">·</span>{" "}
                              <strong>
                                {item.soLuongKhach} {t.room.guests}
                              </strong>
                            </p>

                            {item.maGiaoDich && (
                              <p className="text-muted small mb-2">
                                {t.profile.txnLabel} <code>{item.maGiaoDich}</code>
                              </p>
                            )}
                          </div>

                          <div className="d-flex justify-content-between align-items-center pt-2 border-top flex-wrap gap-2 mt-2">
                            <div>
                              <span className="fw-bold fs-6 text-gradient-airbnb">
                                {formatPrice(item.tongTien ?? item.phong?.giaTien ?? 0)}
                              </span>{" "}
                              <small className="text-muted fw-normal">
                                {item.tongTien ? t.profile.totalLabel : t.room.night}
                              </small>
                            </div>
                            <div className="d-flex gap-2 flex-wrap">
                              {item.trangThai === "PAID" && (
                                <Button
                                  variant="outline-success"
                                  size="sm"
                                  className="rounded-pill px-3"
                                  onClick={() => setInvoiceBooking(item)}
                                >
                                  <i className="bi bi-receipt me-1"></i>Hóa đơn
                                </Button>
                              )}
                              {item.trangThai !== "PAID" && !isCancelled && (
                                <>
                                  <Button
                                    size="sm"
                                    className="btn-airbnb px-3"
                                    onClick={() => handlePayNow(item.id)}
                                  >
                                    {t.profile.payNow}
                                  </Button>
                                  <Button
                                    variant="outline-primary"
                                    size="sm"
                                    className="rounded-pill px-3"
                                    onClick={() => openRescheduleModal(item)}
                                  >
                                    <i className="bi bi-calendar2-event me-1"></i>Đổi ngày
                                  </Button>
                                </>
                              )}
                              <Link
                                to={`/detail/${item.maPhong}`}
                                className="btn btn-outline-dark btn-sm rounded-pill px-3"
                              >
                                {t.profile.viewRoom}
                              </Link>
                              {!isCancelled && (
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  className="rounded-pill px-3"
                                  onClick={() => handleCancelBooking(item)}
                                >
                                  {t.profile.cancelBooking}
                                </Button>
                              )}
                            </div>
                          </div>
                        </Card.Body>
                      </Col>
                    </Row>
                  </Card>
                  );
                })}
              </div>
            )}

            {hiddenCancelledCount > 0 && (
              <div className="text-center mt-3">
                <button
                  type="button"
                  onClick={handleRestoreHiddenCancelled}
                  className="btn btn-link btn-sm text-muted text-decoration-none"
                >
                  <i className="bi bi-arrow-counterclockwise me-1"></i>
                  Đang ẩn {hiddenCancelledCount} đơn đã hủy · Bấm để xem lại lịch sử đối soát
                </button>
              </div>
            )}
          </Col>
        </Row>
      </Container>

      {/* Modal Đổi ngày / Dời lịch đặt phòng */}
      <Modal show={!!editBooking} onHide={() => setEditBooking(null)} centered>
        <Modal.Header closeButton className="border-bottom">
          <Modal.Title className="fw-bold fs-5">
            Đổi lịch đặt phòng #{editBooking?.id}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleRescheduleSubmit}>
          <Modal.Body className="p-4">
            <p className="small text-muted mb-3">
              Phòng: <strong>{editBooking?.phong?.tenPhong}</strong> (tối đa{" "}
              {editBooking?.phong?.khach || 10} khách)
            </p>
            <Row className="g-2 mb-3">
              <Col xs={6}>
                <Form.Label className="small fw-semibold">Ngày nhận mới</Form.Label>
                <Form.Control
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={newCheckIn}
                  onChange={(e) => setNewCheckIn(e.target.value)}
                  required
                />
              </Col>
              <Col xs={6}>
                <Form.Label className="small fw-semibold">Ngày trả mới</Form.Label>
                <Form.Control
                  type="date"
                  min={newCheckIn || new Date().toISOString().slice(0, 10)}
                  value={newCheckOut}
                  onChange={(e) => setNewCheckOut(e.target.value)}
                  required
                />
              </Col>
            </Row>
            <Form.Group>
              <Form.Label className="small fw-semibold">Số lượng khách</Form.Label>
              <Form.Control
                type="number"
                min={1}
                max={editBooking?.phong?.khach || 20}
                value={newGuests}
                onChange={(e) => setNewGuests(Number(e.target.value))}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-top">
            <Button
              variant="outline-secondary"
              className="rounded-pill px-3"
              onClick={() => setEditBooking(null)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isRescheduling}
              className="btn-airbnb px-4"
            >
              {isRescheduling ? "Đang cập nhật..." : "Lưu lịch mới"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal Xác nhận Hủy đặt phòng (thay cho window.confirm trình duyệt) */}
      <Modal
        show={!!cancelTarget}
        onHide={() => !isCancelling && setCancelTarget(null)}
        centered
      >
        <Modal.Header closeButton className="border-bottom">
          <Modal.Title className="fw-bold fs-5 d-flex align-items-center gap-2 text-danger">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <span>Xác nhận hủy đặt phòng</span>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <p className="small text-muted mb-3">
            Bạn có chắc chắn muốn hủy đơn đặt phòng{" "}
            <strong>#{cancelTarget?.id}</strong> không? Thao tác này không thể hoàn tác.
          </p>
          <div className="rounded-4 p-3 small luxe-tint-box">
            <div className="fw-bold mb-1">
              {cancelTarget?.phong?.tenPhong || `Phòng #${cancelTarget?.maPhong}`}
            </div>
            <div className="text-muted">
              {cancelTarget?.ngayDen
                ? `${new Date(cancelTarget.ngayDen).toLocaleDateString("vi-VN")} → ${new Date(cancelTarget.ngayDi).toLocaleDateString("vi-VN")}`
                : ""}
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer className="border-top">
          <Button
            variant="outline-dark"
            className="rounded-pill px-4"
            disabled={isCancelling}
            onClick={() => setCancelTarget(null)}
          >
            Giữ lại đơn
          </Button>
          <Button
            variant="danger"
            className="rounded-pill px-4 fw-bold"
            disabled={isCancelling}
            onClick={confirmCancelBooking}
          >
            {isCancelling ? "Đang hủy..." : "Chắc chắn hủy đơn"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal Đổi mật khẩu tài khoản */}
      <Modal
        show={showPassModal}
        onHide={() => !isChangingPass && setShowPassModal(false)}
        centered
      >
        <Modal.Header closeButton className="border-bottom">
          <Modal.Title className="fw-bold fs-5 d-flex align-items-center gap-2">
            <i className="bi bi-shield-lock-fill text-airbnb"></i>
            <span>Đổi mật khẩu bảo mật</span>
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleChangePassword}>
          <Modal.Body className="p-4">
            <p className="small text-muted mb-3">
              Sau khi đổi mật khẩu, hệ thống sẽ tự động thu hồi phiên đăng nhập trên các thiết bị khác.
            </p>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Mật khẩu hiện tại</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showCurrentPass ? "text" : "password"}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Nhập mật khẩu đang dùng"
                />
                <Button
                  variant="outline-secondary"
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                >
                  <i className={`bi ${showCurrentPass ? "bi-eye-slash" : "bi-eye"}`}></i>
                </Button>
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Mật khẩu mới</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showNewPass ? "text" : "password"}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                />
                <Button
                  variant="outline-secondary"
                  onClick={() => setShowNewPass(!showNewPass)}
                >
                  <i className={`bi ${showNewPass ? "bi-eye-slash" : "bi-eye"}`}></i>
                </Button>
              </InputGroup>
            </Form.Group>

            <Form.Group>
              <Form.Label className="small fw-semibold">Nhập lại mật khẩu mới</Form.Label>
              <Form.Control
                type="password"
                required
                minLength={6}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Xác nhận lại mật khẩu mới"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-top">
            <Button
              variant="outline-dark"
              className="rounded-pill px-4"
              disabled={isChangingPass}
              onClick={() => setShowPassModal(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isChangingPass}
              className="btn-airbnb px-4 fw-bold"
            >
              {isChangingPass ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Modal Hóa đơn điện tử & In PDF cho đơn đã thanh toán */}
      <InvoiceModal
        show={!!invoiceBooking}
        onHide={() => setInvoiceBooking(null)}
        booking={invoiceBooking}
        user={user}
      />
    </div>
  );
}

export default ProfilePage;
