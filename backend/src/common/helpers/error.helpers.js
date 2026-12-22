// Lớp cha cho tất cả các loại lỗi
export class AppException extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Lỗi 400: Dữ liệu gửi lên không hợp lệ
export class BadRequestException extends AppException {
  constructor(message = "Dữ liệu không hợp lệ") {
    super(message, 400);
  }
}

// Lỗi 401: Chưa đăng nhập hoặc Token sai/hết hạn
export class UnauthorizedException extends AppException {
  constructor(message = "Bạn chưa đăng nhập hoặc token không hợp lệ") {
    super(message, 401);
  }
}

// Lỗi 403: Không có quyền (Ví dụ: User thường đòi xóa phòng của Admin)
export class ForbiddenException extends AppException {
  constructor(message = "Bạn không có quyền thực hiện thao tác này") {
    super(message, 403);
  }
}

// Lỗi 404: Không tìm thấy dữ liệu (Phòng không tồn tại, User không tồn tại)
export class NotFoundException extends AppException {
  constructor(message = "Không tìm thấy dữ liệu") {
    super(message, 404);
  }
}

// Lỗi 409: Dữ liệu bị xung đột (Ví dụ: Phòng đã có người đặt trong ngày đó)
export class ConflictException extends AppException {
  constructor(message = "Dữ liệu bị xung đột") {
    super(message, 409);
  }
}