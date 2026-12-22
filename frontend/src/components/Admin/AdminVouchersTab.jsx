import React from "react";
import { Table, Badge, Button } from "react-bootstrap";

function AdminVouchersTab({
  vouchers = [],
  formatPrice,
  onOpenCreate,
  onDeleteVoucher,
}) {
  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div className="small text-muted">
          Quản lý mã khuyến mãi áp dụng khi đặt phòng (chống giành lượt cuối bằng Transaction).
        </div>
        <Button size="sm" className="btn-airbnb px-3 py-2" onClick={onOpenCreate}>
          <i className="bi bi-ticket-perforated-fill me-1"></i>
          + Tạo mã giảm giá
        </Button>
      </div>
      <div className="table-responsive">
        <Table hover className="align-middle small">
          <thead className="table-light">
            <tr>
              <th>Mã Code</th>
              <th>Ưu đãi</th>
              <th>Đơn tối thiểu</th>
              <th>Đã dùng</th>
              <th>Hết hạn</th>
              <th className="text-end">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {vouchers.map((v) => (
              <tr key={v.id}>
                <td>
                  <Badge bg="danger" className="rounded-pill px-3 py-2">
                    {v.code}
                  </Badge>
                  {v.moTa && (
                    <div className="text-muted mt-1" style={{ fontSize: "11px" }}>
                      {v.moTa}
                    </div>
                  )}
                </td>
                <td className="fw-bold text-success">
                  {v.loaiGiam === "PERCENT"
                    ? `Giảm ${v.giaTri}%${v.giamToiDa ? ` (tối đa ${formatPrice(v.giamToiDa)})` : ""}`
                    : `Giảm thẳng ${formatPrice(v.giaTri)}`}
                </td>
                <td>{formatPrice(v.donToiThieu)}</td>
                <td className="fw-semibold">
                  {v.daDung} / {v.soLuong}
                </td>
                <td>{new Date(v.ngayHetHan).toLocaleDateString("vi-VN")}</td>
                <td className="text-end">
                  <Button
                    size="sm"
                    variant="outline-danger"
                    className="rounded-pill"
                    onClick={() => onDeleteVoucher(v)}
                  >
                    Xóa
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </>
  );
}

export default AdminVouchersTab;
