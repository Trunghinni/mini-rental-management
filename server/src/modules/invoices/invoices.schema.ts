import { z } from "zod";

export const createInvoiceSchema = z.object({
  contractId: z.string().min(1, "Hợp đồng là bắt buộc"),
  meterReadingId: z.string().optional(),
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2020),
  roomFee: z.coerce.number().min(0),
  electricityFee: z.coerce.number().min(0).default(0),
  waterFee: z.coerce.number().min(0).default(0),
  otherFee: z.coerce.number().min(0).default(0),
  dueDate: z.coerce.date(),
});

export const bulkCreateInvoiceSchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2020),
  dueDay: z.coerce.number().int().min(1).max(28).default(10), // Ngày đến hạn trong tháng
});

export const markAsPaidSchema = z.object({
  method: z.string().default("CASH"),
  transactionCode: z.string().optional(),
});

export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>;
export type BulkCreateInvoiceInput = z.infer<typeof bulkCreateInvoiceSchema>;
export type MarkAsPaidInput = z.infer<typeof markAsPaidSchema>;
