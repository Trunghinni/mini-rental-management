import { api } from "../../services/api";
import type { Invoice } from "./types";

export const listInvoices = (params?: {
  status?: string;
  month?: number;
  year?: number;
}) => api.get<Invoice[]>("/invoices", { params }).then((r) => r.data);

export const getInvoice = (id: string) =>
  api.get<Invoice>(`/invoices/${id}`).then((r) => r.data);

export const createInvoice = (data: {
  contractId: string;
  meterReadingId?: string;
  month: number;
  year: number;
  roomFee: number;
  electricityFee?: number;
  waterFee?: number;
  otherFee?: number;
  dueDate: string;
}) => api.post<Invoice>("/invoices", data).then((r) => r.data);

export const bulkCreateInvoices = (data: {
  month: number;
  year: number;
  dueDay?: number;
}) =>
  api
    .post<{ created: any[]; skipped: any[] }>("/invoices/bulk", data)
    .then((r) => r.data);

export const markAsPaid = (id: string, method = "CASH") =>
  api.post(`/invoices/${id}/pay`, { method }).then((r) => r.data);

/** Phase 7: Owner duyệt thanh toán chuyển khoản từ Tenant */
export const confirmPayment = (id: string) =>
  api.post(`/invoices/${id}/confirm-payment`).then((r) => r.data);
