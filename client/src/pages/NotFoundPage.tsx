import { Link } from 'react-router'
import EmptyState from '../components/EmptyState'

export default function NotFoundPage(): React.JSX.Element {
  return (
    <EmptyState
      icon="🧭"
      title="ไม่พบหน้าที่คุณต้องการ (404)"
      description="ลิงก์อาจไม่ถูกต้องหรือหน้านี้ถูกย้ายไปแล้ว"
      action={<Link to="/" className="btn btn-primary btn-sm">กลับหน้าแรก</Link>}
    />
  )
}
