// Middleware xác thực req.body bằng Zod schema
export const checkValidate = (schema) => (req, res, next) => {
  // schema.parse sẽ ném ZodError nếu dữ liệu không hợp lệ (handleError sẽ xử lý tập trung)
  req.body = schema.parse(req.body);
  next();
};
