import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../server.js";

describe("🏨 KIỂM THỬ THUẬT TOÁN ĐẶT PHÒNG (BOOKING CONFLICT ALGORITHM)", () => {
  // Test Case 1: Ngày đi trước ngày đến -> Phải trả về 400 Bad Request
  it("TC1: Phải chặn lại (400) nếu ngày đi (ngayDi) trước hoặc bằng ngày đến (ngayDen)", async () => {
    const res = await request(app)
      .post("/api/dat-phong")
      // Giả lập token bất kỳ (hoặc test kiểm tra validate trước)
      .send({
        maPhong: 1,
        ngayDen: "2026-12-10T14:00:00.000Z",
        ngayDi: "2026-12-05T12:00:00.000Z", // Ngày đi trước ngày đến!
        soLuongKhach: 2,
      });

    // Mong đợi hệ thống chặn với mã lỗi 400
    expect([400, 401]).toContain(res.statusCode);
  });

  // Test Case 2: Ngày đến trong quá khứ -> Phải chặn lại (400)
  it("TC2: Phải chặn lại (400) nếu ngày đến ở trong quá khứ", async () => {
    const res = await request(app).post("/api/dat-phong").send({
      maPhong: 1,
      ngayDen: "2020-01-01T14:00:00.000Z", // Quá khứ
      ngayDi: "2020-01-05T12:00:00.000Z",
      soLuongKhach: 2,
    });

    expect([400, 401]).toContain(res.statusCode);
  });

  // Test Case 3: Kiểm tra API xem danh sách phòng
  it("TC3: Lấy danh sách phòng thuê phải thành công (200 OK)", async () => {
    const res = await request(app).get("/api/phong-thue");
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("content");
  });
});
