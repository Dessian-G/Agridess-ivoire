import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native'
import { brand } from '@agridess/shared'
import { useAuthStore } from '../stores/auth'
import { ApiError } from '../lib/api'

type Props = {
  onRequested: (phone: string) => void
}

export function PhoneEntry({ onRequested }: Props) {
  const requestOtp = useAuthStore((s) => s.requestOtp)
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle)
  const [phone, setPhone] = useState('+225')
  const [submitting, setSubmitting] = useState(false)
  const [googleSubmitting, setGoogleSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit() {
    setSubmitting(true)
    setError(null)
    try {
      await requestOtp(phone)
      onRequested(phone)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Connexion impossible — réessaie.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    setGoogleSubmitting(true)
    setError(null)
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : 'Connexion impossible — réessaie.')
    } finally {
      setGoogleSubmitting(false)
    }
  }

  return (
    <View className="flex-1 justify-center gap-4 px-6">
      <Text className="text-center text-2xl font-bold text-primary">{brand.name}</Text>
      <Text className="mb-4 text-center text-base text-slate-500">{brand.tagline}</Text>

      <Text className="text-sm font-medium text-slate-700">Numéro de téléphone</Text>
      <TextInput
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        placeholder="+225XXXXXXXXXX"
        className="rounded-xl border border-slate-300 px-4 py-3 text-base"
      />

      {error && <Text className="text-sm text-red-600">{error}</Text>}

      <Pressable
        onPress={() => void handleSubmit()}
        disabled={submitting || phone.length < 13}
        className="rounded-xl bg-primary py-3 disabled:opacity-40"
      >
        {submitting ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-center text-base font-semibold text-white">Recevoir un code</Text>
        )}
      </Pressable>

      <View className="flex-row items-center gap-3">
        <View className="h-px flex-1 bg-slate-200" />
        <Text className="text-sm text-slate-400">ou</Text>
        <View className="h-px flex-1 bg-slate-200" />
      </View>

      <Pressable
        onPress={() => void handleGoogleSignIn()}
        disabled={googleSubmitting}
        className="rounded-xl border border-slate-300 py-3 disabled:opacity-40"
      >
        {googleSubmitting ? (
          <ActivityIndicator color="#15803D" />
        ) : (
          <Text className="text-center text-base font-semibold text-slate-700">Continuer avec Google</Text>
        )}
      </Pressable>
    </View>
  )
}
