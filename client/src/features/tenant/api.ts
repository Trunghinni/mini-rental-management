import { api } from "../../services/api";

export const getMyContract = () =>
  api.get("/tenant-portal/contract").then((r) => r.data);

export const getMyInvoices = () =>
  api.get("/tenant-portal/invoices").then((r) => r.data);

export const getMyInvoice = (id: string) =>
  api.get(`/tenant-portal/invoices/${id}`).then((r) => r.data);

/**
 * Phase 7: Tenant gửi xác nhận đã chuyển khoản.
 * Tạo Payment PENDING — không tự đổi Invoice sang PAID.
 * Owner sẽ duyệt sau.
 */
export const requestPaymentConfirmation = (
  id: string,
  data: { proofNote?: string },
) =>
  api
    .post(`/tenant-portal/invoices/${id}/pay`, data)
    .then((r) => r.data);

// VNPay thật — redirect browser sang cổng thanh toán
export const createVnpayUrl = (invoiceId: string) =>
  api.post<{ paymentUrl: string }>("/payments/vnpay/create", { invoiceId }).then((r) => r.data);

export const getMyMeterReadings = () =>
  api.get("/tenant-portal/meter-readings").then((r) => r.data);

export const listMyRepairs = () =>
  api.get("/repairs/my").then((r) => r.data);

export const createMyRepair = (data: {
  roomId: string;
  title: string;
  category: string;
  description?: string;
  priority?: string;
  imageUrl?: string;
}) => api.post("/repairs/my", data).then((r) => r.data);
