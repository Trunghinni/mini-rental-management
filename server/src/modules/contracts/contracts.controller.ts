import type { Request, Response, NextFunction } from "express";
import {
  createContractSchema,
  terminateContractSchema,
  updateContractSchema,
} from "./contracts.schema";
import * as contractsService from "./contracts.service";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await contractsService.listContracts({
        status: req.query.status as string,
        roomId: req.query.roomId as string,
        tenantId: req.query.tenantId as string,
        search: req.query.search as string,
      }),
    );
  } catch (err) {
    next(err);
  }
}
export async function detail(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await contractsService.getContractById(req.params.id as string));
  } catch (err) {
    next(err);
  }
}
export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    res
      .status(201)
      .json(
        await contractsService.createContract(
          createContractSchema.parse(req.body),
        ),
      );
  } catch (err) {
    next(err);
  }
}
export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await contractsService.updateContract(
        req.params.id as string,
        updateContractSchema.parse(req.body),
      ),
    );
  } catch (err) {
    next(err);
  }
}
export async function terminate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    terminateContractSchema.parse(req.body);
    res.json(await contractsService.terminateContract(req.params.id as string));
  } catch (err) {
    next(err);
  }
}
