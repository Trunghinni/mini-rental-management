import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { requireAuth } from "../src/middleware/requireAuth";
import { requireRole } from "../src/middleware/requireRole";
import { errorHandler } from "../src/middleware/errorHandler";
import { signToken } from "../src/lib/jwt";

describe("Middleware Unit Tests", () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;
  let statusMock: jest.Mock;
  let jsonMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    mockRes = {
      status: statusMock,
      json: jsonMock,
    };
    mockNext = jest.fn();
    mockReq = {
      headers: {},
    };
  });

  describe("requireAuth", () => {
    test("TC-AUTH1: Không có Authorization header -> 401 Chưa đăng nhập", () => {
      mockReq.headers = {};
      requireAuth(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({ message: "Chưa đăng nhập" });
      expect(mockNext).not.toHaveBeenCalled();
    });

    test("TC-AUTH2: Authorization header không bắt đầu bằng Bearer -> 401", () => {
      mockReq.headers = { authorization: "Basic 12345" };
      requireAuth(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({ message: "Chưa đăng nhập" });
      expect(mockNext).not.toHaveBeenCalled();
    });

    test("TC-AUTH3: Token sai / hết hạn -> 401 Token không hợp lệ", () => {
      mockReq.headers = { authorization: "Bearer invalid-token" };
      requireAuth(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        message: "Token không hợp lệ hoặc đã hết hạn",
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    test("TC-AUTH4: Token hợp lệ -> gán req.user và gọi next()", () => {
      const token = signToken({ userId: "u123", role: "OWNER" });
      mockReq.headers = { authorization: `Bearer ${token}` };

      requireAuth(mockReq as Request, mockRes as Response, mockNext);

      expect(mockReq.user).toBeDefined();
      expect(mockReq.user?.userId).toBe("u123");
      expect(mockReq.user?.role).toBe("OWNER");
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe("requireRole", () => {
    test("TC-ROLE1: Chưa có req.user -> 403 Không có quyền", () => {
      mockReq.user = undefined;
      const middleware = requireRole("OWNER");
      middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({ message: "Không có quyền truy cập" });
      expect(mockNext).not.toHaveBeenCalled();
    });

    test("TC-ROLE2: Role không khớp -> 403", () => {
      mockReq.user = { userId: "t1", role: "TENANT" };
      const middleware = requireRole("OWNER", "STAFF");
      middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({ message: "Không có quyền truy cập" });
      expect(mockNext).not.toHaveBeenCalled();
    });

    test("TC-ROLE3: Role khớp -> gọi next()", () => {
      mockReq.user = { userId: "o1", role: "OWNER" };
      const middleware = requireRole("OWNER", "STAFF");
      middleware(mockReq as Request, mockRes as Response, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });
  });

  describe("errorHandler", () => {
    test("TC-ERR1: Bắt ZodError và trả về HTTP 400 cùng chi tiết lỗi", () => {
      const testSchema = z.object({
        email: z.string().email("Email không đúng định dạng"),
      });

      let zodErr: any;
      try {
        testSchema.parse({ email: "invalid-email" });
      } catch (err) {
        zodErr = err;
      }

      errorHandler(zodErr, mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Email không đúng định dạng",
          errors: expect.any(Array),
        }),
      );
    });

    test("TC-ERR2: Bắt Prisma Unique constraint (P2002) và trả về HTTP 409", () => {
      const prismaErr = {
        code: "P2002",
        meta: { target: ["phone"] },
      };

      errorHandler(prismaErr, mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(409);
      expect(jsonMock).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining("phone"),
        }),
      );
    });

    test("TC-ERR3: Bắt Prisma Not Found (P2025) và trả về HTTP 404", () => {
      const prismaErr = {
        code: "P2025",
      };

      errorHandler(prismaErr, mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        message: "Không tìm thấy bản ghi được yêu cầu.",
      });
    });

    test("TC-ERR4: Bắt Prisma Foreign Key constraint (P2003) và trả về HTTP 409", () => {
      const prismaErr = {
        code: "P2003",
      };

      errorHandler(prismaErr, mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(409);
      expect(jsonMock).toHaveBeenCalledWith({
        message: "Không thể thực hiện do ràng buộc dữ liệu liên quan.",
      });
    });

    test("TC-ERR5: Lỗi tùy chỉnh có status (vd: 409) -> trả về đúng status", () => {
      const customErr: any = new Error("Phòng này đã có hợp đồng đang hiệu lực.");
      customErr.status = 409;

      errorHandler(customErr, mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(409);
      expect(jsonMock).toHaveBeenCalledWith({
        message: "Phòng này đã có hợp đồng đang hiệu lực.",
      });
    });

    test("TC-ERR6: Lỗi không xác định -> trả về HTTP 500", () => {
      const genericErr = new Error("Lỗi cơ sở dữ liệu");

      errorHandler(genericErr, mockReq as Request, mockRes as Response, mockNext);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        message: "Lỗi cơ sở dữ liệu",
      });
    });
  });
});
