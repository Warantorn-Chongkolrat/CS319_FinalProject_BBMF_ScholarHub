import type { FundingType, ScholarshipSort, StudyLevel } from '../../types'

export const LEVEL_LABELS: Record<StudyLevel, string> = {
  HIGH_SCHOOL: 'มัธยมศึกษา',
  BACHELOR: 'ปริญญาตรี',
  MASTER: 'ปริญญาโท',
  DOCTORAL: 'ปริญญาเอก',
  SHORT_COURSE: 'หลักสูตรระยะสั้น',
}

export const FUNDING_LABELS: Record<FundingType, string> = {
  FULL: 'ทุนเต็มจำนวน',
  PARTIAL: 'ทุนบางส่วน',
  TUITION_WAIVER: 'ยกเว้นค่าเล่าเรียน',
  LIVING_STIPEND: 'ค่าครองชีพ',
  RESEARCH_GRANT: 'ทุนวิจัย',
}

export const FUNDING_BADGE: Record<FundingType, string> = {
  FULL: 'badge-success',
  PARTIAL: 'badge-warning',
  TUITION_WAIVER: 'badge-info',
  LIVING_STIPEND: 'badge-accent',
  RESEARCH_GRANT: 'badge-secondary',
}

export const LEVEL_ICONS: Record<StudyLevel, string> = {
  HIGH_SCHOOL: '🏫',
  BACHELOR: '🎓',
  MASTER: '📘',
  DOCTORAL: '🔬',
  SHORT_COURSE: '⏱️',
}

// ตัวเลือกในฟอร์มโพสต์ทุน
export const FIELD_OPTIONS: string[] = [
  'Any Field',
  'Agriculture & Environment',
  'Arts & Humanities',
  'Business & Economics',
  'Computer Science',
  'Education',
  'Engineering & Technology',
  'Medicine & Health',
  'Natural Sciences',
  'Social Sciences',
]

export { getFlag } from './countries'

export const SORT_OPTIONS: { value: ScholarshipSort; label: string }[] = [
  { value: 'newest', label: 'โพสต์ล่าสุด' },
  { value: 'deadline', label: 'ใกล้ปิดรับสมัคร' },
  { value: 'title', label: 'ชื่อทุน A-Z' },
]
