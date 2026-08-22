import type { Request, Response, NextFunction } from "express";
import * as service from "./payments.service";

/** POST /api/payments/vnpay/create — tạo URL redirect sang VNPay */
export async function createPaymentUrl(req: Request, res: Response, next: NextFunction) {
  try {
    const { invoiceId } = req.body as { invoiceId: string };
    if (!invoiceId) {
      const err: any = new Error("invoiceId là bắt buộc."); err.status = 400; throw err;
    }
    const ipAddr =
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ??
      req.socket.remoteAddress ??
      "127.0.0.1";
    const result = await service.createVnpayUrl(invoiceId, ipAddr);
    res.json(result);
  } catch (err) { next(err); }
}

/** GET /api/payments/vnpay/return — VNPay redirect browser sau thanh toán */
export async function vnpayReturn(req: Request, res: Response, next: NextFunction) {
  try {
    const query = req.query as Record<string, string>;
    const invoiceId = query["invoiceId"] ?? "";
    const result = await service.verifyVnpayReturn(query, invoiceId);
    // Redirect frontend với kết quả
    const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:5173";
    const status = result.success ? "success" : "failed";
    res.redirect(`${CLIENT_URL}/owner/payments/result?status=${status}&invoiceId=${invoiceId}`);
  } catch (err) { next(err); }
}

/** GET /api/payments/vnpay/ipn — VNPay server gọi ngầm để xác nhận giao dịch */
export async function vnpayIpn(req: Request, res: Response, next: NextFunction) {
  try {
    const query = req.query as Record<string, string>;
    const result = await service.handleVnpayIpn(query);
    res.json(result);
  } catch (err) { next(err); }
}
