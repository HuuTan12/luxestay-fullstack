import api from "./api.js";

export const phongThueService = {
  // 1. Lấy tất cả phòng thuê (Backend trả về từ Redis Cache)
  getAll: () => api.get("/phong-thue"),

  // 2. Lấy phòng theo mã vị trí (?maViTri=1)
  getByViTri: (maViTri) =>
    api.get("/phong-thue/lay-phong-theo-vi-tri", {
      params: { maViTri },
    }),

  // 3. Lấy chi tiết 1 phòng theo ID
  getById: (id) => api.get(`/phong-thue/${id}`),

  // 4. Tìm kiếm thông minh bằng Elasticsearch (gõ sai chính tả vẫn ra)
  searchElastic: (keyword) =>
    api.get("/phong-thue/search-elastic", {
      params: { keyword },
    }),

  // 5. Thêm phòng mới (Chỉ ADMIN)
create: (data) => api.post("/phong-thue", data),

// 6. Xóa phòng theo ID (Chỉ ADMIN)
remove: (id) => api.delete(`/phong-thue/${id}`),

// 7. Đồng bộ dữ liệu sang Elasticsearch (Chỉ ADMIN)
syncElastic: () => api.post("/phong-thue/sync-elastic"),
  // 8. Cập nhật thông tin phòng (Chỉ ADMIN)
  update: (id, data) => api.put(`/phong-thue/${id}`, data),

  // 9. Upload ảnh phòng lên Cloudinary (Field name: formFile)
  uploadImage: (maPhong, formData) =>
    api.post("/phong-thue/upload-hinh-phong", formData, {
      params: { maPhong },
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // 10. Tìm phòng trống theo ngày nhận - trả, vị trí & số khách
  getAvailable: (params) =>
    api.get("/phong-thue/tim-phong-trong", { params }),
};