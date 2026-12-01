import { daysUntil } from '../../../lib/format'

export default function DeadlineBadge({ deadline }: { deadline: string }): React.JSX.Element {
  const days = daysUntil(deadline)

  if (days < 0) return <span className="badge badge-sm border-slate-300 bg-slate-200 text-slate-700">ปิดรับสมัครแล้ว</span>
  if (days <= 30) return <span className="badge badge-sm border-red-200 bg-red-100 text-red-800">เหลือ {days} วัน</span>
  return <span className="badge badge-sm border-emerald-200 bg-emerald-100 text-emerald-800">เปิดรับสมัคร</span>
}
