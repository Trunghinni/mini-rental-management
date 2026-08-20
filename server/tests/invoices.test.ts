/**
 * Test cases cho công thức tính tiền hóa đơn
 * Module: billing.ts
 *
 * Giá hiện tại:
 *   Điện: 3,500 đ/kWh
 *   Nước: 20,000 đ/m³
 */

import { calculateBilling, calculateTotalAmount } from "../src/lib/billing";

describe("calculateBilling - Tính phí điện nước", () => {
  /**
   * Test case 1: Chỉ số bằng nhau → tiêu thụ = 0 → phí = 0
   */
  test("TC1: Chỉ số điện và nước bằng nhau → electricityFee = 0, waterFee = 0", () => {
    const result = calculateBilling({
      electricityOld: 100,
      electricityNew: 100,
      waterOld: 50,
      waterNew: 50,
    });

    expect(result.electricityUsage).toBe(0);
    expect(result.waterUsage).toBe(0);
    expect(result.electricityFee).toBe(0);
    expect(result.waterFee).toBe(0);
  });

  /**
   * Test case 2: Số liệu lớn → tính đúng và làm tròn
   */
  test("TC2: Số liệu lớn (999 kWh điện, 99 m³ nước) → tính đúng", () => {
    const result = calculateBilling({
      electricityOld: 0,
      electricityNew: 999,
      waterOld: 0,
      waterNew: 99,
    });

    // Điện: 999 kWh × 3,500 = 3,496,500 đ
    expect(result.electricityUsage).toBe(999);
    expect(result.electricityFee).toBe(999 * 3500); // 3,496,500

    // Nước: 99 m³ × 20,000 = 1,980,000 đ
    expect(result.waterUsage).toBe(99);
    expect(result.waterFee).toBe(99 * 20000); // 1,980,000
  });

  /**
   * Test case 3: Số liệu có phần thập phân → làm tròn đúng
   */
  test("TC3: Số liệu thập phân (12.5 kWh, 3.7 m³) → làm tròn đúng", () => {
    const result = calculateBilling({
      electricityOld: 100.0,
      electricityNew: 112.5,
      waterOld: 20.0,
      waterNew: 23.7,
    });

    // Điện: 12.5 kWh × 3,500 = 43,750 đ (số nguyên)
    expect(result.electricityUsage).toBeCloseTo(12.5, 5);
    expect(result.electricityFee).toBe(43750);

    // Nước: 3.7 m³ × 20,000 = 74,000 đ (số nguyên)
    expect(result.waterUsage).toBeCloseTo(3.7, 5);
    expect(result.waterFee).toBe(74000);
  });

  /**
   * Test case 4: Chỉ số mới < cũ (edge case) → phí = 0 (không âm)
   */
  test("TC4 (edge): Chỉ số mới nhỏ hơn cũ → phí = 0 (không tính âm)", () => {
    const result = calculateBilling({
      electricityOld: 500,
      electricityNew: 490, // Sai dữ liệu
      waterOld: 100,
      waterNew: 95,
    });

    // Service sẽ validate trước, nhưng lib phải không bị âm
    expect(result.electricityFee).toBeGreaterThanOrEqual(0);
    expect(result.waterFee).toBeGreaterThanOrEqual(0);
  });
});

describe("calculateTotalAmount - Tổng tiền hóa đơn", () => {
  test("TC5: Tính tổng = roomFee + electricityFee + waterFee + otherFee", () => {
    const total = calculateTotalAmount(
      3_000_000, // tiền phòng
      150_000,   // tiền điện
      60_000,    // tiền nước
      50_000,    // phí khác
    );
    expect(total).toBe(3_260_000);
  });

  test("TC6: otherFee mặc định = 0 khi không truyền", () => {
    const total = calculateTotalAmount(2_500_000, 87_500, 40_000);
    expect(total).toBe(2_627_500);
  });

  test("TC7: Tất cả phí = 0 (chỉ tiền phòng)", () => {
    const total = calculateTotalAmount(1_500_000, 0, 0, 0);
    expect(total).toBe(1_500_000);
  });
});
