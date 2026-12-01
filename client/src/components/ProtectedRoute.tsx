import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthStore } from '../stores/authStore'

// หน้าที่ต้อง login ก่อน (Create Post, My Posts, Edit) ถ้ายังไม่ login ส่งไปหน้า Sign In
export default function ProtectedRoute(): React.JSX.Element {
  const token = useAuthStore((state) => state.token)
  const location = useLocation()

  if (!token) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
