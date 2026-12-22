import express from "express";
import { ROLE } from "../common/constants/app.constants.js";
import { authorize, protect } from "../common/middleware/auth.middleware.js";
import { checkValidate } from "../common/middleware/validate.middleware.js";
import { uploadDiskStorage } from "../common/multer/local.multer.js";
import { userController } from "../controller/user.controller.js";
import {
  createUserValidation,
  updateUserValidation,
} from "../validations/user.validation.js";

const userRouter = express.Router();

// Bắt buộc đăng nhập cho tất cả các route của user
userRouter.use(protect);

// 1. Phân trang tìm kiếm (Admin - Đặt trước /:id)
userRouter.get(
  "/phan-trang-tim-kiem",
  authorize(ROLE.ADMIN),
  userController.getPaging
);

// 2. Tìm kiếm theo tên (Admin - Đặt trước /:id)
userRouter.get(
  "/search/:TenNguoiDung",
  authorize(ROLE.ADMIN),
  userController.searchByName
);

// 3. Upload avatar người dùng cá nhân (Đặt trước /:id)
userRouter.post(
  "/upload-avatar",
  uploadDiskStorage.single("formFile"),
  userController.uploadAvatar
);

// 4. Lấy tất cả người dùng (Admin)
userRouter.get("/", authorize(ROLE.ADMIN), userController.getAll);

// 5. Thêm người dùng mới (Admin)
userRouter.post(
  "/",
  authorize(ROLE.ADMIN),
  checkValidate(createUserValidation),
  userController.create
);

// 6. Xóa người dùng qua query ?id=... (Admin)
userRouter.delete("/", authorize(ROLE.ADMIN), userController.remove);

// 7. Lấy người dùng theo ID (Chính chủ hoặc Admin)
userRouter.get("/:id", userController.getById);

// 8. Cập nhật thông tin người dùng (Chính chủ hoặc Admin)
userRouter.put(
  "/:id",
  checkValidate(updateUserValidation),
  userController.update
);

// 9. Xóa người dùng qua params /:id (Admin)
userRouter.delete("/:id", authorize(ROLE.ADMIN), userController.remove);

export default userRouter;
