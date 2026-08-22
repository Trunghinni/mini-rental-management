import { z } from "zod";

export const dashboardPeriodSchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2020).optional(),
});
export type DashboardPeriodInput = z.infer<typeof dashboardPeriodSchema>;
