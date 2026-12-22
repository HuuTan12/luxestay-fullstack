import React, { useMemo } from "react";
import { Row, Col, Card, Badge, ProgressBar } from "react-bootstrap";

function AdminAnalyticsCharts({ bookings = [], formatPrice }) {
  const analytics = useMemo(() => {
    const paidList = bookings.filter((b) => b.trangThai === "PAID");
    const pendingList = bookings.filter((b) => b.trangThai === "PENDING");
    const cancelledList = bookings.filter((b) => b.trangThai === "CANCELLED");

    const totalCount = bookings.length;
    const paidPct = totalCount ? Math.round((paidList.length / totalCount) * 100) : 0;
    const pendingPct = totalCount ? Math.round((pendingList.length / totalCount) * 100) : 0;
    const cancelledPct = totalCount ? Math.max(0, 100 - paidPct - pendingPct) : 0;

    // 1. Gom doanh thu theo 6 tháng gần nhất (dựa trên createdAt / ngayDen của đơn PAID)
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months.push({
        key,
        label: `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}`,
        revenue: 0,
        count: 0,
      });
    }

    const monthMap = new Map(months.map((m) => [m.key, m]));
    paidList.forEach((b) => {
      const d = new Date(b.createdAt || b.ngayDen);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const bucket = monthMap.get(key);
      if (bucket) {
        bucket.revenue += Number(b.tongTien) || 0;
        bucket.count += 1;
      }
    });

    const maxMonthRevenue = Math.max(1, ...months.map((m) => m.revenue));

    // 2. Top 3 phòng doanh thu cao nhất
    const roomMap = new Map();
    paidList.forEach((b) => {
      const name = b.phong?.tenPhong || `Phòng #${b.maPhong}`;
      const cur = roomMap.get(b.maPhong) || { id: b.maPhong, name, revenue: 0, count: 0 };
      cur.revenue += Number(b.tongTien) || 0;
      cur.count += 1;
      roomMap.set(b.maPhong, cur);
    });
    const topRooms = [...roomMap.values()]
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 3);
    const maxRoomRev = Math.max(1, topRooms[0]?.revenue || 1);

    // 3. Tổng tiền ưu đãi Voucher đã tài trợ
    const totalDiscount = paidList.reduce((s, b) => s + (Number(b.tienGiam) || 0), 0);

    return {
      months,
      maxMonthRevenue,
      paidCount: paidList.length,
      pendingCount: pendingList.length,
      cancelledCount: cancelledList.length,
      totalCount,
      paidPct,
      pendingPct,
      cancelledPct,
      topRooms,
      maxRoomRev,
      totalDiscount,
    };
  }, [bookings]);

  const r = 52;
  const c = 2 * Math.PI * r;
  const paidArc = (analytics.paidPct / 100) * c;
  const pendingArc = (analytics.pendingPct / 100) * c;
  const cancelledArc = (analytics.cancelledPct / 100) * c;

  return (
    <Row className="g-3 mb-4">
      {/* 1. BIỂU ĐỒ CỘT DOANH THU 6 THÁNG */}
      <Col lg={7}>
        <Card className="luxe-glass-card p-3 p-md-4 h-100">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <div>
              <div className="small fw-bold text-uppercase text-muted" style={{ fontSize: "11px" }}>
                DOANH THU THỰC THU (PAID)
              </div>
              <h5 className="fw-bold mb-0">Biểu đồ 6 tháng gần nhất</h5>
            </div>
            {analytics.totalDiscount > 0 && (
              <Badge bg="success" className="rounded-pill px-3 py-2">
                <i className="bi bi-ticket-perforated-fill me-1"></i>
                Đã ưu đãi: {formatPrice(analytics.totalDiscount)}
              </Badge>
            )}
          </div>

          <div
            className="d-flex align-items-end justify-content-between gap-2 pt-3"
            style={{ height: "195px" }}
          >
            {analytics.months.map((m) => {
              const heightPct =
                m.revenue > 0
                  ? Math.max(12, Math.round((m.revenue / analytics.maxMonthRevenue) * 100))
                  : 4;
              return (
                <div
                  key={m.key}
                  className="d-flex flex-column align-items-center flex-fill h-100 justify-content-end"
                  title={`${m.label}: ${formatPrice(m.revenue)} (${m.count} đơn PAID)`}
                >
                  <div
                    className="small fw-bold text-airbnb mb-1 text-truncate"
                    style={{ fontSize: "11px", maxWidth: "74px" }}
                  >
                    {m.revenue > 0 ? formatPrice(m.revenue) : "-"}
                  </div>
                  <div
                    className="w-100 rounded-top-3"
                    style={{
                      maxWidth: "46px",
                      height: `${heightPct}%`,
                      background:
                        m.revenue > 0
                          ? "linear-gradient(180deg, #ff385c 0%, #8b5cf6 100%)"
                          : "rgba(148, 163, 184, 0.25)",
                      transition: "height 0.4s ease",
                    }}
                  />
                  <div className="text-muted fw-semibold mt-2" style={{ fontSize: "11px" }}>
                    {m.label}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </Col>

      {/* 2. DONUT TRẠNG THÁI + TOP PHÒNG */}
      <Col lg={5}>
        <Card className="luxe-glass-card p-3 p-md-4 h-100 d-flex flex-column justify-content-between">
          <div>
            <div className="small fw-bold text-uppercase text-muted" style={{ fontSize: "11px" }}>
              HIỆU SUẤT VẬN HÀNH
            </div>
            <h5 className="fw-bold mb-3">Tỷ lệ trạng thái đơn</h5>

            <div className="d-flex align-items-center gap-4 mb-3">
              <svg width="132" height="132" viewBox="0 0 132 132" className="flex-shrink-0">
                <circle
                  cx="66"
                  cy="66"
                  r={r}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.2)"
                  strokeWidth="16"
                />
                {analytics.totalCount > 0 && (
                  <>
                    <circle
                      cx="66"
                      cy="66"
                      r={r}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="16"
                      strokeDasharray={`${paidArc} ${c}`}
                      transform="rotate(-90 66 66)"
                    />
                    <circle
                      cx="66"
                      cy="66"
                      r={r}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="16"
                      strokeDasharray={`${pendingArc} ${c}`}
                      strokeDashoffset={-paidArc}
                      transform="rotate(-90 66 66)"
                    />
                    <circle
                      cx="66"
                      cy="66"
                      r={r}
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="16"
                      strokeDasharray={`${cancelledArc} ${c}`}
                      strokeDashoffset={-(paidArc + pendingArc)}
                      transform="rotate(-90 66 66)"
                    />
                  </>
                )}
                <text
                  x="66"
                  y="63"
                  textAnchor="middle"
                  className="fw-bold"
                  fill="currentColor"
                  fontSize="18"
                >
                  {analytics.paidPct}%
                </text>
                <text
                  x="66"
                  y="81"
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontWeight="600"
                >
                  HOÀN TẤT
                </text>
              </svg>

              <div className="d-flex flex-column gap-2 small flex-grow-1">
                <div className="d-flex justify-content-between align-items-center">
                  <span>
                    <span className="badge bg-success rounded-circle p-1 me-2"> </span>
                    Đã thanh toán
                  </span>
                  <strong>{analytics.paidCount}</strong>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span>
                    <span className="badge bg-warning rounded-circle p-1 me-2"> </span>
                    Đang chờ
                  </span>
                  <strong>{analytics.pendingCount}</strong>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span>
                    <span className="badge bg-secondary rounded-circle p-1 me-2"> </span>
                    Đã hủy
                  </span>
                  <strong>{analytics.cancelledCount}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* TOP 3 PHÒNG DOANH THU CAO NHẤT */}
          <div className="border-top pt-3">
            <div className="small fw-bold text-muted mb-2" style={{ fontSize: "11px" }}>
              <i className="bi bi-trophy-fill text-warning me-1"></i>
              TOP PHÒNG DOANH THU CAO NHẤT
            </div>
            {analytics.topRooms.length === 0 ? (
              <div className="small text-muted">Chưa có đơn PAID để xếp hạng.</div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {analytics.topRooms.map((rm) => (
                  <div key={rm.id} className="small">
                    <div className="d-flex justify-content-between mb-1">
                      <span className="fw-semibold text-truncate pe-2">{rm.name}</span>
                      <span className="fw-bold text-airbnb flex-shrink-0">
                        {formatPrice(rm.revenue)} ({rm.count})
                      </span>
                    </div>
                    <ProgressBar
                      now={Math.round((rm.revenue / analytics.maxRoomRev) * 100)}
                      variant="danger"
                      style={{ height: "6px" }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </Col>
    </Row>
  );
}

export default AdminAnalyticsCharts;
