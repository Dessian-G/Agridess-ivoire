import '../global.css'
import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { useAuthStore } from '../stores/auth'
import { useAutoSyncQueue } from '../hooks/use-auto-sync'
import { useRegisterPushToken } from '../hooks/use-register-push-token'

export default function RootLayout() {
  const hydrate = useAuthStore((s) => s.hydrate)

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  useAutoSyncQueue()
  useRegisterPushToken()

  return <Stack screenOptions={{ headerShown: false }} />
}
