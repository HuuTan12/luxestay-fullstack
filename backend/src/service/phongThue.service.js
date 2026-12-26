import elasticClient from "../common/elasticsearch/connect.elastic.js";
import {
  getOrSetCache,
  getOrSetListCache,
  invalidateCache,
} from "../common/helpers/cache.helper.js";
import {
  BadRequestException,
  NotFoundException,
} from "../common/helpers/error.helpers.js";
import prisma from "../common/prisma/connect.prisma.js";
import {
  ROUTING_KEYS,
  publishEvent,
} from "../common/rabbitmq/connect.rabbitmq.js";

// Hằng số cấu hình Cache Redis & Elasticsearch Index
const PHONG_CACHE_KEY = "phong:list";
const PHONG_CACHE_TTL = 3600; // Lưu cache trong 1 tiếng (3600 giây)
const PHONG_DETAIL_TTL = 1800; // Lưu cache chi tiết phòng 30 phút
const ELASTIC_INDEX = "airbnb_phong"; // Tên index tìm kiếm trong Elasticsearch
const roomDetailKey = (id) => `phong:detail:${Number(id)}`;
const roomLocationKey = (maViTri) => `phong:vitri:${Number(maViTri)}`;

export const phongThueService = {
  // 1. LẤY TẤT CẢ PHÒNG THUÊ (Áp dụng Cache-Aside Pattern với Redis fail-open)
  async getAll() {
    return getOrSetListCache(PHONG_CACHE_KEY, PHONG_CACHE_TTL, () =>
      prisma.phong.findMany({
        include: {
          viTri: true, // JOIN bảng ViTri để lấy kèm tên tỉnh thành, quốc gia
        },
        orderBy: {
          id: "desc", // Sắp xếp phòng mới nhất lên đầu
        },
      }),
    );
  },
  // 2. LẤY CHI TIẾT PHÒNG THEO ID

  async getById(id) {
    return getOrSetCache(roomDetailKey(id), PHONG_DETAIL_TTL, async () => {
      const phong = await prisma.phong.findUnique({
        where: {
          id: Number(id),
        },
        include: {
          viTri: true, // Lấy kèm chi tiết vị trí phòng tọa lạc
        },
      });

      // Nếu không tìm thấy phòng -> trả về lỗi 404 (không lưu cache 404)
      if (!phong) {
        throw new NotFoundException(`Không tìm thấy phòng với ID: ${id}`);
      }

      return phong;
    });
  },

  // =========================================================================
  // 3. LẤY DANH SÁCH PHÒNG THEO MÃ VỊ TRÍ (?maViTri=...)
  // =========================================================================
  async getByViTri(maViTri) {
    return getOrSetListCache(roomLocationKey(maViTri), PHONG_CACHE_TTL, () =>
      prisma.phong.findMany({
        where: {
          maViTri: Number(maViTri),
        },
        include: {
          viTri: true,
        },
        orderBy: {
          id: "desc",
        },
      }),
    );
  },

  // =========================================================================
  // 4. PHÂN TRANG VÀ TÌM KIẾM PHÒNG (Pagination & Search)
  // =========================================================================
  async getPage({ pageIndex = 1, pageSize = 10, keyword = "" } = {}) {
    // Đảm bảo số trang và kích thước trang luôn là số dương >= 1
    const page = Math.max(1, Number(pageIndex) || 1);
    const size = Math.max(1, Number(pageSize) || 10);
    const skip = (page - 1) * size; // Số dòng cần bước qua để đến trang yêu cầu

    // Điều kiện tìm kiếm: Nếu có keyword thì tìm theo tên phòng HOẶC mô tả phòng
    const where = keyword
      ? {
          OR: [
            { tenPhong: { contains: keyword } },
            { moTa: { contains: keyword } },
          ],
        }
      : {};

    // Chạy song song cả 2 câu truy vấn vào MySQL để tăng tốc độ phản hồi gấp đôi
    const [totalRow, data] = await Promise.all([
      prisma.phong.count({ where }), // 1. Đếm tổng số dòng khớp điều kiện
      prisma.phong.findMany({
        where,
        skip, // Bỏ qua skip dòng đầu
        take: size, // Cắt lấy đúng size dòng
        include: {
          viTri: true,
        },
        orderBy: {
          id: "desc",
        },
      }),
    ]);

    // Trả về cấu trúc JSON đúng chuẩn CyberSoft để Frontend vẽ các nút phân trang
    return {
      pageIndex: page,
      pageSize: size,
      totalRow,
      keyword,
      data,
    };
  },

  // =========================================================================
  // 5. THÊM PHÒNG MỚI (Tích hợp MySQL + Xóa Cache Redis + Đồng bộ Elasticsearch)
  // =========================================================================
  async create(body) {
    // Bước 1: Kiểm tra khóa ngoại xem maViTri gửi lên có thật trong bảng ViTri không
    const checkViTri = await prisma.viTri.findUnique({
      where: {
        id: Number(body.maViTri),
      },
    });
    if (!checkViTri) {
      throw new BadRequestException(
        `Vị trí có ID ${body.maViTri} không tồn tại trong hệ thống`,
      );
    }

    // Bước 2: Tạo bản ghi phòng mới trong MySQL
    const newPhong = await prisma.phong.create({
      data: body,
      include: {
        viTri: true,
      },
    });

    // Bước 3: Cache Invalidation an toàn trên Redis
    await invalidateCache(
      PHONG_CACHE_KEY,
      body.maViTri ? roomLocationKey(body.maViTri) : null,
    );

    // Bước 4: Đẩy sự kiện đồng bộ Elasticsearch vào RabbitMQ (nếu tắt RabbitMQ thì fallback trực tiếp)
    const synced = await publishEvent(ROUTING_KEYS.ES_SYNC, {
      action: "UPSERT",
      phongId: newPhong.id,
    });
    if (!synced && elasticClient) {
      try {
        await elasticClient.index({
          index: ELASTIC_INDEX,
          id: String(newPhong.id),
          document: {
            id: newPhong.id,
            tenPhong: newPhong.tenPhong,
            moTa: newPhong.moTa,
            giaTien: newPhong.giaTien,
            tenViTri: checkViTri.tenViTri,
            tinhThanh: checkViTri.tinhThanh,
          },
        });
      } catch (error) {
        console.error("❌ Lỗi khi đồng bộ vào Elasticsearch:", error.message);
      }
    }

    return newPhong;
  },

  // =========================================================================
  // 6. CẬP NHẬT THÔNG TIN PHÒNG
  // =========================================================================
  async update(id, body) {
    // Kiểm tra xem phòng có tồn tại không trước khi sửa
    const existingPhong = await this.getById(id);

    // Nếu người dùng có thay đổi maViTri thì phải kiểm tra vị trí mới có hợp lệ không
    if (body.maViTri) {
      const viTri = await prisma.viTri.findUnique({
        where: { id: Number(body.maViTri) },
      });
      if (!viTri) throw new BadRequestException("Vị trí mới không tồn tại");
    }

    const updatePhong = await prisma.phong.update({
      where: {
        id: Number(id),
      },
      data: body,
      include: {
        viTri: true,
      },
    });

    // Xóa cache Redis cũ (danh sách chung, chi tiết phòng, vị trí cũ/mới)
    await invalidateCache(
      PHONG_CACHE_KEY,
      roomDetailKey(id),
      existingPhong.maViTri ? roomLocationKey(existingPhong.maViTri) : null,
      updatePhong.maViTri ? roomLocationKey(updatePhong.maViTri) : null,
    );

    // Đẩy sự kiện cập nhật Elasticsearch vào RabbitMQ (fallback trực tiếp nếu tắt RabbitMQ)
    const synced = await publishEvent(ROUTING_KEYS.ES_SYNC, {
      action: "UPSERT",
      phongId: updatePhong.id,
    });
    if (!synced && elasticClient) {
      try {
        await elasticClient.update({
          index: ELASTIC_INDEX,
          id: String(id),
          doc: {
            tenPhong: updatePhong.tenPhong,
            moTa: updatePhong.moTa,
            giaTien: updatePhong.giaTien,
          },
        });
      } catch (err) {
        console.error("Lỗi update Elasticsearch:", err.message);
      }
    }

    return updatePhong;
  },

  // =========================================================================
  // 7. XÓA PHÒNG (Có kiểm tra ràng buộc nghiệp vụ với lịch đặt phòng)
  // =========================================================================
  async remove(id) {
    const existingPhong = await this.getById(id);

    // Nghiệp vụ bảo vệ: Kiểm tra xem phòng này có khách nào đang đặt không
    const countBooking = await prisma.datPhong.count({
      where: { maPhong: Number(id) },
    });
    if (countBooking > 0) {
      throw new BadRequestException(
        "Không thể xóa phòng này vì đang có khách đặt phòng",
      );
    }

    // Xóa trong MySQL
    await prisma.phong.delete({
      where: { id: Number(id) },
    });

    // Xóa cache Redis
    await invalidateCache(
      PHONG_CACHE_KEY,
      roomDetailKey(id),
      existingPhong.maViTri ? roomLocationKey(existingPhong.maViTri) : null,
    );

    // Đẩy sự kiện xóa khỏi Elasticsearch vào RabbitMQ (fallback trực tiếp nếu tắt RabbitMQ)
    const synced = await publishEvent(ROUTING_KEYS.ES_SYNC, {
      action: "DELETE",
      phongId: Number(id),
    });
    if (!synced && elasticClient) {
      try {
        await elasticClient.delete({
          index: ELASTIC_INDEX,
          id: String(id),
        });
      } catch (err) {}
    }

    return true;
  },

  // =========================================================================
  // 8. CẬP NHẬT ẢNH CHO PHÒNG THUÊ
  // =========================================================================
  async uploadImage(id, filePath) {
    const existingPhong = await this.getById(id);

    const updated = await prisma.phong.update({
      where: { id: Number(id) },
      data: { hinhAnh: filePath },
    });

    // Xóa cache Redis để hiển thị ảnh mới
    await invalidateCache(
      PHONG_CACHE_KEY,
      roomDetailKey(id),
      existingPhong.maViTri ? roomLocationKey(existingPhong.maViTri) : null,
    );
    return updated;
  },

  // =========================================================================
  // 9. 🔥 TÌM KIẾM THÔNG MINH BẰNG ELASTICSEARCH (Fuzzy Search - Sai chính tả vẫn ra)
  // =========================================================================
  async searchElastic(keyword) {
    // Nếu không truyền keyword thì trả về danh sách tất cả phòng bình thường
    if (!keyword) return this.getAll();
    if (!elasticClient) {
  const result = await this.getPage({ keyword, pageSize: 20 });
  return result.data;
}

    try {
      const response = await elasticClient.search({
        index: ELASTIC_INDEX,
        query: {
          multi_match: {
            query: keyword,
            // tenPhong^3: Trọng số ưu tiên gấp 3 lần nếu từ khóa nằm trong tên phòng
            fields: ["tenPhong^3", "moTa", "tenViTri^2", "tinhThanh^2"],
            fuzziness: "AUTO", // Thuật toán tự động sửa lỗi khi khách gõ sai chính tả
          },
        },
      });

      // Bóc tách mảng ID trúng khớp theo thứ tự điểm cao -> thấp của Elasticsearch
      const ids = response.hits.hits.map((hit) => hit._source.id);
      if (ids.length === 0) return [];

      // Lấy đầy đủ thông tin phòng (hinhAnh, khach, viTri...) từ MySQL
      const listPhong = await prisma.phong.findMany({
        where: { id: { in: ids } },
        include: { viTri: true },
      });

      // Sắp xếp lại đúng thứ tự liên quan mà Elasticsearch đã chấm điểm
      return ids
        .map((id) => listPhong.find((p) => p.id === id))
        .filter(Boolean);
    } catch (err) {
      console.warn(
        "Elasticsearch chưa có index, tự động fallback về MySQL:",
        err.message,
      );
      // Fallback an toàn: Nếu Elasticsearch gặp sự cố, tự động chuyển sang tìm bằng MySQL
      const result = await this.getPage({ keyword, pageSize: 20 });
      return result.data;
    }
  },

  // =========================================================================
  // 10. HÀM ĐỒNG BỘ TOÀN BỘ PHÒNG TỪ MYSQL SANG ELASTICSEARCH
  // =========================================================================
  async syncAllToElastic() {
    if (!elasticClient) {
  throw new BadRequestException("Elasticsearch chưa được cấu hình");
}
    const listPhong = await prisma.phong.findMany({
      include: { viTri: true },
    });

    // Lặp qua từng phòng và nạp vào Elasticsearch index
    for (const phong of listPhong) {
      await elasticClient.index({
        index: ELASTIC_INDEX,
        id: String(phong.id),
        document: {
          id: phong.id,
          tenPhong: phong.tenPhong,
          moTa: phong.moTa,
          giaTien: phong.giaTien,
          tenViTri: phong.viTri?.tenViTri,
          tinhThanh: phong.viTri?.tinhThanh,
        },
      });
    }

    return { totalSynced: listPhong.length };
  },

  // =========================================================================
  // 11. TÌM PHÒNG TRỐNG THEO NGÀY NHẬN - TRẢ, VỊ TRÍ & SỐ KHÁCH
  // =========================================================================
  async getAvailableRooms({ ngayDen, ngayDi, maViTri, minGuests } = {}) {
    let checkIn = null;
    let checkOut = null;

    if (ngayDen || ngayDi) {
      if (!ngayDen || !ngayDi) {
        throw new BadRequestException(
          "Vui lòng chọn đầy đủ cả ngày nhận phòng và ngày trả phòng",
        );
      }
      checkIn = new Date(ngayDen);
      checkOut = new Date(ngayDi);
      if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
        throw new BadRequestException("Định dạng ngày không hợp lệ");
      }
      if (checkIn >= checkOut) {
        throw new BadRequestException(
          "Ngày trả phòng phải sau ngày nhận phòng",
        );
      }
    }

    const where = {
      ...(maViTri ? { maViTri: Number(maViTri) } : {}),
      ...(minGuests ? { khach: { gte: Number(minGuests) } } : {}),
      ...(checkIn && checkOut
        ? {
            datPhong: {
              none: {
                trangThai: { not: "CANCELLED" },
                AND: [
                  { ngayDen: { lt: checkOut } },
                  { ngayDi: { gt: checkIn } },
                ],
              },
            },
          }
        : {}),
    };

    return prisma.phong.findMany({
      where,
      include: { viTri: true },
      orderBy: { id: "desc" },
    });
  },
};
