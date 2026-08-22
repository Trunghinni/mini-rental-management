import { Request, Response, NextFunction } from "express";
import { registerSchema, loginSchema } from "./auth.schema";
import { registerUser, loginUser, getProfile, updateProfile, changeUserPassword } from "./auth.service";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = await registerUser(registerSchema.parse(req.body));
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await loginUser(loginSchema.parse(req.body));
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try { res.json(await getProfile(req.user!.userId)); } catch (err) { next(err); }
}

export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    const { fullName, phone } = req.body as { fullName?: string; phone?: string };
    res.json(await updateProfile(req.user!.userId, { fullName, phone }));
  } catch (err) { next(err); }
}

export async function changePassword(req: Request, res: Response, next: NextFunction) {
  try {
    const { currentPassword, newPassword } = req.body as { currentPassword: string; newPassword: string };
    res.json(await changeUserPassword(req.user!.userId, currentPassword, newPassword));
  } catch (err) { next(err); }
}
