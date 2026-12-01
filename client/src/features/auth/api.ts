import { request } from '../../lib/api'
import type { AuthResult, SignInInput, SignUpInput } from '../../types'

export const signIn = (input: SignInInput): Promise<AuthResult> => request<AuthResult>('/auth/signin', 'POST', input)

export const signUp = (input: SignUpInput): Promise<AuthResult> => request<AuthResult>('/auth/signup', 'POST', input)
