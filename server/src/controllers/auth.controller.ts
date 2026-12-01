import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import type { AuthResult, PublicUser } from "../types/api";
import { HttpError, getAuthUser, parseOrThrow, sendSuccess } from "../utils/http";
import { signToken } from "../utils/jwt";
import { signInSchema, signUpSchema } from "../validators/auth.schema";

const SALT_ROUNDS = 10;

// เลือกเฉพาะ field ที่ปลอดภัยส่งกลับให้ client
const publicUserSelect = { id: true, username: true, email: true, createdAt: true } as const;

function buildAuthResult(user: PublicUser): AuthResult {
  return { token: signToken({ userId: user.id, username: user.username }), user };
}

// POST /api/auth/signup
export async function signUp(req: Request, res: Response): Promise<void> {
  const { username, email, password } = parseOrThrow(signUpSchema, req.body);

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { email: true },
  });
  if (existing) {
    const field = existing.email === email ? `อีเมล '${email}'` : `username '${username}'`;
    throw new HttpError(409, `${field} มีผู้ใช้งานแล้ว`);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { username, email, passwordHash },
    select: publicUserSelect,
  });

  sendSuccess(res, 201, "สมัครสมาชิกสำเร็จ", buildAuthResult(user));
}

// POST /api/auth/signin
export async function signIn(req: Request, res: Response): Promise<void> {
  const { email, password } = parseOrThrow(signInSchema, req.body);

  const user = await prisma.user.findUnique({ where: { email } });
  const isValid = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !isValid) {
    throw new HttpError(401, "อีเมลหรือรหัสผ่านไม่ถูกต้อง");
  }

  const { id, username, createdAt } = user;
  sendSuccess(res, 200, "เข้าสู่ระบบสำเร็จ", buildAuthResult({ id, username, email, createdAt }));
}

// GET /api/auth/me
export async function getMe(req: Request, res: Response): Promise<void> {
  const { userId } = getAuthUser(req);
  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
  if (!user) {
    throw new HttpError(401, "ไม่พบผู้ใช้นี้ กรุณาเข้าสู่ระบบใหม่");
  }
  sendSuccess(res, 200, "ดึงข้อมูลผู้ใช้สำเร็จ", user);
}
