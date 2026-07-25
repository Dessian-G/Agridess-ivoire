import { create } from 'zustand'
import type { CompleteProfile, User } from '@agridess/shared'
import { apiFetch } from '../lib/api'
import { clearTokens, loadTokens, saveTokens } from '../lib/token-storage'

type AuthStatus = 'loading' | 'signed-out' | 'signed-in'

type AuthState = {
  status: AuthStatus
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  hydrate: () => Promise<void>
  requestOtp: (phone: string) => Promise<void>
  verifyOtp: (phone: string, code: string) => Promise<void>
  completeProfile: (data: CompleteProfile) => Promise<void>
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: 'loading',
  user: null,
  accessToken: null,
  refreshToken: null,

  async hydrate() {
    const tokens = await loadTokens()
    if (!tokens) {
      set({ status: 'signed-out' })
      return
    }

    try {
      const user = await apiFetch<User>('/users/me', { accessToken: tokens.accessToken })
      set({ status: 'signed-in', user, ...tokens })
    } catch {
      // Jeton d'accès expiré (durée de vie courte, 15min) : on tente un
      // rafraîchissement avant d'abandonner la session.
      try {
        const { accessToken } = await apiFetch<{ accessToken: string }>('/auth/refresh', {
          method: 'POST',
          body: { refreshToken: tokens.refreshToken },
        })
        const user = await apiFetch<User>('/users/me', { accessToken })
        await saveTokens(accessToken, tokens.refreshToken)
        set({ status: 'signed-in', user, accessToken, refreshToken: tokens.refreshToken })
      } catch {
        await clearTokens()
        set({ status: 'signed-out', user: null, accessToken: null, refreshToken: null })
      }
    }
  },

  async requestOtp(phone) {
    await apiFetch('/auth/otp/request', { method: 'POST', body: { phone } })
  },

  async verifyOtp(phone, code) {
    const result = await apiFetch<{ accessToken: string; refreshToken: string; user: User }>(
      '/auth/otp/verify',
      { method: 'POST', body: { phone, code } },
    )
    await saveTokens(result.accessToken, result.refreshToken)
    set({
      status: 'signed-in',
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    })
  },

  async completeProfile(data) {
    const { accessToken } = get()
    if (!accessToken) throw new Error('Non authentifié')
    const user = await apiFetch<User>('/users/me', { method: 'PATCH', body: data, accessToken })
    set({ user })
  },

  async logout() {
    await clearTokens()
    set({ status: 'signed-out', user: null, accessToken: null, refreshToken: null })
  },
}))
