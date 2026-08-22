import { prisma } from "../../lib/prisma";
import type { CreateRepairInput, UpdateRepairInput } from "./repairs.schema";

export const listRepairs = (status?: string) => prisma.repairRequest.findMany({ where: status ? { status: status as any } : undefined, include: { room: true, tenant: true }, orderBy: { createdAt: "desc" } });
export const getRepair = (id: string) => prisma.repairRequest.findUniqueOrThrow({ where: { id }, include: { room: true, tenant: true } });
export const updateRepair = (id: string, input: UpdateRepairInput) => prisma.repairRequest.update({ where: { id }, data: input, include: { room: true, tenant: true } });
export async function listMyRepairs(userId: string) { const tenant = await prisma.tenant.findUniqueOrThrow({ where: { userId } }); return prisma.repairRequest.findMany({ where: { tenantId: tenant.id }, include: { room: true }, orderBy: { createdAt: "desc" } }); }
export async function createMyRepair(userId: string, input: CreateRepairInput) { const tenant = await prisma.tenant.findUniqueOrThrow({ where: { userId } }); const contract = await prisma.contract.findFirst({ where: { tenantId: tenant.id, roomId: input.roomId, status: "ACTIVE" } }); if (!contract) { const error: any = new Error("Bạn chỉ có thể gửi yêu cầu cho phòng đang thuê."); error.status = 403; throw error; } return prisma.repairRequest.create({ data: { ...input, imageUrl: input.imageUrl || undefined, tenantId: tenant.id }, include: { room: true, tenant: true } }); }
