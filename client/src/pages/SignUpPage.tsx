import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useSignUp } from '../features/auth/hooks'
import { signUpSchema, toFieldErrors } from '../features/auth/schema'
import { useAuthStore } from '../stores/authStore'
import AuthCard from '../features/auth/components/AuthCard'
import { getRedirectPath } from '../features/auth/redirect'
import type { SignUpInput } from '../types'

const FIELDS: { name: keyof SignUpInput; label: string; type: string; autoComplete: string; placeholder: string }[] = [
  { name: 'username', label: 'Username', type: 'text', autoComplete: 'username', placeholder: 'เช่น scholar_hunter' },
  { name: 'email', label: 'อีเมล', type: 'email', autoComplete: 'email', placeholder: 'you@example.com' },
  { name: 'password', label: 'รหัสผ่าน', type: 'password', autoComplete: 'new-password', placeholder: 'อย่างน้อย 8 ตัวอักษร' },
  { name: 'confirmPassword', label: 'ยืนยันรหัสผ่าน', type: 'password', autoComplete: 'new-password', placeholder: 'กรอกรหัสผ่านอีกครั้ง' },
]

export default function SignUpPage(): React.JSX.Element {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = getRedirectPath(location.state)
  const token = useAuthStore((state) => state.token)
  const signUpMutation = useSignUp()
  const [values, setValues] = useState<SignUpInput>({ username: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (token && !signUpMutation.isSuccess) return <Navigate to={redirectTo} replace />

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    const parsed = signUpSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error.issues))
      return
    }
    setErrors({})
    signUpMutation.mutate(parsed.data, { onSuccess: () => navigate(redirectTo, { replace: true }) })
  }

  return (
    <AuthCard
      title="สมัครสมาชิก"
      subtitle="สร้างบัญชีเพื่อแบ่งปันทุนการศึกษาให้ชุมชน"
      footer={<>มีบัญชีอยู่แล้ว? <Link to="/signin" state={location.state} className="link link-primary">เข้าสู่ระบบ</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-2">
        {signUpMutation.isError && (
          <div role="alert" className="alert alert-error alert-soft text-sm">{signUpMutation.error.message}</div>
        )}
        {FIELDS.map((field) => (
          <fieldset key={field.name} className="fieldset">
            <legend className="fieldset-legend">{field.label}</legend>
            <input
              type={field.type}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              className={`input w-full ${errors[field.name] ? 'input-error' : ''}`}
              value={values[field.name]}
              onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
            />
            {errors[field.name] && <p className="label text-error">{errors[field.name]}</p>}
          </fieldset>
        ))}
        <button type="submit" className="btn btn-primary mt-4 w-full" disabled={signUpMutation.isPending}>
          {signUpMutation.isPending && <span className="loading loading-spinner loading-sm" />}
          สมัครสมาชิก
        </button>
      </form>
    </AuthCard>
  )
}
