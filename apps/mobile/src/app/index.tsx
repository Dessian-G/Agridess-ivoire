import { useState } from 'react'
import { Redirect } from 'expo-router'
import { ActivityIndicator, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuthStore } from '../stores/auth'
import { PhoneEntry } from '../components/phone-entry'
import { OtpVerify } from '../components/otp-verify'
import { CompleteProfile } from '../components/complete-profile'

// Étape 2 (Auth) : orchestration simple par état plutôt que par routes
// Expo Router dédiées pour le flux d'auth lui-même. Une fois authentifié
// et le profil complété, on redirige vers le vrai tableau de bord (tabs).
export default function Index() {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const [pendingPhone, setPendingPhone] = useState<string | null>(null)

  function content() {
    if (status === 'loading') {
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator />
        </View>
      )
    }

    if (status === 'signed-out') {
      return pendingPhone ? (
        <OtpVerify phone={pendingPhone} onBack={() => setPendingPhone(null)} />
      ) : (
        <PhoneEntry onRequested={setPendingPhone} />
      )
    }

    // `role` (pas `fullName`) est le bon signal de profil incomplet : les deux
    // flux de connexion créent un compte bare, mais un compte Google arrive
    // déjà avec `fullName` (fourni par Google) sans `role`/`region`/`city`
    // (voir routes/auth.ts côté API) — `role` n'est jamais renseigné avant
    // ce PATCH /users/me, quel que soit le flux.
    if (!user?.role) {
      return <CompleteProfile />
    }

    return <Redirect href="/(tabs)" />
  }

  return <SafeAreaView className="flex-1 bg-white">{content()}</SafeAreaView>
}
