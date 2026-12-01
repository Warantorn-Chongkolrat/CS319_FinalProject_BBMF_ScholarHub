import { useState } from 'react'
import { Link } from 'react-router'
import { useDeleteScholarship, useMyScholarships } from '../features/scholarships/hooks'
import { FUNDING_LABELS, LEVEL_LABELS, getFlag } from '../features/scholarships/constants'
import DeadlineBadge from '../features/scholarships/components/DeadlineBadge'
import { ListSkeleton } from '../components/Skeletons'
import ErrorAlert from '../components/ErrorAlert'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'
import { getErrorMessage } from '../lib/api'
import { formatDate } from '../lib/format'
import type { Scholarship } from '../types'

export default function MyPostsPage(): React.JSX.Element {
  const { data, isLoading, isError, error, refetch } = useMyScholarships()
  const deleteMutation = useDeleteScholarship()
  const [target, setTarget] = useState<Scholarship | null>(null)

  const handleDelete = (): void => {
    if (!target) return
    deleteMutation.mutate(target.id, { onSettled: () => setTarget(null) })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">โพสต์ของฉัน</h1>
          <p className="text-base-content/70">จัดการทุนที่คุณแบ่งปัน แก้ไข หรือลบได้ที่นี่</p>
        </div>
        <Link to="/posts/new" className="btn btn-primary">+ โพสต์ทุนใหม่</Link>
      </div>

      {isLoading && <ListSkeleton />}
      {isError && <ErrorAlert message={getErrorMessage(error)} onRetry={() => void refetch()} />}
      {data?.length === 0 && (
        <EmptyState
          icon="📝"
          title="คุณยังไม่มีโพสต์"
          description="เริ่มแบ่งปันข้อมูลทุนการศึกษาที่คุณรู้จักให้กับชุมชน"
          action={<Link to="/posts/new" className="btn btn-primary btn-sm">โพสต์ทุนแรกของคุณ</Link>}
        />
      )}

      {data && data.length > 0 && (
        <>
          <p className="text-sm text-base-content/70">ทั้งหมด {data.length} โพสต์</p>
          <ul className="space-y-3">
            {data.map((scholarship) => (
              <li key={scholarship.id} className="card border border-base-300 bg-base-100">
                <div className="card-body flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <span className="text-3xl" aria-hidden="true">{getFlag(scholarship.country)}</span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <Link to={`/scholarships/${scholarship.id}`} className="link-hover line-clamp-1 font-semibold">
                      {scholarship.title}
                    </Link>
                    <p className="text-sm text-base-content/60">
                      {LEVEL_LABELS[scholarship.level]} · {FUNDING_LABELS[scholarship.fundingType]} · ปิดรับ {formatDate(scholarship.deadline)}
                    </p>
                    <DeadlineBadge deadline={scholarship.deadline} />
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/posts/${scholarship.id}/edit`} className="btn btn-outline btn-sm flex-1 sm:flex-none">แก้ไข</Link>
                    <button
                      type="button"
                      className="btn btn-outline btn-error btn-sm flex-1 sm:flex-none"
                      onClick={() => setTarget(scholarship)}
                    >
                      ลบ
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={target !== null}
        title="ลบโพสต์ทุนนี้?"
        message={`"${target?.title ?? ''}" จะถูกลบถาวรและไม่สามารถกู้คืนได้`}
        confirmLabel="ลบโพสต์"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  )
}
