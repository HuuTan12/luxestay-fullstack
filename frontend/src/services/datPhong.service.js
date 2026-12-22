import api from "./api";

export const datPhongService = {
    // 1. Đặt phòng mới (Backend tự kiểm tra trùng lịch & trả về 409 nếu trùng)
  create: (data) => api.post("/dat-phong", data),

  // 2. Lấy lịch sử đặt phòng của người dùng (cho trang Profile)
  getByUser: (maNguoiDung) => api.get(`/dat-phong/lay-theo-nguoi-dung/${maNguoiDung}`),

  // 3. Hủy đơn đặt phòng theo ID
  remove: (id) => api.delete(`/dat-phong/${id}`),
  // 4. Lấy tất cả đơn đặt phòng toàn hệ thống (Chỉ ADMIN)
  getAll: () => api.get("/dat-phong"),
  // 5. Lấy các khoảng ngày đã được đặt theo mã phòng (Public)
  getBookedDates: (maPhong) => api.get(`/dat-phong/lich-ban/${maPhong}`),
    // 6. Đổi ngày / cập nhật đơn đặt phòng đang chờ
  update: (id, data) => api.put(`/dat-phong/${id}`, data),
    // 7. Lễ tân (ADMIN) xác nhận thu tiền tại quầy
  confirmPaid: (id) => api.patch(`/dat-phong/${id}/xac-nhan-thanh-toan`),
}