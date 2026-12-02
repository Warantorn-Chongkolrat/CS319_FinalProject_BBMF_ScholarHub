// ---------- Response กลางจาก Backend ----------
export interface ApiResponse<T> {
  success: boolean
  message: string
  data?: T
}

// ---------- Enums (ตรงกับ prisma/schema.prisma) ----------
export const STUDY_LEVELS = ['HIGH_SCHOOL', 'BACHELOR', 'MASTER', 'DOCTORAL', 'SHORT_COURSE'] as const
export type StudyLevel = (typeof STUDY_LEVELS)[number]

export const FUNDING_TYPES = ['FULL', 'PARTIAL', 'TUITION_WAIVER', 'LIVING_STIPEND', 'RESEARCH_GRANT'] as const
export type FundingType = (typeof FUNDING_TYPES)[number]

// ---------- User / Auth ----------
export interface User {
  id: number
  username: string
  email: string
  createdAt: string
}

export interface AuthResult {
  token: string
  user: User
}

export interface SignInInput {
  email: string
  password: string
}

export interface SignUpInput extends SignInInput {
  username: string
  confirmPassword: string
}

// ---------- Scholarship ----------
export interface ScholarshipAuthor {
  id: number
  username: string
}

export interface Scholarship {
  id: number
  title: string
  provider: string
  description: string
  eligibility: string
  country: string
  level: StudyLevel
  fieldOfStudy: string
  fundingType: FundingType
  amount: string | null
  deadline: string
  applyUrl: string | null
  createdAt: string
  updatedAt: string
  authorId: number
  author: ScholarshipAuthor
}

// ข้อมูลที่ส่งไปตอนสร้าง/แก้ไขทุน
export interface ScholarshipInput {
  title: string
  provider: string
  description: string
  eligibility: string
  country: string
  level: StudyLevel
  fieldOfStudy: string
  fundingType: FundingType
  amount: string | null
  deadline: string
  applyUrl: string | null
}

export type ScholarshipStatus = 'all' | 'open' | 'closed'
export type ScholarshipSort = 'newest' | 'deadline' | 'title'

// ตัวกรองในหน้า Scholarships ('' = ไม่กรอง)
export interface ScholarshipFilters {
  search: string
  country: string
  field: string
  level: StudyLevel | ''
  fundingType: FundingType | ''
  status: ScholarshipStatus
  sort: ScholarshipSort
}

export interface FilterOptions {
  countries: string[]
  fields: string[]
}
