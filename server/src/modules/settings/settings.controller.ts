import type { Request, Response, NextFunction } from "express";
import { upsertSettingSchema, bulkUpsertSettingsSchema } from "./settings.schema";
import * as settingsService from "./settings.service";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await settingsService.listSettings());
  } catch (err) {
    next(err);
  }
}

export async function getByKey(req: Request, res: Response, next: NextFunction) {
  try {
    const key = req.params.key as string;
    const value = await settingsService.getSetting(key);
    res.json({ key, value });
  } catch (err) {
    next(err);
  }
}

export async function upsert(req: Request, res: Response, next: NextFunction) {
  try {
    const key = (req.params.key as string) || req.body.key;
    const value = String(req.body.value);
    const parsed = upsertSettingSchema.parse({ key, value });
    res.json(await settingsService.upsertSetting(parsed.key, parsed.value));
  } catch (err) {
    next(err);
  }
}

export async function bulkUpsert(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const entries = bulkUpsertSettingsSchema.parse(req.body);
    res.json(await settingsService.bulkUpsertSettings(entries));
  } catch (err) {
    next(err);
  }
}
