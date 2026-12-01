import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/http";
import { verifyToken } from "../utils/jwt";

// ตรวจ header "Authorization: Bearer <token>" ก่อนเข้า route ที่ต้อง login
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new HttpError(401, "กรุณาเข้าสู่ระบบก่อน");
  }

  const payload = verifyToken(header.slice("Bearer ".length));
  if (!payload) {
    throw new HttpError(401, "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่");
  }

  req.user = payload;
  next();
}
