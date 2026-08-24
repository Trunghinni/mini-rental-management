import { prisma } from "../../lib/prisma";
import type { CreateTenantInput, UpdateTenantInput } from "./tenants.schema";

export function listTenants(search?: string) {
  return prisma.tenant.findMany({
    where: search
      ? {
          OR: [
            { fullName: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: {
      contracts: {
        where: { status: "ACTIVE" },
        include: { room: true },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export function getTenantById(id: string) {
  return prisma.tenant.findUniqueOrThrow({
    where: { id },
    include: {
      contracts: { include: { room: true }, orderBy: { createdAt: "desc" } },
    },
  });
}

function normalizeOptionalFields<T extends Record<string, unknown>>(input: T) {
  return Object.fromEntries(
    Object.entries(input).map(([k, v]) => [k, v === "" ? null : v]),
  ) as T;
}

export async function createTenant(input: CreateTenantInput) {
  const normalized = normalizeOptionalFields(input);
  // Tự động tìm User có cùng SĐT hoặc Email để liên kết userId ngay khi chủ trọ tạo
  let userId: string | undefined = undefined;
  if (normalized.phone) {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: normalized.phone },
          ...(normalized.email ? [{ email: normalized.email }] : []),
        ],
      },
    });
    if (user) userId = user.id;
  }

  return prisma.tenant.create({
    data: {
      ...normalized,
      ...(userId ? { userId } : {}),
    },
  });
}

export async function updateTenant(id: string, input: UpdateTenantInput) {
  const normalized = normalizeOptionalFields(input);
  // Nếu chưa có userId, kiểm tra để liên kết
  const current = await prisma.tenant.findUnique({ where: { id } });
  let userId = current?.userId ?? undefined;
  if (!userId && normalized.phone) {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: normalized.phone },
          ...(normalized.email ? [{ email: normalized.email }] : []),
        ],
      },
    });
    if (user) userId = user.id;
  }

  return prisma.tenant.update({
    where: { id },
    data: {
      ...normalized,
      ...(userId ? { userId } : {}),
    },
  });
}

export const deleteTenant = (id: string) =>
  prisma.tenant.delete({ where: { id } });
