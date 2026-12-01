import { Link } from 'react-router'
import type { Scholarship } from '../../../types'
import { formatDate } from '../../../lib/format'
import { FUNDING_BADGE, FUNDING_LABELS, LEVEL_LABELS, getFlag } from '../constants'
import BookmarkButton from './BookmarkButton'
import DeadlineBadge from './DeadlineBadge'

export default function ScholarshipCard({ scholarship }: { scholarship: Scholarship }): React.JSX.Element {
  const { id, title, provider, country, level, fundingType, fieldOfStudy, deadline } = scholarship

  return (
    <Link
      to={`/scholarships/${id}`}
      className="card group border border-base-300 bg-base-100 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
    >
      <div className="card-body gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-sm text-base-content/70">
            <span className="text-base leading-none" aria-hidden="true">{getFlag(country)}</span>
            <span>{country}</span>
          </div>
          <BookmarkButton scholarshipId={id} />
        </div>

        <div>
          <h3 className="card-title line-clamp-2 text-base leading-snug group-hover:text-primary">{title}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-base-content/60">{provider}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="badge badge-sm border-blue-200 bg-blue-100 text-blue-900">{LEVEL_LABELS[level]}</span>
          <span className={`badge badge-sm ${FUNDING_BADGE[fundingType]}`}>{FUNDING_LABELS[fundingType]}</span>
          <span className="badge badge-sm border-violet-200 bg-violet-100 text-violet-800">{fieldOfStudy}</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-base-200 pt-3 text-sm">
          <span className="text-base-content/70">ปิดรับ {formatDate(deadline)}</span>
          <DeadlineBadge deadline={deadline} />
        </div>
      </div>
    </Link>
  )
}
