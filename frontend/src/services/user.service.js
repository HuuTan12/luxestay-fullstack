import api from "./api.js";

export const userService = {
  update: (id, data) => api.put(`/users/${id}`, data),
  uploadAvatar: (formData) =>
    api.post("/users/upload-avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  // Lấy danh sách tất cả người dùng (Chỉ ADMIN)
getAll: () => api.get("/users"),
// Xóa người dùng theo ID (Chỉ ADMIN)
remove: (id) => api.delete(`/users/${id}`),
};