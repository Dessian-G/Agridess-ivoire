import { create } from 'zustand'
import type { CompleteProfile, User } from '@agridess/shared'
import { apiFetch, setRefreshHandler } from '../lib/api'
import { clearTokens, loadTokens, saveTokens } from '../lib/token-storage'
import { signInWithGoogle as signInWithGoogleNative } from '../lib/google-signin'

type AuthStatus = 'loading' | 'signed-out' | 'signed-in'

type AuthState = {
  status: AuthStatus
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  hydrate: () => Promise<void>
  requestOtp: (phone: string) => Promise<void>
  verifyOtp: (phone: string, code: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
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

    // Le jeton d'accès (15 min) est peut-être déjà expiré au lancement de
    // l'app : on le renseigne avant l'appel pour que le rafraîchissement
    // automatique de apiFetch (voir performRefresh ci-dessous) trouve bien
    // le refreshToken dans le store si besoin.
    set({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken })

    try {
      const user = await apiFetch<User>('/users/me', { accessToken: tokens.accessToken })
      set({ status: 'signed-in', user })
    } catch {
      // apiFetch a déjà tenté un rafraîchissement automatique : si on arrive
      // ici, la session est vraiment expirée (refreshToken aussi invalide).
      await clearTokens()
      set({ status: 'signed-out', user: null, accessToken: null, refreshToken: null })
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

  async signInWithGoogle() {
    const idToken = await signInWithGoogleNative()
    if (!idToken) return // annulé par l'utilisateur — pas d'erreur à afficher

    const result = await apiFetch<{ accessToken: string; refreshToken: string; user: User }>(
      '/auth/google',
      { method: 'POST', body: { idToken } },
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

// Rafraîchissement automatique en pleine session : injecté dans apiFetch
// (voir lib/api.ts) plutôt qu'importé là-bas, pour éviter tout import
// circulaire. Les 401 concurrents partagent le même appel /auth/refresh en
// vol au lieu d'en déclencher un par requête.
let refreshInFlight: Promise<string | null> | null = null

async function performRefresh(): Promise<string | null> {
  const { refreshToken } = useAuthStore.getState()
  if (!refreshToken) return null

  try {
    const { accessToken } = await apiFetch<{ accessToken: string }>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    })
    await saveTokens(accessToken, refreshToken)
    useAuthStore.setState({ accessToken })
    return accessToken
  } catch {
    // refreshToken lui-même expiré ou invalide (30 jours) : session finie.
    await clearTokens()
    useAuthStore.setState({ status: 'signed-out', user: null, accessToken: null, refreshToken: null })
    return null
  }
}

setRefreshHandler(() => {
  if (!refreshInFlight) {
    refreshInFlight = performRefresh().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
})
