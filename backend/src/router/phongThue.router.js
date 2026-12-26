import express from "express";
import { ROLE } from "../common/constants/app.constants.js";
import { authorize, protect } from "../common/middleware/auth.middleware.js";
import { checkValidate } from "../common/middleware/validate.middleware.js";
import { uploadDiskStorage } from "../common/multer/local.multer.js";
import { phongThueController } from "../controller/phongThue.controller.js";
import { phongValidation } from "../validations/phongThue.validation.js";
import { cachePublic } from "../common/helpers/cache.helper.js";

const phongThueRouter = express.Router();

// 1. Lấy tất cả phòng (Public)
phongThueRouter.get("/",cachePublic(300), phongThueController.getAll);

// 2. Lấy phòng theo vị trí (Đặt trước /:id)
phongThueRouter.get(
  "/lay-phong-theo-vi-tri",
  cachePublic(60),
  phongThueController.getByViTri,
);

// 3. Phân trang tìm kiếm phòng (Đặt trước /:id)
phongThueRouter.get("/phan-trang-tim-kiem", phongThueController.getPaging);

// 4. 🔥 TÌM KIẾM THÔNG MINH BẰNG ELASTICSEARCH (Đặt trước /:id)
phongThueRouter.get("/search-elastic", phongThueController.searchElastic);

// 4b. Tìm phòng trống theo ngày nhận - trả (Public, đặt trước /:id)
phongThueRouter.get("/tim-phong-trong", phongThueController.getAvailable);

// 5. Đồng bộ dữ liệu sang Elasticsearch (Chỉ ADMIN)
phongThueRouter.post(
  "/sync-elastic",
  protect,
  authorize(ROLE.ADMIN),
  phongThueController.syncElastic
);

// 6. Upload hình ảnh phòng (Field name 'formFile' chuẩn CyberSoft)
phongThueRouter.post(
  "/upload-hinh-phong",
  protect,
  authorize(ROLE.ADMIN),
  uploadDiskStorage.single("formFile"),
  phongThueController.uploadImage
);

// 7. Lấy chi tiết phòng theo ID
phongThueRouter.get("/:id", cachePublic(60), phongThueController.getById);

// 8. Thêm phòng mới (Chỉ ADMIN)
phongThueRouter.post(
  "/",
  protect,
  authorize(ROLE.ADMIN),
  checkValidate(phongValidation),
  phongThueController.create
);

// 9. Cập nhật phòng (Chỉ ADMIN)
phongThueRouter.put(
  "/:id",
  protect,
  authorize(ROLE.ADMIN),
  checkValidate(phongValidation),
  phongThueController.update
);

// 10. Xóa phòng (Chỉ ADMIN)
phongThueRouter.delete(
  "/:id",
  protect,
  authorize(ROLE.ADMIN),
  phongThueController.remove
);

export default phongThueRouter;
