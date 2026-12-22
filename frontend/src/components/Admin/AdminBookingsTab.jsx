import React from "react";
import { Table, Badge, Button } from "react-bootstrap";

function AdminBookingsTab({
  bookings = [],
  formatPrice,
  onConfirmPaid,
  onDeleteBooking,
}) {
  return (
    <div className="table-responsive">
      <Table hover className="align-middle small">
        <thead className="table-light">
          <tr>
            <th>ID</th>
            <th>Khách hàng</th>
            <th>Phòng</th>
            <th>Thời gian</th>
            <th>Tổng tiền</th>
            <th>Trạng thái</th>
            <th className="text-end">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id}>
              <td className="text-muted">#{b.id}</td>
              <td>{b.nguoiDung?.name || `User #${b.maNguoiDung}`}</td>
              <td className="fw-semibold">
                {b.phong?.tenPhong || `Phòng #${b.maPhong}`}
              </td>
              <td>
                {new Date(b.ngayDen).toLocaleDateString("vi-VN")} →{" "}
                {new Date(b.ngayDi).toLocaleDateString("vi-VN")}
              </td>
              <td className="fw-bold text-airbnb">
                {formatPrice(b.tongTien || 0)}
                {b.maGiamGia && (
                  <div className="text-success fw-normal" style={{ fontSize: "11px" }}>
                    Mã {b.maGiamGia} (-{formatPrice(b.tienGiam || 0)})
                  </div>
                )}
              </td>
              <td>
                {b.trangThai === "PAID" ? (
                  <Badge bg="success" className="rounded-pill">
                    PAID
                  </Badge>
                ) : b.trangThai === "CANCELLED" ? (
                  <Badge bg="secondary" className="rounded-pill">
                    CANCELLED
                  </Badge>
                ) : (
                  <Badge bg="warning" text="dark" className="rounded-pill">
                    PENDING
                  </Badge>
                )}
              </td>
              <td className="text-end">
                {b.trangThai === "PENDING" && (
                  <Button
                    size="sm"
                    variant="outline-success"
                    className="rounded-pill me-2"
                    onClick={() => onConfirmPaid(b)}
                  >
                    <i className="bi bi-cash-coin me-1"></i>
                    Thu tiền
                  </Button>
                )}
                {b.trangThai !== "CANCELLED" && (
                  <Button
                    size="sm"
                    variant="outline-danger"
                    className="rounded-pill"
                    onClick={() => onDeleteBooking(b.id)}
                  >
                    Hủy đơn
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export default AdminBookingsTab;
