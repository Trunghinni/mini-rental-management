import { prisma } from "../../lib/prisma";

async function getMyTenant(userId: string) {
  // 1. Tìm theo userId trước
  let tenant = await prisma.tenant.findUnique({ where: { userId } });
  if (tenant) return tenant;

  // 2. Nếu chưa có userId, tìm thông tin User để liên kết qua SĐT / Email
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user) {
    if (user.phone) {
      tenant = await prisma.tenant.findFirst({
        where: { phone: user.phone },
      });
    }
    if (!tenant && user.email) {
      tenant = await prisma.tenant.findFirst({
        where: { email: user.email },
      });
    }
    if (!tenant && user.fullName) {
      tenant = await prisma.tenant.findFirst({
        where: { fullName: { equals: user.fullName, mode: "insensitive" } },
      });
    }

    // Nếu tìm thấy hồ sơ người thuê tương ứng, tự động liên kết userId
    if (tenant) {
      tenant = await prisma.tenant.update({
        where: { id: tenant.id },
        data: {
          userId: user.id,
          email: tenant.email || user.email,
        },
      });
      return tenant;
    }

    // Nếu vẫn chưa có Tenant profile, tự động tạo Tenant profile cho User này để tránh lỗi 404
    tenant = await prisma.tenant.create({
      data: {
        userId: user.id,
        fullName: user.fullName,
        phone: user.phone || `09${Math.floor(10000000 + Math.random() * 90000000)}`,
        email: user.email,
      },
    });
    return tenant;
  }

  const err: any = new Error(
    "Tài khoản này chưa được liên kết với hồ sơ người thuê nào.",
  );
  err.status = 404;
  throw err;
}

export async function getMyContract(userId: string) {
  const tenant = await getMyTenant(userId);
  return prisma.contract.findFirst({
    where: {
      tenantId: tenant.id,
      status: { in: ["ACTIVE", "EXPIRING"] },
    },
    include: { room: true, tenant: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function listMyInvoices(userId: string) {
  const tenant = await getMyTenant(userId);
  return prisma.invoice.findMany({
    where: { contract: { tenantId: tenant.id } },
    include: {
      contract: { include: { room: true, tenant: true } },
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
    const err: any = new Error("Không tìm thấy hóa đơn.");
    err.status = 404;
    throw err;
  }
  return invoice;
}

export async function listMyMeterReadings(userId: string) {
  const tenant = await getMyTenant(userId);
  const contract = await prisma.contract.findFirst({
    where: { tenantId: tenant.id, status: { in: ["ACTIVE", "EXPIRING"] } },
  });
  if (!contract) return [];
  return prisma.meterReading.findMany({
    where: { roomId: contract.roomId },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });
}

/**
 * Phase 7: Tenant gửi yêu cầu xác nhận thanh toán (PENDING)
 */
export async function requestPaymentConfirmation(
  userId: string,
  invoiceId: string,
  proofNote?: string,
) {
  const invoice = await getMyInvoiceById(userId, invoiceId);

  if (invoice.status === "PAID") {
    const err: any = new Error("Hóa đơn này đã được thanh toán.");
    err.status = 400;
    throw err;
  }

  // Kiểm tra đã có payment PENDING chưa
  const existingPending = await prisma.payment.findFirst({
    where: { invoiceId, status: "PENDING" },
  });
  if (existingPending) {
    const err: any = new Error(
      "Đã có yêu cầu xác nhận thanh toán đang chờ duyệt. Vui lòng chờ chủ trọ xử lý.",
    );
    err.status = 409;
    throw err;
  }

  // Tạo Payment PENDING
  const payment = await prisma.payment.create({
    data: {
      invoiceId,
      amount: invoice.totalAmount,
      method: "BANK_TRANSFER",
      status: "PENDING",
      transactionCode: proofNote ?? null,
    },
  });

  return {
    message: "Yêu cầu xác nhận thanh toán đã được gửi. Vui lòng chờ chủ trọ duyệt.",
    paymentId: payment.id,
  };
}

export async function payMyInvoice(userId: string, invoiceId: string) {
  return requestPaymentConfirmation(userId, invoiceId);
}
