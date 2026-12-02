import { Link, useNavigate, useParams } from 'react-router'
import { useAuthStore } from '../stores/authStore'
import { useScholarship, useUpdateScholarship } from '../features/scholarships/hooks'
import ScholarshipForm from '../features/scholarships/components/ScholarshipForm'
import type { ScholarshipFormValues } from '../features/scholarships/schema'
import { DetailSkeleton } from '../components/Skeletons'
import ErrorAlert from '../components/ErrorAlert'
import { getErrorMessage } from '../lib/api'
import { toDateInputValue } from '../lib/format'
import type { Scholarship, ScholarshipInput } from '../types'

function toFormValues(scholarship: Scholarship): ScholarshipFormValues {
  return {
    title: scholarship.title,
    provider: scholarship.provider,
    country: scholarship.country,
    level: scholarship.level,
    fieldOfStudy: scholarship.fieldOfStudy,
    fundingType: scholarship.fundingType,
    amount: scholarship.amount ?? '',
    deadline: toDateInputValue(scholarship.deadline),
    applyUrl: scholarship.applyUrl ?? '',
    description: scholarship.description,
    eligibility: scholarship.eligibility,
  }
}

export default function EditPostPage(): React.JSX.Element {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const userId = useAuthStore((state) => state.user?.id)
  const { data: scholarship, isLoading, isError, error, refetch } = useScholarship(id)
  const updateMutation = useUpdateScholarship()

  if (isLoading) return <DetailSkeleton />
  if (isError || !scholarship) {
    return <ErrorAlert message={getErrorMessage(error)} onRetry={() => void refetch()} />
  }
  if (scholarship.authorId !== userId) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <ErrorAlert title="ไม่มีสิทธิ์แก้ไข" message="คุณแก้ไขได้เฉพาะโพสต์ที่คุณสร้างเองเท่านั้น" />
        <Link to="/my-posts" className="btn btn-primary btn-sm">ไปที่โพสต์ของฉัน</Link>
      </div>
    )
  }

  const handleSubmit = (input: ScholarshipInput): void => {
    updateMutation.mutate(
      { id, input },
      { onSuccess: (updated) => navigate(`/scholarships/${updated.id}`) },
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">แก้ไขโพสต์ทุน</h1>
        <p className="line-clamp-1 text-base-content/70">{scholarship.title}</p>
      </div>
      <ScholarshipForm
        key={scholarship.id}
        initialValues={toFormValues(scholarship)}
        submitLabel="บันทึกการแก้ไข"
        isSubmitting={updateMutation.isPending}
        serverError={updateMutation.error?.message ?? null}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
      />
    </div>
  )
}
