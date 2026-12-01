import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useSignIn } from '../features/auth/hooks'
import { signInSchema, toFieldErrors } from '../features/auth/schema'
import { useAuthStore } from '../stores/authStore'
import AuthCard from '../features/auth/components/AuthCard'
import { getRedirectPath } from '../features/auth/redirect'

export default function SignInPage(): React.JSX.Element {
  const navigate = useNavigate()
  const location = useLocation()
  const token = useAuthStore((state) => state.token)
  const signInMutation = useSignIn()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const redirectTo = getRedirectPath(location.state)

  if (token && !signInMutation.isSuccess) return <Navigate to={redirectTo} replace />

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    const parsed = signInSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error.issues))
      return
    }
    setErrors({})
    signInMutation.mutate(parsed.data, { onSuccess: () => navigate(redirectTo, { replace: true }) })
  }

  return (
    <AuthCard
      title="เข้าสู่ระบบ"
      subtitle="เข้าสู่ระบบเพื่อโพสต์และจัดการทุนของคุณ"
      footer={<>ยังไม่มีบัญชี? <Link to="/signup" state={location.state} className="link link-primary">สมัครสมาชิก</Link></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-2">
        {redirectTo !== '/' && !signInMutation.isError && (
          <div role="status" className="alert alert-info alert-soft text-sm">
            กรุณาเข้าสู่ระบบหรือสมัครสมาชิกก่อน แล้วระบบจะพาไปยังหน้าที่คุณเลือกต่อ
          </div>
        )}
        {signInMutation.isError && (
          <div role="alert" className="alert alert-error alert-soft text-sm">{signInMutation.error.message}</div>
        )}
        <fieldset className="fieldset">
          <legend className="fieldset-legend">อีเมล</legend>
          <input
            type="email"
            autoComplete="email"
            className={`input w-full ${errors['email'] ? 'input-error' : ''}`}
            placeholder="you@example.com"
            value={values.email}
            onChange={(event) => setValues({ ...values, email: event.target.value })}
          />
          {errors['email'] && <p className="label text-error">{errors['email']}</p>}
        </fieldset>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">รหัสผ่าน</legend>
          <input
            type="password"
            autoComplete="current-password"
            className={`input w-full ${errors['password'] ? 'input-error' : ''}`}
            placeholder="••••••••"
            value={values.password}
            onChange={(event) => setValues({ ...values, password: event.target.value })}
          />
          {errors['password'] && <p className="label text-error">{errors['password']}</p>}
        </fieldset>
        <button type="submit" className="btn btn-primary mt-4 w-full" disabled={signInMutation.isPending}>
          {signInMutation.isPending && <span className="loading loading-spinner loading-sm" />}
          เข้าสู่ระบบ
        </button>
      </form>
    </AuthCard>
  )
}
