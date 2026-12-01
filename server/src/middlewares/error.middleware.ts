import type { ErrorRequestHandler, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import type { ApiResponse } from "../types/api";
import { HttpError } from "../utils/http";

function sendError(res: Response, status: number, message: string): void {
  const body: ApiResponse<never> = { success: false, message };
  res.status(status).json(body);
}

// route ที่ไม่มีอยู่จริง
export function notFoundHandler(req: Request, res: Response): void {
  sendError(res, 404, `ไม่พบ endpoint ${req.method} ${req.originalUrl}`);
}

// ดัก error ทุก route ไว้ที่เดียว (Express 5 ส่ง error จาก async handler มาที่นี่ให้เอง)
export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  if (err instanceof HttpError) {
    sendError(res, err.status, err.message);
    return;
  }

  // body ที่ส่งมาไม่ใช่ JSON ที่ถูกต้อง
  if (err instanceof SyntaxError) {
    sendError(res, 400, "รูปแบบ JSON ไม่ถูกต้อง");
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      sendError(res, 409, "ข้อมูลนี้มีอยู่ในระบบแล้ว");
      return;
    }
    if (err.code === "P2025") {
      sendError(res, 404, "ไม่พบข้อมูลที่ต้องการ");
      return;
    }
  }

  console.error(err);
  sendError(res, 500, "เกิดข้อผิดพลาดที่เซิร์ฟเวอร์");
};
