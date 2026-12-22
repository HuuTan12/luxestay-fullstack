import bcrypt from "bcryptjs";
import prisma from "../src/common/prisma/connect.prisma.js";
import redis from "../src/common/redis/connect.redis.js";

const defaultPass = "123456"

// 1. Danh sách người dùng (Admin & User)
const users = [
  { name: "Admin System", email: "admin@gmail.com", role: "ADMIN", phone: "0900000001", birthday: "01/01/1995", gender: true },
  { name: "Nguyễn Văn A", email: "user@gmail.com", role: "USER", phone: "0900000002", birthday: "15/05/2000", gender: true },
  { name: "Trần Thị Bình", email: "binh@gmail.com", role: "USER", phone: "0900000003", birthday: "20/08/1998", gender: false },
  { name: "Lê Minh Cường", email: "cuong@gmail.com", role: "USER", phone: "0900000004", birthday: "10/12/1997", gender: true },
  { name: "Phạm Thu Dung", email: "dung@gmail.com", role: "USER", phone: "0900000005", birthday: "03/03/2001", gender: false },
  { name: "Hoàng Gia Huy", email: "huy@gmail.com", role: "USER", phone: "0900000006", birthday: "25/07/1999", gender: true },
];
// 2. Danh sách 10 Vị trí du lịch nổi tiếng ở Việt Nam
const viTriList = [
  { tenViTri: "Quận 1", tinhThanh: "Hồ Chí Minh", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800" },
  { tenViTri: "Hoàn Kiếm", tinhThanh: "Hà Nội", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800" },
  { tenViTri: "Sơn Trà", tinhThanh: "Đà Nẵng", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800" },
  { tenViTri: "Phường 1", tinhThanh: "Đà Lạt", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800" },
  { tenViTri: "Dương Đông", tinhThanh: "Phú Quốc", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800" },
  { tenViTri: "Lộc Thọ", tinhThanh: "Nha Trang", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800" },
  { tenViTri: "Minh An", tinhThanh: "Hội An", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800" },
  { tenViTri: "Bãi Cháy", tinhThanh: "Hạ Long", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1528127269322-539801943592?w=800" },
  { tenViTri: "Trung tâm Sa Pa", tinhThanh: "Sa Pa", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800" },
  { tenViTri: "Bãi Sau", tinhThanh: "Vũng Tàu", quocGia: "Việt Nam", hinhAnh: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800" },
];
// 3. Danh sách 20 căn phòng cao cấp trải đều 8 thành phố du lịch
const phongList = [
  { tenPhong: "Căn hộ Studio view Bitexco", viTriIndex: 0, khach: 2, phongNgu: 1, giuong: 1, phongTam: 1, giaTien: 45, moTa: "Căn hộ hiện đại ngay trung tâm Quận 1, gần phố đi bộ Nguyễn Huệ.", hinhAnh: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, mayGiat: true },
  { tenPhong: "Penthouse Sài Gòn có hồ bơi", viTriIndex: 0, khach: 6, phongNgu: 3, giuong: 3, phongTam: 2, giaTien: 180, moTa: "Penthouse sang trọng với hồ bơi riêng trên sân thượng.", hinhAnh: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, mayGiat: true, hoBoi: true, doXe: true },
  { tenPhong: "Homestay phố cổ Hà Nội", viTriIndex: 1, khach: 3, phongNgu: 1, giuong: 2, phongTam: 1, giaTien: 30, moTa: "Phòng ấm cúng giữa lòng phố cổ, cách Hồ Gươm 5 phút đi bộ.", hinhAnh: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800", wifi: true, dieuHoa: true, banLa: true },
  { tenPhong: "Căn hộ view hồ Hoàn Kiếm", viTriIndex: 1, khach: 4, phongNgu: 2, giuong: 2, phongTam: 1, giaTien: 70, moTa: "Ban công nhìn thẳng ra hồ Hoàn Kiếm.", hinhAnh: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true },
  { tenPhong: "Villa biển Mỹ Khê", viTriIndex: 2, khach: 8, phongNgu: 4, giuong: 4, phongTam: 3, giaTien: 250, moTa: "Villa sát biển Mỹ Khê, có hồ bơi và khu BBQ.", hinhAnh: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, mayGiat: true, hoBoi: true, doXe: true },
  { tenPhong: "Nhà gỗ thông Đà Lạt", viTriIndex: 3, khach: 4, phongNgu: 2, giuong: 2, phongTam: 1, giaTien: 55, moTa: "Nhà gỗ giữa đồi thông, có lò sưởi.", hinhAnh: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800", wifi: true, bep: true, doXe: true },
  { tenPhong: "Bungalow sát biển Phú Quốc", viTriIndex: 4, khach: 2, phongNgu: 1, giuong: 1, phongTam: 1, giaTien: 90, moTa: "Bungalow riêng tư, bước ra là biển.", hinhAnh: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800", wifi: true, dieuHoa: true, tivi: true, hoBoi: true },
  { tenPhong: "Căn hộ biển Trần Phú", viTriIndex: 5, khach: 4, phongNgu: 2, giuong: 2, phongTam: 2, giaTien: 65, moTa: "Căn hộ tầng cao view vịnh Nha Trang.", hinhAnh: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, mayGiat: true, hoBoi: true },
  { tenPhong: "Nhà cổ Hội An", viTriIndex: 6, khach: 3, phongNgu: 1, giuong: 2, phongTam: 1, giaTien: 40, moTa: "Nhà cổ được phục dựng, gần chùa Cầu.", hinhAnh: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800", wifi: true, dieuHoa: true, banLa: true, banUi: true },
  { tenPhong: "Căn hộ view vịnh Hạ Long", viTriIndex: 7, khach: 5, phongNgu: 2, giuong: 3, phongTam: 2, giaTien: 75, moTa: "Ngắm trọn vịnh Hạ Long từ phòng khách.", hinhAnh: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, doXe: true },
  { tenPhong: "Skyline Loft Landmark 81", viTriIndex: 0, khach: 4, phongNgu: 2, giuong: 2, phongTam: 2, giaTien: 120, moTa: "Căn hộ cao cấp view sông Sài Gòn, lý tưởng cho công tác và nghỉ dưỡng.", hinhAnh: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, mayGiat: true, hoBoi: true, doXe: true },
  { tenPhong: "Boutique Villa Hồ Tây Yên Bình", viTriIndex: 1, khach: 6, phongNgu: 3, giuong: 3, phongTam: 3, giaTien: 145, moTa: "Biệt thự sân vườn ven Hồ Tây, không gian yên tĩnh và bếp riêng sang trọng.", hinhAnh: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, mayGiat: true, doXe: true },
  { tenPhong: "Oceanfront Suite Cầu Rồng", viTriIndex: 2, khach: 4, phongNgu: 2, giuong: 2, phongTam: 2, giaTien: 95, moTa: "Suite hướng sông Hàn & biển Mỹ Khê, ngắm pháo hoa ngay tại ban công.", hinhAnh: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, hoBoi: true },
  { tenPhong: "Eco Retreat Săn Mây Sơn Trà", viTriIndex: 2, khach: 2, phongNgu: 1, giuong: 1, phongTam: 1, giaTien: 55, moTa: "Không gian xanh tách biệt trên bán đảo Sơn Trà, thích hợp cho cặp đôi.", hinhAnh: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800", wifi: true, dieuHoa: true, doXe: true, banLa: true },
  { tenPhong: "Biệt thự Thung Lũng Hoa Đà Lạt", viTriIndex: 3, khach: 8, phongNgu: 4, giuong: 4, phongTam: 3, giaTien: 165, moTa: "Biệt thự kính đón nắng mai, sân BBQ ngoài trời và chỗ đậu xe rộng rãi.", hinhAnh: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800", wifi: true, tivi: true, bep: true, mayGiat: true, doXe: true },
  { tenPhong: "Studio Cửa Kính Rừng Thông", viTriIndex: 3, khach: 2, phongNgu: 1, giuong: 1, phongTam: 1, giaTien: 48, moTa: "Studio ấm áp tối giản phù hợp cho cặp đôi hoặc làm việc từ xa (Workation).", hinhAnh: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800", wifi: true, bep: true, mayGiat: true, banLa: true },
  { tenPhong: "Sunset Pool Villa Bãi Trường Phú Quốc", viTriIndex: 4, khach: 8, phongNgu: 4, giuong: 4, phongTam: 4, giaTien: 290, moTa: "Biệt thự hồ bơi vô cực sát biển, ngắm trọn hoàng hôn Đảo Ngọc mỗi chiều.", hinhAnh: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, mayGiat: true, hoBoi: true, doXe: true },
  { tenPhong: "Lagoon Villa Cam Ranh Nha Trang", viTriIndex: 5, khach: 6, phongNgu: 3, giuong: 3, phongTam: 3, giaTien: 195, moTa: "Villa nghỉ dưỡng cao cấp có hồ bơi riêng, bồn tắm ngoài trời và xe đưa đón.", hinhAnh: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, hoBoi: true, doXe: true },
  { tenPhong: "Lantern Riverside Villa Hội An", viTriIndex: 6, khach: 5, phongNgu: 2, giuong: 3, phongTam: 2, giaTien: 115, moTa: "Villa bên sông Thu Bồn rực rỡ đèn lồng, miễn phí xe đạp dạo phố cổ.", hinhAnh: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, mayGiat: true, hoBoi: true },
  { tenPhong: "Emerald Bay Suite Vịnh Hạ Long", viTriIndex: 7, khach: 4, phongNgu: 2, giuong: 2, phongTam: 2, giaTien: 140, moTa: "Căn hộ du thuyền mặt đất với bể bơi bốn mùa và tầm nhìn toàn cảnh Vịnh.", hinhAnh: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, hoBoi: true, doXe: true },
  { tenPhong: "Cloud Mist Cabin Sa Pa View Núi", viTriIndex: 8, khach: 4, phongNgu: 2, giuong: 2, phongTam: 2, giaTien: 95, moTa: "Cabin gỗ thông ấm cúng giữa biển mây Fansipan, có lò sưởi và ban công ngắm thung lũng Mường Hoa.", hinhAnh: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, hoBoi: false, doXe: true },
  { tenPhong: "Ocean Breeze Villa Bãi Sau Vũng Tàu", viTriIndex: 9, khach: 8, phongNgu: 4, giuong: 4, phongTam: 4, giaTien: 195, moTa: "Biệt thự hồ bơi riêng cách biển 3 phút đi bộ, sân BBQ rộng rãi cho gia đình và nhóm bạn.", hinhAnh: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, hoBoi: true, doXe: true },
  { tenPhong: "Indochine Heritage Suite Phố Cổ Hà Nội", viTriIndex: 1, khach: 2, phongNgu: 1, giuong: 1, phongTam: 1, giaTien: 78, moTa: "Căn hộ phong cách Đông Dương tinh tế cách Hồ Gươm 300m, ban công nhìn phố rợp bóng cây.", hinhAnh: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, hoBoi: false, doXe: false },
  { tenPhong: "Lantern Riverside Villa Phố Cổ Hội An", viTriIndex: 6, khach: 4, phongNgu: 2, giuong: 2, phongTam: 2, giaTien: 112, moTa: "Villa mái ngói cổ điển bên sông Hoài, sân vườn yên tĩnh và hồ bơi riêng thoáng đãng.", hinhAnh: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, hoBoi: true, doXe: true },
  { tenPhong: "Sunset Horizon Residence Dương Đông Phú Quốc", viTriIndex: 4, khach: 4, phongNgu: 2, giuong: 2, phongTam: 2, giaTien: 135, moTa: "Căn hộ mặt biển ngắm hoàng hôn Đảo Ngọc, phòng khách kính tràn và bếp chuẩn resort.", hinhAnh: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800", wifi: true, dieuHoa: true, tivi: true, bep: true, hoBoi: true, doXe: true },
];

const seedUsers = async () => {
    const password = await bcrypt.hash(defaultPass,10);

    for(const user of users) {
        await prisma.nguoiDung.upsert({
            where: {
                email:user.email
            },
            update: {
                role:user.role
            },
            create: {
                ...user,
                password
            }
        })
    }
}

const seedViTri = async () => {
  const existingRows = await prisma.viTri.findMany({
    select: { id: true, tenViTri: true, tinhThanh: true, hinhAnh: true },
  });
  const byKey = new Map(
    existingRows.map((v) => [`${v.tenViTri}::${v.tinhThanh}`, v])
  );

  const missingLocations = [];
  let updatedCount = 0;

  for (const loc of viTriList) {
    const existing = byKey.get(`${loc.tenViTri}::${loc.tinhThanh}`);
    if (!existing) {
      missingLocations.push(loc);
    } else if (existing.hinhAnh !== loc.hinhAnh) {
      await prisma.viTri.update({
        where: { id: existing.id },
        data: { hinhAnh: loc.hinhAnh },
      });
      updatedCount++;
    }
  }

  if (missingLocations.length > 0) {
    await prisma.viTri.createMany({ data: missingLocations });
    console.log(`✅ Đã thêm ${missingLocations.length} vị trí mới vào MySQL!`);
  }
  if (updatedCount > 0) {
    console.log(`✅ Đã cập nhật ảnh cho ${updatedCount} vị trí trong MySQL!`);
  }
};
const seedPhong = async () => {
  const existingNames = new Set(
    (await prisma.phong.findMany({ select: { tenPhong: true } })).map(
      (p) => p.tenPhong
    )
  );
  const viTriRows = await prisma.viTri.findMany({
    orderBy: { id: "asc" },
    select: { id: true, tenViTri: true, tinhThanh: true },
  });
  const viTriIdByKey = new Map(
    viTriRows.map((v) => [`${v.tenViTri}::${v.tinhThanh}`, v.id])
  );

  const missingRooms = phongList
    .filter((p) => !existingNames.has(p.tenPhong))
    .map(({ viTriIndex, ...phong }) => {
      const targetLoc = viTriList[viTriIndex];
      const matchedId = targetLoc
        ? viTriIdByKey.get(`${targetLoc.tenViTri}::${targetLoc.tinhThanh}`)
        : null;
      return {
        ...phong,
        maViTri: matchedId ?? viTriRows[viTriIndex]?.id ?? null,
      };
    });

  if (missingRooms.length > 0) {
    await prisma.phong.createMany({ data: missingRooms });
    console.log(`✅ Đã thêm ${missingRooms.length} phòng mới vào MySQL!`);
  }
};
const seedDatPhongAndBinhLuan = async () => {
  const allUsers = await prisma.nguoiDung.findMany({ select: { id: true } });
  const allRooms = await prisma.phong.findMany({ select: { id: true } });
  if (allUsers.length === 0 || allRooms.length === 0) return;
  if ((await prisma.datPhong.count()) === 0) {
    const futureDate1 = new Date();
    futureDate1.setDate(futureDate1.getDate() + 5);
    const futureDate2 = new Date();
    futureDate2.setDate(futureDate2.getDate() + 10);
    await prisma.datPhong.createMany({
      data: [
        { maPhong: allRooms[0].id, maNguoiDung: allUsers[1].id, ngayDen: futureDate1, ngayDi: futureDate2, soLuongKhach: 2 },
        { maPhong: allRooms[1].id, maNguoiDung: allUsers[2].id, ngayDen: futureDate1, ngayDi: futureDate2, soLuongKhach: 4 },
      ],
    });
  }
  if ((await prisma.binhLuan.count()) === 0) {
    await prisma.binhLuan.createMany({
      data: [
        { maPhong: allRooms[0].id, maNguoiBinhLuan: allUsers[1].id, noiDung: "Phòng rất đẹp, view Bitexco xịn xò!", saoBinhLuan: 5 },
        { maPhong: allRooms[0].id, maNguoiBinhLuan: allUsers[2].id, noiDung: "Chủ nhà nhiệt tình, gần trung tâm tiện đi lại.", saoBinhLuan: 4 },
        { maPhong: allRooms[1].id, maNguoiBinhLuan: allUsers[3].id, noiDung: "Penthouse hồ bơi quá đỉnh, đáng tiền!", saoBinhLuan: 5 },
      ],
    });
  }
};
const main = async () => {
  console.log("🌱 Đang nạp dữ liệu mẫu vào MySQL...");
  await seedUsers();
  await seedViTri();
  await seedPhong();
  await seedDatPhongAndBinhLuan();
  // Xóa cache Redis cũ (nếu đang bật) để web nhận ngay danh sách phòng mới
  await Promise.race([
    redis.del("phong:list", "vi_tri_list").catch(() => {}),
    new Promise((r) => setTimeout(r, 1000)),
  ]);
  console.log("🎉 Seed dữ liệu mẫu hoàn tất 100%!");
};
main()
  .catch((err) => {
    console.error("Lỗi seed dữ liệu:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    redis.disconnect();
  });
