import express from "express";
import { protect } from "../common/middleware/auth.middleware.js";
import { checkValidate } from "../common/middleware/validate.middleware.js";
import { binhLuanController } from "../controller/binhLuan.controller.js";
import { binhLuanValidation } from "../validations/binhLuan.validation.js";

const binhLuanRouter = express.Router();

// 1. Lấy tất cả bình luận (Public)
binhLuanRouter.get("/", binhLuanController.getAll);

// 2. Lấy bình luận theo phòng (Public - Đặt trước /:id)
binhLuanRouter.get(
  "/lay-binh-luan-theo-phong/:MaPhong",
  binhLuanController.getByPhong,
);

// 3. Thêm bình luận mới (Bắt buộc đăng nhập & Validate)
binhLuanRouter.post(
  "/",
  protect,
  checkValidate(binhLuanValidation),
  binhLuanController.create,
);

// 4. Lấy chi tiết bình luận theo ID
binhLuanRouter.get("/:id", binhLuanController.getById);

// 5. Cập nhật bình luận (Chính chủ hoặc Admin)
binhLuanRouter.put(
  "/:id",
  protect,
  checkValidate(binhLuanValidation),
  binhLuanController.update,
);

// 6. Xóa bình luận (Chính chủ hoặc Admin)
binhLuanRouter.delete("/:id", protect, binhLuanController.remove);

export default binhLuanRouter;
