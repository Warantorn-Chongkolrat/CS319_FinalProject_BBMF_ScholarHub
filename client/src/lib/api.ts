import type { ApiResponse } from '../types'
import { useAuthStore } from '../stores/authStore'

const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

// Error ที่รู้ status code (เช่น 401, 403, 404) ให้หน้าเว็บแสดงข้อความได้ตรงกรณี
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function isApiResponse(value: unknown): value is ApiResponse<unknown> {
  return typeof value === 'object' && value !== null && 'success' in value && 'message' in value
}

// ฟังก์ชันกลางสำหรับยิง API ทุกตัว: แนบ token อัตโนมัติ และแปลง { success, message, data }
export async function request<T>(path: string, method: HttpMethod = 'GET', body?: unknown): Promise<T> {
  const token = useAuthStore.getState().token
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  let res: Response
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบว่า Backend (Port 3000) ทำงานอยู่')
  }

  const json: unknown = await res.json().catch(() => null)
  const message = isApiResponse(json) ? json.message : 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์'

  if (!res.ok) {
    // token หมดอายุ/ไม่ถูกต้อง: ออกจากระบบให้อัตโนมัติ
    if (res.status === 401 && token) useAuthStore.getState().signOut()
    throw new ApiError(res.status, message)
  }
  if (!isApiResponse(json)) {
    throw new ApiError(res.status, 'รูปแบบข้อมูลจากเซิร์ฟเวอร์ไม่ถูกต้อง')
  }
  return json.data as T
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ'
}
