import { z } from "zod";

export const createContractSchema = z
  .object({
    roomId: z.string().min(1, "Phòng là bắt buộc"),
    tenantId: z.string().min(1, "Người thuê là bắt buộc"),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    monthlyRent: z.coerce.number().positive("Giá thuê phải lớn hơn 0"),
    deposit: z.coerce.number().min(0, "Tiền đặt cọc không hợp lệ"),
    paymentCycle: z.string().default("monthly"),
    documentUrl: z.string().optional(),
  })
  .refine((d) => d.endDate > d.startDate, {
    message: "Ngày kết thúc phải sau ngày bắt đầu",
    path: ["endDate"],
  });

export const updateContractSchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  monthlyRent: z.coerce.number().positive().optional(),
  deposit: z.coerce.number().min(0).optional(),
  paymentCycle: z.string().optional(),
  documentUrl: z.string().optional(),
  status: z.enum(["ACTIVE", "EXPIRING", "EXPIRED", "TERMINATED"]).optional(),
});
export const terminateContractSchema = z.object({
  reason: z.string().optional(),
});
export type CreateContractInput = z.infer<typeof createContractSchema>;
export type UpdateContractInput = z.infer<typeof updateContractSchema>;
export type TerminateContractInput = z.infer<typeof terminateContractSchema>;
