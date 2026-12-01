import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useBookmarkStore } from '../stores/bookmarkStore'
import { useScholarshipsByIds } from '../features/scholarships/hooks'
import ScholarshipCard from '../features/scholarships/components/ScholarshipCard'
import { ScholarshipGridSkeleton } from '../components/Skeletons'
import ErrorAlert from '../components/ErrorAlert'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'
import { getErrorMessage } from '../lib/api'

export default function BookmarksPage(): React.JSX.Element {
  // Zustand เก็บแค่ id -> ข้อมูลทุนจริงดึงจาก Server ผ่าน TanStack Query
  const ids = useBookmarkStore((state) => state.ids)
  const keepOnly = useBookmarkStore((state) => state.keepOnly)
  const clear = useBookmarkStore((state) => state.clear)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { data, isLoading, isError, error, refetch } = useScholarshipsByIds(ids)

  // เรียงตามลำดับที่ bookmark (ล่าสุดก่อน)
  const scholarships = useMemo(
    () => (data ?? []).filter((item) => ids.includes(item.id)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)),
    [data, ids],
  )

  // ถ้าทุนบางตัวถูกลบจาก DB แล้ว ให้ตัด id นั้นออกจาก bookmark
  useEffect(() => {
    if (data && data.length < ids.length) keepOnly(data.map((item) => item.id))
  }, [data, ids.length, keepOnly])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">ทุนที่บันทึกไว้</h1>
          <p className="text-base-content/70">บันทึกอยู่ในเบราว์เซอร์นี้ {ids.length} ทุน</p>
        </div>
        {ids.length > 0 && (
          <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => setConfirmOpen(true)}>
            ล้างรายการทั้งหมด
          </button>
        )}
      </div>

      {ids.length === 0 && (
        <EmptyState
          icon="🔖"
          title="ยังไม่มีทุนที่บันทึกไว้"
          description="กดไอคอน bookmark บนการ์ดทุนหรือหน้ารายละเอียด เพื่อเก็บทุนที่สนใจไว้ดูภายหลัง"
          action={<Link to="/scholarships" className="btn btn-primary btn-sm">ไปค้นหาทุน</Link>}
        />
      )}
      {ids.length > 0 && isLoading && <ScholarshipGridSkeleton count={Math.min(ids.length, 6)} />}
      {isError && <ErrorAlert message={getErrorMessage(error)} onRetry={() => void refetch()} />}
      {scholarships.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {scholarships.map((scholarship) => (
            <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="ล้างทุนที่บันทึกไว้ทั้งหมด?"
        message="รายการ bookmark ทั้งหมดในเบราว์เซอร์นี้จะถูกลบ"
        confirmLabel="ล้างทั้งหมด"
        onConfirm={() => {
          clear()
          setConfirmOpen(false)
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
