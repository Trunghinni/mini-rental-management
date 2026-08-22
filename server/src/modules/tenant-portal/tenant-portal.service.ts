import { prisma } from "../../lib/prisma";

async function getMyTenant(userId: string) {
  const tenant = await prisma.tenant.findUnique({ where: { userId } });
  if (!tenant) {
    const err: any = new Error(
      "Tài khoản này chưa được liên kết với hồ sơ người thuê nào.",
    );
    err.status = 404;
    throw err;
  }
  return tenant;
}

export async function getMyContract(userId: string) {
  const tenant = await getMyTenant(userId);
  return prisma.contract.findFirst({
    where: { tenantId: tenant.id, status: "ACTIVE" },
    include: { room: true, tenant: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function listMyInvoices(userId: string) {
  const tenant = await getMyTenant(userId);
  return prisma.invoice.findMany({
    where: { contract: { tenantId: tenant.id } },
    include: {
      contract: { include: { room: true } },
      meterReading: true,
      payments: true,
    },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });
}

export async function getMyInvoiceById(userId: string, invoiceId: string) {
  const tenant = await getMyTenant(userId);
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, contract: { tenantId: tenant.id } },
    include: {
      contract: { include: { room: true, tenant: true } },
      meterReading: true,
      payments: true,
    },
  });
  if (!invoice) {
    // Cố tình trả 404 giống hệt "không tồn tại" thay vì 403 — tránh lộ thông tin cho biết ID này CÓ tồn tại nhưng thuộc người khác
    const err: any = new Error("Không tìm thấy hóa đơn.");
    err.status = 404;
    throw err;
  }
  return invoice;
}

export async function listMyMeterReadings(userId: string) {
  const tenant = await getMyTenant(userId);
  const contract = await prisma.contract.findFirst({
    where: { tenantId: tenant.id, status: "ACTIVE" },
  });
  if (!contract) return [];
  return prisma.meterReading.findMany({
    where: { roomId: contract.roomId },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });
}

// TODO: tích hợp cổng thanh toán thật khi có thời gian
export async function payMyInvoice(userId: string, invoiceId: string) {
  const invoice = await getMyInvoiceById(userId, invoiceId);
  if (invoice.status === "PAID") {
    const err: any = new Error("Hóa đơn này đã được thanh toán.");
    err.status = 400;
    throw err;
  }
  const updated = await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: "PAID",
      payments: {
        create: {
          amount: invoice.totalAmount,
          method: "SIMULATED",
          paidAt: new Date(),
        },
      },
    },
    include: { contract: { include: { room: true, tenant: true } }, meterReading: true, payments: true },
  });
  return updated;
}
