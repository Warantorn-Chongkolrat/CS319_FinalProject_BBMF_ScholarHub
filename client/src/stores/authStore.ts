import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '../types'

// Client State: session ของผู้ใช้ที่ login (persist ลง localStorage รีเฟรชแล้วยังอยู่)
interface AuthState {
  token: string | null
  user: User | null
  setAuth: (token: string, user: User) => void
  signOut: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      signOut: () => set({ token: null, user: null }),
    }),
    { name: 'scholarhub-auth' },
  ),
)
