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

export async function payInvoice(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(
      await tenantPortalService.payMyInvoice(
        req.user!.userId,
        req.params.id as string,
      ),
    );
  } catch (err) {
    next(err);
  }
}
