import { useEffect, useState } from 'react'

// หน่วงค่า (เช่นข้อความค้นหา) ไม่ให้ยิง API ทุกครั้งที่พิมพ์
export function useDebounce<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
