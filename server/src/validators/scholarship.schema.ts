import { z } from "zod";
import { FundingType, StudyLevel } from "@prisma/client";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

// ข้อมูลทุนที่ใช้ทั้งตอนสร้าง (POST) และแก้ไข (PUT)
export const scholarshipBodySchema = z.object({
  title: z
    .string({ error: "กรุณาระบุชื่อทุน" })
    .trim()
    .min(5, "ชื่อทุนต้องมี 5-150 ตัวอักษร")
    .max(150, "ชื่อทุนต้องมี 5-150 ตัวอักษร"),
  provider: z
    .string({ error: "กรุณาระบุผู้ให้ทุน" })
    .trim()
    .min(2, "ชื่อผู้ให้ทุนต้องมี 2-120 ตัวอักษร")
    .max(120, "ชื่อผู้ให้ทุนต้องมี 2-120 ตัวอักษร"),
  description: z
    .string({ error: "กรุณาระบุรายละเอียดทุน" })
    .trim()
    .min(20, "รายละเอียดทุนต้องมีอย่างน้อย 20 ตัวอักษร")
    .max(5000, "รายละเอียดทุนยาวเกิน 5000 ตัวอักษร"),
  eligibility: z
    .string({ error: "กรุณาระบุคุณสมบัติผู้สมัคร" })
    .trim()
    .min(10, "คุณสมบัติผู้สมัครต้องมีอย่างน้อย 10 ตัวอักษร")
    .max(3000, "คุณสมบัติผู้สมัครยาวเกิน 3000 ตัวอักษร"),
  country: z
    .string({ error: "กรุณาระบุประเทศ" })
    .trim()
    .min(2, "กรุณาระบุประเทศ")
    .max(60, "ชื่อประเทศยาวเกินไป"),
  level: z.enum(StudyLevel, { error: "ระดับการศึกษาไม่ถูกต้อง" }),
  fieldOfStudy: z
    .string({ error: "กรุณาระบุสาขาวิชา" })
    .trim()
    .min(2, "กรุณาระบุสาขาวิชา")
    .max(80, "ชื่อสาขาวิชายาวเกินไป"),
  fundingType: z.enum(FundingType, { error: "ประเภททุนไม่ถูกต้อง" }),
  amount: z.string().trim().max(120, "มูลค่าทุนยาวเกิน 120 ตัวอักษร").nullish()
    .transform((value) => (value ? value : null)),
  // วันปิดรับสมัครต้องยังไม่ผ่านไป (client ส่งมาเป็นเวลาสิ้นวันของวันที่เลือก)
  deadline: z.coerce
    .date({ error: "วันปิดรับสมัครไม่ถูกต้อง" })
    .refine((value) => value.getTime() >= Date.now(), "วันปิดรับสมัครต้องไม่เป็นวันที่ผ่านมาแล้ว"),
  // ลิงก์สมัครไม่บังคับ: ว่าง / null = ไม่มีลิงก์
  applyUrl: z
    .union([
      z.literal(""),
      z.url({ error: "ลิงก์สมัครต้องเป็น URL ที่ถูกต้อง (ขึ้นต้นด้วย http:// หรือ https://)" })
        .max(300, "ลิงก์สมัครยาวเกินไป"),
    ])
    .nullish()
    .transform((value) => (value ? value : null)),
});

// query string ของ GET /api/scholarships
export const scholarshipQuerySchema = z.object({
  search: optionalText,
  country: optionalText,
  field: optionalText,
  level: z.enum(StudyLevel, { error: "ระดับการศึกษาไม่ถูกต้อง" }).optional(),
  fundingType: z.enum(FundingType, { error: "ประเภททุนไม่ถูกต้อง" }).optional(),
  status: z.enum(["open", "closed", "all"]).default("all"),
  sort: z.enum(["newest", "deadline", "title"]).default("newest"),
  // ใช้ในหน้า Bookmarks: ?ids=1,5,8
  ids: z
    .string()
    .regex(/^\d+(,\d+)*$/, "ids ต้องเป็นตัวเลขคั่นด้วย ,")
    .transform((value) => value.split(",").map(Number))
    .optional(),
});

export const idParamSchema = z.object({
  id: z.coerce.number({ error: "ID ไม่ถูกต้อง" }).int("ID ไม่ถูกต้อง").positive("ID ไม่ถูกต้อง"),
});

export type ScholarshipBody = z.infer<typeof scholarshipBodySchema>;
export type ScholarshipQuery = z.infer<typeof scholarshipQuerySchema>;
