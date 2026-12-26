import {
  getOrSetListCache,
  invalidateCache,
} from "../common/helpers/cache.helper.js";
import {
  BadRequestException,
  NotFoundException,
} from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";

const CACHE_TTL = 3600; // Thời gian lưu cache 1 giờ (3600 giây)
const VI_TRI_CACHE_KEY = "vi_tri_list";

export const viTriService = {
  // 1. Lấy tất cả vị trí (Cache-Aside Pattern với Redis fail-open)
  async findAll() {
    return getOrSetListCache(VI_TRI_CACHE_KEY, CACHE_TTL, () =>
      prisma.viTri.findMany({
        orderBy: {
          id: "desc",
        },
      }),
    );
  },

  // 2. Lấy chi tiết vị trí theo ID
  async findById(id) {
    const viTri = await prisma.viTri.findUnique({
      where: {
        id: Number(id),
      },
    });
    if (!viTri) {
      throw new NotFoundException(`Không tìm thấy vị trí với ID: ${id}`);
    }
    return viTri;
  },

  // 3. Tạo vị trí mới
  async create(body) {
    const newViTri = await prisma.viTri.create({
      data: body,
    });
    await invalidateCache(VI_TRI_CACHE_KEY, "phong:list");
    return newViTri;
  },

  // 4. Cập nhật vị trí
  async update(id, body) {
    const checkId = await this.findById(id);
    if (!checkId) {
      throw new NotFoundException(`Không tìm thấy vị trí với ID: ${id}`);
    }
    const updateViTri = await prisma.viTri.update({
      where: {
        id: Number(id),
      },
      data: body,
    });
    await invalidateCache(
      VI_TRI_CACHE_KEY,
      "phong:list",
      `phong:vitri:${Number(id)}`,
    );
    return updateViTri;
  },
  // 6. Xóa vị trí
  async remove(id) {
    await this.findById(id);
    // Kiểm tra xem có phòng nào đang thuộc vị trí này không (Tránh lỗi khóa ngoại)
    const countRooms = await prisma.phong.count({
      where: { maViTri: Number(id) },
    });
    if (countRooms > 0) {
      throw new BadRequestException(
        "Không thể xóa vị trí này vì đang có phòng thuê thuộc về nó",
      );
    }
    await prisma.viTri.delete({
      where: { id: Number(id) },
    });
    await invalidateCache(
      VI_TRI_CACHE_KEY,
      "phong:list",
      `phong:vitri:${Number(id)}`,
    );
    return true;
  },
  // 7. Cập nhật hình ảnh vị trí
  async uploadImage(id, filePath) {
    await this.findById(id);
    const updated = await prisma.viTri.update({
      where: { id: Number(id) },
      data: { hinhAnh: filePath },
    });
    await invalidateCache(
      VI_TRI_CACHE_KEY,
      "phong:list",
      `phong:vitri:${Number(id)}`,
    );
    return updated;
  },

  // 8. Phân trang & tìm kiếm vị trí
  async getPage({ pageIndex = 1, pageSize = 10, keyword = "" }) {
    const page = Math.max(1, Number(pageIndex) || 1);
    const size = Math.max(1, Number(pageSize) || 1);
    const skip = (page - 1) * size;

    const where = keyword
      ? {
          OR: [
            { tenViTri: { contains: keyword } },
            { tinhThanh: { contains: keyword } },
          ],
        }
      : {};

    // Chạy song song 2 truy vấn đếm tổng bản ghi & lấy dữ liệu trang
    const [totalRow, data] = await Promise.all([
      prisma.viTri.count({ where }),
      prisma.viTri.findMany({
        where,
        skip,
        take: size,
        orderBy: { id: "desc" },
      }),
    ]);

    return {
      pageIndex: page,
      pageSize: size,
      totalRow,
      keyword,
      data,
    };
  },
};
