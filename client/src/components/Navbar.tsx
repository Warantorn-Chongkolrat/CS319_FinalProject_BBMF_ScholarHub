import { Link, NavLink, useLocation } from 'react-router'
import { useAuthStore } from '../stores/authStore'
import { useBookmarkStore } from '../stores/bookmarkStore'
import { useSignOut } from '../features/auth/hooks'
import logo from '../assets/logo.svg'

const linkClass = ({ isActive }: { isActive: boolean }): string => (isActive ? 'menu-active font-semibold' : '')

export default function Navbar(): React.JSX.Element {
  const user = useAuthStore((state) => state.user)
  const bookmarkCount = useBookmarkStore((state) => state.ids.length)
  const signOut = useSignOut()
  // ส่งต่อหน้าเดิมที่ต้องการไป (ถ้ามี) เมื่อสลับระหว่าง Sign In / Sign Up
  const authState: unknown = useLocation().state

  const navItems = (
    <>
      <li><NavLink to="/" end className={linkClass}>หน้าแรก</NavLink></li>
      <li><NavLink to="/scholarships" className={linkClass}>ค้นหาทุน</NavLink></li>
      {/* แสดงเสมอ ถ้ายังไม่ login จะถูก ProtectedRoute พาไปหน้า Sign In ก่อน */}
      <>
          <li><NavLink to="/my-posts" className={linkClass}>โพสต์ของฉัน</NavLink></li>
          {/* จอเล็กแสดงในเมนู (จอ sm ขึ้นไปเป็นปุ่มสีด้านขวา) */}
          <li className="sm:hidden"><NavLink to="/posts/new" className={linkClass}>+ โพสต์ทุนใหม่</NavLink></li>
      </>
      {!user && (
        <li className="sm:hidden"><NavLink to="/signin" state={authState} className={linkClass}>เข้าสู่ระบบ</NavLink></li>
      )}
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/90 backdrop-blur">
      <nav className="navbar mx-auto max-w-7xl px-2 sm:px-4">
        <div className="navbar-start">
          <div className="dropdown">
            <button type="button" tabIndex={0} className="btn btn-ghost btn-square lg:hidden" aria-label="เปิดเมนู">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <ul tabIndex={0} className="menu dropdown-content z-50 mt-3 w-60 rounded-box bg-base-100 p-2 shadow-lg">
              {navItems}
            </ul>
          </div>
          <Link to="/" className="flex items-center gap-1.5 text-base font-extrabold text-primary sm:gap-2 sm:text-lg">
            <img src={logo} alt="" className="h-7 w-7 sm:h-8 sm:w-8" />
            <span>Scholarship<span className="text-accent">Hub</span></span>
          </Link>
        </div>

        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal gap-1 px-1">{navItems}</ul>
        </div>

        <div className="navbar-end gap-1 sm:gap-2">
          <Link to="/posts/new" className="btn btn-primary btn-sm hidden sm:inline-flex">
            + โพสต์ทุนใหม่
          </Link>
          {/* ไอคอน Bookmark + จำนวนทุนที่บันทึก (จาก Zustand) */}
          <div className="tooltip tooltip-bottom" data-tip="ทุนที่บันทึกไว้">
            <NavLink
              to="/bookmarks"
              aria-label={`ทุนที่บันทึกไว้ ${bookmarkCount} ทุน`}
              className={({ isActive }) => `btn btn-circle btn-ghost ${isActive ? 'btn-active text-primary' : ''}`}
            >
              <div className="indicator">
                {bookmarkCount > 0 && (
                  <span className="badge indicator-item badge-secondary badge-xs">{bookmarkCount}</span>
                )}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-3.5L5 21V5Z" />
                </svg>
              </div>
            </NavLink>
          </div>
          {user ? (
            <div className="dropdown dropdown-end">
              <button type="button" tabIndex={0} className="btn btn-ghost gap-2">
                <div className="avatar avatar-placeholder">
                  <div className="w-8 rounded-full bg-primary text-primary-content">
                    <span className="text-sm uppercase">{user.username.charAt(0)}</span>
                  </div>
                </div>
                <span className="hidden max-w-28 truncate sm:inline">{user.username}</span>
              </button>
              <ul tabIndex={0} className="menu dropdown-content z-50 mt-3 w-56 rounded-box bg-base-100 p-2 shadow-lg">
                <li className="menu-title truncate">{user.email}</li>
                <li><Link to="/my-posts">โพสต์ของฉัน</Link></li>
                <li><Link to="/bookmarks">ทุนที่บันทึกไว้{bookmarkCount > 0 && <span className="badge badge-sm badge-secondary">{bookmarkCount}</span>}</Link></li>
                <li><button type="button" onClick={signOut} className="text-error">ออกจากระบบ</button></li>
              </ul>
            </div>
          ) : (
            <>
              <Link to="/signin" state={authState} className="btn btn-ghost btn-sm hidden sm:inline-flex">เข้าสู่ระบบ</Link>
              <Link to="/signup" state={authState} className="btn btn-primary btn-sm">สมัครสมาชิก</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
