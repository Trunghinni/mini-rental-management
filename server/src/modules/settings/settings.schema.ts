import { z } from "zod";

export const upsertSettingSchema = z.object({
  key: z.string().min(1, "Key không được để trống"),
  value: z.string(),
});

export const bulkUpsertSettingsSchema = z.record(z.string(), z.string());

export type UpsertSettingInput = z.infer<typeof upsertSettingSchema>;
export type BulkUpsertSettingsInput = z.infer<typeof bulkUpsertSettingsSchema>;
