import { z } from "zod";

export const createMeterReadingSchema = z
  .object({
    roomId: z.string().min(1),
    month: z.coerce.number().int().min(1).max(12),
    year: z.coerce.number().int().min(2020),
    electricityOld: z.coerce.number().min(0),
    electricityNew: z.coerce.number().min(0),
    waterOld: z.coerce.number().min(0),
    waterNew: z.coerce.number().min(0),
  })
  .refine((d) => d.electricityNew >= d.electricityOld, {
    message: "Chỉ số điện mới phải >= chỉ số cũ",
    path: ["electricityNew"],
  })
  .refine((d) => d.waterNew >= d.waterOld, {
    message: "Chỉ số nước mới phải >= chỉ số cũ",
    path: ["waterNew"],
  });

export const updateMeterReadingSchema = z
  .object({
    electricityOld: z.coerce.number().min(0).optional(),
    electricityNew: z.coerce.number().min(0).optional(),
    waterOld: z.coerce.number().min(0).optional(),
    waterNew: z.coerce.number().min(0).optional(),
  })
  .refine(
    (d) => {
      if (d.electricityOld !== undefined && d.electricityNew !== undefined) {
        return d.electricityNew >= d.electricityOld;
      }
      return true;
    },
    {
      message: "Chỉ số điện mới phải >= chỉ số cũ",
      path: ["electricityNew"],
    },
  )
  .refine(
    (d) => {
      if (d.waterOld !== undefined && d.waterNew !== undefined) {
        return d.waterNew >= d.waterOld;
      }
      return true;
    },
    {
      message: "Chỉ số nước mới phải >= chỉ số cũ",
      path: ["waterNew"],
    },
  );

export const bulkMeterReadingSchema = z.object({
  readings: z.array(createMeterReadingSchema).min(1),
});

export type CreateMeterReadingInput = z.infer<typeof createMeterReadingSchema>;
export type UpdateMeterReadingInput = z.infer<typeof updateMeterReadingSchema>;
export type BulkMeterReadingInput = z.infer<typeof bulkMeterReadingSchema>;
