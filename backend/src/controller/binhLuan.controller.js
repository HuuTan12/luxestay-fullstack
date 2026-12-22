import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { binhLuanService } from "../service/binhLuan.service.js";

export const binhLuanController = {
  // 1. Lấy tất cả bình luận (Public)
  async getAll(req, res, next) {
    try {
      const result = await binhLuanService.getAll();
      const response = responseSuccess(
        result,
        "Lấy danh sách bình luận thành công",
        200,
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 2. Lấy bình luận theo ID
  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await binhLuanService.getById(id);
      const response = responseSuccess(
        result,
        "Lấy thông tin bình luận thành công",
        200,
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 3. Lấy bình luận theo phòng (/lay-binh-luan-theo-phong/:MaPhong)
  async getByPhong(req, res, next) {
    try {
      const maPhong =
        req.params.MaPhong || req.params.maPhong || req.query.maPhong;
      const result = await binhLuanService.getByPhong(maPhong);
      const response = responseSuccess(
        result,
        "Lấy danh sách bình luận theo phòng thành công",
        200,
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 4. Tạo bình luận mới (Cần đăng nhập)
  async create(req, res, next) {
    try {
      const result = await binhLuanService.create(req.body, req.user);
      const response = responseSuccess(
        result,
        "Thêm bình luận thành công",
        201,
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 5. Cập nhật bình luận (Chính chủ hoặc Admin)
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const result = await binhLuanService.update(id, req.body, req.user);
      const response = responseSuccess(
        result,
        "Cập nhật bình luận thành công",
        200,
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 6. Xóa bình luận (Chính chủ hoặc Admin)
  async remove(req, res, next) {
    try {
      const { id } = req.params;
      const result = await binhLuanService.remove(id, req.user);
      const response = responseSuccess(result, "Xóa bình luận thành công", 200);
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },
};
