import type { Request, Response, NextFunction } from "express";
import {
  bulkCreateInvoiceSchema,
  createInvoiceSchema,
  markAsPaidSchema,
} from "./invoices.schema";
import * as invoicesService from "./invoices.service";


export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await invoicesService.listInvoices({
        status: req.query.status as string,
        month: req.query.month ? Number(req.query.month) : undefined,
        year: req.query.year ? Number(req.query.year) : undefined,
        contractId: req.query.contractId as string,
      }),
    );
  } catch (err) {
    next(err);
  }
}

export async function detail(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await invoicesService.getInvoiceById(req.params.id as string));
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    res
      .status(201)
      .json(
        await invoicesService.createInvoice(
          createInvoiceSchema.parse(req.body),
        ),
      );
  } catch (err) {
    next(err);
  }
}

export async function bulkCreate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(
      await invoicesService.bulkCreateInvoices(
        bulkCreateInvoiceSchema.parse(req.body),
      ),
    );
  } catch (err) {
    next(err);
  }
}

export async function markAsPaid(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(
      await invoicesService.markInvoiceAsPaid(
        req.params.id as string,
        markAsPaidSchema.parse(req.body),
      ),
    );
  } catch (err) {
    next(err);
  }
}

/**
 * Phase 7: Owner duyệt xác nhận thanh toán từ Tenant
 */
export async function confirmPayment(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(
      await invoicesService.confirmPayment(req.params.id as string),
    );
  } catch (err) {
    next(err);
  }
}
