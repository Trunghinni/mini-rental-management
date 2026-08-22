import { z } from "zod";

export const createRepairSchema = z.object({
  roomId: z.string().min(1, "Phòng là bắt buộc"),
  title: z.string().trim().min(1, "Tiêu đề là bắt buộc"),
  category: z.string().trim().min(1, "Danh mục là bắt buộc"),
  description: z.string().trim().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  priority: z.string().default("normal"),
});

export const updateRepairSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "DONE"]).optional(),
  priority: z.string().optional(),
  title: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  description: z.string().trim().optional(),
});

export type CreateRepairInput = z.infer<typeof createRepairSchema>;
export type UpdateRepairInput = z.infer<typeof updateRepairSchema>;
