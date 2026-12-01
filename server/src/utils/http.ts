import type { Request, Response } from "express";
import type { ZodType } from "zod";
import type { ApiResponse, AuthPayload } from "../types/api";

// Error ที่รู้ status code แน่นอน ให้ errorHandler ส่งกลับไปตามนั้น
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function sendSuccess<T>(res: Response, status: number, message: string, data: T): void {
  const body: ApiResponse<T> = { success: true, message, data };
  res.status(status).json(body);
}

// ตรวจข้อมูลด้วย Zod ถ้าไม่ผ่านโยน 400 พร้อมข้อความแรกที่ผิด
export function parseOrThrow<T>(schema: ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง";
    throw new HttpError(400, message);
  }
  return parsed.data;
}

// ดึงผู้ใช้ที่ login อยู่ (route ที่ผ่าน requireAuth จะมีค่าเสมอ)
export function getAuthUser(req: Request): AuthPayload {
  if (!req.user) {
    throw new HttpError(401, "กรุณาเข้าสู่ระบบก่อน");
  }
  return req.user;
}
