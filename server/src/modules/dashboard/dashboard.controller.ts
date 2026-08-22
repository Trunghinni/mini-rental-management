import type { NextFunction, Request, Response } from "express";
import { dashboardPeriodSchema } from "./dashboard.schema";
import { getDashboardOverview } from "./dashboard.service";

export async function overview(req: Request, res: Response, next: NextFunction) {
  try { res.json(await getDashboardOverview(dashboardPeriodSchema.parse(req.query))); } catch (error) { next(error); }
}
