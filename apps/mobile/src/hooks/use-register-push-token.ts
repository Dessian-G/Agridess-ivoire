import { useEffect } from 'react'
import { registerForPushNotifications } from '../lib/push-registration'
import { apiFetch } from '../lib/api'
import { useAuthStore } from '../stores/auth'

// Réenregistre le token à chaque connexion — le token Expo peut changer
// (réinstallation, changement d'appareil), voir PATCH /users/me/push-token.
export function useRegisterPushToken() {
  const status = useAuthStore((s) => s.status)
  const accessToken = useAuthStore((s) => s.accessToken)

  useEffect(() => {
    if (status !== 'signed-in' || !accessToken) return

    registerForPushNotifications()
      .then((token) => {
        if (!token) return
        return apiFetch('/users/me/push-token', { method: 'PATCH', body: { pushToken: token }, accessToken })
      })
      .catch(() => undefined)
  }, [status, accessToken])
}
