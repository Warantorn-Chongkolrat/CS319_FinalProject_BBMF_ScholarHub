import type { FundingType, ScholarshipSort, StudyLevel } from '../../types'
import schoolIcon from '../../assets/school.png'
import capIcon from '../../assets/cap.png'
import bookIcon from '../../assets/book-open.png'
import microscopeIcon from '../../assets/microscope.png'
import clockIcon from '../../assets/clock.png'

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

// สี tag ประเภททุน: พื้นอ่อน + ตัวหนังสือเข้ม ให้เห็นชัดบนการ์ดสีขาว
export const FUNDING_BADGE: Record<FundingType, string> = {
  FULL: 'border-fuchsia-200 bg-fuchsia-100 text-fuchsia-800',
  PARTIAL: 'border-amber-200 bg-amber-100 text-amber-800',
  TUITION_WAIVER: 'border-sky-200 bg-sky-100 text-sky-800',
  LIVING_STIPEND: 'border-indigo-200 bg-indigo-100 text-indigo-800',
  RESEARCH_GRANT: 'border-teal-200 bg-teal-100 text-teal-800',
}

// ไอคอนระดับการศึกษา (ไฟล์ใน src/assets)
export const LEVEL_ICONS: Record<StudyLevel, string> = {
  HIGH_SCHOOL: schoolIcon,
  BACHELOR: capIcon,
  MASTER: bookIcon,
  DOCTORAL: microscopeIcon,
  SHORT_COURSE: clockIcon,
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
