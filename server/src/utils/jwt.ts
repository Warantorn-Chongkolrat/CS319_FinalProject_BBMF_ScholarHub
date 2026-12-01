import jwt from "jsonwebtoken";
import { env } from "../config/env";
import type { AuthPayload } from "../types/api";

const TOKEN_EXPIRES_IN = "7d";

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: TOKEN_EXPIRES_IN });
}

// คืนค่า payload ถ้า token ถูกต้อง หรือ null ถ้าไม่ถูกต้อง/หมดอายุ
export function verifyToken(token: string): AuthPayload | null {
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (
      typeof decoded === "object" &&
      typeof decoded["userId"] === "number" &&
      typeof decoded["username"] === "string"
    ) {
      return { userId: decoded["userId"], username: decoded["username"] };
    }
    return null;
  } catch {
    return null;
  }
}
