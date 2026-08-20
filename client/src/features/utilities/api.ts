import { api } from "../../services/api";
import type { BulkReadingItem, BulkResult, MeterReading } from "./types";

export const listMeterReadings = (params?: {
  month?: number;
  year?: number;
  roomId?: string;
}) => api.get<MeterReading[]>("/utilities", { params }).then((r) => r.data);

export const getMeterReading = (id: string) =>
  api.get<MeterReading>(`/utilities/${id}`).then((r) => r.data);

export const upsertMeterReading = (data: Partial<MeterReading>) =>
  api.post<MeterReading>("/utilities", data).then((r) => r.data);

export const updateMeterReading = (id: string, data: Partial<MeterReading>) =>
  api.put<MeterReading>(`/utilities/${id}`, data).then((r) => r.data);

export const bulkUpsertMeterReadings = (readings: BulkReadingItem[]) =>
  api.post<BulkResult>("/utilities/bulk", { readings }).then((r) => r.data);

export const deleteMeterReading = (id: string) =>
  api.delete(`/utilities/${id}`);
