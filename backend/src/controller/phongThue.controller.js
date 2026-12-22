import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { phongThueService } from "../service/phongThue.service.js";
import { resolveUploadedImageUrl } from "../common/cloudinary/cloudinary.service.js";
export const phongThueController = {
  // 1. Lấy tất cả phòng thuê
  async getAll(req, res, next) {
    try {
      const result = await phongThueService.getAll();
      const response = responseSuccess(
        result,
        "Lấy danh sách phòng thuê thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 2. Lấy chi tiết phòng theo ID
  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await phongThueService.getById(id);
      const response = responseSuccess(
        result,
        "Lấy thông tin phòng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 3. Lấy danh sách phòng theo mã vị trí (?maViTri=...)
  async getByViTri(req, res, next) {
    try {
      const maViTri = req.query.maViTri || req.params.maViTri;
      const result = await phongThueService.getByViTri(maViTri);
      const response = responseSuccess(
        result,
        "Lấy danh sách phòng theo vị trí thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 4. Phân trang tìm kiếm phòng (?pageIndex=1&pageSize=5&keyword=...)
  async getPaging(req, res, next) {
    try {
      const result = await phongThueService.getPage(req.query);
      const response = responseSuccess(
        result,
        "Phân trang tìm kiếm phòng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 5. Thêm phòng mới
  async create(req, res, next) {
    try {
      const result = await phongThueService.create(req.body);
      const response = responseSuccess(
        result,
        "Thêm phòng mới thành công",
        201
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 6. Cập nhật thông tin phòng
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const result = await phongThueService.update(id, req.body);
      const response = responseSuccess(
        result,
        "Cập nhật thông tin phòng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 7. Xóa phòng
  async remove(req, res, next) {
    try {
      const { id } = req.params;
      const result = await phongThueService.remove(id);
      const response = responseSuccess(
        result,
        "Xóa phòng thuê thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 8. Upload hình ảnh phòng
  async uploadImage(req, res, next) {
    try {
      const id = req.query.maPhong || req.params.id;
      const filePath = await resolveUploadedImageUrl(req.file, "luxestay/rooms");
      const result = await phongThueService.uploadImage(id, filePath);
      const response = responseSuccess(
        result,
        "Upload hình ảnh phòng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 9. 🔥 Tìm kiếm Full-text Fuzzy Search bằng Elasticsearch
  async searchElastic(req, res, next) {
    try {
      const { keyword } = req.query;
      const result = await phongThueService.searchElastic(keyword);
      const response = responseSuccess(
        result,
        "Tìm kiếm phòng bằng Elasticsearch thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 10. Đồng bộ toàn bộ phòng mẫu sang Elasticsearch
  async syncElastic(req, res, next) {
    try {
      const result = await phongThueService.syncAllToElastic();
      const response = responseSuccess(
        result,
        "Đồng bộ phòng sang Elasticsearch thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 11. Tìm phòng trống theo ngày nhận - trả (Public)
  async getAvailable(req, res, next) {
    try {
      const result = await phongThueService.getAvailableRooms(req.query);
      const response = responseSuccess(
        result,
        "Tìm kiếm phòng trống thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },
};
