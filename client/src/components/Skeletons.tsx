// Loading Skeleton ระหว่างรอข้อมูลจาก API (isLoading)

export function ScholarshipCardSkeleton(): React.JSX.Element {
  return (
    <div className="card border border-base-300 bg-base-100">
      <div className="card-body gap-3">
        <div className="flex justify-between">
          <div className="skeleton h-8 w-8 rounded-full" />
          <div className="skeleton h-8 w-8 rounded-full" />
        </div>
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-4 w-3/5" />
        <div className="flex gap-2">
          <div className="skeleton h-5 w-20" />
          <div className="skeleton h-5 w-24" />
        </div>
        <div className="skeleton mt-2 h-4 w-1/2" />
      </div>
    </div>
  )
}

export function ScholarshipGridSkeleton({
  count = 6,
  gridClass = 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3',
}: {
  count?: number
  gridClass?: string
}): React.JSX.Element {
  return (
    <div className={gridClass} aria-busy="true" aria-label="กำลังโหลด">
      {Array.from({ length: count }, (_, index) => (
        <ScholarshipCardSkeleton key={index} />
      ))}
    </div>
  )
}

export function DetailSkeleton(): React.JSX.Element {
  return (
    <div className="grid gap-6 lg:grid-cols-3" aria-busy="true" aria-label="กำลังโหลด">
      <div className="space-y-4 lg:col-span-2">
        <div className="skeleton h-6 w-32" />
        <div className="skeleton h-10 w-full" />
        <div className="skeleton h-5 w-2/3" />
        <div className="skeleton h-40 w-full" />
        <div className="skeleton h-28 w-full" />
      </div>
      <div className="skeleton h-72 w-full" />
    </div>
  )
}

export function ListSkeleton({ rows = 4 }: { rows?: number }): React.JSX.Element {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="กำลังโหลด">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-box border border-base-300 bg-base-100 p-4">
          <div className="skeleton h-10 w-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-3/5" />
            <div className="skeleton h-3 w-2/5" />
          </div>
          <div className="skeleton hidden h-8 w-24 sm:block" />
        </div>
      ))}
    </div>
  )
}
