import express from "express";
import { ROLE } from "../common/constants/app.constants.js";
import { authorize, protect } from "../common/middleware/auth.middleware.js";
import { voucherController } from "../controller/voucher.controller.js";

const voucherRouter = express.Router();

// Public: lấy danh sách mã đang hoạt động để khách chọn nhanh
voucherRouter.get("/", voucherController.getPublic);

// Public: kiểm tra & tính trước số tiền giảm
voucherRouter.post("/kiem-tra", voucherController.preview);

// Chỉ ADMIN: xem toàn bộ / tạo / xóa voucher
voucherRouter.get(
  "/admin",
  protect,
  authorize(ROLE.ADMIN),
  voucherController.getAllAdmin
);
voucherRouter.post(
  "/",
  protect,
  authorize(ROLE.ADMIN),
  voucherController.create
);
voucherRouter.delete(
  "/:id",
  protect,
  authorize(ROLE.ADMIN),
  voucherController.remove
);

export default voucherRouter;
