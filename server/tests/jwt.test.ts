import { signToken, verifyToken, JwtPayload } from "../src/lib/jwt";

describe("JWT Utility Tests", () => {
  const samplePayload: JwtPayload = {
    userId: "usr_123456",
    role: "OWNER",
  };

  test("TC-JWT1: Ký token và giải mã token thành công", () => {
    const token = signToken(samplePayload);
    expect(typeof token).toBe("string");
    expect(token.split(".").length).toBe(3);

    const decoded = verifyToken(token);
    expect(decoded.userId).toBe(samplePayload.userId);
    expect(decoded.role).toBe(samplePayload.role);
  });

  test("TC-JWT2: Ký token cho các vai trò khác nhau (STAFF, TENANT)", () => {
    const staffToken = signToken({ userId: "staff_1", role: "STAFF" });
    const staffDecoded = verifyToken(staffToken);
    expect(staffDecoded.role).toBe("STAFF");

    const tenantToken = signToken({ userId: "tenant_1", role: "TENANT" });
    const tenantDecoded = verifyToken(tenantToken);
    expect(tenantDecoded.role).toBe("TENANT");
  });

  test("TC-JWT3: Token sai chữ ký hoặc bị sửa đổi sẽ throw lỗi", () => {
    const token = signToken(samplePayload);
    const corruptedToken = token + "invalid_signature";

    expect(() => verifyToken(corruptedToken)).toThrow();
  });

  test("TC-JWT4: Token rỗng hoặc không đúng định dạng JWT sẽ throw lỗi", () => {
    expect(() => verifyToken("")).toThrow();
    expect(() => verifyToken("invalid.token")).toThrow();
  });
});
