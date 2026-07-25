import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native'
import { useAuthStore } from '../stores/auth'
import { ApiError } from '../lib/api'

type Props = {
  phone: string
  onBack: () => void
}

export function OtpVerify({ phone, onBack }: Props) {
  const verifyOtp = useAuthStore((s) => s.verifyOtp)
  const [code, setCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit() {
    setSubmitting(true)
    setError(null)
    try {
      await verifyOtp(phone, code)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Connexion impossible — réessaie.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <View className="flex-1 justify-center gap-4 px-6">
      <Text className="text-center text-xl font-bold text-slate-900">Code de vérification</Text>
      <Text className="text-center text-sm text-slate-500">Envoyé par SMS au {phone}</Text>

      <TextInput
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="123456"
        className="rounded-xl border border-slate-300 px-4 py-3 text-center text-2xl tracking-widest"
      />

      {error && <Text className="text-center text-sm text-red-600">{error}</Text>}

      <Pressable
        onPress={() => void handleSubmit()}
        disabled={submitting || code.length !== 6}
        className="rounded-xl bg-primary py-3 disabled:opacity-40"
      >
        {submitting ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-center text-base font-semibold text-white">Valider</Text>
        )}
      </Pressable>

      <Pressable onPress={onBack}>
        <Text className="text-center text-sm text-slate-500">Changer de numéro</Text>
      </Pressable>
    </View>
  )
}
