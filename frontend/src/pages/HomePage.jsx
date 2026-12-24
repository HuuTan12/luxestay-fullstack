import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Container, Row, Col, Alert, Button, Badge } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import { viTriService } from "../services/viTri.service.js";
import { phongThueService } from "../services/phongThue.service.js";
import RoomCard from "../components/RoomCard/RoomCard.jsx";
import RoomSkeletonGrid from "../components/Home/RoomSkeletonGrid.jsx";
import HeroSection from "../components/Home/HeroSection.jsx";
import DestinationMarquee from "../components/Home/DestinationMarquee.jsx";
import Reveal from "../components/common/Reveal.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

const ExperienceBento = lazy(() => import("../components/Home/ExperienceBento.jsx"));
const ShowcaseCarousel = lazy(() => import("../components/Home/ShowcaseCarousel.jsx"));
const PerksCarousel = lazy(() => import("../components/Home/PerksCarousel.jsx"));
const EditorialHighlights = lazy(() => import("../components/Home/EditorialHighlights.jsx"));
const GuestStoriesAndHost = lazy(() => import("../components/Home/GuestStoriesAndHost.jsx"));
const AIConciergeModal = lazy(() => import("../components/AIConcierge/AIConciergeModal.jsx"));

const QUICK_AMENITIES = [
  { key: "hoBoi", label: "Hồ bơi riêng", icon: "bi-water" },
  { key: "bep", label: "Bếp riêng", icon: "bi-cup-hot" },
  { key: "dieuHoa", label: "Điều hòa", icon: "bi-snow" },
  { key: "doXe", label: "Đỗ xe miễn phí", icon: "bi-car-front" },
];

const SORT_OPTIONS = [
  { id: "DEFAULT", label: "Nổi bật" },
  { id: "PRICE_ASC", label: "Giá tăng dần" },
  { id: "PRICE_DESC", label: "Giá giảm dần" },
  { id: "GUESTS_DESC", label: "Nhiều khách nhất" },
];

const INITIAL_VISIBLE_ROOMS = 12;

function HomePage() {
  const { t, lang } = useLanguage();
  const [viTriList, setViTriList] = useState([]);
  const [allRooms, setAllRooms] = useState([]);
  const [phongList, setPhongList] = useState([]);
  const [selectedViTri, setSelectedViTri] = useState(null);
  const [extraFilter, setExtraFilter] = useState(null);
  const [activeAmenities, setActiveAmenities] = useState([]);
  const [sortBy, setSortBy] = useState("DEFAULT");
  const [showAllRooms, setShowAllRooms] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAI, setShowAI] = useState(false);

  const catalogRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = searchParams.get("keyword") || "";

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    viTriService
      .getAll()
      .then((res) => setViTriList(res.content || []))
      .catch((err) => console.error("Lỗi tải vị trí:", err));
  }, []);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        setError("");
        setSelectedViTri(null);
        setExtraFilter(null);

        const res = keyword
          ? await phongThueService.searchElastic(keyword)
          : await phongThueService.getAll();

        const rooms = res.content || [];
        setPhongList(rooms);
        if (!keyword) setAllRooms(rooms);
      } catch (err) {
        console.error(err);
        setError(
          "Máy chủ đang khởi động hoặc tạm gián đoạn kết nối. Vui lòng đợi vài giây rồi tải lại trang!"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, [keyword]);

  const handleSelectViTri = async (maViTri, nextExtraFilter = null) => {
    if (keyword) setSearchParams({});
    setSelectedViTri(maViTri);
    setExtraFilter(nextExtraFilter);

    try {
      setLoading(true);
      setError("");
      const res =
        maViTri === null
          ? await phongThueService.getAll()
          : await phongThueService.getByViTri(maViTri);

      setPhongList(res.content || []);
    } catch (err) {
      console.error(err);
      setError("Lỗi khi lọc phòng theo vị trí!");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFilter = async ({
    viTriId,
    minGuests,
    budget,
    ngayDen,
    ngayDi,
  }) => {
    const labels = [];
    if (ngayDen && ngayDi) {
      const d1 = new Date(ngayDen).toLocaleDateString("vi-VN");
      const d2 = new Date(ngayDi).toLocaleDateString("vi-VN");
      labels.push(`Trống ${d1} → ${d2}`);
    }
    if (minGuests > 1) labels.push(`${minGuests}+ khách`);
    if (budget === "UNDER_80") labels.push("Dưới $80");
    if (budget === "80_150") labels.push("$80 – $150");
    if (budget === "OVER_150") labels.push("Trên $150");

    const filterMeta = {
      label: labels.join(" · ") || "Tất cả phòng phù hợp",
      minGuests,
      budget,
      ngayDen,
      ngayDi,
    };

    if (ngayDen && ngayDi) {
      if (keyword) setSearchParams({});
      setSelectedViTri(viTriId);
      setExtraFilter(filterMeta);
      try {
        setLoading(true);
        setError("");
        const res = await phongThueService.getAvailable({
          ngayDen,
          ngayDi,
          ...(viTriId ? { maViTri: viTriId } : {}),
          minGuests,
        });
        setPhongList(res.content || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Lỗi khi lọc phòng trống theo ngày!"
        );
      } finally {
        setLoading(false);
      }
      scrollToCatalog();
      return;
    }

    await handleSelectViTri(viTriId, filterMeta);
    scrollToCatalog();
  };

  const handleSelectExperience = async (filter) => {
    if (filter.type === "keyword") {
      setSearchParams({ keyword: filter.keyword });
      scrollToCatalog();
      return;
    }

    if (filter.type === "amenity") {
      await handleSelectViTri(null, {
        label: filter.label,
        amenityKey: filter.key,
      });
      scrollToCatalog();
      return;
    }

    if (filter.type === "budget") {
      await handleSelectViTri(null, {
        label: filter.label,
        budget: filter.budget,
      });
      scrollToCatalog();
    }
  };

  const toggleAmenityChip = (key) => {
    setActiveAmenities((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleResetFilters = () => {
    if (keyword) setSearchParams({});
    setActiveAmenities([]);
    setSortBy("DEFAULT");
    setShowAllRooms(false);
    handleSelectViTri(null, null);
  };

  const displayedRooms = useMemo(() => {
    let list = phongList.filter((room) => {
      if (extraFilter) {
        if (extraFilter.minGuests && (room.khach || 0) < extraFilter.minGuests) {
          return false;
        }
        if (extraFilter.budget === "UNDER_80" && (room.giaTien || 0) >= 80) {
          return false;
        }
        if (
          extraFilter.budget === "80_150" &&
          ((room.giaTien || 0) < 80 || (room.giaTien || 0) > 150)
        ) {
          return false;
        }
        if (extraFilter.budget === "OVER_150" && (room.giaTien || 0) < 150) {
          return false;
        }
        if (extraFilter.amenityKey && !room[extraFilter.amenityKey]) {
          return false;
        }
      }

      if (activeAmenities.length > 0) {
        const hasAll = activeAmenities.every((key) => Boolean(room[key]));
        if (!hasAll) return false;
      }

      return true;
    });

    if (sortBy === "PRICE_ASC") {
      list = [...list].sort((a, b) => (a.giaTien || 0) - (b.giaTien || 0));
    } else if (sortBy === "PRICE_DESC") {
      list = [...list].sort((a, b) => (b.giaTien || 0) - (a.giaTien || 0));
    } else if (sortBy === "GUESTS_DESC") {
      list = [...list].sort((a, b) => (b.khach || 0) - (a.khach || 0));
    }

    return list;
  }, [phongList, extraFilter, activeAmenities, sortBy]);

  const hasActiveFilter =
    Boolean(keyword) ||
    selectedViTri !== null ||
    Boolean(extraFilter) ||
    activeAmenities.length > 0 ||
    sortBy !== "DEFAULT";

  const showLandingSections = !keyword && selectedViTri === null && !extraFilter;
  const visibleRooms =
    !hasActiveFilter && !showAllRooms
      ? displayedRooms.slice(0, INITIAL_VISIBLE_ROOMS)
      : displayedRooms;

  return (
    <div>
      {/* 1. HERO + MARQUEE ĐỊA ĐIỂM */}
      {showLandingSections && (
        <>
          <HeroSection
            viTriList={viTriList}
            totalRooms={allRooms.length || phongList.length}
            onQuickFilter={handleQuickFilter}
            onExploreClick={scrollToCatalog}
            onOpenAI={() => setShowAI(true)}
          />
          <DestinationMarquee
            onSelectSpot={(spotKeyword) => {
              setSearchParams({ keyword: spotKeyword });
              scrollToCatalog();
            }}
          />
        </>
      )}

      {/* 2. DANH MỤC ĐIỂM ĐẾN, BỘ LỌC TIỆN NGHI, SẮP XẾP & LƯỚI PHÒNG */}
      <Container ref={catalogRef} id="rooms-catalog" className="py-4">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-3">
          <div>
            <div className="section-kicker-airbnb mb-1">
              <i className="bi bi-houses-fill"></i>
              {t.home.kicker}
            </div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h2 className="fw-bold mb-0 fs-3">
                {keyword
                  ? `${t.home.titleSearch} "${keyword}"`
                  : extraFilter
                  ? `${t.home.titleFilter} ${extraFilter.label}`
                  : t.home.titleDefault}
              </h2>
              {!loading && displayedRooms.length > 0 && (
                <Badge
                  bg="light"
                  text="dark"
                  className="border rounded-pill px-3 py-2 fw-semibold"
                >
                  {visibleRooms.length} / {displayedRooms.length} {t.home.roomsUnit}
                </Badge>
              )}
            </div>
          </div>

          {hasActiveFilter && (
            <Button
              variant="outline-dark"
              size="sm"
              className="rounded-pill px-3"
              onClick={handleResetFilters}
            >
              <i className="bi bi-arrow-counterclockwise me-1"></i>
              {t.home.resetFilter}
            </Button>
          )}
        </div>

        {/* Thanh trượt lọc vị trí */}
        <div className="d-flex align-items-center gap-2 overflow-auto pb-3 mb-3 border-bottom hide-scrollbar">
          <button
            type="button"
            onClick={() => handleSelectViTri(null, null)}
            className={`category-pill-btn ${
              selectedViTri === null && !keyword && !extraFilter ? "active" : ""
            }`}
          >
            <span className="category-thumb-icon mb-1">
              <i className="bi bi-grid-fill"></i>
            </span>
            <span className="small text-nowrap">{t.home.allCategory}</span>
          </button>

          {viTriList.map((vt) => (
            <button
              type="button"
              key={vt.id}
              onClick={() => handleSelectViTri(vt.id, null)}
              className={`category-pill-btn ${
                selectedViTri === vt.id ? "active" : ""
              }`}
            >
              <img
                src={
                  vt.hinhAnh ||
                  "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=200"
                }
                alt={vt.tenViTri}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=200";
                }}
                className="category-thumb mb-1"
              />
              <span className="small text-nowrap">{vt.tinhThanh}</span>
            </button>
          ))}
        </div>

        {/* Thanh lọc Tiện nghi nhanh + Sắp xếp */}
        <div className="luxe-toolbar-glass d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
          <div className="d-flex flex-wrap gap-2">
            {QUICK_AMENITIES.map((am) => {
              const active = activeAmenities.includes(am.key);
              return (
                <button
                  key={am.key}
                  type="button"
                  onClick={() => toggleAmenityChip(am.key)}
                  className={`filter-chip-btn ${active ? "active" : ""}`}
                >
                  <i className={`bi ${am.icon}`}></i>
                  <span>{t.home.amenities[am.key] || am.label}</span>
                </button>
              );
            })}
          </div>

          <div className="d-flex flex-wrap gap-2 align-items-center">
            <span className="text-muted small fw-semibold me-1">{t.home.sortLabel}</span>
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`filter-chip-btn ${sortBy === opt.id ? "active" : ""}`}
              >
                {t.home.sort[opt.id] || opt.label}
              </button>
            ))}
          </div>
        </div>

        {(keyword || extraFilter) && !loading && (
          <div className="d-flex justify-content-between align-items-center bg-light rounded-4 px-4 py-3 mb-4 border">
            <div className="small">
              <i className="bi bi-lightning-charge-fill text-airbnb me-2"></i>
              {keyword ? (
                <>
                  {t.home.titleSearch} <strong>"{keyword}"</strong>: {t.home.foundPrefix}{" "}
                </>
              ) : (
                <>
                  {t.home.filteringBy}{" "}
                  <Badge bg="dark" className="rounded-pill mx-1">
                    {extraFilter.label}
                  </Badge>
                  : {t.home.hasWord}{" "}
                </>
              )}
              <strong>{displayedRooms.length}</strong> {t.home.roomsUnit}
            </div>
            <Button
              variant="outline-dark"
              size="sm"
              className="rounded-pill px-3"
              onClick={handleResetFilters}
            >
              {t.home.seeAll}
            </Button>
          </div>
        )}

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <RoomSkeletonGrid count={8} />
        ) : displayedRooms.length === 0 ? (
          <div className="text-center py-5 text-muted bg-light rounded-4">
            <i className="bi bi-search fs-1 d-block mb-2"></i>
            <p className="mb-3">{t.home.emptyTitle}</p>
            <Button
              variant="dark"
              size="sm"
              className="rounded-pill px-4"
              onClick={handleResetFilters}
            >
              {t.home.showAllRooms}
            </Button>
          </div>
        ) : (
          <>
            <Row xs={1} sm={2} md={3} lg={4} className="g-4">
              {visibleRooms.map((phong, idx) => (
                <Col key={phong.id}>
                  <Reveal delay={(idx % 4) * 70} direction="up">
                    <RoomCard phong={phong} />
                  </Reveal>
                </Col>
              ))}
            </Row>

            {!hasActiveFilter && displayedRooms.length > INITIAL_VISIBLE_ROOMS && (
              <div className="text-center mt-4 pt-2">
                <Button
                  type="button"
                  variant="outline-dark"
                  className="rounded-pill px-4 py-2 fw-semibold"
                  onClick={() => {
                    if (showAllRooms) scrollToCatalog();
                    setShowAllRooms((prev) => !prev);
                  }}
                >
                  {showAllRooms ? (
                    <>
                      {lang === "en" ? "Show less" : "Thu gọn danh sách"}
                      <i className="bi bi-chevron-up ms-2"></i>
                    </>
                  ) : (
                    <>
                      {lang === "en"
                        ? `Explore all ${displayedRooms.length} stays`
                        : `Xem tất cả ${displayedRooms.length} phòng`}
                      <i className="bi bi-chevron-down ms-2"></i>
                    </>
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </Container>

      {/* 3. CÁC SECTION LUXESTAY ĐỒNG BỘ MÀU SẮC */}
      {showLandingSections && (
        <Suspense fallback={null}>
          <ExperienceBento onSelectExperience={handleSelectExperience} />
          <ShowcaseCarousel phongList={allRooms.length ? allRooms : phongList} />
          <PerksCarousel
            onScrollToCatalog={scrollToCatalog}
            onOpenAI={() => setShowAI(true)}
          />
          <EditorialHighlights
            onOpenAI={() => setShowAI(true)}
            onExploreAll={scrollToCatalog}
          />
          <GuestStoriesAndHost />
        </Suspense>
      )}

      {showAI && (
        <Suspense fallback={null}>
          <AIConciergeModal show={showAI} onHide={() => setShowAI(false)} />
        </Suspense>
      )}
    </div>
  );
}

export default HomePage;
