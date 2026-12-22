import React, { useEffect, useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Tabs,
  Tab,
  Table,
  Button,
  Badge,
  Modal,
  Form,
  Spinner,
} from "react-bootstrap";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { phongThueService } from "../services/phongThue.service.js";
import { datPhongService } from "../services/datPhong.service.js";
import { userService } from "../services/user.service.js";
import { viTriService } from "../services/viTri.service.js";
import { voucherService } from "../services/voucher.service.js";
import { getImageUrl } from "../utils/image.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import AdminAnalyticsCharts from "../components/Admin/AdminAnalyticsCharts.jsx";
import AdminBookingsTab from "../components/Admin/AdminBookingsTab.jsx";
import AdminVouchersTab from "../components/Admin/AdminVouchersTab.jsx";

const AdminPage = () => {
  const user = useSelector((state) => state.auth.user);
  const { formatPrice } = useLanguage();
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [viTriList, setViTriList] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [newVoucher, setNewVoucher] = useState({
    code: "",
    moTa: "",
    loaiGiam: "PERCENT",
    giaTri: 15,
    giamToiDa: 50,
    donToiThieu: 100,
    soLuong: 100,
    ngayHetHan: "2027-12-31",
  });
  const [savingVoucher, setSavingVoucher] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [roomImageFile, setRoomImageFile] = useState(null);
  const [savingRoom, setSavingRoom] = useState(false);
  const [newRoom, setNewRoom] = useState({
    tenPhong: "",
    giaTien: 50,
    khach: 2,
    phongNgu: 1,
    giuong: 1,
    phongTam: 1,
    maViTri: "",
    hinhAnh: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
    moTa: "",
    wifi: true,
    dieuHoa: true,
    hoBoi: false,
    bep: true,
    doXe: false,
  });
  const [confirmAction, setConfirmAction] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    if (user?.role !== "ADMIN") {
      setLoading(false);
      return;
    }

    const fetchAdminData = async () => {
      try {
        setLoading(true);
        const [resRooms, resBookings, resUsers, resViTri, resVouchers] = await Promise.all([
          phongThueService.getAll(),
          datPhongService.getAll(),
          userService.getAll(),
          viTriService.getAll(),
          voucherService.getAllAdmin().catch(() => ({ content: [] })),
        ]);
        setRooms(resRooms.content || []);
        setBookings(resBookings.content || []);
        setUsers(resUsers.content || []);
        setVouchers(resVouchers.content || []);
        const locations = resViTri.content || [];
        setViTriList(locations);
        if (locations.length > 0) {
          setNewRoom((prev) => ({ ...prev, maViTri: locations[0].id }));
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Lỗi tải dữ liệu Admin!");
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, [user?.role]);

  const paidRevenue = useMemo(
    () =>
      bookings
        .filter((b) => b.trangThai === "PAID")
        .reduce((sum, b) => sum + (b.tongTien || 0), 0),
    [bookings]
  );

  const handleSyncElastic = async () => {
    try {
      setSyncing(true);
      const res = await phongThueService.syncElastic();
      toast.success(
        `Đã đồng bộ ${res.content?.totalSynced || rooms.length} phòng sang Elasticsearch!`
      );
    } catch {
      toast.error("Đồng bộ Elasticsearch thất bại!");
    } finally {
      setSyncing(false);
    }
  };

  const openAddRoomModal = () => {
    setEditingRoomId(null);
    setRoomImageFile(null);
    setNewRoom({
      tenPhong: "",
      giaTien: 50,
      khach: 2,
      phongNgu: 1,
      giuong: 1,
      phongTam: 1,
      maViTri: viTriList[0]?.id || "",
      hinhAnh: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
      moTa: "",
      wifi: true,
      dieuHoa: true,
      hoBoi: false,
      bep: true,
      doXe: false,
    });
    setShowAddModal(true);
  };

  const openEditRoomModal = (room) => {
    setEditingRoomId(room.id);
    setRoomImageFile(null);
    setNewRoom({
      tenPhong: room.tenPhong || "",
      giaTien: room.giaTien || 50,
      khach: room.khach || 2,
      phongNgu: room.phongNgu || 1,
      giuong: room.giuong || 1,
      phongTam: room.phongTam || 1,
      maViTri: room.maViTri || viTriList[0]?.id || "",
      hinhAnh: room.hinhAnh || "",
      moTa: room.moTa || "",
      wifi: !!room.wifi,
      dieuHoa: !!room.dieuHoa,
      hoBoi: !!room.hoBoi,
      bep: !!room.bep,
      doXe: !!room.doXe,
    });
    setShowAddModal(true);
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    try {
      setSavingRoom(true);
      const payload = {
        ...newRoom,
        giaTien: Number(newRoom.giaTien),
        khach: Number(newRoom.khach),
        phongNgu: Number(newRoom.phongNgu),
        giuong: Number(newRoom.giuong),
        phongTam: Number(newRoom.phongTam),
        maViTri: Number(newRoom.maViTri),
      };

      let savedRoomId = editingRoomId;
      if (editingRoomId) {
        await phongThueService.update(editingRoomId, payload);
      } else {
        const created = await phongThueService.create(payload);
        savedRoomId = created.content?.id;
      }

      if (roomImageFile && savedRoomId) {
        const formData = new FormData();
        formData.append("formFile", roomImageFile);
        await phongThueService.uploadImage(savedRoomId, formData);
      }

      toast.success(
        editingRoomId
          ? "Cập nhật phòng thành công!"
          : "Thêm phòng mới thành công (đã cập nhật Redis & Elasticsearch)!"
      );
      setShowAddModal(false);
      setEditingRoomId(null);
      setRoomImageFile(null);

      const resRooms = await phongThueService.getAll();
      setRooms(resRooms.content || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Lưu thông tin phòng thất bại!");
    } finally {
      setSavingRoom(false);
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction?.onConfirm) return;
    try {
      setIsConfirming(true);
      await confirmAction.onConfirm();
      setConfirmAction(null);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleDeleteRoom = (id) => {
    setConfirmAction({
      title: "Xác nhận xóa phòng",
      message: `Bạn chắc chắn muốn xóa phòng #${id}?`,
      confirmLabel: "Xóa phòng",
      onConfirm: async () => {
        try {
          await phongThueService.remove(id);
          setRooms((prev) => prev.filter((r) => r.id !== id));
          toast.success("Đã xóa phòng!");
        } catch (err) {
          toast.error(err.response?.data?.message || "Không thể xóa phòng!");
        }
      },
    });
  };

  const handleDeleteBooking = (id) => {
    setConfirmAction({
      title: "Xác nhận hủy đơn đặt phòng",
      message: `Bạn chắc chắn muốn hủy đơn #${id}?`,
      confirmLabel: "Hủy đơn",
      onConfirm: async () => {
        try {
          await datPhongService.remove(id);
          setBookings((prev) =>
            prev.map((b) => (b.id === id ? { ...b, trangThai: "CANCELLED" } : b))
          );
          toast.success("Đã hủy đơn đặt phòng!");
        } catch (err) {
          toast.error(err.response?.data?.message || "Lỗi khi hủy đơn!");
        }
      },
    });
  };

  const handleConfirmPaid = (booking) => {
    setConfirmAction({
      title: "Xác nhận đã thu tiền tại quầy",
      message: `Xác nhận khách đã thanh toán ${formatPrice(booking.tongTien || 0)} cho đơn #${booking.id}? Hệ thống sẽ chuyển trạng thái sang PAID và gửi email hóa đơn cho khách.`,
      confirmLabel: "Xác nhận đã thu tiền",
      variant: "success",
      onConfirm: async () => {
        try {
          const res = await datPhongService.confirmPaid(booking.id);
          const updated = res.content;
          setBookings((prev) =>
            prev.map((b) =>
              b.id === booking.id ? { ...b, ...updated, trangThai: "PAID" } : b
            )
          );
          toast.success(`Đã xác nhận thu tiền đơn #${booking.id} & gửi hóa đơn!`);
        } catch (err) {
          toast.error(err.response?.data?.message || "Không thể xác nhận thanh toán!");
        }
      },
    });
  };

  const handleCreateVoucher = async (e) => {
    e.preventDefault();
    try {
      setSavingVoucher(true);
      await voucherService.create({
        ...newVoucher,
        code: newVoucher.code.trim().toUpperCase(),
        giaTri: Number(newVoucher.giaTri),
        giamToiDa:
          newVoucher.loaiGiam === "PERCENT" && newVoucher.giamToiDa
            ? Number(newVoucher.giamToiDa)
            : null,
        donToiThieu: Number(newVoucher.donToiThieu) || 0,
        soLuong: Number(newVoucher.soLuong) || 50,
      });
      toast.success("Tạo mã giảm giá thành công!");
      setShowVoucherModal(false);
      setNewVoucher({
        code: "",
        moTa: "",
        loaiGiam: "PERCENT",
        giaTri: 15,
        giamToiDa: 50,
        donToiThieu: 100,
        soLuong: 100,
        ngayHetHan: "2027-12-31",
      });
      const resV = await voucherService.getAllAdmin();
      setVouchers(resV.content || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Tạo mã giảm giá thất bại!");
    } finally {
      setSavingVoucher(false);
    }
  };

  const handleDeleteVoucher = (voucher) => {
    setConfirmAction({
      title: "Xác nhận xóa mã giảm giá",
      message: `Bạn chắc chắn muốn xóa voucher ${voucher.code}?`,
      confirmLabel: "Xóa voucher",
      onConfirm: async () => {
        try {
          await voucherService.remove(voucher.id);
          setVouchers((prev) => prev.filter((v) => v.id !== voucher.id));
          toast.success(`Đã xóa mã ${voucher.code}!`);
        } catch (err) {
          toast.error(err.response?.data?.message || "Không thể xóa voucher!");
        }
      },
    });
  };

  const handleDeleteUser = (id) => {
    setConfirmAction({
      title: "Xác nhận xóa tài khoản",
      message: `Bạn chắc chắn muốn xóa người dùng #${id}?`,
      confirmLabel: "Xóa tài khoản",
      onConfirm: async () => {
        try {
          await userService.remove(id);
          setUsers((prev) => prev.filter((u) => u.id !== id));
          toast.success("Đã xóa người dùng!");
        } catch (err) {
          toast.error(err.response?.data?.message || "Không thể xóa người dùng!");
        }
      },
    });
  };

  if (user?.role !== "ADMIN") {
    return (
      <div className="auth-mesh-bg py-5">
        <Container className="py-5 text-center">
          <Card className="luxe-glass-card p-5 mx-auto" style={{ maxWidth: "480px" }}>
            <i className="bi bi-shield-lock-fill fs-1 text-airbnb mb-3"></i>
            <h4 className="fw-bold mb-2">Khu vực dành riêng cho Quản trị viên</h4>
            <p className="text-muted small mb-4">
              Vui lòng đăng nhập bằng tài khoản ADMIN để truy cập bảng điều khiển LuxeStay.
            </p>
            <div className="d-flex justify-content-center gap-2">
              <Link to="/" className="btn btn-outline-dark rounded-pill px-4">
                Về Trang chủ
              </Link>
              <Link to="/login" className="btn btn-airbnb px-4 text-decoration-none">
                Đăng nhập Admin
              </Link>
            </div>
          </Card>
        </Container>
      </div>
    );
  }

  return (
    <div>
      {/* BANNER ADMIN ĐỒNG BỘ MÀU SẮC */}
      <div className="luxe-page-banner py-4 mb-4">
        <Container>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <div className="section-kicker-airbnb mb-1">
                <i className="bi bi-speedometer2"></i>
                LUXESTAY MANAGEMENT
              </div>
              <h2 className="fw-bold mb-0">
                Bảng điều khiển <span className="text-gradient-airbnb">Quản trị</span>
              </h2>
            </div>
            <div className="d-flex gap-2">
              <Button
                className="btn-ai px-3 py-2"
                onClick={handleSyncElastic}
                disabled={syncing}
              >
                <i className="bi bi-arrow-repeat me-1"></i>
                {syncing ? "Đang đồng bộ..." : "Sync Elasticsearch"}
              </Button>
              <Button className="btn-airbnb px-4 py-2" onClick={openAddRoomModal}>
                + Thêm phòng mới
              </Button>
            </div>
          </div>
        </Container>
      </div>

      <Container className="pb-5">
        {/* 4 THẺ KPI HIỆN ĐẠI */}
        <Row className="g-3 mb-4">
          <Col sm={6} lg={3}>
            <div className="kpi-stat-card shine-card">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small fw-bold">TỔNG PHÒNG THUÊ</div>
                  <div className="fs-2 fw-bold text-dark mt-1">{rooms.length}</div>
                </div>
                <div
                  className="kpi-icon-circle"
                  style={{ background: "linear-gradient(135deg, #ff385c, #e11d48)" }}
                >
                  <i className="bi bi-houses-fill"></i>
                </div>
              </div>
            </div>
          </Col>

          <Col sm={6} lg={3}>
            <div className="kpi-stat-card shine-card">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small fw-bold">ĐƠN ĐẶT PHÒNG</div>
                  <div className="fs-2 fw-bold text-dark mt-1">{bookings.length}</div>
                </div>
                <div
                  className="kpi-icon-circle"
                  style={{ background: "linear-gradient(135deg, #ec4899, #8b5cf6)" }}
                >
                  <i className="bi bi-calendar-check-fill"></i>
                </div>
              </div>
            </div>
          </Col>

          <Col sm={6} lg={3}>
            <div className="kpi-stat-card shine-card">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small fw-bold">NGƯỜI DÙNG</div>
                  <div className="fs-2 fw-bold text-dark mt-1">{users.length}</div>
                </div>
                <div
                  className="kpi-icon-circle"
                  style={{ background: "linear-gradient(135deg, #7c3aed, #6366f1)" }}
                >
                  <i className="bi bi-people-fill"></i>
                </div>
              </div>
            </div>
          </Col>

          <Col sm={6} lg={3}>
            <div className="kpi-stat-card shine-card">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-muted small fw-bold">ĐÃ THANH TOÁN</div>
                  <div className="fs-2 fw-bold text-gradient-airbnb mt-1">
                    {formatPrice(paidRevenue)}
                  </div>
                </div>
                <div
                  className="kpi-icon-circle"
                  style={{ background: "linear-gradient(135deg, #f97316, #ff385c)" }}
                >
                  <i className="bi bi-wallet2"></i>
                </div>
              </div>
            </div>
          </Col>
        </Row>

        {/* BIỂU ĐỒ DOANH THU & TỶ LỆ ĐƠN */}
        {!loading && (
          <AdminAnalyticsCharts bookings={bookings} formatPrice={formatPrice} />
        )}

        {/* 3 TAB QUẢN LÝ */}
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="danger" />
          </div>
        ) : (
          <Card className="luxe-glass-card p-3 p-md-4">
            <Tabs defaultActiveKey="rooms" className="mb-3 fw-semibold">
              {/* TAB 1: QUẢN LÝ PHÒNG */}
              <Tab eventKey="rooms" title={`Phòng thuê (${rooms.length})`}>
                <div className="table-responsive">
                  <Table hover className="align-middle small">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Phòng</th>
                        <th>Vị trí</th>
                        <th>Giá / đêm</th>
                        <th>Sức chứa</th>
                        <th className="text-end">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rooms.map((r) => (
                        <tr key={r.id}>
                          <td className="text-muted">#{r.id}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={getImageUrl(r.hinhAnh)}
                                alt={r.tenPhong}
                                className="rounded-2 object-fit-cover flex-shrink-0"
                                style={{ width: "44px", height: "36px" }}
                              />
                              <span className="fw-semibold">{r.tenPhong}</span>
                            </div>
                          </td>
                          <td>{r.viTri?.tinhThanh || "-"}</td>
                          <td className="text-airbnb fw-bold">{formatPrice(r.giaTien)}</td>
                          <td>{r.khach} khách</td>
                          <td className="text-end">
                            <Link
                              to={`/detail/${r.id}`}
                              className="btn btn-sm btn-outline-dark rounded-pill me-2"
                            >
                              Xem
                            </Link>
                            <Button
                              size="sm"
                              variant="outline-primary"
                              className="rounded-pill me-2"
                              onClick={() => openEditRoomModal(r)}
                            >
                              Sửa
                            </Button>
                            <Button
                              size="sm"
                              variant="outline-danger"
                              className="rounded-pill"
                              onClick={() => handleDeleteRoom(r.id)}
                            >
                              Xóa
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Tab>

              {/* TAB 2: QUẢN LÝ ĐẶT PHÒNG */}
              <Tab eventKey="bookings" title={`Đơn đặt phòng (${bookings.length})`}>
                <AdminBookingsTab
                  bookings={bookings}
                  formatPrice={formatPrice}
                  onConfirmPaid={handleConfirmPaid}
                  onDeleteBooking={handleDeleteBooking}
                />
              </Tab>

              {/* TAB 3: QUẢN LÝ NGƯỜI DÙNG */}
              <Tab eventKey="users" title={`Người dùng (${users.length})`}>
                <div className="table-responsive">
                  <Table hover className="align-middle small">
                    <thead className="table-light">
                      <tr>
                        <th>ID</th>
                        <th>Họ tên</th>
                        <th>Email</th>
                        <th>SĐT</th>
                        <th>Quyền</th>
                        <th className="text-end">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="text-muted">#{u.id}</td>
                          <td className="fw-semibold">{u.name}</td>
                          <td>{u.email}</td>
                          <td>{u.phone || "-"}</td>
                          <td>
                            <Badge bg={u.role === "ADMIN" ? "danger" : "secondary"} className="rounded-pill">
                              {u.role}
                            </Badge>
                          </td>
                          <td className="text-end">
                            {u.id !== user.id && (
                              <Button
                                size="sm"
                                variant="outline-danger"
                                className="rounded-pill"
                                onClick={() => handleDeleteUser(u.id)}
                              >
                                Xóa
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Tab>

              {/* TAB 4: QUẢN LÝ MÃ GIẢM GIÁ */}
              <Tab eventKey="vouchers" title={`Mã giảm giá (${vouchers.length})`}>
                <AdminVouchersTab
                  vouchers={vouchers}
                  formatPrice={formatPrice}
                  onOpenCreate={() => setShowVoucherModal(true)}
                  onDeleteVoucher={handleDeleteVoucher}
                />
              </Tab>
            </Tabs>
          </Card>
        )}

        {/* MODAL TẠO MÃ GIẢM GIÁ */}
        <Modal
          show={showVoucherModal}
          onHide={() => !savingVoucher && setShowVoucherModal(false)}
          centered
        >
          <Modal.Header closeButton className="border-bottom">
            <Modal.Title className="fw-bold fs-5">
              <i className="bi bi-ticket-perforated-fill text-airbnb me-2"></i>
              Tạo mã giảm giá mới
            </Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleCreateVoucher}>
            <Modal.Body>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Mã Code</Form.Label>
                  <Form.Control
                    required
                    placeholder="VD: SUMMER25"
                    value={newVoucher.code}
                    onChange={(e) =>
                      setNewVoucher({
                        ...newVoucher,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Loại giảm</Form.Label>
                  <Form.Select
                    value={newVoucher.loaiGiam}
                    onChange={(e) =>
                      setNewVoucher({ ...newVoucher, loaiGiam: e.target.value })
                    }
                  >
                    <option value="PERCENT">Theo phần trăm (%)</option>
                    <option value="FIXED">Số tiền cố định (USD)</option>
                  </Form.Select>
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">
                    {newVoucher.loaiGiam === "PERCENT" ? "Phần trăm giảm (%)" : "Số tiền giảm (USD)"}
                  </Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    max={newVoucher.loaiGiam === "PERCENT" ? 90 : 10000}
                    required
                    value={newVoucher.giaTri}
                    onChange={(e) =>
                      setNewVoucher({ ...newVoucher, giaTri: e.target.value })
                    }
                  />
                </Col>
                {newVoucher.loaiGiam === "PERCENT" && (
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Giảm tối đa (USD)</Form.Label>
                    <Form.Control
                      type="number"
                      min={1}
                      value={newVoucher.giamToiDa}
                      onChange={(e) =>
                        setNewVoucher({ ...newVoucher, giamToiDa: e.target.value })
                      }
                    />
                  </Col>
                )}
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Đơn tối thiểu (USD)</Form.Label>
                  <Form.Control
                    type="number"
                    min={0}
                    value={newVoucher.donToiThieu}
                    onChange={(e) =>
                      setNewVoucher({ ...newVoucher, donToiThieu: e.target.value })
                    }
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Tổng lượt dùng</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    value={newVoucher.soLuong}
                    onChange={(e) =>
                      setNewVoucher({ ...newVoucher, soLuong: e.target.value })
                    }
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Ngày hết hạn</Form.Label>
                  <Form.Control
                    type="date"
                    required
                    value={newVoucher.ngayHetHan}
                    onChange={(e) =>
                      setNewVoucher({ ...newVoucher, ngayHetHan: e.target.value })
                    }
                  />
                </Col>
                <Col md={12}>
                  <Form.Label className="small fw-semibold">Mô tả ngắn</Form.Label>
                  <Form.Control
                    placeholder="VD: Ưu đãi hè giảm 15% cho đơn từ $100"
                    value={newVoucher.moTa}
                    onChange={(e) =>
                      setNewVoucher({ ...newVoucher, moTa: e.target.value })
                    }
                  />
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="outline-secondary"
                className="rounded-pill px-3"
                disabled={savingVoucher}
                onClick={() => setShowVoucherModal(false)}
              >
                Đóng
              </Button>
              <Button type="submit" className="btn-airbnb px-4" disabled={savingVoucher}>
                {savingVoucher ? "Đang tạo..." : "Lưu voucher"}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>

        {/* MODAL THÊM / SỬA PHÒNG */}
        <Modal
          show={showAddModal}
          onHide={() => !savingRoom && setShowAddModal(false)}
          size="lg"
          centered
        >
          <Modal.Header closeButton className="border-bottom">
            <Modal.Title className="fw-bold fs-5">
              {editingRoomId ? `Cập nhật phòng #${editingRoomId}` : "Thêm phòng mới"}
            </Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSaveRoom}>
            <Modal.Body>
              <Row className="g-3">
                <Col md={8}>
                  <Form.Label className="small fw-semibold">Tên phòng</Form.Label>
                  <Form.Control
                    required
                    value={newRoom.tenPhong}
                    onChange={(e) => setNewRoom({ ...newRoom, tenPhong: e.target.value })}
                    placeholder="VD: Villa Hồ Tây View Đẹp"
                  />
                </Col>
                <Col md={4}>
                  <Form.Label className="small fw-semibold">Giá tiền ($/đêm)</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    required
                    value={newRoom.giaTien}
                    onChange={(e) => setNewRoom({ ...newRoom, giaTien: e.target.value })}
                  />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-semibold">Vị trí</Form.Label>
                  <Form.Select
                    value={newRoom.maViTri}
                    onChange={(e) => setNewRoom({ ...newRoom, maViTri: e.target.value })}
                  >
                    {viTriList.map((vt) => (
                      <option key={vt.id} value={vt.id}>
                        {vt.tenViTri} - {vt.tinhThanh}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={3}>
                  <Form.Label className="small fw-semibold">Số khách</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    value={newRoom.khach}
                    onChange={(e) => setNewRoom({ ...newRoom, khach: e.target.value })}
                  />
                </Col>
                <Col md={3}>
                  <Form.Label className="small fw-semibold">Phòng ngủ</Form.Label>
                  <Form.Control
                    type="number"
                    min={1}
                    value={newRoom.phongNgu}
                    onChange={(e) => setNewRoom({ ...newRoom, phongNgu: e.target.value })}
                  />
                </Col>
                <Col md={12}>
                  <Form.Label className="small fw-semibold">Link hình ảnh</Form.Label>
                  <Form.Control
                    value={newRoom.hinhAnh}
                    onChange={(e) => setNewRoom({ ...newRoom, hinhAnh: e.target.value })}
                  />
                </Col>
                <Col md={12}>
                  <Form.Label className="small fw-semibold">
                    Hoặc tải ảnh từ máy lên Cloudinary (tự động nén & ưu tiên thay cho link)
                  </Form.Label>
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={(e) => setRoomImageFile(e.target.files?.[0] || null)}
                  />
                </Col>
                <Col md={12}>
                  <Form.Label className="small fw-semibold">Mô tả chi tiết</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={newRoom.moTa}
                    onChange={(e) => setNewRoom({ ...newRoom, moTa: e.target.value })}
                  />
                </Col>
                <Col md={12} className="d-flex flex-wrap gap-3">
                  {[
                    { key: "wifi", label: "Wifi" },
                    { key: "dieuHoa", label: "Điều hòa" },
                    { key: "hoBoi", label: "Hồ bơi" },
                    { key: "bep", label: "Bếp" },
                    { key: "doXe", label: "Đỗ xe" },
                  ].map((item) => (
                    <Form.Check
                      key={item.key}
                      type="checkbox"
                      label={item.label}
                      checked={newRoom[item.key]}
                      onChange={(e) =>
                        setNewRoom({ ...newRoom, [item.key]: e.target.checked })
                      }
                    />
                  ))}
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="outline-secondary"
                className="rounded-pill px-3"
                disabled={savingRoom}
                onClick={() => setShowAddModal(false)}
              >
                Đóng
              </Button>
              <Button type="submit" className="btn-airbnb px-4" disabled={savingRoom}>
                {savingRoom
                  ? "Đang lưu..."
                  : editingRoomId
                  ? "Lưu thay đổi"
                  : "Lưu phòng mới"}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>

        {/* Modal Xác nhận dùng chung cho Admin (thay window.confirm) */}
        <Modal
          show={!!confirmAction}
          onHide={() => !isConfirming && setConfirmAction(null)}
          centered
        >
          <Modal.Header closeButton className="border-bottom">
            <Modal.Title
              className={`fw-bold fs-5 d-flex align-items-center gap-2 ${
                confirmAction?.variant === "success" ? "text-success" : "text-danger"
              }`}
            >
              <i
                className={`bi ${
                  confirmAction?.variant === "success"
                    ? "bi-cash-coin"
                    : "bi-exclamation-triangle-fill"
                }`}
              ></i>
              <span>{confirmAction?.title}</span>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="p-4 small">{confirmAction?.message}</Modal.Body>
          <Modal.Footer className="border-top">
            <Button
              variant="outline-dark"
              className="rounded-pill px-4"
              disabled={isConfirming}
              onClick={() => setConfirmAction(null)}
            >
              Hủy bỏ
            </Button>
            <Button
              variant={confirmAction?.variant || "danger"}
              className="rounded-pill px-4 fw-bold"
              disabled={isConfirming}
              onClick={executeConfirmedAction}
            >
              {isConfirming ? "Đang xử lý..." : confirmAction?.confirmLabel}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </div>
  );
};

export default AdminPage;
