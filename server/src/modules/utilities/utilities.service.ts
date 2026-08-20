import { prisma } from "../../lib/prisma";
import type {
  BulkMeterReadingInput,
  CreateMeterReadingInput,
  UpdateMeterReadingInput,
} from "./utilities.schema";

export function listMeterReadings(params: {
  month?: number;
  year?: number;
  roomId?: string;
}) {
  return prisma.meterReading.findMany({
    where: {
      ...(params.month && { month: params.month }),
      ...(params.year && { year: params.year }),
      ...(params.roomId && { roomId: params.roomId }),
    },
    include: {
      room: { select: { roomNumber: true, floor: true } },
      invoice: { select: { id: true, status: true, totalAmount: true } },
    },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });
}
export function getMeterReadingById(id: string) {
  return prisma.meterReading.findUniqueOrThrow({
    where: { id },
    include: { room: true, invoice: true },
  });
}
export async function upsertMeterReading(input: CreateMeterReadingInput) {
  const { roomId, month, year, ...rest } = input;
  const existing = await prisma.meterReading.findUnique({
    where: { roomId_month_year: { roomId, month, year } },
  });
  if (existing) {
    const invoice = await prisma.invoice.findFirst({
      where: { meterReadingId: existing.id },
    });
    if (invoice) {
      const err: any = new Error(
        `Chỉ số tháng ${month}/${year} của phòng này đã có hóa đơn, không thể sửa.`,
      );
      err.status = 409;
      throw err;
    }
    return prisma.meterReading.update({
      where: { id: existing.id },
      data: rest,
    });
  }
  return prisma.meterReading.create({ data: { roomId, month, year, ...rest } });
}
export async function updateMeterReading(
  id: string,
  input: UpdateMeterReadingInput,
) {
  return prisma.meterReading.update({ where: { id }, data: input });
}
export async function bulkUpsertMeterReadings(input: BulkMeterReadingInput) {
  const results: {
    success: string[];
    errors: { roomId: string; error: string }[];
  } = { success: [], errors: [] };
  for (const reading of input.readings) {
    try {
      await upsertMeterReading(reading);
      results.success.push(reading.roomId);
    } catch (err: any) {
      results.errors.push({ roomId: reading.roomId, error: err.message });
    }
  }
  return results;
}
export async function deleteMeterReading(id: string) {
  const invoice = await prisma.invoice.findFirst({
    where: { meterReadingId: id },
  });
  if (invoice) {
    const err: any = new Error("Không thể xóa chỉ số đã có hóa đơn.");
    err.status = 409;
    throw err;
  }
  return prisma.meterReading.delete({ where: { id } });
}
