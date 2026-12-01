import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api'

// TanStack Query = Server Cache (ข้อมูลทั้งหมดจาก Database อยู่ที่นี่ ไม่เก็บซ้ำใน Zustand)
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // ถือว่าข้อมูลสดใหม่ 1 นาที
      gcTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
      // ไม่ต้อง retry กรณี 4xx (เช่น 404 ไม่พบทุน)
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 2,
    },
  },
})
