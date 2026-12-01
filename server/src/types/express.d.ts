import type { AuthPayload } from "./api";

// เพิ่ม req.user ให้ Express Request (ตั้งค่าโดย requireAuth middleware)
declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export {};
