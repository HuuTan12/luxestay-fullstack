import fs from "fs";
import multer from "multer";
import path from "path";

// 1. Tự động tạo thư mục nếu chưa tồn tại
const UPLOAD_DIR = "public/images";
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    // Lấy định dạng file (.png, .jpg...)
    const fileExt = path.extname(file.originalname);

    // Tạo chuỗi ngẫu nhiên chống trùng
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, "local-" + uniqueSuffix + fileExt);
  },
});

// 2. Bộ lọc chỉ nhận file hình ảnh
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Chỉ chấp nhận file hình ảnh (jpg, png, webp...)"), false);
  }
};

// 3. Export kèm giới hạn 5MB
export const uploadDiskStorage = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});
