import { Request, Response, NextFunction } from "express";
import { createRoomSchema, updateRoomSchema } from "./rooms.schema";
import * as roomsService from "./rooms.service";

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await roomsService.listRooms({
        search: req.query.search as string,
        status: req.query.status as string,
      }),
    );
  } catch (err) {
    next(err);
  }
}

export async function detail(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await roomsService.getRoomById(req.params.id as string));
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    res
      .status(201)
      .json(await roomsService.createRoom(createRoomSchema.parse(req.body)));
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(
      await roomsService.updateRoom(
        req.params.id as string,
        updateRoomSchema.parse(req.body),
      ),
    );
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await roomsService.deleteRoom(req.params.id as string);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
