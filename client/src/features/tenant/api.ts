import { api } from "../../services/api";

export const getMyContract = () =>
  api.get("/tenant-portal/contract").then((r) => r.data);
export const getMyInvoices = () =>
  api.get("/tenant-portal/invoices").then((r) => r.data);
export const getMyInvoice = (id: string) =>
  api.get(`/tenant-portal/invoices/${id}`).then((r) => r.data);
