import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { userService } from "../service/user.service.js";
import { resolveUploadedImageUrl } from "../common/cloudinary/cloudinary.service.js";

export const userController = {
  // 1. Lấy tất cả người dùng (Admin)
  async getAll(req, res, next) {
    try {
      const result = await userService.getAll();
      const response = responseSuccess(
        result,
        "Lấy danh sách người dùng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 2. Lấy người dùng theo ID
  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await userService.getById(id, req.user);
      const response = responseSuccess(
        result,
        "Lấy thông tin người dùng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 3. Phân trang tìm kiếm người dùng (Admin)
  async getPaging(req, res, next) {
    try {
      const result = await userService.getPaging(req.query);
      const response = responseSuccess(
        result,
        "Phân trang tìm kiếm người dùng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 4. Tìm kiếm người dùng theo tên (/search/:TenNguoiDung)
  async searchByName(req, res, next) {
    try {
      const { TenNguoiDung } = req.params;
      const result = await userService.searchByName(TenNguoiDung);
      const response = responseSuccess(
        result,
        "Tìm kiếm người dùng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 5. Thêm người dùng mới (Admin)
  async create(req, res, next) {
    try {
      const result = await userService.create(req.body);
      const response = responseSuccess(
        result,
        "Thêm người dùng mới thành công",
        201
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 6. Cập nhật thông tin người dùng
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const result = await userService.update(id, req.body, req.user);
      const response = responseSuccess(
        result,
        "Cập nhật người dùng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 7. Xóa người dùng (Hỗ trợ cả DELETE /users?id=... lẫn DELETE /users/:id)
  async remove(req, res, next) {
    try {
      const id = req.query.id || req.params.id;
      const result = await userService.remove(id, req.user);
      const response = responseSuccess(
        result,
        "Xóa người dùng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 8. Upload avatar cá nhân
  async uploadAvatar(req, res, next) {
    try {
      const filePath = await resolveUploadedImageUrl(req.file, "luxestay/avatars");
      const result = await userService.uploadAvatar(req.user, filePath);
      const response = responseSuccess(
        result,
        "Upload avatar thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },
};
