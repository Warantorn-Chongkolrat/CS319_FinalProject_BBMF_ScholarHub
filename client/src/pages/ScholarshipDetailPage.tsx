import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuthStore } from '../stores/authStore'
import { useDeleteScholarship, useScholarship, useScholarships } from '../features/scholarships/hooks'
import { FUNDING_BADGE, FUNDING_LABELS, LEVEL_LABELS, getFlag } from '../features/scholarships/constants'
import BookmarkButton from '../features/scholarships/components/BookmarkButton'
import DeadlineBadge from '../features/scholarships/components/DeadlineBadge'
import ScholarshipCard from '../features/scholarships/components/ScholarshipCard'
import { DetailSkeleton } from '../components/Skeletons'
import ErrorAlert from '../components/ErrorAlert'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'
import { ApiError, getErrorMessage } from '../lib/api'
import { daysUntil, formatDate } from '../lib/format'

export default function ScholarshipDetailPage(): React.JSX.Element {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const userId = useAuthStore((state) => state.user?.id)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { data: scholarship, isLoading, isError, error, refetch } = useScholarship(id)
  const related = useScholarships(
    { country: scholarship?.country ?? '', status: 'open', sort: 'deadline' },
    { enabled: scholarship !== undefined },
  )
  const deleteMutation = useDeleteScholarship()

  if (!Number.isInteger(id) || id <= 0 || (error instanceof ApiError && error.status === 404)) {
    return (
      <EmptyState
        icon="🗂️"
        title="ไม่พบทุนนี้"
        description="ทุนอาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง"
        action={<Link to="/scholarships" className="btn btn-primary btn-sm">กลับไปหน้าค้นหาทุน</Link>}
      />
    )
  }
  if (isLoading) return <DetailSkeleton />
  if (isError || !scholarship) {
    return <ErrorAlert message={getErrorMessage(error)} onRetry={() => void refetch()} />
  }

  const isOwner = userId === scholarship.authorId
  const days = daysUntil(scholarship.deadline)
  const relatedItems = (related.data ?? []).filter((item) => item.id !== scholarship.id).slice(0, 3)

  const handleDelete = (): void => {
    deleteMutation.mutate(scholarship.id, {
      onSuccess: () => navigate('/my-posts', { replace: true }),
      onSettled: () => setConfirmOpen(false),
    })
  }

  return (
    <div className="space-y-10">
      <div className="breadcrumbs text-sm">
        <ul>
          <li><Link to="/">หน้าแรก</Link></li>
          <li><Link to="/scholarships">ทุนการศึกษา</Link></li>
          <li className="max-w-48 truncate sm:max-w-md">{scholarship.title}</li>
        </ul>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <article className="space-y-6 lg:col-span-2">
          <header className="space-y-3">
            <div className="flex items-center gap-2 text-base-content/70">
              <span className="text-xl leading-none" aria-hidden="true">{getFlag(scholarship.country)}</span>
              <span>{scholarship.country}</span>
            </div>
            <h1 className="text-2xl font-bold leading-snug sm:text-3xl">{scholarship.title}</h1>
            <p className="text-lg text-base-content/70">{scholarship.provider}</p>
            <div className="flex flex-wrap gap-2">
              <span className="badge border-blue-200 bg-blue-100 text-blue-900">{LEVEL_LABELS[scholarship.level]}</span>
              <span className={`badge ${FUNDING_BADGE[scholarship.fundingType]}`}>{FUNDING_LABELS[scholarship.fundingType]}</span>
              <span className="badge border-violet-200 bg-violet-100 text-violet-800">{scholarship.fieldOfStudy}</span>
              <DeadlineBadge deadline={scholarship.deadline} />
            </div>
          </header>

          <section className="card border border-base-300 bg-base-100">
            <div className="card-body">
              <h2 className="card-title text-lg">รายละเอียดทุน</h2>
              <p className="whitespace-pre-line leading-relaxed">{scholarship.description}</p>
            </div>
          </section>

          <section className="card border border-base-300 bg-base-100">
            <div className="card-body">
              <h2 className="card-title text-lg">คุณสมบัติผู้สมัคร</h2>
              <p className="whitespace-pre-line leading-relaxed">{scholarship.eligibility}</p>
            </div>
          </section>
        </article>

        <aside className="space-y-4">
          <div className="card border border-base-300 bg-base-100 lg:sticky lg:top-24">
            <div className="card-body gap-4">
              <div>
                <p className="text-sm text-base-content/60">วันปิดรับสมัคร</p>
                <p className="text-xl font-bold">{formatDate(scholarship.deadline)}</p>
                <p className={`text-sm ${days < 0 ? 'text-base-content/60' : days <= 30 ? 'text-error' : 'text-success'}`}>
                  {days < 0 ? 'ปิดรับสมัครแล้ว' : `เหลืออีก ${days} วัน`}
                </p>
              </div>
              {scholarship.amount && (
                <div>
                  <p className="text-sm text-base-content/60">มูลค่าทุน</p>
                  <p className="font-semibold">{scholarship.amount}</p>
                </div>
              )}
              {scholarship.applyUrl && (
                <a href={scholarship.applyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full">
                  ไปยังเว็บไซต์สมัครทุน
                </a>
              )}
              <BookmarkButton scholarshipId={scholarship.id} variant="full" />
              <div className="divider my-0" />
              <p className="text-sm text-base-content/60">
                โพสต์โดย <span className="font-medium text-base-content">@{scholarship.author.username}</span>
                <br />อัปเดตล่าสุด {formatDate(scholarship.updatedAt)}
              </p>
              {isOwner && (
                <div className="grid grid-cols-2 gap-2">
                  <Link to={`/posts/${scholarship.id}/edit`} className="btn btn-outline btn-sm">แก้ไข</Link>
                  <button type="button" className="btn btn-outline btn-error btn-sm" onClick={() => setConfirmOpen(true)}>
                    ลบโพสต์
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {relatedItems.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold">ทุนอื่นใน {scholarship.country} ที่เปิดรับอยู่</h2>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {relatedItems.map((item) => (
              <ScholarshipCard key={item.id} scholarship={item} />
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="ลบโพสต์ทุนนี้?"
        message={`"${scholarship.title}" จะถูกลบถาวรและไม่สามารถกู้คืนได้`}
        confirmLabel="ลบโพสต์"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
