import { z } from "zod";

export const createRoomSchema = z.object({
  roomNumber: z.string().min(1),
  floor: z.coerce.number().int(),
  area: z.coerce.number().positive(),
  price: z.coerce.number().positive(),
  status: z.enum(["VACANT", "OCCUPIED", "REPAIR"]).default("VACANT"),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string()).max(6, "Tối đa 6 ảnh cho mỗi phòng").optional().default([]),
  description: z.string().optional(),
});

export const updateRoomSchema = createRoomSchema.partial();
export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
