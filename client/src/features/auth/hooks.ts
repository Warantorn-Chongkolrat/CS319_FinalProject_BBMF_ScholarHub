import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query'
import type { AuthResult, SignInInput, SignUpInput } from '../../types'
import { useAuthStore } from '../../stores/authStore'
import { useToastStore } from '../../stores/toastStore'
import { signIn, signUp } from './api'

export function useSignIn(): UseMutationResult<AuthResult, Error, SignInInput> {
  const setAuth = useAuthStore((state) => state.setAuth)
  const showToast = useToastStore((state) => state.show)
  return useMutation({
    mutationFn: signIn,
    onSuccess: ({ token, user }) => {
      setAuth(token, user)
      showToast('success', `ยินดีต้อนรับกลับ, ${user.username}`)
    },
  })
}

export function useSignUp(): UseMutationResult<AuthResult, Error, SignUpInput> {
  const setAuth = useAuthStore((state) => state.setAuth)
  const showToast = useToastStore((state) => state.show)
  return useMutation({
    mutationFn: signUp,
    onSuccess: ({ token, user }) => {
      setAuth(token, user)
      showToast('success', `สมัครสมาชิกสำเร็จ ยินดีต้อนรับ ${user.username}`)
    },
  })
}

// ออกจากระบบ: ล้าง session และ cache "โพสต์ของฉัน"
export function useSignOut(): () => void {
  const signOut = useAuthStore((state) => state.signOut)
  const showToast = useToastStore((state) => state.show)
  const queryClient = useQueryClient()
  return () => {
    signOut()
    queryClient.removeQueries({ queryKey: ['scholarships', 'mine'] })
    showToast('info', 'ออกจากระบบแล้ว')
  }
}
