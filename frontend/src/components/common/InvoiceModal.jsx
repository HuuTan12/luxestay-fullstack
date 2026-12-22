import React from "react";
import { Modal, Button, Badge, Table } from "react-bootstrap";
import { toast } from "react-toastify";

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function InvoiceModal({ show, onHide, booking, user }) {
  if (!booking) return null;

  const checkInDate = new Date(booking.ngayDen);
  const checkOutDate = new Date(booking.ngayDi);
  const nights = Math.max(
    1,
    Math.round((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24))
  );
  const unitPriceUSD = booking.phong?.giaTien || Math.round((booking.tongTien || 0) / nights);
  const discountUSD = Number(booking.tienGiam) || 0;
  const totalUSD = booking.tongTien || Math.max(1, unitPriceUSD * nights - discountUSD);
  const subtotalUSD = totalUSD + discountUSD;
  const totalVND = totalUSD * 25000;
  const invoiceCode = `INV-LS-${String(booking.id).padStart(5, "0")}`;
  const issuedDate = new Date(booking.updatedAt || Date.now()).toLocaleDateString("vi-VN");
  const guestName = booking.nguoiDung?.name || user?.name || "Quý khách";
  const guestEmail = booking.nguoiDung?.email || user?.email || "";
  const roomName = booking.phong?.tenPhong || `Phòng #${booking.maPhong}`;

  const handlePrintPdf = () => {
    const printWin = window.open("", "_blank", "width=820,height=900");
    if (!printWin) {
      toast.warning("Trình duyệt đang chặn cửa sổ in, vui lòng cho phép Pop-up!");
      return;
    }

    printWin.document.write(`<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Hóa đơn ${escapeHtml(invoiceCode)} - LuxeStay</title>
  <style>
    * { box-sizing: border-box; font-family: "Inter", "Segoe UI", Arial, sans-serif; }
    body { margin: 0; padding: 32px; color: #0f172a; background: #ffffff; }
    .sheet { max-width: 720px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #ff385c, #8b5cf6); color: #fff; padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; }
    .sub { font-size: 12px; opacity: 0.9; letter-spacing: 0.08em; text-transform: uppercase; margin-top: 4px; }
    .stamp { border: 2px solid #10b981; color: #059669; background: #ecfdf5; padding: 6px 14px; border-radius: 999px; font-weight: 800; font-size: 12px; letter-spacing: 0.06em; }
    .body { padding: 28px 32px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 24px; font-size: 14px; }
    .label { color: #64748b; font-size: 12px; text-transform: uppercase; font-weight: 700; margin-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0 24px; font-size: 14px; }
    th { text-align: left; background: #f8fafc; padding: 10px 12px; border-bottom: 2px solid #e2e8f0; color: #475569; }
    td { padding: 12px; border-bottom: 1px solid #f1f5f9; }
    .right { text-align: right; }
    .total-box { background: #fff5f7; border: 1px solid rgba(255,56,92,0.22); border-radius: 12px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; }
    .total-val { font-size: 22px; font-weight: 800; color: #ff385c; }
    .footer { margin-top: 24px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px dashed #cbd5e1; padding-top: 16px; }
    @media print { body { padding: 0; } .sheet { border: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">LuxeStay Hospitality</div>
        <div class="sub">Biên nhận thanh toán điện tử · E-Receipt</div>
      </div>
      <div style="text-align:right">
        <div style="font-weight:700;font-size:15px">${escapeHtml(invoiceCode)}</div>
        <div style="font-size:12px;opacity:0.9">Ngày xuất: ${escapeHtml(issuedDate)}</div>
      </div>
    </div>
    <div class="body">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <div>
          <div class="label">Khách hàng</div>
          <div style="font-weight:700;font-size:16px">${escapeHtml(guestName)}</div>
          <div style="color:#64748b;font-size:13px">${escapeHtml(guestEmail)}</div>
        </div>
        <span class="stamp">✓ ĐÃ THANH TOÁN (PAID)</span>
      </div>
      <div class="grid">
        <div>
          <div class="label">Không gian lưu trú</div>
          <div style="font-weight:700">${escapeHtml(roomName)}</div>
          <div style="color:#64748b;font-size:13px">Mã đơn đặt phòng: #${booking.id}</div>
        </div>
        <div>
          <div class="label">Thời gian & Giao dịch</div>
          <div>${checkInDate.toLocaleDateString("vi-VN")} → ${checkOutDate.toLocaleDateString("vi-VN")} (${nights} đêm · ${booking.soLuongKhach} khách)</div>
          <div style="color:#64748b;font-size:13px">Mã GD: ${escapeHtml(booking.maGiaoDich || "N/A")}</div>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Hạng mục</th>
            <th class="right">Đơn giá</th>
            <th class="right">Số đêm</th>
            <th class="right">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Lưu trú tại ${escapeHtml(roomName)}</td>
            <td class="right">$${unitPriceUSD.toLocaleString("en-US")}</td>
            <td class="right">${nights}</td>
            <td class="right"><strong>$${subtotalUSD.toLocaleString("en-US")}</strong></td>
          </tr>
          ${
            discountUSD > 0
              ? `<tr style="color:#059669;font-weight:600">
            <td colspan="3">Mã ưu đãi (${escapeHtml(booking.maGiamGia || "VOUCHER")})</td>
            <td class="right">-$${discountUSD.toLocaleString("en-US")}</td>
          </tr>`
              : ""
          }
        </tbody>
      </table>
      <div class="total-box">
        <div>
          <div style="font-weight:700;font-size:15px">Tổng cộng đã thanh toán</div>
          <div style="font-size:12px;color:#64748b">Phương thức: ${escapeHtml(booking.phuongThucTT || "VNPAY")} · Đã bao gồm thuế phí</div>
        </div>
        <div style="text-align:right">
          <div class="total-val">$${totalUSD.toLocaleString("en-US")}</div>
          <div style="font-size:13px;color:#475569">≈ ${totalVND.toLocaleString("vi-VN")} VNĐ</div>
        </div>
      </div>
      <div class="footer">
        Cảm ơn quý khách đã tin tưởng lựa chọn LuxeStay Hospitality · Hỗ trợ 24/7: support@luxestay.vn
      </div>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`);
    printWin.document.close();
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header
        closeButton
        closeVariant="white"
        className="border-0 text-white"
        style={{ background: "linear-gradient(135deg, #ff385c, #8b5cf6)" }}
      >
        <Modal.Title className="fw-bold fs-5 d-flex align-items-center gap-2">
          <i className="bi bi-receipt-cutoff"></i>
          <span>Hóa đơn điện tử · {invoiceCode}</span>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4 pb-3 border-bottom">
          <div>
            <div className="text-muted small fw-bold text-uppercase">Khách hàng</div>
            <div className="fw-bold fs-5">{guestName}</div>
            {guestEmail && <div className="text-muted small">{guestEmail}</div>}
          </div>
          <div className="text-md-end">
            <Badge bg="success" className="rounded-pill px-3 py-2 mb-1">
              <i className="bi bi-patch-check-fill me-1"></i>ĐÃ THANH TOÁN (PAID)
            </Badge>
            <div className="text-muted small">Ngày xuất: {issuedDate}</div>
          </div>
        </div>

        <div className="row g-3 mb-4 small">
          <div className="col-md-6">
            <div className="text-muted fw-bold text-uppercase mb-1" style={{ fontSize: "11px" }}>
              Thông tin phòng
            </div>
            <div className="fw-bold">{roomName}</div>
            <div className="text-muted">Mã đơn đặt phòng: #{booking.id}</div>
          </div>
          <div className="col-md-6">
            <div className="text-muted fw-bold text-uppercase mb-1" style={{ fontSize: "11px" }}>
              Lịch lưu trú & Mã giao dịch
            </div>
            <div>
              {checkInDate.toLocaleDateString("vi-VN")} → {checkOutDate.toLocaleDateString("vi-VN")} ({nights} đêm · {booking.soLuongKhach} khách)
            </div>
            <div className="text-muted">
              Mã GD: <code>{booking.maGiaoDich || "N/A"}</code>
            </div>
          </div>
        </div>

        <div className="table-responsive mb-3">
          <Table hover className="align-middle small mb-0">
            <thead className="table-light">
              <tr>
                <th>Hạng mục</th>
                <th className="text-end">Đơn giá</th>
                <th className="text-end">Số đêm</th>
                <th className="text-end">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="fw-semibold">Lưu trú tại {roomName}</td>
                <td className="text-end">${unitPriceUSD.toLocaleString("en-US")}</td>
                <td className="text-end">{nights}</td>
                <td className="text-end fw-bold">${subtotalUSD.toLocaleString("en-US")}</td>
              </tr>
              {discountUSD > 0 && (
                <tr className="text-success fw-semibold">
                  <td colSpan={3}>
                    <i className="bi bi-ticket-perforated-fill me-1"></i>
                    Mã ưu đãi ({booking.maGiamGia || "VOUCHER"})
                  </td>
                  <td className="text-end">-${discountUSD.toLocaleString("en-US")}</td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>

        <div className="rounded-4 p-3 d-flex justify-content-between align-items-center flex-wrap gap-2 luxe-tint-box">
          <div>
            <div className="fw-bold">Tổng cộng đã thanh toán</div>
            <div className="small text-muted">
              Phương thức: {booking.phuongThucTT || "VNPAY"} · Đã bao gồm thuế & phí dịch vụ
            </div>
          </div>
          <div className="text-end">
            <div className="fs-4 fw-bold text-airbnb">
              ${totalUSD.toLocaleString("en-US")}
            </div>
            <div className="small text-muted">≈ {totalVND.toLocaleString("vi-VN")} VNĐ</div>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer className="border-top">
        <Button variant="outline-dark" className="rounded-pill px-4" onClick={onHide}>
          Đóng
        </Button>
        <Button className="btn-airbnb px-4 fw-bold" onClick={handlePrintPdf}>
          <i className="bi bi-printer-fill me-2"></i>In / Lưu PDF
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default InvoiceModal;
