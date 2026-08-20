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
export const createTenant = (input: CreateTenantInput) =>
  prisma.tenant.create({ data: normalizeOptionalFields(input) });
export const updateTenant = (id: string, input: UpdateTenantInput) =>
  prisma.tenant.update({ where: { id }, data: normalizeOptionalFields(input) });
export const deleteTenant = (id: string) =>
  prisma.tenant.delete({ where: { id } });
