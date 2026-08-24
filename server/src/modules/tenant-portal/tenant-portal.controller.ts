import type { Request, Response, NextFunction } from "express";
import * as tenantPortalService from "./tenant-portal.service";

export async function myContract(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(await tenantPortalService.getMyContract(req.user!.userId));
  } catch (err) {
    next(err);
  }
}

export async function myInvoices(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(await tenantPortalService.listMyInvoices(req.user!.userId));
  } catch (err) {
    next(err);
  }
}

export async function myInvoiceDetail(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(
      await tenantPortalService.getMyInvoiceById(
        req.user!.userId,
        req.params.id as string,
      ),
    );
  } catch (err) {
    next(err);
  }
}

export async function myMeterReadings(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(await tenantPortalService.listMyMeterReadings(req.user!.userId));
  } catch (err) {
    next(err);
  }
}

/**
 * Phase 7: Tenant gửi yêu cầu xác nhận đã chuyển khoản.
 * Body: { proofNote?: string }
 * Kết quả: Payment PENDING được tạo, Invoice chưa đổi status.
 */
export async function payInvoice(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(
      await tenantPortalService.requestPaymentConfirmation(
        req.user!.userId,
        req.params.id as string,
        req.body?.proofNote,
      ),
    );
  } catch (err) {
    next(err);
  }
}
