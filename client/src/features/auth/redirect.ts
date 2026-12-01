// หน้าเดิมที่ผู้ใช้พยายามเข้า (ProtectedRoute ส่งมาใน location.state.from)
export function getRedirectPath(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state && typeof state.from === 'string') {
    return state.from
  }
  return '/'
}
