import { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { useAuthStore } from '../../stores/auth'
import { generateCalendar } from '../../repositories/assistant'
import { useNetworkStatus } from '../../hooks/use-network-status'
import { ApiError } from '../../lib/api'

export function Calendar() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const online = useNetworkStatus()
  const [calendar, setCalendar] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleGenerate() {
    if (!accessToken) return
    setLoading(true)
    setError(null)
    try {
      setCalendar(await generateCalendar(accessToken))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Assistant indisponible.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView contentContainerClassName="gap-4 p-4">
      {!online && (
        <View className="rounded-lg bg-orange-50 px-3 py-2">
          <Text className="text-xs text-orange-700">Connexion requise pour générer le calendrier.</Text>
        </View>
      )}
      <Pressable
        onPress={() => void handleGenerate()}
        disabled={!online || loading}
        className="rounded-xl bg-primary py-3 disabled:opacity-40"
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-center text-base font-semibold text-white">Générer mon calendrier agricole</Text>
        )}
      </Pressable>
      {error && <Text className="text-sm text-red-600">{error}</Text>}
      {calendar && (
        <View className="rounded-2xl bg-white p-4 shadow-sm">
          <Text className="text-sm leading-6 text-slate-700">{calendar}</Text>
        </View>
      )}
    </ScrollView>
  )
}
