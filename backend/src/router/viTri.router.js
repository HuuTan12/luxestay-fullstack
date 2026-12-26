import express from "express";
import { ROLE } from "../common/constants/app.constants.js";
import { authorize, protect } from "../common/middleware/auth.middleware.js";
import { checkValidate } from "../common/middleware/validate.middleware.js";
import { uploadDiskStorage } from "../common/multer/local.multer.js";
import { viTriController } from "../controller/viTri.controller.js";
import { viTriValidation } from "../validations/viTri.validation.js";
import { cachePublic } from "../common/helpers/cache.helper.js";

const viTriRouter = express.Router();

// 1. Lấy tất cả vị trí (Public)
viTriRouter.get("/",cachePublic(300), viTriController.findAll);

// 2. Phân trang tìm kiếm (Đặt TRƯỚC /:id)
viTriRouter.get("/phan-trang-tim-kiem",cachePublic(60), viTriController.getPage);

// 3. Upload hình vị trí (Hỗ trợ key formFile của CyberSoft)
viTriRouter.post(
  "/upload-hinh-vitri",
  protect,
  authorize(ROLE.ADMIN),
  uploadDiskStorage.single("formFile"),
  viTriController.uploadImage,
);

// 4. Lấy vị trí theo ID
viTriRouter.get("/:id", cachePublic(120), viTriController.findById);

// 5. Thêm vị trí mới (POST /)
viTriRouter.post(
  "/",
  protect,
  authorize(ROLE.ADMIN),
  checkValidate(viTriValidation),
  viTriController.create,
);

// 6. Cập nhật vị trí
viTriRouter.put(
  "/:id",
  protect,
  authorize(ROLE.ADMIN),
  checkValidate(viTriValidation),
  viTriController.update,
);

// 7. Xóa vị trí
viTriRouter.delete(
  "/:id",
  protect,
  authorize(ROLE.ADMIN),
  viTriController.remove,
);

export default viTriRouter;
