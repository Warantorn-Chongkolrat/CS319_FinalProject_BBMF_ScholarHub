import { Link } from 'react-router'

export default function Footer(): React.JSX.Element {
  return (
    <footer className="mt-16 bg-neutral text-neutral-content">
      <div className="footer mx-auto max-w-7xl p-10 sm:footer-horizontal">
        <aside className="max-w-sm">
          <p className="text-lg font-bold">Scholarship Hub</p>
          <p className="text-sm opacity-80">
            ศูนย์รวมข้อมูลทุนการศึกษา ช่วยให้ทุกคนเข้าถึงโอกาสทางการศึกษาได้ง่ายขึ้น และแบ่งปันทุนให้กับชุมชน
          </p>
        </aside>
        <nav>
          <h6 className="footer-title">เมนู</h6>
          <Link to="/scholarships" className="link link-hover">ค้นหาทุน</Link>
          <Link to="/bookmarks" className="link link-hover">ทุนที่บันทึกไว้</Link>
          <Link to="/posts/new" className="link link-hover">โพสต์ทุน</Link>
        </nav>
        <nav>
          <h6 className="footer-title">หมายเหตุ</h6>
          <p className="max-w-xs text-sm opacity-80">
            ข้อมูลทุนเป็นข้อมูลตัวอย่างเพื่อการศึกษา (CS319 Final Project) กรุณาตรวจสอบรายละเอียดล่าสุดกับเว็บไซต์ผู้ให้ทุน
          </p>
        </nav>
      </div>
    </footer>
  )
}
