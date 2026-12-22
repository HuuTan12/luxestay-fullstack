import api from "./api.js";

export const voucherService = {
  getPublic: () => api.get("/voucher"),
  preview: (code, tongTienGoc) =>
    api.post("/voucher/kiem-tra", { code, tongTienGoc }),
  getAllAdmin: () => api.get("/voucher/admin"),
  create: (data) => api.post("/voucher", data),
  remove: (id) => api.delete(`/voucher/${id}`),
};
