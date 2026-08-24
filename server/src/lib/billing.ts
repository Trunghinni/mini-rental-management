import {
  ELECTRICITY_PRICE_PER_KWH,
  WATER_PRICE_PER_M3,
} from "../constants/billing";

export interface MeterData {
  electricityOld: number;
  electricityNew: number;
  waterOld: number;
  waterNew: number;
}

export interface BillingBreakdown {
  electricityUsage: number; // kWh
  waterUsage: number; // m³
  electricityFee: number; // đ
  waterFee: number; // đ
}

/**
 * Tính phí điện nước từ chỉ số đồng hồ
 * Công thức:
 *   electricityFee = (electricityNew - electricityOld) * electricityPrice
 *   waterFee = (waterNew - waterOld) * waterPrice
 */
export function calculateBilling(
  meter: MeterData,
  electricityPrice: number = ELECTRICITY_PRICE_PER_KWH,
  waterPrice: number = WATER_PRICE_PER_M3,
): BillingBreakdown {
  const electricityUsage = Math.max(
    0,
    meter.electricityNew - meter.electricityOld,
  );
  const waterUsage = Math.max(0, meter.waterNew - meter.waterOld);

  // Làm tròn về số nguyên (đồng)
  const electricityFee = Math.round(
    electricityUsage * (electricityPrice > 0 ? electricityPrice : ELECTRICITY_PRICE_PER_KWH),
  );
  const waterFee = Math.round(
    waterUsage * (waterPrice > 0 ? waterPrice : WATER_PRICE_PER_M3),
  );

  return {
    electricityUsage,
    waterUsage,
    electricityFee,
    waterFee,
  };
}

/**
 * Tính tổng tiền hóa đơn
 */
export function calculateTotalAmount(
  roomFee: number,
  electricityFee: number,
  waterFee: number,
  otherFee: number = 0,
): number {
  return Math.round(roomFee + electricityFee + waterFee + otherFee);
}
