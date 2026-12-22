import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { voucherService } from "../service/voucher.service.js";

export const voucherController = {
  async getPublic(req, res, next) {
    try {
      const result = await voucherService.getPublicVouchers();
      const response = responseSuccess(
        result,
        "Lấy danh sách mã giảm giá thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  async getAllAdmin(req, res, next) {
    try {
      const result = await voucherService.getAllAdmin();
      const response = responseSuccess(
        result,
        "Lấy toàn bộ mã giảm giá thành công",
        200
      );
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  async preview(req, res, next) {
    try {
      const { code, tongTienGoc } = req.body;
      const result = await voucherService.validateAndPreview(code, tongTienGoc);
      const response = responseSuccess(result, "Áp dụng mã giảm giá hợp lệ!", 200);
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const result = await voucherService.create(req.body);
      const response = responseSuccess(result, "Tạo mã giảm giá thành công!", 201);
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const result = await voucherService.remove(req.params.id);
      const response = responseSuccess(result, "Xóa mã giảm giá thành công!", 200);
      res.status(response.statusCode).json(response);
    } catch (err) {
      next(err);
    }
  },
};
