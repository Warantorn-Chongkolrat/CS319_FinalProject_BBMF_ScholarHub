const DAY_MS = 1000 * 60 * 60 * 24

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })
}

// จำนวนวันก่อนปิดรับสมัคร (ติดลบ = ปิดแล้ว)
export function daysUntil(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / DAY_MS)
}

// วันนี้ (เวลาไทย) ในรูป YYYY-MM-DD ใช้เป็นวันปิดรับสมัครที่เร็วที่สุดที่เลือกได้
export function todayDateInputValue(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' })
}

// แปลง ISO date เป็น YYYY-MM-DD สำหรับ <input type="date">
export function toDateInputValue(iso: string): string {
  const date = new Date(iso)
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
