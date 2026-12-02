import { z } from 'zod'
import { FUNDING_TYPES, STUDY_LEVELS, type ScholarshipInput } from '../../types'
import { todayDateInputValue } from '../../lib/format'

// ค่าในฟอร์ม (ทุกช่องเป็น string ก่อนแปลง)
export interface ScholarshipFormValues {
  title: string
  provider: string
  country: string
  level: string
  fieldOfStudy: string
  fundingType: string
  amount: string
  deadline: string
  applyUrl: string
  description: string
  eligibility: string
}

export type ScholarshipFormErrors = Partial<Record<keyof ScholarshipFormValues, string>>

export const EMPTY_FORM: ScholarshipFormValues = {
  title: '',
  provider: '',
  country: '',
  level: '',
  fieldOfStudy: '',
  fundingType: '',
  amount: '',
  deadline: '',
  applyUrl: '',
  description: '',
  eligibility: '',
}

// ตรวจข้อมูลฝั่ง client ก่อนส่ง (Backend ตรวจซ้ำด้วย Zod อีกชั้น)
export const scholarshipFormSchema = z.object({
  title: z.string().trim().min(5, 'ชื่อทุนต้องมี 5-150 ตัวอักษร').max(150, 'ชื่อทุนต้องมี 5-150 ตัวอักษร'),
  provider: z.string().trim().min(2, 'กรุณาระบุผู้ให้ทุน').max(120, 'ชื่อผู้ให้ทุนยาวเกินไป'),
  country: z.string().trim().min(2, 'กรุณาระบุประเทศ').max(60, 'ชื่อประเทศยาวเกินไป'),
  level: z.enum(STUDY_LEVELS, { error: 'กรุณาเลือกระดับการศึกษา' }),
  fieldOfStudy: z.string().trim().min(2, 'กรุณาเลือกสาขาวิชา').max(80, 'ชื่อสาขาวิชายาวเกินไป'),
  fundingType: z.enum(FUNDING_TYPES, { error: 'กรุณาเลือกประเภททุน' }),
  amount: z.string().trim().max(120, 'มูลค่าทุนยาวเกิน 120 ตัวอักษร'),
  deadline: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'กรุณาเลือกวันปิดรับสมัคร')
    // YYYY-MM-DD เทียบแบบ string ได้ตรงตามลำดับวัน
    .refine((value) => value >= todayDateInputValue(), 'วันปิดรับสมัครต้องไม่เป็นวันที่ผ่านมาแล้ว'),
  // ไม่บังคับ: เว้นว่างได้ ถ้ากรอกต้องเป็น URL
  applyUrl: z.union([
    z.literal(''),
    z.url({ error: 'ลิงก์ต้องเป็น URL ที่ถูกต้อง เช่น https://example.org' }).max(300, 'ลิงก์ยาวเกินไป'),
  ]),
  description: z.string().trim().min(20, 'รายละเอียดต้องมีอย่างน้อย 20 ตัวอักษร').max(5000, 'รายละเอียดยาวเกินไป'),
  eligibility: z.string().trim().min(10, 'คุณสมบัติต้องมีอย่างน้อย 10 ตัวอักษร').max(3000, 'คุณสมบัติยาวเกินไป'),
})

export type ValidationResult =
  | { success: true; data: ScholarshipInput }
  | { success: false; errors: ScholarshipFormErrors }

export function validateScholarshipForm(values: ScholarshipFormValues): ValidationResult {
  const parsed = scholarshipFormSchema.safeParse(values)
  if (!parsed.success) {
    const errors: ScholarshipFormErrors = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]
      if (typeof key === 'string' && key in values && !errors[key as keyof ScholarshipFormValues]) {
        errors[key as keyof ScholarshipFormValues] = issue.message
      }
    }
    return { success: false, errors }
  }
  const { amount, deadline, applyUrl, ...rest } = parsed.data
  return {
    success: true,
    data: {
      ...rest,
      amount: amount ? amount : null,
      applyUrl: applyUrl ? applyUrl : null,
      // ปิดรับสมัครตอนสิ้นวัน (เวลาไทย)
      deadline: new Date(`${deadline}T23:59:59+07:00`).toISOString(),
    },
  }
}
