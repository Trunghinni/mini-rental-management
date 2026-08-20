import { z } from "zod";

export const createTenantSchema = z.object({
  fullName: z.string().trim().min(1, "Họ tên người thuê là bắt buộc"),
  phone: z.string().trim().min(1, "Số điện thoại là bắt buộc"),
  email: z
    .union([z.string().trim().email("Email không hợp lệ"), z.literal("")])
    .optional(),
  idCardNumber: z.string().trim().optional(),
  dateOfBirth: z.preprocess(
    (arg) =>
      arg === "" || arg === null || arg === undefined ? undefined : arg,
    z.coerce.date().optional(),
  ),
  permanentAddress: z.string().trim().optional(),
  emergencyContactName: z.string().trim().optional(),
  emergencyContactPhone: z.string().trim().optional(),
  emergencyContactRelation: z.string().trim().optional(),
});
export const updateTenantSchema = createTenantSchema.partial();
export type CreateTenantInput = z.infer<typeof createTenantSchema>;
export type UpdateTenantInput = z.infer<typeof updateTenantSchema>;
