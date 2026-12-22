import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { datPhongService } from "../service/datPhong.service.js";

export const datPhongController = {
  // 1. Đặt phòng mới
  async createPhong(req, res, next) {
    try {
      const result = await datPhongService.create(req.body, req.user);
      const response = responseSuccess(result, "Đặt phòng thành công", 201);
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 2. Lấy tất cả đặt phòng (Admin)
  async getAll(req, res, next) {
    try {
      const result = await datPhongService.getAll();
      const response = responseSuccess(
        result,
        "Lấy danh sách đặt phòng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 3. Lấy chi tiết đơn đặt phòng theo ID
  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await datPhongService.getById(id, req.user);
      const response = responseSuccess(
        result,
        "Lấy thông tin đặt phòng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 4. Lấy danh sách đặt phòng theo người dùng
  async getByUser(req, res, next) {
    try {
      const maNguoiDung =
        req.params.MaNguoiDung ||
        req.params.maNguoiDung ||
        req.query.maNguoiDung;
      const result = await datPhongService.getByUser(maNguoiDung, req.user);
      const response = responseSuccess(
        result,
        "Lấy danh sách đặt phòng theo người dùng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 5. Cập nhật đơn đặt phòng
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const result = await datPhongService.update(id, req.body, req.user);
      const response = responseSuccess(
        result,
        "Cập nhật đơn đặt phòng thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 6. Hủy đơn đặt phòng
  async remove(req, res, next) {
    try {
      const { id } = req.params;
      const result = await datPhongService.remove(id, req.user);
      const response = responseSuccess(result, "Hủy đặt phòng thành công", 200);
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  // 7. Lấy lịch các ngày đã được đặt theo mã phòng (Public)
  async getBookedDates(req, res, next) {
    try {
      const result = await datPhongService.getBookedDatesByRoom(
        req.params.maPhong
      );
      const response = responseSuccess(
        result,
        "Lấy lịch phòng đã đặt thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },
    // 8. Admin xác nhận đã thu tiền tại quầy
  async confirmPaid(req, res, next) {
    try {
      const result = await datPhongService.confirmPaidByAdmin(req.params.id);
      const response = responseSuccess(
        result,
        "Đã xác nhận thu tiền và gửi hóa đơn cho khách!",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },
};
