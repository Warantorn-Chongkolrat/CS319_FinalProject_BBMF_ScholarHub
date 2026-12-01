import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: string
  title: string
  description: string
  action?: ReactNode
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-3 rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center">
      <span className="text-5xl" aria-hidden="true">{icon}</span>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="max-w-md text-sm text-base-content/70">{description}</p>
      {action}
    </div>
  )
}
