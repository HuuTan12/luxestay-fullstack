import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

const LANG_KEY = "luxestay_lang";
const CURRENCY_KEY = "luxestay_currency";
const THEME_KEY = "luxestay_theme";
const USD_TO_VND = 25000;

const TRANSLATIONS = {
  vi: {
    nav: {
      explore: "Khám phá",
      coastal: "Biển đảo",
      highlands: "Cao nguyên",
      trips: "Chuyến đi",
      searchPlaceholder: "Tìm điểm đến, villa, penthouse...",
      searchMobile: "Tìm phòng, điểm đến...",
      clearSearch: "Xóa tìm kiếm",
      voiceTitle: "Tìm kiếm bằng giọng nói",
      voiceListening: "Đang lắng nghe...",
      trendingTitle: "Điểm đến được tìm nhiều",
      suggestTitle: "Gợi ý phòng phù hợp",
      searching: "Đang tìm phòng phù hợp...",
      noSuggest: "Không có gợi ý nhanh cho",
      pressEnter: "nhấn Enter để tìm toàn bộ.",
      seeAllFor: "Xem tất cả kết quả cho",
      aiBtn: "Trợ lý AI",
      adminBtn: "Quản trị",
      login: "Đăng nhập",
      register: "Đăng ký",
      activeStatus: "Đang hoạt động",
      profileMenu: "Hồ sơ & Đặt phòng",
      historyMenu: "Lịch sử & Thanh toán",
      adminMenu: "Quản trị Admin",
      logout: "Đăng xuất",
      welcomeGuest: "Chào mừng đến LuxeStay!",
      welcomeGuestSub: "Đăng nhập để đặt phòng & thanh toán nhanh chóng.",
      askAiMenu: "Hỏi Trợ lý Du lịch",
      wishlistTitle: "Phòng đã yêu thích",
      wishlistEmptyTitle: "Chưa có phòng yêu thích nào",
      wishlistEmptySub:
        "Hãy bấm biểu tượng trái tim trên các căn phòng bạn thích để lưu lại xem sau nhé!",
      perNight: "/ đêm",
    },
    hero: {
      badge: "Hơn 10+ điểm đến · Xác nhận đặt phòng tức thì",
      titleStart: "Tìm không gian",
      titleHighlight: "đáng nhớ",
      titleEnd: "cho mọi hành trình của bạn",
      subtitle:
        "Khám phá căn hộ cao cấp, villa hướng biển và homestay thiết kế tinh tế khắp Việt Nam — đặt phòng nhanh chóng, thanh toán linh hoạt và gợi ý điểm đến thông minh.",
      ctaExplore: "Khám phá phòng ngay",
      ctaAI: "Hỏi Trợ lý Du lịch",
      statRooms: "Không gian tuyển chọn",
      statRating: "Đánh giá từ du khách",
      statSupport: "Hỗ trợ & giữ chỗ an toàn",
      bestSeller: "Bán chạy nhất",
      cityLabel: "Điểm đến",
      allCities: "Tất cả địa điểm",
      guestsLabel: "Số khách tối thiểu",
      budgetLabel: "Ngân sách / đêm",
      allBudgets: "Mọi mức giá",
      under80: "Tiết kiệm (Dưới $80)",
      mid80_150: "Tiện nghi ($80 – $150)",
      over150: "Cao cấp (Trên $150)",
      quickSearchBtn: "Tìm kiếm nhanh",
      guest1: "1+ Khách",
      guest2: "2+ Khách",
      guest4: "4+ Khách (Nhóm bạn)",
      guest6: "6+ Khách (Gia đình lớn)",
    },
    home: {
      kicker: "KHÔNG GIAN LƯU TRÚ",
      titleDefault: "Điểm đến & Phòng nổi bật",
      titleSearch: "Kết quả tìm kiếm cho",
      titleFilter: "Bộ lọc:",
      resetFilter: "Đặt lại bộ lọc",
      allCategory: "Tất cả",
      sortLabel: "Sắp xếp:",
      emptyTitle: "Không tìm thấy phòng nào khớp với tiêu chí lọc này!",
      showAllRooms: "Hiển thị toàn bộ phòng",
      foundPrefix: "Tìm thấy",
      roomsUnit: "phòng phù hợp",
      filteringBy: "Đang lọc theo",
      hasWord: "có",
      seeAll: "Xem tất cả",
      amenities: {
        hoBoi: "Hồ bơi riêng",
        bep: "Bếp riêng",
        dieuHoa: "Điều hòa",
        doXe: "Đỗ xe miễn phí",
      },
      sort: {
        DEFAULT: "Nổi bật",
        PRICE_ASC: "Giá tăng dần",
        PRICE_DESC: "Giá giảm dần",
        GUESTS_DESC: "Nhiều khách nhất",
      },
    },
    room: {
      guestFavorite: "Được khách yêu thích",
      guests: "khách",
      bedrooms: "phòng ngủ",
      beds: "giường",
      night: "/ đêm",
      savedToast: "vào Yêu thích!",
      savedPrefix: "Đã lưu",
      removedPrefix: "Đã bỏ",
      removedSuffix: "khỏi Yêu thích",
    },
    bento: {
      kicker: "BỘ SƯU TẬP THEO GU CỦA BẠN",
      titleStart: "Chọn",
      titleHighlight: "phong cách",
      titleEnd: "nghỉ dưỡng yêu thích",
      subtitle:
        "Chạm vào bất kỳ bộ sưu tập nào để lọc ngay danh sách phòng khớp tiện nghi và địa điểm thực tế.",
    },
    showcase: {
      kicker: "TIÊU ĐIỂM TUẦN NÀY",
      titleStart: "Không gian được",
      titleHighlight: "đặt nhiều nhất",
      trendingBadge: "Đang được quan tâm",
      pool: "Hồ bơi",
      viewDetail: "Xem chi tiết",
    },
    perks: {
      kicker: "CAM KẾT TRẢI NGHIỆM",
      titleStart: "An tâm trọn vẹn trong",
      titleHighlight: "từng kỳ nghỉ",
    },
    banner: {
      badge: "Trợ lý Du lịch 24/7",
      title: "Chưa tìm được căn phòng ưng ý cho chuyến đi sắp tới?",
      desc: "Chỉ cần cho biết ngân sách, điểm đến hoặc tiện nghi bạn cần — Trợ lý Du lịch sẽ chọn lọc và gợi ý ngay những căn phòng phù hợp nhất.",
      ctaAI: "Chat với AI ngay",
      ctaAll: "Xem toàn bộ phòng",
    },
    community: {
      kicker: "CỘNG ĐỒNG LUXESTAY",
      titleStart: "Du khách nói gì về",
      titleHighlight: "trải nghiệm thực tế",
      verifiedBadge: "Đánh giá xác thực",
      hostBadge: "Hợp tác cùng LuxeStay",
      hostTitleStart: "Bạn có căn hộ hoặc villa?",
      hostTitleHighlight: "Ước tính thu nhập",
      hostTitleEnd: "mỗi tháng",
      hostDesc:
        "Kéo thanh trượt bên cạnh để xem doanh thu dự kiến khi đưa không gian của bạn lên hệ thống LuxeStay với tệp khách hàng chất lượng cao.",
      hostRegister: "Đăng ký làm Chủ nhà",
      hostManage: "Quản lý tài khoản",
      estIncome: "Thu nhập ước tính / tháng",
      nightsLabel: "đêm",
      avgLabel: "giá trung bình",
      nightUnit: "đêm",
    },
    detail: {
      back: "Quay lại danh sách",
      share: "Chia sẻ",
      save: "Lưu phòng",
      saved: "Đã lưu",
      reviews: "đánh giá",
      verified: "LuxeStay Verified",
      realPhoto: "Ảnh thực tế không gian",
      spaceKicker: "TOÀN BỘ KHÔNG GIAN RIÊNG",
      spaceTitle: "Tiện nghi & Sức chứa",
      bathrooms: "phòng tắm",
      introTitle: "Giới thiệu về chỗ ở này",
      amenitiesTitle: "Nơi này có những gì cho bạn",
      reviewsTitle: "Đánh giá từ khách hàng",
      aiSummarize: "AI Tóm tắt đánh giá",
      aiSummarizing: "Đang phân tích...",
      aiSummaryHeader: "Tóm tắt nhanh từ Trợ lý Du lịch:",
      yourReview: "Đánh giá của bạn:",
      reviewPlaceholderLoggedIn: "Chia sẻ trải nghiệm của bạn về căn phòng này...",
      reviewPlaceholderLoggedOut: "Vui lòng đăng nhập để viết đánh giá...",
      sendReview: "Gửi đánh giá",
      sendingReview: "Đang gửi...",
      noReviews: "Chưa có đánh giá nào cho phòng này.",
      instantBook: "Giữ chỗ tức thì",
      checkIn: "Nhận phòng",
      checkOut: "Trả phòng",
      guestsCount: "Số lượng khách (tối đa",
      total: "Tổng cộng",
      paymentMethod: "Phương thức thanh toán",
      payOnline: "Thanh toán ngay (VNPay / VietQR)",
      payArrival: "Thanh toán khi nhận phòng",
      bookNow: "Đặt phòng ngay",
      bookingProgress: "Đang xử lý đặt phòng...",
      safeNote: "Đảm bảo minh bạch & không phát sinh phí ẩn",
    },
    profile: {
      accountKicker: "TÀI KHOẢN LUXESTAY",
      hello: "Xin chào,",
      totalTrips: "Tổng chuyến đi:",
      paidTrips: "Đã thanh toán:",
      fullName: "Họ và tên",
      phone: "Số điện thoại",
      birthday: "Ngày sinh",
      updateBtn: "Cập nhật hồ sơ",
      savingBtn: "Đang lưu...",
      tripsTitle: "Chuyến đi của bạn",
      addMoreBtn: "+ Đặt thêm phòng",
      emptyTitle: "Chưa có chuyến đi nào",
      emptySub:
        "Hãy khám phá các căn phòng tuyệt đẹp và lên kế hoạch cho kỳ nghỉ tiếp theo!",
      exploreBtn: "Khám phá ngay",
      statusPaid: "Đã thanh toán",
      statusCancelled: "Đã hủy",
      statusArrival: "Thanh toán khi nhận phòng",
      statusPending: "Chờ thanh toán",
      txnLabel: "Mã GD:",
      totalLabel: "tổng cộng",
      payNow: "Thanh toán ngay",
      viewRoom: "Xem phòng",
      cancelBooking: "Hủy đặt",
      tabs: {
        ALL: "Tất cả",
        PENDING: "Chờ thanh toán",
        PAID: "Đã thanh toán",
        CANCELLED: "Đã hủy",
      },
    },
    footer: {
      promoTitle: "Săn voucher nghỉ dưỡng độc quyền",
      promoSub: "· Nhận gợi ý villa đẹp mỗi tuần",
      emailPlaceholder: "Nhập email để nhận ưu đãi...",
      subscribeBtn: "Đăng ký",
      brandDesc:
        "Kết nối căn hộ tinh tế, biệt thự biển và homestay đầy cảm hứng khắp Việt Nam.",
      secureBadge: "Bảo mật 24/7",
      colDestinations: "Điểm đến",
      colAccount: "Tài khoản",
      colSupport: "Hỗ trợ & Kết nối",
      profileLink: "Hồ sơ & Lịch sử đặt phòng",
      loginLink: "Đăng nhập thành viên",
      registerLink: "Đăng ký tài khoản",
      cancelPolicy: "Chính sách hủy & hoàn tiền",
      helpCenter: "Trung tâm trợ giúp 24/7",
      privacy: "Quyền riêng tư",
      terms: "Điều khoản",
      langLabel: "Tiếng Việt (VN)",
      backToTop: "Lên đầu trang",
    },
    floating: {
      askAI: "Hỏi AI",
      toTop: "Lên đầu trang",
    },
    enterprise: {
      hotline: "Hotline 24/7: 1900 6868",
      supportEmail: "support@luxestay.vn",
      promoTag: "Ưu đãi cuối tuần · Giảm đến 20% Villa biển",
      partnerHost: "Hợp tác Chủ nhà",
      destinationsMenu: "Điểm đến",
      collectionsMenu: "Loại hình",
      notificationsTitle: "Thông báo & Ưu đãi",
      notif1Title: "Xác nhận thanh toán tức thì",
      notif1Sub: "Hỗ trợ quét mã VietQR & VNPay bảo mật đa lớp.",
      notif2Title: "Gợi ý lịch trình thông minh",
      notif2Sub: "Chat ngay với Trợ lý AI để tìm phòng đúng ngân sách.",
      notif3Title: "Chính sách giữ chỗ an toàn",
      notif3Sub: "Đảm bảo không trùng lịch khi xác nhận đặt phòng.",
      viewTripsLink: "Xem chuyến đi của tôi",
      destList: [
        { kw: "Phú Quốc", title: "Đảo Ngọc Phú Quốc", sub: "Villa & Resort ven biển" },
        { kw: "Đà Lạt", title: "Thành phố Đà Lạt", sub: "Homestay đồi thông sương mờ" },
        { kw: "Hồ Chí Minh", title: "TP. Hồ Chí Minh", sub: "Penthouse & Studio trung tâm" },
        { kw: "Nha Trang", title: "Vịnh biển Nha Trang", sub: "Căn hộ view đại dương" },
        { kw: "Hội An", title: "Phố cổ Hội An", sub: "Nghỉ dưỡng di sản bình yên" },
        { kw: "Đà Nẵng", title: "Thành phố Đà Nẵng", sub: "Bãi biển Mỹ Khê & bán đảo" },
      ],
      collectionList: [
        { kw: "Villa", title: "Biệt thự Hồ bơi Riêng", sub: "Không gian riêng tư cao cấp" },
        { kw: "Penthouse", title: "Penthouse Đô thị", sub: "Tầm nhìn toàn cảnh thành phố" },
        { kw: "Studio", title: "Studio Hiện đại", sub: "Tối ưu cho cặp đôi & công tác" },
        { kw: "Biển", title: "Nghỉ dưỡng Biển đảo", sub: "Vài bước chân ra bờ cát" },
      ],
    },
  },
  en: {
    nav: {
      explore: "Explore",
      coastal: "Coastal",
      highlands: "Highlands",
      trips: "Trips",
      searchPlaceholder: "Search destinations, villas, penthouses...",
      searchMobile: "Search stays, destinations...",
      clearSearch: "Clear search",
      voiceTitle: "Voice search",
      voiceListening: "Listening...",
      trendingTitle: "Trending destinations",
      suggestTitle: "Suggested stays",
      searching: "Searching matching stays...",
      noSuggest: "No quick matches for",
      pressEnter: "press Enter to search all.",
      seeAllFor: "View all results for",
      aiBtn: "AI Concierge",
      adminBtn: "Admin",
      login: "Log in",
      register: "Sign up",
      activeStatus: "Active session",
      profileMenu: "Profile & Bookings",
      historyMenu: "Trips & Payments",
      adminMenu: "Admin Dashboard",
      logout: "Log out",
      welcomeGuest: "Welcome to LuxeStay!",
      welcomeGuestSub: "Sign in to book stays & pay securely.",
      askAiMenu: "Ask Travel AI",
      wishlistTitle: "Saved Favorites",
      wishlistEmptyTitle: "No saved stays yet",
      wishlistEmptySub:
        "Tap the heart icon on any stay you love to save it for later!",
      perNight: "/ night",
    },
    hero: {
      badge: "10+ curated destinations · Instant confirmation",
      titleStart: "Discover",
      titleHighlight: "unforgettable",
      titleEnd: "stays for every journey",
      subtitle:
        "Explore luxury apartments, beachfront villas, and boutique homestays across Vietnam — instant booking, flexible payments, and smart travel recommendations.",
      ctaExplore: "Explore stays now",
      ctaAI: "Ask AI Concierge",
      statRooms: "Curated spaces",
      statRating: "Guest rating",
      statSupport: "24/7 booking protection",
      bestSeller: "Most popular",
      cityLabel: "Destination",
      allCities: "All destinations",
      guestsLabel: "Minimum guests",
      budgetLabel: "Budget / night",
      allBudgets: "Any price",
      under80: "Value (Under $80)",
      mid80_150: "Comfort ($80 – $150)",
      over150: "Luxury ($150+)",
      quickSearchBtn: "Search stays",
      guest1: "1+ Guest",
      guest2: "2+ Guests",
      guest4: "4+ Guests (Group)",
      guest6: "6+ Guests (Family / Villa)",
    },
    home: {
      kicker: "ACCOMMODATIONS",
      titleDefault: "Featured Destinations & Stays",
      titleSearch: "Search results for",
      titleFilter: "Filter:",
      resetFilter: "Reset filters",
      allCategory: "All",
      sortLabel: "Sort:",
      emptyTitle: "No stays match your current filters!",
      showAllRooms: "Show all stays",
      foundPrefix: "Found",
      roomsUnit: "matching stays",
      filteringBy: "Filtered by",
      hasWord: "has",
      seeAll: "View all",
      amenities: {
        hoBoi: "Private pool",
        bep: "Kitchen",
        dieuHoa: "Air conditioning",
        doXe: "Free parking",
      },
      sort: {
        DEFAULT: "Featured",
        PRICE_ASC: "Price: Low to High",
        PRICE_DESC: "Price: High to Low",
        GUESTS_DESC: "Most guests",
      },
    },
    room: {
      guestFavorite: "Guest favorite",
      guests: "guests",
      bedrooms: "bedrooms",
      beds: "beds",
      night: "/ night",
      savedToast: "to Favorites!",
      savedPrefix: "Saved",
      removedPrefix: "Removed",
      removedSuffix: "from Favorites",
    },
    bento: {
      kicker: "CURATED COLLECTIONS",
      titleStart: "Pick your",
      titleHighlight: "ideal stay",
      titleEnd: "style",
      subtitle:
        "Tap any curated collection to instantly filter stays matching those amenities and destinations.",
    },
    showcase: {
      kicker: "THIS WEEK'S SPOTLIGHT",
      titleStart: "Most booked",
      titleHighlight: "luxury spaces",
      trendingBadge: "Trending now",
      pool: "Pool",
      viewDetail: "View details",
    },
    perks: {
      kicker: "OUR PROMISE",
      titleStart: "Peace of mind on",
      titleHighlight: "every getaway",
    },
    banner: {
      badge: "24/7 Travel Assistant",
      title: "Haven't found the perfect stay for your upcoming trip?",
      desc: "Just share your budget, destination, or preferred amenities — our Travel Assistant will shortlist the best matching stays in seconds.",
      ctaAI: "Chat with AI now",
      ctaAll: "Browse all stays",
    },
    community: {
      kicker: "LUXESTAY COMMUNITY",
      titleStart: "What travelers say about",
      titleHighlight: "their real stays",
      verifiedBadge: "Verified reviews",
      hostBadge: "Partner with LuxeStay",
      hostTitleStart: "Own a home or villa?",
      hostTitleHighlight: "Estimate your monthly",
      hostTitleEnd: "earnings",
      hostDesc:
        "Drag the slider to preview potential monthly revenue by listing your property with LuxeStay's high-intent travelers.",
      hostRegister: "Become a Host",
      hostManage: "Manage account",
      estIncome: "Estimated monthly income",
      nightsLabel: "nights",
      avgLabel: "average rate",
      nightUnit: "night",
    },
    detail: {
      back: "Back to stays",
      share: "Share",
      save: "Save",
      saved: "Saved",
      reviews: "reviews",
      verified: "LuxeStay Verified",
      realPhoto: "Verified space photo",
      spaceKicker: "ENTIRE PRIVATE SPACE",
      spaceTitle: "Amenities & Capacity",
      bathrooms: "bathrooms",
      introTitle: "About this space",
      amenitiesTitle: "What this place offers",
      reviewsTitle: "Guest Reviews",
      aiSummarize: "AI Review Summary",
      aiSummarizing: "Analyzing...",
      aiSummaryHeader: "Quick AI Insights:",
      yourReview: "Your rating:",
      reviewPlaceholderLoggedIn: "Share your experience at this stay...",
      reviewPlaceholderLoggedOut: "Please log in to leave a review...",
      sendReview: "Submit review",
      sendingReview: "Submitting...",
      noReviews: "No reviews yet for this stay.",
      instantBook: "Instant lock",
      checkIn: "Check-in",
      checkOut: "Check-out",
      guestsCount: "Guests (max",
      total: "Total",
      paymentMethod: "Payment method",
      payOnline: "Pay now (VNPay / VietQR)",
      payArrival: "Pay on arrival",
      bookNow: "Reserve now",
      bookingProgress: "Processing booking...",
      safeNote: "Transparent pricing · No hidden fees",
    },
    profile: {
      accountKicker: "LUXESTAY ACCOUNT",
      hello: "Welcome back,",
      totalTrips: "Total trips:",
      paidTrips: "Paid:",
      fullName: "Full name",
      phone: "Phone number",
      birthday: "Birthday",
      updateBtn: "Save profile",
      savingBtn: "Saving...",
      tripsTitle: "Your Trips",
      addMoreBtn: "+ Book another stay",
      emptyTitle: "No trips booked yet",
      emptySub:
        "Discover stunning villas and apartments to start planning your next getaway!",
      exploreBtn: "Explore now",
      statusPaid: "Paid",
      statusCancelled: "Cancelled",
      statusArrival: "Pay on arrival",
      statusPending: "Pending payment",
      txnLabel: "Txn ID:",
      totalLabel: "total",
      payNow: "Pay now",
      viewRoom: "View stay",
      cancelBooking: "Cancel",
      tabs: {
        ALL: "All",
        PENDING: "Pending",
        PAID: "Paid",
        CANCELLED: "Cancelled",
      },
    },
    footer: {
      promoTitle: "Unlock exclusive getaway vouchers",
      promoSub: "· Weekly curated villa picks",
      emailPlaceholder: "Enter your email for offers...",
      subscribeBtn: "Subscribe",
      brandDesc:
        "Connecting travelers with curated apartments, coastal villas, and inspiring homestays across Vietnam.",
      secureBadge: "24/7 Protection",
      colDestinations: "Destinations",
      colAccount: "Account",
      colSupport: "Support & Connect",
      profileLink: "Profile & Booking History",
      loginLink: "Member Login",
      registerLink: "Create Account",
      cancelPolicy: "Cancellation & Refund Policy",
      helpCenter: "24/7 Help Center",
      privacy: "Privacy",
      terms: "Terms",
      langLabel: "English (US)",
      backToTop: "Back to top",
    },
    floating: {
      askAI: "Ask AI",
      toTop: "Back to top",
    },
    enterprise: {
      hotline: "24/7 Concierge: 1900 6868",
      supportEmail: "support@luxestay.vn",
      promoTag: "Weekend Offer · Up to 20% off Beach Villas",
      partnerHost: "Become a Host",
      destinationsMenu: "Destinations",
      collectionsMenu: "Collections",
      notificationsTitle: "Notifications & Offers",
      notif1Title: "Instant QR Payment Confirmation",
      notif1Sub: "Seamless VietQR & VNPay checkout with multi-layer security.",
      notif2Title: "Smart Itinerary Suggestions",
      notif2Sub: "Chat with AI Concierge for budget-matched luxury picks.",
      notif3Title: "Real-Time Date Lock Protection",
      notif3Sub: "Zero double-booking guarantee across all properties.",
      viewTripsLink: "View my trips",
      destList: [
        { kw: "Phú Quốc", title: "Phu Quoc Island", sub: "Beachfront villas & resorts" },
        { kw: "Đà Lạt", title: "Da Lat Highlands", sub: "Misty pine-hill retreats" },
        { kw: "Hồ Chí Minh", title: "Ho Chi Minh City", sub: "Central penthouses & lofts" },
        { kw: "Nha Trang", title: "Nha Trang Bay", sub: "Ocean-view luxury suites" },
        { kw: "Hội An", title: "Hoi An Ancient Town", sub: "Serene heritage sanctuaries" },
        { kw: "Đà Nẵng", title: "Da Nang Coast", sub: "My Khe beach & skyline" },
      ],
      collectionList: [
        { kw: "Villa", title: "Private Pool Villas", sub: "Secluded tropical luxury" },
        { kw: "Penthouse", title: "Urban Penthouses", sub: "Panoramic skyline living" },
        { kw: "Studio", title: "Boutique Studios", sub: "Curated for couples & work" },
        { kw: "Biển", title: "Coastal Escapes", sub: "Steps away from the ocean" },
      ],
    },
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === "en" ? "en" : "vi";
  });

  const [currency, setCurrency] = useState(() => {
    const saved = localStorage.getItem(CURRENCY_KEY);
    return saved === "VND" ? "VND" : "USD";
  });

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem(THEME_KEY, next);
  };

  const toggleLanguage = () => {
    const next = lang === "vi" ? "en" : "vi";
    setLang(next);
    localStorage.setItem(LANG_KEY, next);
    toast.info(
      next === "en" ? "Switched language to English (US)" : "Đã chuyển ngôn ngữ sang Tiếng Việt"
    );
  };

  const toggleCurrency = () => {
    const next = currency === "USD" ? "VND" : "USD";
    setCurrency(next);
    localStorage.setItem(CURRENCY_KEY, next);
    toast.info(
      lang === "en"
        ? `Display currency changed to ${next}`
        : `Đã chuyển đơn vị hiển thị sang ${next === "VND" ? "VNĐ" : "USD"}`
    );
  };

  const value = useMemo(() => {
    const formatPrice = (usdAmount) => {
      const amount = Number(usdAmount) || 0;
      if (currency === "VND") {
        return `${(amount * USD_TO_VND).toLocaleString("vi-VN")}₫`;
      }
      return `$${amount}`;
    };

    return {
      lang,
      currency,
      theme,
      t: TRANSLATIONS[lang],
      toggleLanguage,
      toggleCurrency,
      toggleTheme,
      formatPrice,
    };
  }, [lang, currency, theme]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
