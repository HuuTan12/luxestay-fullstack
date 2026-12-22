import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import {
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  CLOUDINARY_CLOUD_NAME,
} from "../constants/app.constants.js";

const isCloudinaryConfigured = Boolean(
  CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
}

/**
 * Đẩy file Multer vừa nhận lên Cloudinary (nếu đã cấu hình .env),
 * tự nén tối ưu dung lượng & xóa file tạm trên server.
 * Nếu chưa cấu hình Cloudinary -> giữ nguyên đường dẫn local.
 */
export async function resolveUploadedImageUrl(file, folder = "luxestay") {
  if (!file) return null;

  if (!isCloudinaryConfigured) {
    return `/${file.path.replace(/\\/g, "/")}`;
  }

  try {
       const uploaded = await cloudinary.uploader.upload(file.path, {
      folder,
      asset_folder: folder,
      resource_type: "image",
      transformation: [
        { width: 1200, crop: "limit", quality: "auto", fetch_format: "auto" },
      ],
    });
    // Dọn file tạm trên ổ đĩa local sau khi đã lên Cloud thành công
    await fs.unlink(file.path).catch(() => {});
    return uploaded.secure_url;
  } catch (err) {
    console.error("⚠️ Upload Cloudinary thất bại, dùng ảnh local:", err.message);
    return `/${file.path.replace(/\\/g, "/")}`;
  }
}