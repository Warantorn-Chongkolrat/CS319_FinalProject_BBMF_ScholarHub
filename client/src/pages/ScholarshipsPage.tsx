import { useFilterStore } from '../stores/filterStore'
import { useDebounce } from '../hooks/useDebounce'
import { useScholarships } from '../features/scholarships/hooks'
import { SORT_OPTIONS } from '../features/scholarships/constants'
import type { ScholarshipSort } from '../types'
import FilterPanel from '../features/scholarships/components/FilterPanel'
import ScholarshipCard from '../features/scholarships/components/ScholarshipCard'
import { ScholarshipGridSkeleton } from '../components/Skeletons'
import ErrorAlert from '../components/ErrorAlert'
import EmptyState from '../components/EmptyState'
import { getErrorMessage } from '../lib/api'

// มือถือ 1 ใบ / แท็บเล็ต-โน้ตบุ๊ก 2 ใบ / จอใหญ่ (1536px ขึ้นไป) 3 ใบต่อแถว
const GRID_CLASS = 'grid gap-5 sm:grid-cols-2 2xl:grid-cols-3'

function isSort(value: string): value is ScholarshipSort {
  return SORT_OPTIONS.some((option) => option.value === value)
}

export default function ScholarshipsPage(): React.JSX.Element {
  const filters = useFilterStore((state) => state.filters)
  const setFilter = useFilterStore((state) => state.setFilter)
  const resetFilters = useFilterStore((state) => state.resetFilters)

  // หน่วงคำค้นหา 400ms ก่อนยิง API
  const debouncedSearch = useDebounce(filters.search)
  const { data, isLoading, isError, error, refetch, isFetching } = useScholarships({ ...filters, search: debouncedSearch })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">ทุนการศึกษาทั้งหมด</h1>
        <p className="text-base-content/70">ค้นหาและกรองทุนให้ตรงกับเป้าหมายของคุณ</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <FilterPanel />

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="input w-full">
              <svg className="h-4 w-4 opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="search"
                placeholder="ค้นหาชื่อทุน ผู้ให้ทุน หรือรายละเอียด"
                value={filters.search}
                onChange={(event) => setFilter('search', event.target.value)}
              />
            </label>
            <select
              className="select sm:w-56"
              aria-label="เรียงลำดับ"
              value={filters.sort}
              onChange={(event) => isSort(event.target.value) && setFilter('sort', event.target.value)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          <div className="flex h-6 items-center gap-2 text-sm text-base-content/70">
            {data && <span>พบ {data.length} ทุน</span>}
            {isFetching && !isLoading && <span className="loading loading-dots loading-xs" aria-label="กำลังอัปเดต" />}
          </div>

          {isLoading && <ScholarshipGridSkeleton gridClass={GRID_CLASS} />}
          {isError && <ErrorAlert message={getErrorMessage(error)} onRetry={() => void refetch()} />}
          {data?.length === 0 && (
            <EmptyState
              icon="🔍"
              title="ไม่พบทุนที่ตรงกับเงื่อนไข"
              description="ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองบางส่วน"
              action={<button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>ล้างตัวกรอง</button>}
            />
          )}
          {data && data.length > 0 && (
            <div className={GRID_CLASS}>
              {data.map((scholarship) => (
                <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
