import type { ReactNode } from 'react'
import logo from '../../../assets/logo.svg'

interface AuthCardProps {
  title: string
  subtitle: string
  footer: ReactNode
  children: ReactNode
}

export default function AuthCard({ title, subtitle, footer, children }: AuthCardProps): React.JSX.Element {
  return (
    <div className="flex justify-center py-6">
      <div className="card w-full max-w-md border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body">
          <div className="mb-2 text-center">
            <img src={logo} alt="" className="mx-auto mb-3 h-12 w-12" />
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-sm text-base-content/70">{subtitle}</p>
          </div>
          {children}
          <p className="mt-4 text-center text-sm">{footer}</p>
        </div>
      </div>
    </div>
  )
}
