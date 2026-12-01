import { useNavigate } from 'react-router'
import { useCreateScholarship } from '../features/scholarships/hooks'
import ScholarshipForm from '../features/scholarships/components/ScholarshipForm'
import type { ScholarshipInput } from '../types'

export default function CreatePostPage(): React.JSX.Element {
  const navigate = useNavigate()
  const createMutation = useCreateScholarship()

  const handleSubmit = (input: ScholarshipInput): void => {
    createMutation.mutate(input, {
      onSuccess: (created) => navigate(`/scholarships/${created.id}`),
    })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">โพสต์ทุนการศึกษา</h1>
        <p className="text-base-content/70">แบ่งปันข้อมูลทุนให้คนอื่นได้ค้นหาและสมัคร ช่องที่มี * จำเป็นต้องกรอก</p>
      </div>
      <ScholarshipForm
        submitLabel="โพสต์ทุน"
        isSubmitting={createMutation.isPending}
        serverError={createMutation.error?.message ?? null}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
      />
    </div>
  )
}
