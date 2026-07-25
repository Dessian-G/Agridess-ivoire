import { create } from 'zustand'
import type { User } from '@agridess/shared'
import { apiFetch } from '../lib/api'
import { clearTokens, loadTokens, saveTokens } from '../lib/token-storage'

type AuthStatus = 'loading' | 'signed-out' | 'signed-in'

type AuthState = {
  status: AuthStatus
  user: User | null
  accessToken: string | null
  hydrate: () => Promise<void>
  requestOtp: (phone: string) => Promise<void>
  verifyOtp: (phone: string, code: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  status: 'loading',
  user: null,
  accessToken: null,

  async hydrate() {
    const tokens = loadTokens()
    if (!tokens) {
      set({ status: 'signed-out' })
      return
    }
    try {
      const user = await apiFetch<User>('/users/me', { accessToken: tokens.accessToken })
      set({ status: 'signed-in', user, accessToken: tokens.accessToken })
    } catch {
      try {
        const { accessToken } = await apiFetch<{ accessToken: string }>('/auth/refresh', {
          method: 'POST',
          body: { refreshToken: tokens.refreshToken },
        })
        const user = await apiFetch<User>('/users/me', { accessToken })
        saveTokens(accessToken, tokens.refreshToken)
        set({ status: 'signed-in', user, accessToken })
      } catch {
        clearTokens()
        set({ status: 'signed-out', user: null, accessToken: null })
      }
    }
  },

  async requestOtp(phone) {
    await apiFetch('/auth/otp/request', { method: 'POST', body: { phone } })
  },

  async verifyOtp(phone, code) {
    const result = await apiFetch<{ accessToken: string; refreshToken: string; user: User }>('/auth/otp/verify', {
      method: 'POST',
      body: { phone, code },
    })
    saveTokens(result.accessToken, result.refreshToken)
    set({ status: 'signed-in', user: result.user, accessToken: result.accessToken })
  },

  logout() {
    clearTokens()
    set({ status: 'signed-out', user: null, accessToken: null })
  },
}))
