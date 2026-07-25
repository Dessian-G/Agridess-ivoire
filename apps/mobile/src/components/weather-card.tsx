import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import type { Weather } from '@agridess/shared'
import { useAuthStore } from '../stores/auth'
import { getWeather } from '../repositories/weather'
import { SyncStatus } from './sync-status'

// Météo du jour (§5.A) — cache réseau-d'abord 6h côté serveur (§3) et repli
// SQLite côté mobile si hors ligne (§8), comme toutes les autres lectures.
export function WeatherCard() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const profile = useAuthStore((s) => s.user)
  const [weather, setWeather] = useState<Weather | null | undefined>(undefined)
  const [syncInfo, setSyncInfo] = useState<{ fromCache: boolean; fetchedAt: number } | null>(null)

  useEffect(() => {
    if (!accessToken || !profile?.city) return
    getWeather(accessToken, profile.city, profile.region)
      .then((result) => {
        setWeather(result.weather)
        setSyncInfo({ fromCache: result.fromCache, fetchedAt: result.fetchedAt })
      })
      .catch(() => setWeather(null))
  }, [accessToken, profile?.city, profile?.region])

  if (weather === undefined) {
    return (
      <View className="rounded-2xl bg-white p-4 shadow-sm">
        <ActivityIndicator />
      </View>
    )
  }

  if (weather === null) {
    return (
      <View className="rounded-2xl bg-white p-4 shadow-sm">
        <Text className="text-sm text-slate-500">Météo indisponible pour le moment.</Text>
      </View>
    )
  }

  return (
    <View className="rounded-2xl bg-white p-4 shadow-sm">
      <Text className="text-sm font-medium text-slate-500">{weather.city}</Text>
      <Text className="text-3xl font-bold text-slate-900">{Math.round(weather.temperature)}°C</Text>
      <Text className="text-sm capitalize text-slate-600">{weather.forecast}</Text>
      {weather.rainMm > 0 && <Text className="text-sm text-blue-600">{weather.rainMm} mm de pluie (1h)</Text>}
      {syncInfo && <SyncStatus fromCache={syncInfo.fromCache} fetchedAt={syncInfo.fetchedAt} />}
    </View>
  )
}
