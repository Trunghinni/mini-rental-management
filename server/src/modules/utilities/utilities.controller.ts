import type { Request, Response, NextFunction } from "express";
import {
  bulkMeterReadingSchema,
  createMeterReadingSchema,
  updateMeterReadingSchema,
} from "./utilities.schema";
import * as utilitiesService from "./utilities.service";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await utilitiesService.listMeterReadings({
        month: req.query.month ? Number(req.query.month) : undefined,
        year: req.query.year ? Number(req.query.year) : undefined,
        roomId: req.query.roomId as string,
      }),
    );
  } catch (err) {
    next(err);
  }
}
export async function detail(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await utilitiesService.getMeterReadingById(req.params.id as string),
    );
  } catch (err) {
    next(err);
  }
}
export async function upsert(req: Request, res: Response, next: NextFunction) {
  try {
    res
      .status(201)
      .json(
        await utilitiesService.upsertMeterReading(
          createMeterReadingSchema.parse(req.body),
        ),
      );
  } catch (err) {
    next(err);
  }
}
export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await utilitiesService.updateMeterReading(
        req.params.id as string,
        updateMeterReadingSchema.parse(req.body),
      ),
    );
  } catch (err) {
    next(err);
  }
}
export async function bulk(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await utilitiesService.bulkUpsertMeterReadings(
        bulkMeterReadingSchema.parse(req.body),
      ),
    );
  } catch (err) {
    next(err);
  }
}
export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await utilitiesService.deleteMeterReading(req.params.id as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
