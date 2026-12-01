import { useState } from 'react'
import { useFilterStore } from '../../../stores/filterStore'
import { FUNDING_TYPES, STUDY_LEVELS, type ScholarshipStatus } from '../../../types'
import { FUNDING_LABELS, LEVEL_LABELS } from '../constants'
import { useFilterOptions } from '../hooks'

function isLevel(value: string): value is (typeof STUDY_LEVELS)[number] {
  return (STUDY_LEVELS as readonly string[]).includes(value)
}

function isFundingType(value: string): value is (typeof FUNDING_TYPES)[number] {
  return (FUNDING_TYPES as readonly string[]).includes(value)
}

// ตัวกรอง: ประเทศ / ระดับการศึกษา / สาขาวิชา / ประเภททุน / สถานะ
export default function FilterPanel(): React.JSX.Element {
  const filters = useFilterStore((state) => state.filters)
  const setFilter = useFilterStore((state) => state.setFilter)
  const resetFilters = useFilterStore((state) => state.resetFilters)
  const { data: options, isLoading } = useFilterOptions()
  const [isOpen, setIsOpen] = useState(false)
  const activeCount = [filters.country, filters.field, filters.level, filters.fundingType].filter(Boolean).length +
    (filters.status === 'all' ? 0 : 1)

  return (
    // มือถือ: กดปุ่มเพื่อเปิด/ปิดตัวกรอง / จอใหญ่ (lg): แสดงตลอด
    <aside className="card h-fit border border-base-300 bg-base-100 lg:sticky lg:top-24">
      <div className="card-body gap-4 p-4 lg:p-6">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className="flex flex-1 items-center gap-2 text-left font-semibold lg:pointer-events-none"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
          >
            ตัวกรอง
            {activeCount > 0 && <span className="badge badge-primary badge-sm">{activeCount}</span>}
            <span className="ml-auto text-xs opacity-60 lg:hidden">{isOpen ? 'ซ่อน ▲' : 'แสดง ▼'}</span>
          </button>
          <button type="button" className="btn btn-ghost btn-xs" onClick={resetFilters}>
            ล้างทั้งหมด
          </button>
        </div>

        <div className={`${isOpen ? 'flex' : 'hidden'} flex-col gap-4 lg:flex`}>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">ประเทศ</legend>
          <select
            className="select w-full"
            value={filters.country}
            disabled={isLoading}
            onChange={(event) => setFilter('country', event.target.value)}
          >
            <option value="">ทุกประเทศ</option>
            {options?.countries.map((country) => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">ระดับการศึกษา</legend>
          <select
            className="select w-full"
            value={filters.level}
            onChange={(event) => setFilter('level', isLevel(event.target.value) ? event.target.value : '')}
          >
            <option value="">ทุกระดับ</option>
            {STUDY_LEVELS.map((level) => (
              <option key={level} value={level}>{LEVEL_LABELS[level]}</option>
            ))}
          </select>
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">สาขาวิชา</legend>
          <select
            className="select w-full"
            value={filters.field}
            disabled={isLoading}
            onChange={(event) => setFilter('field', event.target.value)}
          >
            <option value="">ทุกสาขา</option>
            {options?.fields.map((field) => (
              <option key={field} value={field}>{field}</option>
            ))}
          </select>
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">ประเภททุน</legend>
          <select
            className="select w-full"
            value={filters.fundingType}
            onChange={(event) => setFilter('fundingType', isFundingType(event.target.value) ? event.target.value : '')}
          >
            <option value="">ทุกประเภท</option>
            {FUNDING_TYPES.map((type) => (
              <option key={type} value={type}>{FUNDING_LABELS[type]}</option>
            ))}
          </select>
        </fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">สถานะ</legend>
          <div className="join w-full">
            {(['all', 'open', 'closed'] as const satisfies readonly ScholarshipStatus[]).map((status) => (
              <input
                key={status}
                type="radio"
                name="status"
                className="btn join-item btn-sm flex-1"
                aria-label={{ all: 'ทั้งหมด', open: 'เปิดรับ', closed: 'ปิดแล้ว' }[status]}
                checked={filters.status === status}
                onChange={() => setFilter('status', status)}
              />
            ))}
          </div>
        </fieldset>
        </div>
      </div>
    </aside>
  )
}
