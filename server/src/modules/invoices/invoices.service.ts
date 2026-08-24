import { prisma } from "../../lib/prisma";
import { calculateBilling, calculateTotalAmount } from "../../lib/billing";
import { getSetting } from "../settings/settings.service";
import type {
  BulkCreateInvoiceInput,
  CreateInvoiceInput,
  MarkAsPaidInput,
} from "./invoices.schema";

export async function listInvoices(params: {
  status?: string;
  month?: number;
  year?: number;
  contractId?: string;
}) {
  return prisma.invoice.findMany({
    where: {
      ...(params.status && { status: params.status as any }),
      ...(params.month && { month: params.month }),
      ...(params.year && { year: params.year }),
      ...(params.contractId && { contractId: params.contractId }),
    },
    include: {
      contract: {
        include: { tenant: true, room: true },
      },
      meterReading: true,
      payments: true,
    },
    orderBy: [{ year: "desc" }, { month: "desc" }, { createdAt: "desc" }],
  });
}

export async function getInvoiceById(id: string) {
  return prisma.invoice.findUniqueOrThrow({
    where: { id },
    include: {
      contract: { include: { tenant: true, room: true } },
      meterReading: true,
      payments: true,
    },
  });
}

export async function createInvoice(input: CreateInvoiceInput) {
  // Kiểm tra trùng lặp
  const existing = await prisma.invoice.findUnique({
    where: {
      contractId_month_year: {
        contractId: input.contractId,
        month: input.month,
        year: input.year,
      },
    },
  });
  if (existing) {
    const err: any = new Error(
      `Hóa đơn tháng ${input.month}/${input.year} cho hợp đồng này đã tồn tại.`,
    );
    err.status = 409;
    throw err;
  }

  const totalAmount = calculateTotalAmount(
    input.roomFee,
    input.electricityFee,
    input.waterFee,
    input.otherFee,
  );

  return prisma.invoice.create({
    data: {
      contractId: input.contractId,
      meterReadingId: input.meterReadingId,
      month: input.month,
      year: input.year,
      roomFee: input.roomFee,
      electricityFee: input.electricityFee,
      waterFee: input.waterFee,
      otherFee: input.otherFee ?? 0,
      totalAmount,
      dueDate: input.dueDate,
      status: "UNPAID",
    },
    include: {
      contract: { include: { tenant: true, room: true } },
      meterReading: true,
    },
  });
}

export interface BulkCreateResult {
  created: { contractId: string; roomNumber: string; tenantName: string }[];
  skipped: {
    contractId: string;
    roomNumber: string;
    tenantName: string;
    reason: string;
  }[];
}

export async function bulkCreateInvoices(
  input: BulkCreateInvoiceInput,
): Promise<BulkCreateResult> {
  const { month, year, dueDay } = input;

  // Tìm tất cả hợp đồng ACTIVE
  const activeContracts = await prisma.contract.findMany({
    where: { status: "ACTIVE" },
    include: { room: true, tenant: true },
  });

  const result: BulkCreateResult = { created: [], skipped: [] };

  // Tính ngày đến hạn trong tháng kế tiếp
  const dueDate = new Date(year, month, dueDay); // month là tháng sau (0-indexed)

  // Đọc đơn giá điện nước từ Settings (fallback về hằng số nếu chưa thiết lập)
  const electricitySetting = await getSetting("electricity_price_per_kwh");
  const waterSetting = await getSetting("water_price_per_m3");
  const electricityPrice = electricitySetting ? Number(electricitySetting) : undefined;
  const waterPrice = waterSetting ? Number(waterSetting) : undefined;

  for (const contract of activeContracts) {
    const roomInfo = {
      contractId: contract.id,
      roomNumber: contract.room.roomNumber,
      tenantName: contract.tenant.fullName,
    };

    // Kiểm tra đã có hóa đơn chưa
    const existingInvoice = await prisma.invoice.findUnique({
      where: {
        contractId_month_year: { contractId: contract.id, month, year },
      },
    });
    if (existingInvoice) {
      result.skipped.push({ ...roomInfo, reason: "Hóa đơn đã tồn tại" });
      continue;
    }

    // Tìm chỉ số điện nước cho tháng này
    const meterReading = await prisma.meterReading.findUnique({
      where: { roomId_month_year: { roomId: contract.roomId, month, year } },
    });

    if (!meterReading) {
      result.skipped.push({
        ...roomInfo,
        reason: "Chưa nhập chỉ số điện nước",
      });
      continue;
    }

    // Tính tiền theo đơn giá từ Settings
    const billing = calculateBilling(
      {
        electricityOld: Number(meterReading.electricityOld),
        electricityNew: Number(meterReading.electricityNew),
        waterOld: Number(meterReading.waterOld),
        waterNew: Number(meterReading.waterNew),
      },
      electricityPrice,
      waterPrice,
    );

    const roomFee = Number(contract.monthlyRent);
    const totalAmount = calculateTotalAmount(
      roomFee,
      billing.electricityFee,
      billing.waterFee,
      0,
    );

    await prisma.invoice.create({
      data: {
        contractId: contract.id,
        meterReadingId: meterReading.id,
        month,
        year,
        roomFee,
        electricityFee: billing.electricityFee,
        waterFee: billing.waterFee,
        otherFee: 0,
        totalAmount,
        dueDate,
        status: "UNPAID",
      },
    });

    result.created.push(roomInfo);
  }

  return result;
}

/**
 * Phase 7: Owner xác nhận thanh toán cho Tenant.
 * Tìm Payment PENDING của invoice → update sang SUCCESS + Invoice sang PAID trong 1 transaction.
 */
export async function confirmPayment(invoiceId: string) {
  const invoice = await prisma.invoice.findUniqueOrThrow({
    where: { id: invoiceId },
    include: { payments: true },
  });

  if (invoice.status === "PAID") {
    const err: any = new Error("Hóa đơn này đã được thanh toán rồi.");
    err.status = 409;
    throw err;
  }

  const pendingPayment = invoice.payments.find((p) => p.status === "PENDING");
  if (!pendingPayment) {
    const err: any = new Error(
      "Không tìm thấy yêu cầu thanh toán đang chờ duyệt cho hóa đơn này.",
    );
    err.status = 404;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.update({
      where: { id: pendingPayment.id },
      data: { status: "SUCCESS", paidAt: new Date() },
    });

    const updatedInvoice = await tx.invoice.update({
      where: { id: invoiceId },
      data: { status: "PAID" },
      include: {
        contract: { include: { tenant: true, room: true } },
        meterReading: true,
        payments: true,
      },
    });

    return { invoice: updatedInvoice, payment };
  });
}

export async function markInvoiceAsPaid(
  invoiceId: string,
  input: MarkAsPaidInput,
) {
  const invoice = await prisma.invoice.findUniqueOrThrow({
    where: { id: invoiceId },
  });

  if (invoice.status === "PAID") {
    const err: any = new Error("Hóa đơn này đã được thanh toán rồi.");
    err.status = 409;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        invoiceId,
        amount: invoice.totalAmount,
        method: input.method,
        transactionCode: input.transactionCode,
        status: "SUCCESS",
      },
    });

    const updatedInvoice = await tx.invoice.update({
      where: { id: invoiceId },
      data: { status: "PAID" },
      include: {
        contract: { include: { tenant: true, room: true } },
        meterReading: true,
        payments: true,
      },
    });

    return { invoice: updatedInvoice, payment };
  });
}
