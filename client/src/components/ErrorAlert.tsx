interface ErrorAlertProps {
  title?: string
  message: string
  onRetry?: () => void
}

// แจ้งเตือนเมื่อดึงข้อมูลไม่สำเร็จ (isError)
export default function ErrorAlert({ title = 'เกิดข้อผิดพลาด', message, onRetry }: ErrorAlertProps): React.JSX.Element {
  return (
    <div role="alert" className="alert alert-error alert-soft items-start">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
      </svg>
      <div className="flex-1">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm">{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-error" onClick={onRetry}>
          ลองใหม่
        </button>
      )}
    </div>
  )
}
