import React, { useEffect, useRef, useState } from "react";
import {
  Navbar,
  Container,
  Nav,
  Button,
  Form,
  Dropdown,
  Spinner,
  Offcanvas,
  Row,
  Col,
} from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { logoutUser } from "../../redux/slices/authSlice";
import { phongThueService } from "../../services/phongThue.service.js";
import { getImageUrl } from "../../utils/image.js";
import {
  getWishlist,
  removeWishlistRoom,
  subscribeWishlist,
} from "../../utils/wishlist.js";
import { useLanguage } from "../../context/LanguageContext.jsx";
import AIConciergeModal from "../AIConcierge/AIConciergeModal.jsx";

const TRENDING_KEYWORDS = ["Phú Quốc", "Đà Lạt", "Villa", "Hồ Chí Minh", "Nha Trang"];

function BrandMarkSvg() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 10.5L12 3.5L20.5 10.5V19.5C20.5 20.3284 19.8284 21 19 21H5C4.17157 21 3.5 20.3284 3.5 19.5V10.5Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M12 8.5L13.15 11.1L15.9 11.4L13.85 13.25L14.4 16L12 14.55L9.6 16L10.15 13.25L8.1 11.4L10.85 11.1L12 8.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

const Header = () => {
  const [keyword, setKeyword] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searchingSuggest, setSearchingSuggest] = useState(false);
  const [showSuggest, setShowSuggest] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [wishlist, setWishlist] = useState(() => getWishlist());
  const [showWishlist, setShowWishlist] = useState(false);

  const searchBoxRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const {
    lang,
    currency,
    theme,
    t,
    toggleLanguage,
    toggleCurrency,
    toggleTheme,
    formatPrice,
  } = useLanguage();

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatar]);

  useEffect(() => subscribeWishlist(setWishlist), []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSuggest(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = keyword.trim();
    if (!trimmed) {
      setSuggestions([]);
      setSearchingSuggest(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setSearchingSuggest(true);
        const res = await phongThueService.searchElastic(trimmed);
        if (!cancelled) {
          setSuggestions((res.content || []).slice(0, 5));
        }
      } catch {
        if (!cancelled) setSuggestions([]);
      } finally {
        if (!cancelled) setSearchingSuggest(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [keyword]);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setShowSuggest(false);
    const trimmed = keyword.trim();
    if (trimmed) {
      navigate(`/?keyword=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/");
    }
  };

  const handlePickTrending = (kw) => {
    setKeyword(kw);
    setShowSuggest(false);
    navigate(`/?keyword=${encodeURIComponent(kw)}`);
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.info(
        lang === "en"
          ? "Voice recognition is not supported in this browser. Please use Chrome or Edge!"
          : "Trình duyệt chưa hỗ trợ giọng nói, bạn hãy dùng Chrome hoặc Edge nhé!"
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === "en" ? "en-US" : "vi-VN";
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;
      setKeyword(spokenText);
      setShowSuggest(false);
      navigate(`/?keyword=${encodeURIComponent(spokenText)}`);
    };

    recognition.start();
  };

  const avatarUrl = !avatarError && user?.avatar ? getImageUrl(user.avatar, null) : null;

  return (
    <>
      <Navbar
        expand="lg"
        sticky="top"
        className={`header-glass ${isScrolled ? "header-scrolled" : ""}`}
      >
        <Container fluid className="px-2 px-sm-3 px-xxl-4 gap-2 flex-nowrap" style={{ maxWidth: "1600px" }}>
          {/* 1. LOGO LUXESTAY + MENU ĐA TẦNG */}
          <div className="d-flex align-items-center gap-1 gap-xxl-2 flex-shrink-0">
            <Link
              to="/"
              onClick={() => {
                setKeyword("");
                setShowSuggest(false);
              }}
              className="brand-logo"
            >
              <span
                className="brand-logo-icon"
                style={{ width: "42px", height: "42px", borderRadius: "13px" }}
              >
                <BrandMarkSvg />
              </span>
              <span className="brand-wordmark">
                <span className="brand-logo-text">LuxeStay</span>
                <span className="brand-logo-sub d-none d-sm-block">PREMIER HOSPITALITY</span>
              </span>
            </Link>

            <nav className="d-none d-xl-flex align-items-center gap-1 ms-1">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `header-nav-link ${isActive && !location.search ? "active" : ""}`
                }
                style={{
                  "--nav-bg": "#fff1f2",
                  "--nav-color": "#ff385c",
                  "--nav-border": "rgba(255, 56, 92, 0.3)",
                  "--nav-glow": "rgba(255, 56, 92, 0.18)",
                }}
              >
                <i className="bi bi-compass-fill"></i>
                {t.nav.explore}
              </NavLink>

              {/* Mega Dropdown Điểm đến */}
              <Dropdown>
                <Dropdown.Toggle
                  as="div"
                  className="header-nav-link"
                  style={{
                    cursor: "pointer",
                    "--nav-bg": "#fdf2f8",
                    "--nav-color": "#db2777",
                    "--nav-border": "rgba(236, 72, 153, 0.3)",
                    "--nav-glow": "rgba(236, 72, 153, 0.18)",
                  }}
                >
                  <i className="bi bi-geo-alt-fill" style={{ color: "#ec4899" }}></i>
                  <span>{t.enterprise.destinationsMenu}</span>
                  <i className="bi bi-chevron-down" style={{ fontSize: "10px" }}></i>
                </Dropdown.Toggle>
                <Dropdown.Menu className="header-mega-menu p-0 mt-2">
                  <div className="p-3">
                    <div
                      className="small fw-bold text-uppercase text-muted px-2 mb-2"
                      style={{ fontSize: "0.7rem", letterSpacing: "0.1em" }}
                    >
                      {t.enterprise.destinationsMenu} · Việt Nam
                    </div>
                    <Row className="g-1">
                      {t.enterprise.destList.map((d) => (
                        <Col xs={6} key={d.kw}>
                          <Dropdown.Item
                            as={Link}
                            to={`/?keyword=${encodeURIComponent(d.kw)}`}
                            className="mega-dest-item"
                          >
                            <span
                              className="dropdown-icon-pill"
                              style={{ background: "rgba(255,56,92,0.12)", color: "#ff385c", width: "30px", height: "30px", fontSize: "0.85rem" }}
                            >
                              <i className="bi bi-pin-map-fill"></i>
                            </span>
                            <div className="overflow-hidden">
                              <div className="fw-bold small text-truncate">{d.title}</div>
                              <div className="text-muted text-truncate" style={{ fontSize: "0.72rem" }}>
                                {d.sub}
                              </div>
                            </div>
                          </Dropdown.Item>
                        </Col>
                      ))}
                    </Row>
                  </div>
                </Dropdown.Menu>
              </Dropdown>

              {/* Dropdown Loại hình */}
              <Dropdown>
                <Dropdown.Toggle
                  as="div"
                  className="header-nav-link"
                  style={{
                    cursor: "pointer",
                    "--nav-bg": "#f5f3ff",
                    "--nav-color": "#7c3aed",
                    "--nav-border": "rgba(139, 92, 246, 0.3)",
                    "--nav-glow": "rgba(139, 92, 246, 0.18)",
                  }}
                >
                  <i className="bi bi-buildings-fill" style={{ color: "#8b5cf6" }}></i>
                  <span>{t.enterprise.collectionsMenu}</span>
                  <i className="bi bi-chevron-down" style={{ fontSize: "10px" }}></i>
                </Dropdown.Toggle>
                <Dropdown.Menu className="dropdown-menu-pro mt-2" style={{ minWidth: "270px" }}>
                  <div className="p-2">
                    {t.enterprise.collectionList.map((c) => (
                      <Dropdown.Item
                        key={c.kw}
                        as={Link}
                        to={`/?keyword=${encodeURIComponent(c.kw)}`}
                        className="mega-dest-item"
                      >
                        <span
                          className="dropdown-icon-pill"
                          style={{ background: "rgba(139,92,246,0.12)", color: "#8b5cf6" }}
                        >
                          <i className="bi bi-stars"></i>
                        </span>
                        <div>
                          <div className="fw-bold small">{c.title}</div>
                          <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                            {c.sub}
                          </div>
                        </div>
                      </Dropdown.Item>
                    ))}
                  </div>
                </Dropdown.Menu>
              </Dropdown>

              {user && (
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `header-nav-link ${isActive ? "active" : ""}`
                  }
                  style={{
                    "--nav-bg": "#eef2ff",
                    "--nav-color": "#4f46e5",
                    "--nav-border": "rgba(99, 102, 241, 0.3)",
                    "--nav-glow": "rgba(99, 102, 241, 0.18)",
                  }}
                >
                  <i className="bi bi-suitcase-lg-fill" style={{ color: "#6366f1" }}></i>
                  {t.nav.trips}
                </NavLink>
              )}
            </nav>
          </div>

          {/* 2. THANH TÌM KIẾM RỘNG + GỢI Ý TRỰC TIẾP */}
          <div ref={searchBoxRef} className="header-search-wrap d-none d-md-block mx-auto">
            <Form onSubmit={handleSearch} className="search-pill py-1 ps-3 pe-1">
              <Form.Control
                type="text"
                placeholder={t.nav.searchPlaceholder}
                value={keyword}
                onFocus={() => setShowSuggest(true)}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setShowSuggest(true);
                }}
                className="border-0 shadow-none bg-transparent fw-medium px-2"
                style={{ fontSize: "0.94rem", minWidth: 0 }}
              />

              {keyword && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyword("");
                    setSuggestions([]);
                    navigate("/");
                  }}
                  className="btn btn-sm border-0 text-muted p-1 me-1"
                  title={t.nav.clearSearch}
                  aria-label={t.nav.clearSearch}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              )}

              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`voice-btn me-1 ${isListening ? "listening" : ""}`}
                title={isListening ? t.nav.voiceListening : t.nav.voiceTitle}
                aria-label={t.nav.voiceTitle}
              >
                <i className={`bi ${isListening ? "bi-mic-fill" : "bi-mic"}`}></i>
              </button>

              <button
                type="submit"
                className="search-icon-btn"
                style={{ width: "40px", height: "40px" }}
                title="Search"
                aria-label="Tìm kiếm"
              >
                <i className="bi bi-search" style={{ fontSize: "15px" }}></i>
              </button>
            </Form>

            {showSuggest && (
              <div className="search-suggestions-box">
                {!keyword.trim() ? (
                  <div className="p-3">
                    <div
                      className="small fw-bold text-muted text-uppercase mb-2"
                      style={{ fontSize: "0.7rem", letterSpacing: "0.08em" }}
                    >
                      <i className="bi bi-fire text-airbnb me-1"></i>
                      {t.nav.trendingTitle}
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      {TRENDING_KEYWORDS.map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          onClick={() => handlePickTrending(kw)}
                          className="search-trend-chip"
                        >
                          {kw}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : searchingSuggest ? (
                  <div className="p-3 text-center text-muted small">
                    <Spinner animation="border" size="sm" variant="danger" className="me-2" />
                    {t.nav.searching}
                  </div>
                ) : suggestions.length === 0 ? (
                  <div className="p-3 text-center text-muted small">
                    {t.nav.noSuggest} <strong>"{keyword}"</strong> — {t.nav.pressEnter}
                  </div>
                ) : (
                  <div>
                    <div
                      className="px-3 pt-2 pb-1 small fw-bold text-muted text-uppercase"
                      style={{ fontSize: "0.68rem", letterSpacing: "0.08em" }}
                    >
                      {t.nav.suggestTitle}
                    </div>
                    {suggestions.map((room) => (
                      <Link
                        key={room.id}
                        to={`/detail/${room.id}`}
                        onClick={() => setShowSuggest(false)}
                        className="search-suggest-item"
                      >
                        <img
                          src={getImageUrl(room.hinhAnh, undefined, 160)}
                          alt={room.tenPhong}
                          className="search-suggest-thumb"
                        />
                        <div className="overflow-hidden flex-grow-1">
                          <div className="fw-semibold small text-truncate">
                            {room.tenPhong}
                          </div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                            {room.viTri
                              ? `${room.viTri.tenViTri}, ${room.viTri.tinhThanh}`
                              : "Việt Nam"}
                          </div>
                        </div>
                        <span className="fw-bold small text-airbnb flex-shrink-0">
                          {formatPrice(room.giaTien)}
                        </span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearch}
                      className="btn btn-light w-100 rounded-0 small fw-semibold text-airbnb py-2 border-top"
                    >
                      {t.nav.seeAllFor} "{keyword}" <i className="bi bi-arrow-right ms-1"></i>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. CỤM CÔNG CỤ DOANH NGHIỆP GỌN TRÊN 1 HÀNG */}
          <Nav className="align-items-center gap-1 gap-sm-2 ms-auto flex-shrink-0 flex-row">
            {/* Nút Dark/Light Mode */}
            <button
              type="button"
              onClick={toggleTheme}
              className="wishlist-header-btn"
              title={theme === "dark" ? "Light Mode" : "Midnight Dark Mode"}
              aria-label="Toggle theme"
            >
              <i
                className={`bi ${
                  theme === "dark" ? "bi-sun-fill text-warning" : "bi-moon-stars-fill text-primary"
                }`}
              ></i>
            </button>

            {/* Dropdown Cài đặt Ngôn ngữ + Tiền tệ + Hotline */}
            <Dropdown align="end">
              <Dropdown.Toggle
                as="button"
                type="button"
                className="wishlist-header-btn fw-bold"
                style={{
                  width: "auto",
                  padding: "0 11px",
                  fontSize: "0.76rem",
                  borderRadius: "9999px",
                  cursor: "pointer",
                }}
                title="Language & Currency"
                aria-label="Language & Currency"
              >
                <i className="bi bi-globe text-airbnb me-1"></i>
                <span>
                  {lang.toUpperCase()}
                  <span className="d-none d-sm-inline"> · {currency === "VND" ? "₫" : "$"}</span>
                </span>
              </Dropdown.Toggle>

              <Dropdown.Menu className="dropdown-menu-pro mt-3" style={{ minWidth: "260px" }}>
                <div className="p-3">
                  <div className="small fw-bold text-uppercase text-muted mb-2" style={{ fontSize: "0.7rem" }}>
                    {lang === "en" ? "Display Preferences" : "Tùy chọn hiển thị"}
                  </div>
                  <div className="d-grid gap-2 mb-3">
                    <button
                      type="button"
                      onClick={toggleLanguage}
                      className="filter-chip-btn justify-content-between"
                    >
                      <span>
                        <i className="bi bi-translate text-airbnb me-2"></i>
                        {lang === "vi" ? "Tiếng Việt (VN)" : "English (US)"}
                      </span>
                      <i className="bi bi-arrow-left-right small text-muted"></i>
                    </button>
                    <button
                      type="button"
                      onClick={toggleCurrency}
                      className="filter-chip-btn justify-content-between"
                    >
                      <span>
                        <i className="bi bi-currency-exchange text-success me-2"></i>
                        {currency === "VND" ? "VNĐ (₫)" : "USD ($)"}
                      </span>
                      <i className="bi bi-arrow-left-right small text-muted"></i>
                    </button>
                  </div>
                  <div className="pt-2 border-top small text-muted">
                    <div>
                      <i className="bi bi-telephone-fill text-airbnb me-1"></i>
                      {t.enterprise.hotline}
                    </div>
                    <div>
                      <i className="bi bi-envelope-fill text-primary me-1"></i>
                      {t.enterprise.supportEmail}
                    </div>
                  </div>
                </div>
              </Dropdown.Menu>
            </Dropdown>

            {/* Chuông Thông báo & Ưu đãi */}
            <Dropdown align="end" className="d-none d-sm-block">
              <Dropdown.Toggle
                as="button"
                type="button"
                className="wishlist-header-btn"
                style={{ cursor: "pointer" }}
                title={t.enterprise.notificationsTitle}
                aria-label={t.enterprise.notificationsTitle}
              >
                <i className="bi bi-bell-fill"></i>
                <span className="wishlist-count-badge">3</span>
              </Dropdown.Toggle>
              <Dropdown.Menu className="dropdown-menu-pro mt-3" style={{ minWidth: "320px" }}>
                <div className="dropdown-header-grad px-3 py-2 d-flex justify-content-between align-items-center">
                  <span className="fw-bold small">{t.enterprise.notificationsTitle}</span>
                  <span className="badge bg-danger bg-opacity-10 text-airbnb rounded-pill">
                    3 mới
                  </span>
                </div>
                <div className="p-3 d-flex flex-column gap-2">
                  <div className="d-flex gap-2 align-items-start p-2 rounded-3 bg-light bg-opacity-50 small">
                    <span className="dropdown-icon-pill" style={{ background: "rgba(255,56,92,0.12)", color: "#ff385c" }}>
                      <i className="bi bi-qr-code"></i>
                    </span>
                    <div>
                      <div className="fw-bold text-dark">{t.enterprise.notif1Title}</div>
                      <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                        {t.enterprise.notif1Sub}
                      </div>
                    </div>
                  </div>
                  <div className="d-flex gap-2 align-items-start p-2 rounded-3 bg-light bg-opacity-50 small">
                    <span className="dropdown-icon-pill" style={{ background: "rgba(139,92,246,0.12)", color: "#8b5cf6" }}>
                      <i className="bi bi-stars"></i>
                    </span>
                    <div>
                      <div className="fw-bold text-dark">{t.enterprise.notif2Title}</div>
                      <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                        {t.enterprise.notif2Sub}
                      </div>
                    </div>
                  </div>
                  <div className="d-flex gap-2 align-items-start p-2 rounded-3 bg-light bg-opacity-50 small">
                    <span className="dropdown-icon-pill" style={{ background: "rgba(16,185,129,0.12)", color: "#10b981" }}>
                      <i className="bi bi-shield-check"></i>
                    </span>
                    <div>
                      <div className="fw-bold text-dark">{t.enterprise.notif3Title}</div>
                      <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                        {t.enterprise.notif3Sub}
                      </div>
                    </div>
                  </div>
                  {user && (
                    <Link
                      to="/profile"
                      className="btn btn-airbnb btn-sm w-100 mt-1 text-decoration-none"
                    >
                      {t.enterprise.viewTripsLink}
                    </Link>
                  )}
                </div>
              </Dropdown.Menu>
            </Dropdown>

            {/* Nút Yêu thích */}
            <button
              type="button"
              onClick={() => setShowWishlist(true)}
              className="wishlist-header-btn"
              title={t.nav.wishlistTitle}
              aria-label={t.nav.wishlistTitle}
            >
              <i className={`bi ${wishlist.length > 0 ? "bi-heart-fill text-airbnb" : "bi-heart"}`}></i>
              {wishlist.length > 0 && (
                <span className="wishlist-count-badge">{wishlist.length}</span>
              )}
            </button>

            {/* Nút Trợ lý AI */}
            <Button
              onClick={() => setShowAI(true)}
              aria-label={t.nav.aiBtn}
              className="btn-ai d-flex align-items-center gap-1 gap-sm-2 px-2 px-sm-3 py-2"
            >
              <i className="bi bi-stars ai-sparkle-icon"></i>
              <span className="small d-none d-sm-inline">{t.nav.aiBtn}</span>
            </Button>

            {user?.role === "ADMIN" && (
              <Link
                to="/admin"
                className="header-auth-ghost d-none d-xxl-inline-flex align-items-center gap-1 text-primary"
                title={t.nav.adminMenu}
              >
                <i className="bi bi-speedometer2"></i>
                <span>{t.nav.adminBtn}</span>
              </Link>
            )}

            {!user && (
              <div className="d-none d-sm-flex align-items-center gap-1 gap-xxl-2">
                <Link to="/login" className="header-auth-ghost d-none d-xl-inline-flex">
                  {t.nav.login}
                </Link>
                <Link to="/register" className="btn btn-airbnb px-2 px-sm-3 py-2 text-decoration-none small text-nowrap">
                  {t.nav.register}
                </Link>
              </div>
            )}

            {/* Menu Tài khoản */}
            <Dropdown align="end">
              <Dropdown.Toggle
                as="button"
                type="button"
                aria-label="Account menu"
                className="account-pill"
              >
                <i className="bi bi-list fs-5 text-muted account-menu-icon"></i>

                {user ? (
                  <>
                    <span
                      className="small fw-bold text-dark d-none d-lg-inline text-truncate"
                      style={{ maxWidth: "95px" }}
                    >
                      {user.name?.split(" ").slice(-1)[0]}
                    </span>
                    <div className="account-avatar-ring">
                      {avatarUrl ? (
                        <div className="account-avatar-badge bg-white">
                          <img
                            src={avatarUrl}
                            alt={user.name}
                            className="w-100 h-100 object-fit-cover"
                            onError={() => setAvatarError(true)}
                          />
                        </div>
                      ) : (
                        <div className="account-avatar-badge bg-airbnb text-white">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="account-avatar-ring">
                    <div className="account-avatar-badge bg-dark text-white">
                      <i className="bi bi-person-fill"></i>
                    </div>
                  </div>
                )}
              </Dropdown.Toggle>

              <Dropdown.Menu align="end" className="dropdown-menu-pro mt-3">
                {user ? (
                  <>
                    <div className="dropdown-header-grad px-3 py-3">
                      <div className="d-flex align-items-center gap-3">
                        <div className="account-avatar-ring flex-shrink-0">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={user.name}
                              className="rounded-circle object-fit-cover bg-white"
                              style={{ width: "44px", height: "44px" }}
                              onError={() => setAvatarError(true)}
                            />
                          ) : (
                            <div
                              className="rounded-circle bg-airbnb text-white d-flex align-items-center justify-content-center fw-bold"
                              style={{ width: "44px", height: "44px", fontSize: "18px" }}
                            >
                              {user.name?.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>

                        <div className="overflow-hidden">
                          <div className="fw-bold text-dark text-truncate">
                            {user.name}
                          </div>
                          <div className="text-muted small text-truncate">
                            {user.email}
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 d-flex align-items-center flex-wrap gap-2">
                        <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1">
                          <span className="live-pulse-dot" style={{ width: "6px", height: "6px" }}></span>
                          {t.nav.activeStatus}
                        </span>
                        {user.role === "ADMIN" && (
                          <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-2 py-1">
                            ADMIN
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-2 d-flex flex-column gap-1">
                      <div className="d-xl-none">
                        <Dropdown.Item as={Link} to="/" className="dropdown-item-pro">
                          <span
                            className="dropdown-icon-pill"
                            style={{ background: "rgba(255,56,92,0.12)", color: "#ff385c" }}
                          >
                            <i className="bi bi-compass-fill"></i>
                          </span>
                          <span className="fw-semibold flex-grow-1">{t.nav.explore}</span>
                          <i className="bi bi-chevron-right small text-muted opacity-50"></i>
                        </Dropdown.Item>
                      </div>

                      <Dropdown.Item as={Link} to="/profile" className="dropdown-item-pro">
                        <span
                          className="dropdown-icon-pill"
                          style={{ background: "rgba(99,102,241,0.12)", color: "#6366f1" }}
                        >
                          <i className="bi bi-person-circle"></i>
                        </span>
                        <span className="fw-semibold flex-grow-1">{t.nav.profileMenu}</span>
                        <i className="bi bi-chevron-right small text-muted opacity-50"></i>
                      </Dropdown.Item>

                      <Dropdown.Item as={Link} to="/profile" className="dropdown-item-pro">
                        <span
                          className="dropdown-icon-pill"
                          style={{ background: "rgba(16,185,129,0.12)", color: "#10b981" }}
                        >
                          <i className="bi bi-calendar-check-fill"></i>
                        </span>
                        <span className="fw-semibold flex-grow-1">{t.nav.historyMenu}</span>
                        <i className="bi bi-chevron-right small text-muted opacity-50"></i>
                      </Dropdown.Item>

                      {user.role === "ADMIN" && (
                        <Dropdown.Item as={Link} to="/admin" className="dropdown-item-pro">
                          <span
                            className="dropdown-icon-pill"
                            style={{ background: "rgba(139,92,246,0.14)", color: "#7c3aed" }}
                          >
                            <i className="bi bi-speedometer2"></i>
                          </span>
                          <span className="fw-semibold flex-grow-1 text-primary">{t.nav.adminMenu}</span>
                          <i className="bi bi-chevron-right small text-muted opacity-50"></i>
                        </Dropdown.Item>
                      )}
                    </div>

                    <Dropdown.Divider className="my-0 opacity-50" />

                    <div className="p-2">
                      <Dropdown.Item
                        onClick={handleLogout}
                        className="dropdown-item-pro danger-item text-danger fw-semibold"
                      >
                        <span
                          className="dropdown-icon-pill"
                          style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444" }}
                        >
                          <i className="bi bi-box-arrow-right"></i>
                        </span>
                        <span className="flex-grow-1">{t.nav.logout}</span>
                      </Dropdown.Item>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dropdown-header-grad px-3 py-3">
                      <div className="fw-bold text-dark">{t.nav.welcomeGuest}</div>
                      <div className="text-muted small">{t.nav.welcomeGuestSub}</div>
                    </div>

                    <div className="p-2 d-flex flex-column gap-1">
                      <Dropdown.Item as={Link} to="/login" className="dropdown-item-pro fw-semibold text-airbnb">
                        <span
                          className="dropdown-icon-pill"
                          style={{ background: "rgba(255,56,92,0.12)", color: "#ff385c" }}
                        >
                          <i className="bi bi-box-arrow-in-right"></i>
                        </span>
                        <span className="flex-grow-1">{t.nav.login}</span>
                        <i className="bi bi-chevron-right small opacity-50"></i>
                      </Dropdown.Item>

                      <Dropdown.Item as={Link} to="/register" className="dropdown-item-pro fw-semibold">
                        <span
                          className="dropdown-icon-pill"
                          style={{ background: "rgba(99,102,241,0.12)", color: "#6366f1" }}
                        >
                          <i className="bi bi-person-plus-fill"></i>
                        </span>
                        <span className="flex-grow-1">{t.nav.register}</span>
                        <i className="bi bi-chevron-right small text-muted opacity-50"></i>
                      </Dropdown.Item>

                      <Dropdown.Divider className="my-1 opacity-50" />

                      <Dropdown.Item onClick={() => setShowAI(true)} className="dropdown-item-pro fw-semibold text-primary">
                        <span
                          className="dropdown-icon-pill"
                          style={{ background: "rgba(139,92,246,0.14)", color: "#8b5cf6" }}
                        >
                          <i className="bi bi-stars"></i>
                        </span>
                        <span className="flex-grow-1">{t.nav.askAiMenu}</span>
                      </Dropdown.Item>
                    </div>
                  </>
                )}
              </Dropdown.Menu>
            </Dropdown>
          </Nav>
        </Container>

        {/* Thanh tìm kiếm gọn cho Mobile (< md) */}
        <Container className="d-md-none mt-2">
          <Form onSubmit={handleSearch} className="search-pill">
            <Form.Control
              type="text"
              placeholder={t.nav.searchMobile}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="border-0 shadow-none bg-transparent small"
            />
            <button
              type="button"
              onClick={handleVoiceSearch}
              className={`voice-btn me-1 ${isListening ? "listening" : ""}`}
              title={t.nav.voiceTitle}
              aria-label={t.nav.voiceTitle}
            >
              <i className={`bi ${isListening ? "bi-mic-fill" : "bi-mic"}`}></i>
            </button>
            <button
              type="submit"
              className="search-icon-btn"
              title="Search"
              aria-label="Tìm kiếm"
            >
              <i className="bi bi-search" style={{ fontSize: "13px" }}></i>
            </button>
          </Form>
        </Container>
      </Navbar>

      {/* Ngăn kéo Danh sách Yêu thích */}
      <Offcanvas
        show={showWishlist}
        onHide={() => setShowWishlist(false)}
        placement="end"
      >
        <Offcanvas.Header closeButton className="border-bottom">
          <Offcanvas.Title className="fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-heart-fill text-airbnb"></i>
            {t.nav.wishlistTitle} ({wishlist.length})
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {wishlist.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-heart fs-1 text-airbnb opacity-50 d-block mb-3"></i>
              <p className="fw-semibold text-dark mb-1">{t.nav.wishlistEmptyTitle}</p>
              <p className="small">{t.nav.wishlistEmptySub}</p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {wishlist.map((room) => (
                <div
                  key={room.id}
                  className="trip-card-pro d-flex gap-3 align-items-center p-2"
                >
                  <Link
                    to={`/detail/${room.id}`}
                    onClick={() => setShowWishlist(false)}
                    className="flex-shrink-0"
                  >
                    <img
                      src={getImageUrl(room.hinhAnh, undefined, 160)}
                      alt={room.tenPhong}
                      className="rounded-3 object-fit-cover"
                      style={{ width: "78px", height: "72px" }}
                    />
                  </Link>
                  <div className="overflow-hidden flex-grow-1">
                    <Link
                      to={`/detail/${room.id}`}
                      onClick={() => setShowWishlist(false)}
                      className="text-decoration-none text-dark fw-bold small d-block text-truncate"
                    >
                      {room.tenPhong}
                    </Link>
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      {room.viTri
                        ? `${room.viTri.tenViTri}, ${room.viTri.tinhThanh}`
                        : "Việt Nam"}
                    </div>
                    <div className="fw-bold text-airbnb small mt-1">
                      {formatPrice(room.giaTien)}{" "}
                      <small className="text-muted fw-normal">{t.nav.perNight}</small>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeWishlistRoom(room.id)}
                    className="btn btn-sm btn-outline-danger rounded-circle flex-shrink-0"
                    title="Remove"
                    aria-label={`Xóa ${room.tenPhong} khỏi yêu thích`}
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </Offcanvas.Body>
      </Offcanvas>

      <AIConciergeModal show={showAI} onHide={() => setShowAI(false)} />
    </>
  );
};

export default Header;
