import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../server.js";
import { voucherService } from "../src/service/voucher.service.js";

describe("🛡️ KIỂM THỬ NGHIỆP VỤ DOANH NGHIỆP LUXESTAY", () => {
  it("TC1: GET /api/health phải trả về 200 và MySQL + Redis đang hoạt động", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.services.mysql).toBe("up");
    expect(res.body.services.redis).toBe("up");
  });

  it("TC2: Đăng ký OTP phải chặn email sai đuôi miền (.vom) với 400", async () => {
    const res = await request(app).post("/api/auth/send-register-otp").send({
      name: "Test User",
      email: "khachhang@gmail.vom",
      password: "Password123!",
      phone: "0901234567",
      birthday: "2000-01-01",
    });
    expect(res.statusCode).toBe(400);
  });

  it("TC3: Tìm phòng trống phải chặn ngày trả <= ngày nhận (400) và cho qua ngày hợp lệ (200)", async () => {
    const badRes = await request(app)
      .get("/api/phong-thue/tim-phong-trong")
      .query({ ngayDen: "2026-12-25", ngayDi: "2026-12-20" });
    expect(badRes.statusCode).toBe(400);

    const okRes = await request(app)
      .get("/api/phong-thue/tim-phong-trong")
      .query({ ngayDen: "2027-01-10", ngayDi: "2027-01-12" });
    expect(okRes.statusCode).toBe(200);
    expect(Array.isArray(okRes.body.content)).toBe(true);
  });

  it("TC4: GET /api/voucher phải trả về danh sách mã khuyến mãi đang hoạt động", async () => {
    const res = await request(app).get("/api/voucher");
    expect(res.statusCode).toBe(200);
    expect(res.body.content.length).toBeGreaterThanOrEqual(1);
  });

  it("TC5: POST /api/voucher/kiem-tra tính đúng giảm giá LUXE20 & chặn đơn chưa đủ tối thiểu", async () => {
    const okRes = await request(app)
      .post("/api/voucher/kiem-tra")
      .send({ code: "LUXE20", tongTienGoc: 200 });
    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.content.tienGiam).toBe(40);
    expect(okRes.body.content.tongTienSauGiam).toBe(160);

    const lowOrderRes = await request(app)
      .post("/api/voucher/kiem-tra")
      .send({ code: "LUXE20", tongTienGoc: 50 });
    expect(lowOrderRes.statusCode).toBe(400);

    const notFoundRes = await request(app)
      .post("/api/voucher/kiem-tra")
      .send({ code: "KHONGTONTAI999", tongTienGoc: 300 });
    expect(notFoundRes.statusCode).toBe(404);
  });

  it("TC6: API lễ tân xác nhận thu tiền phải chặn truy cập chưa đăng nhập (401)", async () => {
    const res = await request(app).patch("/api/dat-phong/1/xac-nhan-thanh-toan");
    expect(res.statusCode).toBe(401);
  });

  it("TC7: Unit Test thuật toán calculateDiscount tuân thủ trần giảm tối đa và không âm tiền", () => {
    // 20% của $1000 = $200 nhưng giamToiDa = $80 -> chỉ được giảm $80
    const capped = voucherService.calculateDiscount(
      { loaiGiam: "PERCENT", giaTri: 20, giamToiDa: 80 },
      1000
    );
    expect(capped).toBe(80);

    // Giảm cố định $50 trên đơn $30 -> tối đa giảm $29 để đơn còn tối thiểu $1
    const floorSafe = voucherService.calculateDiscount(
      { loaiGiam: "FIXED", giaTri: 50, giamToiDa: null },
      30
    );
    expect(floorSafe).toBe(29);
  });
});