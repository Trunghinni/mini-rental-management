import type { NextFunction, Request, Response } from "express";
import { createTenantSchema, updateTenantSchema } from "./tenants.schema";
import * as tenantsService from "./tenants.service";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await tenantsService.listTenants(req.query.search as string));
  } catch (err) {
    next(err);
  }
}
export async function detail(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await tenantsService.getTenantById(req.params.id as string));
  } catch (err) {
    next(err);
  }
}
export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    res
      .status(201)
      .json(
        await tenantsService.createTenant(createTenantSchema.parse(req.body)),
      );
  } catch (err) {
    next(err);
  }
}
export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await tenantsService.updateTenant(
        req.params.id as string,
        updateTenantSchema.parse(req.body),
      ),
    );
  } catch (err) {
    next(err);
  }
}
export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await tenantsService.deleteTenant(req.params.id as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
