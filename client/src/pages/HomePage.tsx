import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useFilterStore } from '../stores/filterStore'
import { STUDY_LEVELS, type StudyLevel } from '../types'
import { useScholarships } from '../features/scholarships/hooks'
import { LEVEL_ICONS, LEVEL_LABELS } from '../features/scholarships/constants'
import ScholarshipCard from '../features/scholarships/components/ScholarshipCard'
import { ScholarshipGridSkeleton } from '../components/Skeletons'
import ErrorAlert from '../components/ErrorAlert'
import { getErrorMessage } from '../lib/api'
import { daysUntil } from '../lib/format'
import heroBg from '../assets/hero-bg.png'
import megaphoneIcon from '../assets/megaphone.png'

export default function HomePage(): React.JSX.Element {
  const navigate = useNavigate()
  const setFilters = useFilterStore((state) => state.setFilters)
  const [keyword, setKeyword] = useState('')

  const allQuery = useScholarships({})
  const closingSoonQuery = useScholarships({ status: 'open', sort: 'deadline' })

  const all = allQuery.data ?? []
  const openCount = all.filter((item) => daysUntil(item.deadline) >= 0).length
  const countryCount = new Set(all.map((item) => item.country)).size

  const handleSearch = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    setFilters({ search: keyword.trim() })
    navigate('/scholarships')
  }

  const browseLevel = (level: StudyLevel): void => {
    setFilters({ level })
    navigate('/scholarships')
  }

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section
        className="hero overflow-hidden rounded-box bg-[#0a1a3f] bg-cover bg-center text-white"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        {/* Dark overlay keeps the hero text readable over the bright light streaks */}
        <div className="hero-overlay bg-gradient-to-b from-slate-950/40 via-slate-950/25 to-slate-950/50" />
        <div className="hero-content relative w-full max-w-4xl flex-col px-6 py-14 text-center sm:py-20">
          <span className="badge badge-secondary">Community &amp; Social Impact</span>
          <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
            ค้นหาทุนการศึกษา<br className="sm:hidden" />ที่ใช่สำหรับคุณ
          </h1>
          <p className="max-w-2xl text-white/85 sm:text-lg">
            ศูนย์รวมข้อมูลทุนจากทั่วโลก กรองตามประเทศ ระดับการศึกษา สาขาวิชา และประเภททุน
            พร้อมแบ่งปันทุนที่คุณรู้จักให้คนอื่นได้ใช้โอกาสนี้
          </p>
          <form onSubmit={handleSearch} className="join mt-2 w-full max-w-xl">
            <input
              type="search"
              className="input join-item input-lg w-full text-base-content"
              placeholder="พิมพ์ชื่อทุน หรือผู้ให้ทุน เช่น Chevening, MEXT"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              aria-label="ค้นหาทุน"
            />
            <button type="submit" className="btn btn-secondary join-item btn-lg">ค้นหา</button>
          </form>
        </div>
      </section>

      {/* Stats */}
      <section className="stats stats-vertical w-full border border-base-300 bg-base-100 sm:stats-horizontal">
        {[
          { title: 'ทุนทั้งหมด', value: all.length, desc: 'รวมทุนที่ผู้ใช้โพสต์' },
          { title: 'เปิดรับสมัคร', value: openCount, desc: 'ยังไม่ถึงวันปิดรับ' },
          { title: 'ประเทศ', value: countryCount, desc: 'ปลายทางการศึกษา' },
        ].map((stat) => (
          <div key={stat.title} className="stat place-items-center">
            <div className="stat-title">{stat.title}</div>
            <div className="stat-value text-primary">
              {allQuery.isLoading ? <span className="skeleton inline-block h-9 w-14" /> : stat.value}
            </div>
            <div className="stat-desc">{stat.desc}</div>
          </div>
        ))}
      </section>

      {/* Browse by level */}
      <section className="space-y-5">
        <h2 className="text-2xl font-bold">ค้นหาตามระดับการศึกษา</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {STUDY_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => browseLevel(level)}
              className="card border border-base-300 bg-base-100 p-5 text-center transition hover:border-primary hover:shadow-md"
            >
              {/* Icon is used as a mask so every icon renders in the theme's primary color.
                  Some icon files have more empty space than others, so they are scaled up to look the same size.
                  The book's lines are thin, so the wrapper's drop-shadows thicken its stroke. */}
              <span
                className="mx-auto block"
                style={
                  level === 'MASTER'
                    ? {
                        filter:
                          'drop-shadow(0.35px 0 0 var(--color-primary)) drop-shadow(0 0.35px 0 var(--color-primary))',
                      }
                    : undefined
                }
                aria-hidden="true"
              >
                <span
                  className={`block h-12 w-12 bg-primary ${level === 'DOCTORAL' || level === 'HIGH_SCHOOL' ? 'scale-[1.3]' : level === 'BACHELOR' || level === 'MASTER' ? 'scale-[1.2]' : ''}`}
                  style={{
                    maskImage: `url(${LEVEL_ICONS[level]})`,
                    maskSize: 'contain',
                    maskRepeat: 'no-repeat',
                    maskPosition: 'center',
                  }}
                />
              </span>
              <span className="mt-2 font-semibold">{LEVEL_LABELS[level]}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Closing soon */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold">ใกล้ครบกำหนดการเปิดรับสมัคร</h2>
            <p className="text-base-content/70">รีบสมัครก่อนหมดเวลา</p>
          </div>
          <Link to="/scholarships" className="btn btn-outline btn-primary btn-sm">ดูทุนทั้งหมด →</Link>
        </div>
        {closingSoonQuery.isLoading && <ScholarshipGridSkeleton count={3} />}
        {closingSoonQuery.isError && (
          <ErrorAlert message={getErrorMessage(closingSoonQuery.error)} onRetry={() => void closingSoonQuery.refetch()} />
        )}
        {closingSoonQuery.data && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {closingSoonQuery.data.slice(0, 6).map((scholarship) => (
              <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="card border border-secondary/40 bg-secondary/10">
        <div className="card-body items-center gap-3 text-center sm:flex-row sm:text-left">
          <span
            className="block h-16 w-16 shrink-0 bg-primary"
            style={{
              maskImage: `url(${megaphoneIcon})`,
              maskSize: 'contain',
              maskRepeat: 'no-repeat',
              maskPosition: 'center',
            }}
            aria-hidden="true"
          />
          <div className="flex-1">
            <h2 className="text-xl font-bold">ร่วมส่งต่อโอกาสให้แก่ชุมชน</h2>
            <p className="text-base-content/70">โพสต์ข้อมูลทุนเพื่อให้นักเรียนนักศึกษาคนอื่นเข้าถึงโอกาสได้มากขึ้น</p>
          </div>
          <Link to="/posts/new" className="btn btn-primary">โพสต์ทุน</Link>
        </div>
      </section>
    </div>
  )
}
