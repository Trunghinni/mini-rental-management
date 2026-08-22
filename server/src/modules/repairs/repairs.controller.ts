import type { NextFunction, Request, Response } from "express";
import { createRepairSchema, updateRepairSchema } from "./repairs.schema";
import * as service from "./repairs.service";
export async function list(req: Request, res: Response, next: NextFunction) { try { res.json(await service.listRepairs(req.query.status as string)); } catch (error) { next(error); } }
export async function detail(req: Request, res: Response, next: NextFunction) { try { res.json(await service.getRepair(req.params.id as string)); } catch (error) { next(error); } }
export async function update(req: Request, res: Response, next: NextFunction) { try { res.json(await service.updateRepair(req.params.id as string, updateRepairSchema.parse(req.body))); } catch (error) { next(error); } }
export async function myList(req: Request, res: Response, next: NextFunction) { try { res.json(await service.listMyRepairs(req.user!.userId)); } catch (error) { next(error); } }
export async function myCreate(req: Request, res: Response, next: NextFunction) { try { res.status(201).json(await service.createMyRepair(req.user!.userId, createRepairSchema.parse(req.body))); } catch (error) { next(error); } }
