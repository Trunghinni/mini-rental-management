import { prisma } from "../../lib/prisma";
import type {
  CreateContractInput,
  UpdateContractInput,
} from "./contracts.schema";

export async function listContracts(params: {
  status?: string;
  roomId?: string;
  tenantId?: string;
  search?: string;
}) {
  return prisma.contract.findMany({
    where: {
      ...(params.status && { status: params.status as any }),
      ...(params.roomId && { roomId: params.roomId }),
      ...(params.tenantId && { tenantId: params.tenantId }),
      ...(params.search && {
        OR: [
          {
            room: {
              roomNumber: { contains: params.search, mode: "insensitive" },
            },
          },
          {
            tenant: {
              fullName: { contains: params.search, mode: "insensitive" },
            },
          },
        ],
      }),
    },
    include: {
      room: true,
      tenant: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getContractById(id: string) {
  return prisma.contract.findUniqueOrThrow({
    where: { id },
    include: {
      room: true,
      tenant: true,
      invoices: {
        orderBy: { createdAt: "desc" },
        include: { payments: true },
      },
    },
  });
}

export async function createContract(input: CreateContractInput) {
  // Kiểm tra phòng phải đang VACANT
  const room = await prisma.room.findUniqueOrThrow({
    where: { id: input.roomId },
  });
  if (room.status !== "VACANT") {
    const err: any = new Error(
      "Phòng này không còn trống. Chỉ có thể tạo hợp đồng cho phòng đang trống.",
    );
    err.status = 409;
    throw err;
  }

  // Kiểm tra không có hợp đồng ACTIVE nào cho phòng này
  const existingActive = await prisma.contract.findFirst({
    where: { roomId: input.roomId, status: "ACTIVE" },
  });
  if (existingActive) {
    const err: any = new Error("Phòng này đã có hợp đồng đang hiệu lực.");
    err.status = 409;
    throw err;
  }

  // Tạo hợp đồng và cập nhật trạng thái phòng trong 1 transaction
  return prisma.$transaction(async (tx) => {
    // Kiểm tra nếu Tenant chưa có userId thì tìm và gán userId từ User
    const tenant = await tx.tenant.findUnique({ where: { id: input.tenantId } });
    if (tenant && !tenant.userId) {
      const user = await tx.user.findFirst({
        where: {
          OR: [
            { phone: tenant.phone },
            ...(tenant.email ? [{ email: tenant.email }] : []),
          ],
        },
      });
      if (user) {
        await tx.tenant.update({
          where: { id: tenant.id },
          data: { userId: user.id },
        });
      }
    }

    const contract = await tx.contract.create({
      data: {
        roomId: input.roomId,
        tenantId: input.tenantId,
        startDate: input.startDate,
        endDate: input.endDate,
        monthlyRent: input.monthlyRent,
        deposit: input.deposit,
        paymentCycle: input.paymentCycle,
        documentUrl: input.documentUrl,
        status: "ACTIVE",
      },
      include: { room: true, tenant: true },
    });

    await tx.room.update({
      where: { id: input.roomId },
      data: { status: "OCCUPIED" },
    });

    return contract;
  });
}

export async function updateContract(id: string, input: UpdateContractInput) {
  return prisma.contract.update({
    where: { id },
    data: input as any,
    include: { room: true, tenant: true },
  });
}

export async function terminateContract(id: string) {
  const contract = await prisma.contract.findUniqueOrThrow({ where: { id } });
  if (contract.status === "TERMINATED") {
    const err: any = new Error("Hợp đồng đã được thanh lý trước đó.");
    err.status = 409;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.contract.update({
      where: { id },
      data: { status: "TERMINATED" },
      include: { room: true, tenant: true },
    });

    await tx.room.update({
      where: { id: contract.roomId },
      data: { status: "VACANT" },
    });

    return updated;
  });
}
