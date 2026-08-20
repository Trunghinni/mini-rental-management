import { api } from "../../services/api";
import type { Invoice } from "./types";

export const listInvoices = (params?: {
  status?: string;
  month?: number;
  year?: number;
}) => api.get<Invoice[]>("/invoices", { params }).then((r) => r.data);
export const getInvoice = (id: string) =>
  api.get<Invoice>(`/invoices/${id}`).then((r) => r.data);
export const markAsPaid = (id: string, method = "CASH") =>
  api.post(`/invoices/${id}/pay`, { method }).then((r) => r.data);
