import { responseSuccess } from "../common/helpers/respone.helpers.js";
import { viTriService } from "../service/viTri.service.js";
import { resolveUploadedImageUrl } from "../common/cloudinary/cloudinary.service.js";


export const viTriController = {
  // 1. Lấy tất cả vị trí (sử dụng Redis Cache-Aside)
  async findAll(req, res) {
    const result = await viTriService.findAll();
    const response = responseSuccess(
      result,
      "Lấy danh sách vị trí thành công",
      200,
    );
    return res.status(response.statusCode).json(response);
  },

  // 2. Phân trang tìm kiếm vị trí
  async getPage(req, res) {
    const result = await viTriService.getPage(req.query);
    const response = responseSuccess(
      result,
      "Phân trang tìm kiếm vị trí thành công",
      200,
    );
    return res.status(response.statusCode).json(response);
  },

  // 3. Lấy vị trí theo ID
  async findById(req, res) {
    const { id } = req.params;
    const result = await viTriService.findById(id);
    const response = responseSuccess(
      result,
      "Lấy thông tin vị trí thành công",
      200,
    );
    return res.status(response.statusCode).json(response);
  },

  // 4. Thêm vị trí mới
  async create(req, res) {
    const result = await viTriService.create(req.body);
    const response = responseSuccess(result, "Thêm vị trí thành công", 201);
    return res.status(response.statusCode).json(response);
  },

  // 5. Cập nhật vị trí
  async update(req, res) {
    const { id } = req.params;
    const result = await viTriService.update(id, req.body);
    const response = responseSuccess(result, "Cập nhật vị trí thành công", 200);
    return res.status(response.statusCode).json(response);
  },

  // 6. Xóa vị trí
  async remove(req, res) {
    const { id } = req.params;
    const result = await viTriService.remove(id);
    const response = responseSuccess(result, "Xóa vị trí thành công", 200);
    return res.status(response.statusCode).json(response);
  },

  // 7. Upload hình ảnh vị trí
  async uploadImage(req, res) {
    const id = req.query.maViTri || req.params.id;
    const filePath = await resolveUploadedImageUrl(req.file, "luxestay/locations");
    const result = await viTriService.uploadImage(id, filePath);
    const response = responseSuccess(
      result,
      "Upload hình vị trí thành công",
      200,
    );
    return res.status(response.statusCode).json(response);
  },
};
