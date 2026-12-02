import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import type { FilterOptions } from "../types/api";
import { HttpError, getAuthUser, parseOrThrow, sendSuccess } from "../utils/http";
import {
  idParamSchema,
  scholarshipBodySchema,
  scholarshipQuerySchema,
  type ScholarshipQuery,
} from "../validators/scholarship.schema";

// ทุกครั้งที่ส่งทุนกลับไป แนบชื่อผู้โพสต์ไปด้วย (relation User)
const includeAuthor = { author: { select: { id: true, username: true } } } as const;

function buildWhere(query: ScholarshipQuery): Prisma.ScholarshipWhereInput {
  const where: Prisma.ScholarshipWhereInput = {};
  const now = new Date();

  if (query.ids) where.id = { in: query.ids };
  if (query.country) where.country = query.country;
  if (query.field) where.fieldOfStudy = query.field;
  if (query.level) where.level = query.level;
  if (query.fundingType) where.fundingType = query.fundingType;
  if (query.status === "open") where.deadline = { gte: now };
  if (query.status === "closed") where.deadline = { lt: now };
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { provider: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
    ];
  }
  return where;
}

function buildOrderBy(sort: ScholarshipQuery["sort"]): Prisma.ScholarshipOrderByWithRelationInput {
  if (sort === "deadline") return { deadline: "asc" };
  if (sort === "title") return { title: "asc" };
  return { createdAt: "desc" };
}

// หาทุนตาม id และเช็กว่าผู้ใช้ที่ login เป็นเจ้าของโพสต์
async function findOwnedScholarship(id: number, userId: number): Promise<void> {
  const scholarship = await prisma.scholarship.findUnique({
    where: { id },
    select: { authorId: true },
  });
  if (!scholarship) {
    throw new HttpError(404, `ไม่พบทุน ID: ${id}`);
  }
  if (scholarship.authorId !== userId) {
    throw new HttpError(403, "คุณไม่มีสิทธิ์แก้ไขหรือลบโพสต์ของผู้อื่น");
  }
}

// GET /api/scholarships?search=&country=&field=&level=&fundingType=&status=&sort=&ids=
export async function listScholarships(req: Request, res: Response): Promise<void> {
  const query = parseOrThrow(scholarshipQuerySchema, req.query);
  const scholarships = await prisma.scholarship.findMany({
    where: buildWhere(query),
    orderBy: buildOrderBy(query.sort),
    include: includeAuthor,
  });
  sendSuccess(res, 200, `พบทุนทั้งหมด ${scholarships.length} รายการ`, scholarships);
}

// GET /api/scholarships/filters  ตัวเลือกประเทศ/สาขาที่มีอยู่จริงใน DB
export async function getFilterOptions(_req: Request, res: Response): Promise<void> {
  const [countries, fields] = await Promise.all([
    prisma.scholarship.findMany({
      distinct: ["country"],
      select: { country: true },
      orderBy: { country: "asc" },
    }),
    prisma.scholarship.findMany({
      distinct: ["fieldOfStudy"],
      select: { fieldOfStudy: true },
      orderBy: { fieldOfStudy: "asc" },
    }),
  ]);
  const options: FilterOptions = {
    countries: countries.map((item) => item.country),
    fields: fields.map((item) => item.fieldOfStudy),
  };
  sendSuccess(res, 200, "ดึงตัวเลือกตัวกรองสำเร็จ", options);
}

// GET /api/scholarships/mine  โพสต์ของผู้ใช้ที่ login
export async function listMyScholarships(req: Request, res: Response): Promise<void> {
  const { userId } = getAuthUser(req);
  const scholarships = await prisma.scholarship.findMany({
    where: { authorId: userId },
    orderBy: { createdAt: "desc" },
    include: includeAuthor,
  });
  sendSuccess(res, 200, `คุณมีโพสต์ทั้งหมด ${scholarships.length} รายการ`, scholarships);
}

// GET /api/scholarships/:id
export async function getScholarship(req: Request, res: Response): Promise<void> {
  const { id } = parseOrThrow(idParamSchema, req.params);
  const scholarship = await prisma.scholarship.findUnique({ where: { id }, include: includeAuthor });
  if (!scholarship) {
    throw new HttpError(404, `ไม่พบทุน ID: ${id}`);
  }
  sendSuccess(res, 200, "ดึงข้อมูลทุนสำเร็จ", scholarship);
}

// ชื่อทุนห้ามซ้ำ (เทียบเฉพาะชื่อ ไม่สนตัวพิมพ์เล็ก/ใหญ่) ตอนแก้ไขให้ข้ามทุนของตัวเอง
async function assertUniqueTitle(title: string, excludeId?: number): Promise<void> {
  const duplicate = await prisma.scholarship.findFirst({
    where: {
      title: { equals: title, mode: "insensitive" },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });
  if (duplicate) {
    throw new HttpError(409, `มีทุนชื่อ '${title}' อยู่ในระบบแล้ว กรุณาใช้ชื่ออื่น`);
  }
}

// POST /api/scholarships
export async function createScholarship(req: Request, res: Response): Promise<void> {
  const { userId } = getAuthUser(req);
  const data = parseOrThrow(scholarshipBodySchema, req.body);
  await assertUniqueTitle(data.title);
  const scholarship = await prisma.scholarship.create({
    data: { ...data, authorId: userId },
    include: includeAuthor,
  });
  sendSuccess(res, 201, `โพสต์ทุน '${scholarship.title}' สำเร็จ`, scholarship);
}

// PUT /api/scholarships/:id
export async function updateScholarship(req: Request, res: Response): Promise<void> {
  const { userId } = getAuthUser(req);
  const { id } = parseOrThrow(idParamSchema, req.params);
  const data = parseOrThrow(scholarshipBodySchema, req.body);

  await findOwnedScholarship(id, userId);
  await assertUniqueTitle(data.title, id);
  const scholarship = await prisma.scholarship.update({
    where: { id },
    data,
    include: includeAuthor,
  });
  sendSuccess(res, 200, `แก้ไขทุน '${scholarship.title}' สำเร็จ`, scholarship);
}

// DELETE /api/scholarships/:id
export async function deleteScholarship(req: Request, res: Response): Promise<void> {
  const { userId } = getAuthUser(req);
  const { id } = parseOrThrow(idParamSchema, req.params);

  await findOwnedScholarship(id, userId);
  const deleted = await prisma.scholarship.delete({ where: { id } });
  sendSuccess(res, 200, `ลบทุน '${deleted.title}' สำเร็จ`, { id: deleted.id });
}
