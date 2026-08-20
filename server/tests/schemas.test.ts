import { registerSchema, loginSchema } from "../src/modules/auth/auth.schema";
import { createRoomSchema, updateRoomSchema } from "../src/modules/rooms/rooms.schema";
import { createTenantSchema, updateTenantSchema } from "../src/modules/tenants/tenants.schema";
import { createContractSchema, updateContractSchema } from "../src/modules/contracts/contracts.schema";
import { createMeterReadingSchema, updateMeterReadingSchema, bulkMeterReadingSchema } from "../src/modules/utilities/utilities.schema";
import { createInvoiceSchema, bulkCreateInvoiceSchema, markAsPaidSchema } from "../src/modules/invoices/invoices.schema";

describe("Validation Schemas Unit Tests", () => {
  describe("Auth Schemas", () => {
    test("TC-AUTH-SCHEMA1: Đăng ký hợp lệ", () => {
      const validData = {
        fullName: "Nguyễn Văn A",
        email: "nguyenvana@gmail.com",
        phone: "0901234567",
        password: "password123",
        role: "OWNER",
      };
      const result = registerSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    test("TC-AUTH-SCHEMA2: Đăng ký thiếu mật khẩu hoặc mật khẩu ngắn -> báo lỗi", () => {
      const invalidData = {
        fullName: "Nguyễn Văn A",
        email: "nguyenvana@gmail.com",
        phone: "0901234567",
        password: "123",
        role: "OWNER",
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    test("TC-AUTH-SCHEMA3: Đăng nhập hợp lệ", () => {
      const result = loginSchema.safeParse({
        emailOrPhone: "0901234567",
        password: "password123",
      });
      expect(result.success).toBe(true);
    });
  });

  describe("Room Schemas", () => {
    test("TC-ROOM-SCHEMA1: Tạo phòng hợp lệ với coerce type", () => {
      const result = createRoomSchema.safeParse({
        roomNumber: "101",
        floor: "1",
        area: "25.5",
        price: "3500000",
        status: "VACANT",
        amenities: ["Điều hòa", "Nóng lạnh"],
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.floor).toBe(1);
        expect(result.data.area).toBe(25.5);
        expect(result.data.price).toBe(3500000);
      }
    });

    test("TC-ROOM-SCHEMA2: Update phòng một phần", () => {
      const result = updateRoomSchema.safeParse({
        price: 4000000,
        status: "OCCUPIED",
      });
      expect(result.success).toBe(true);
    });
  });

  describe("Tenant Schemas", () => {
    test("TC-TENANT-SCHEMA1: Tạo người thuê với dateOfBirth rỗng -> chuyển thành undefined", () => {
      const result = createTenantSchema.safeParse({
        fullName: "Trần Thị B",
        phone: "0912345678",
        email: "",
        dateOfBirth: "",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.dateOfBirth).toBeUndefined();
      }
    });

    test("TC-TENANT-SCHEMA2: Tạo người thuê với ngày sinh hợp lệ", () => {
      const result = createTenantSchema.safeParse({
        fullName: "Trần Thị B",
        phone: "0912345678",
        email: "ttb@gmail.com",
        dateOfBirth: "2000-05-15",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.dateOfBirth).toBeInstanceOf(Date);
      }
    });
  });

  describe("Contract Schemas", () => {
    test("TC-CONTRACT-SCHEMA1: Tạo hợp đồng với ngày kết thúc sau ngày bắt đầu -> hợp lệ", () => {
      const result = createContractSchema.safeParse({
        roomId: "room_1",
        tenantId: "tenant_1",
        startDate: "2026-01-01",
        endDate: "2026-12-31",
        monthlyRent: 3500000,
        deposit: 3500000,
      });
      expect(result.success).toBe(true);
    });

    test("TC-CONTRACT-SCHEMA2: Ngày kết thúc trước hoặc bằng ngày bắt đầu -> lỗi validation", () => {
      const result = createContractSchema.safeParse({
        roomId: "room_1",
        tenantId: "tenant_1",
        startDate: "2026-06-01",
        endDate: "2026-05-01",
        monthlyRent: 3500000,
        deposit: 3500000,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("Ngày kết thúc phải sau ngày bắt đầu");
      }
    });
  });

  describe("Utility Schemas", () => {
    test("TC-UTIL-SCHEMA1: Chỉ số mới >= chỉ số cũ -> hợp lệ", () => {
      const result = createMeterReadingSchema.safeParse({
        roomId: "room_1",
        month: 8,
        year: 2026,
        electricityOld: 100,
        electricityNew: 150,
        waterOld: 20,
        waterNew: 25,
      });
      expect(result.success).toBe(true);
    });

    test("TC-UTIL-SCHEMA2: Chỉ số điện mới < chỉ số cũ -> lỗi", () => {
      const result = createMeterReadingSchema.safeParse({
        roomId: "room_1",
        month: 8,
        year: 2026,
        electricityOld: 150,
        electricityNew: 100,
        waterOld: 20,
        waterNew: 25,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain("Chỉ số điện mới phải >= chỉ số cũ");
      }
    });

    test("TC-UTIL-SCHEMA3: Bulk meter reading hợp lệ", () => {
      const result = bulkMeterReadingSchema.safeParse({
        readings: [
          {
            roomId: "r1",
            month: 8,
            year: 2026,
            electricityOld: 10,
            electricityNew: 20,
            waterOld: 5,
            waterNew: 10,
          },
        ],
      });
      expect(result.success).toBe(true);
    });
  });

  describe("Invoice Schemas", () => {
    test("TC-INV-SCHEMA1: Tạo hóa đơn đơn lẻ hợp lệ", () => {
      const result = createInvoiceSchema.safeParse({
        contractId: "contract_1",
        month: 8,
        year: 2026,
        roomFee: 3000000,
        electricityFee: 150000,
        waterFee: 60000,
        dueDate: "2026-09-05",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.otherFee).toBe(0);
      }
    });

    test("TC-INV-SCHEMA2: Bulk create invoice schema", () => {
      const result = bulkCreateInvoiceSchema.safeParse({
        month: 8,
        year: 2026,
        dueDay: 10,
      });
      expect(result.success).toBe(true);
    });

    test("TC-INV-SCHEMA3: Mark as paid schema", () => {
      const result = markAsPaidSchema.safeParse({
        method: "BANK_TRANSFER",
        transactionCode: "TXN123456",
      });
      expect(result.success).toBe(true);
    });
  });
});
