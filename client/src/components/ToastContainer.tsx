import { useToastStore, type ToastType } from '../stores/toastStore'

const ALERT_CLASS: Record<ToastType, string> = {
  success: 'alert-success',
  error: 'alert-error',
  info: 'alert-info',
}

export default function ToastContainer(): React.JSX.Element {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <div className="toast toast-end toast-bottom z-50">
      {toasts.map((toast) => (
        <div key={toast.id} role="status" className={`alert ${ALERT_CLASS[toast.type]} shadow-lg`}>
          <span className="max-w-xs text-sm">{toast.message}</span>
          <button type="button" className="btn btn-ghost btn-xs" aria-label="ปิด" onClick={() => dismiss(toast.id)}>
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
