import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  // Handle Zod validation errors
  if (err instanceof ZodError || err?.name === "ZodError") {
    const firstIssue = err.issues?.[0] || err.errors?.[0];
    const message = firstIssue?.message || "Dữ liệu không hợp lệ";
    res.status(400).json({
      message,
      errors: err.issues || err.errors,
    });
    return;
  }

  // Handle Prisma known request errors
  if (err?.code === "P2002") {
    const target = (err.meta?.target as string[])?.join(", ") || "trường dữ liệu";
    res.status(409).json({
      message: `Dữ liệu đã tồn tại trùng lặp (${target}).`,
    });
    return;
  }

  if (err?.code === "P2025") {
    res.status(404).json({
      message: "Không tìm thấy bản ghi được yêu cầu.",
    });
    return;
  }

  if (err?.code === "P2003") {
    res.status(409).json({
      message: "Không thể thực hiện do ràng buộc dữ liệu liên quan.",
    });
    return;
  }

  if (process.env.NODE_ENV !== "test") {
    console.error(err);
  }

  const status = typeof err.status === "number" ? err.status : 500;
  res
    .status(status)
    .json({ message: err.message || "Lỗi hệ thống" });
}

