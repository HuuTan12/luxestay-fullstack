import express from "express";
import { ROLE } from "../common/constants/app.constants.js";
import { authorize, protect } from "../common/middleware/auth.middleware.js";
import { checkValidate } from "../common/middleware/validate.middleware.js";
import { datPhongController } from "../controller/datPhong.controller.js";
import { datPhongValidation } from "../validations/datPhong.validation.js";

const datPhongRouter = express.Router();

// Route Public: Xem lịch các ngày đã có khách đặt của phòng (đặt trước protect)
datPhongRouter.get("/lich-ban/:maPhong", datPhongController.getBookedDates);

// Bắt buộc phải có Token đăng nhập cho TẤT CẢ các route bên dưới
datPhongRouter.use(protect);

// 1. Lấy tất cả đặt phòng (Chỉ ADMIN)
datPhongRouter.get("/", authorize(ROLE.ADMIN), datPhongController.getAll);

// 2. Lấy danh sách đặt phòng theo người dùng (Đặt trước /:id)
datPhongRouter.get(
  "/lay-theo-nguoi-dung/:MaNguoiDung",
  datPhongController.getByUser
);

// 3. Đặt phòng mới (Có validate Zod)
datPhongRouter.post(
  "/",
  checkValidate(datPhongValidation),
  datPhongController.createPhong
);

// 4. Lấy chi tiết đơn đặt phòng theo ID
datPhongRouter.get("/:id", datPhongController.getById);

// 5. Cập nhật đơn đặt phòng
datPhongRouter.put(
  "/:id",
  checkValidate(datPhongValidation),
  datPhongController.update
);

// 6. Hủy đơn đặt phòng
datPhongRouter.delete("/:id", datPhongController.remove);

// 7. Lễ tân (ADMIN) xác nhận thu tiền tại quầy
datPhongRouter.patch(
  "/:id/xac-nhan-thanh-toan",
  authorize(ROLE.ADMIN),
  datPhongController.confirmPaid
);

export default datPhongRouter;
