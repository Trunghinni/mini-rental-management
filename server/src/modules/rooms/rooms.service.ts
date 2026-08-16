import { prisma } from "../../lib/prisma";
import { CreateRoomInput, UpdateRoomInput } from "./rooms.schema";

export function listRooms(params: { search?: string; status?: string }) {
  return prisma.room.findMany({
    where: {
      ...(params.search && {
        roomNumber: { contains: params.search, mode: "insensitive" },
      }),
      ...(params.status && { status: params.status as any }),
    },
    include: {
      contracts: {
        where: { status: "ACTIVE" },
        include: { tenant: true },
        take: 1,
      },
    },
    orderBy: { roomNumber: "asc" },
  });
}

export function getRoomById(id: string) {
  return prisma.room.findUniqueOrThrow({
    where: { id },
    include: {
      contracts: { include: { tenant: true }, orderBy: { createdAt: "desc" } },
      meterReadings: { orderBy: { createdAt: "desc" }, take: 12 },
      repairRequests: { orderBy: { createdAt: "desc" } },
    },
  });
}

export const createRoom = (input: CreateRoomInput) =>
  prisma.room.create({ data: input });
export const updateRoom = (id: string, input: UpdateRoomInput) =>
  prisma.room.update({ where: { id }, data: input });
export const deleteRoom = (id: string) => prisma.room.delete({ where: { id } });
