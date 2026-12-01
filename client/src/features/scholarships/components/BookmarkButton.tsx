import { useBookmarkStore } from '../../../stores/bookmarkStore'

interface BookmarkButtonProps {
  scholarshipId: number
  variant?: 'icon' | 'full'
}

// กด bookmark / ยกเลิก (เก็บ id ใน Zustand + persist)
export default function BookmarkButton({ scholarshipId, variant = 'icon' }: BookmarkButtonProps): React.JSX.Element {
  const isBookmarked = useBookmarkStore((state) => state.ids.includes(scholarshipId))
  const toggle = useBookmarkStore((state) => state.toggle)
  const label = isBookmarked ? 'ยกเลิกบันทึกทุน' : 'บันทึกทุนนี้'

  const icon = (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-3.5L5 21V5Z" />
    </svg>
  )

  if (variant === 'full') {
    return (
      <button
        type="button"
        className={`btn w-full ${isBookmarked ? 'btn-secondary' : 'btn-outline btn-secondary'}`}
        aria-pressed={isBookmarked}
        onClick={() => toggle(scholarshipId)}
      >
        {icon}
        {isBookmarked ? 'บันทึกไว้แล้ว' : 'บันทึกทุนนี้'}
      </button>
    )
  }

  return (
    <button
      type="button"
      className={`btn btn-circle btn-sm ${isBookmarked ? 'btn-secondary' : 'btn-ghost'}`}
      aria-label={label}
      aria-pressed={isBookmarked}
      title={label}
      onClick={(event) => {
        event.preventDefault() // ไม่ให้คลิกทะลุไปเปิดหน้ารายละเอียด
        toggle(scholarshipId)
      }}
    >
      {icon}
    </button>
  )
}
