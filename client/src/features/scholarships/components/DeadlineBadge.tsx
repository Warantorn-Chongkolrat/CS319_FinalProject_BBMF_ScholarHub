import { daysUntil } from '../../../lib/format'

export default function DeadlineBadge({ deadline }: { deadline: string }): React.JSX.Element {
  const days = daysUntil(deadline)

  if (days < 0) return <span className="badge badge-ghost badge-sm">ปิดรับสมัครแล้ว</span>
  if (days <= 30) return <span className="badge badge-error badge-soft badge-sm">เหลือ {days} วัน</span>
  return <span className="badge badge-success badge-soft badge-sm">เปิดรับสมัคร</span>
}
