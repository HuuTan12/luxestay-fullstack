import api from "./api.js";

export const binhLuanService = {
  // 1. Lấy tất cả bình luận của 1 phòng (Public)
  getByPhong: (maPhong) => api.get(`/binh-luan/lay-binh-luan-theo-phong/${maPhong}`),

  // 2. Gửi bình luận & đánh giá sao (1-5 sao, bắt buộc đăng nhập)
  create: (data) => api.post("/binh-luan", data),

  // 3. Xóa bình luận theo ID
  remove: (id) => api.delete(`/binh-luan/${id}`),
};