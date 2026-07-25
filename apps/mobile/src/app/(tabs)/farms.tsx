import { useCallback, useState } from 'react'
import { useFocusEffect, useRouter } from 'expo-router'
import * as Location from 'expo-location'
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { REGIONS, type Farm } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { createFarm, getFarms } from '../../repositories/farms'
import { ApiError } from '../../lib/api'
import { SelectField } from '../../components/select-field'
import { SyncStatus } from '../../components/sync-status'

export default function Farms() {
  const router = useRouter()
  const accessToken = useAuthStore((s) => s.accessToken)
  const userRegion = useAuthStore((s) => s.user?.region ?? null)

  const [farms, setFarms] = useState<Farm[] | null>(null)
  const [syncInfo, setSyncInfo] = useState<{ fromCache: boolean; fetchedAt: number } | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [surfaceHa, setSurfaceHa] = useState('')
  const [region, setRegion] = useState<string | null>(userRegion)
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!accessToken) return
    const result = await getFarms(accessToken)
    setFarms(result.farms)
    setSyncInfo({ fromCache: result.fromCache, fetchedAt: result.fetchedAt })
  }, [accessToken])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  async function handleSubmit() {
    if (!accessToken || !region) return
    setSubmitting(true)
    setError(null)
    try {
      setLocating(true)
      const permission = await Location.requestForegroundPermissionsAsync()
      if (permission.status !== 'granted') {
        throw new Error('Localisation refusée — nécessaire pour enregistrer une parcelle.')
      }
      const position = await Location.getCurrentPositionAsync({})
      setLocating(false)

      const farm = await createFarm(accessToken, {
        name,
        surfaceHa: Number(surfaceHa),
        region,
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      })
      setFarms((prev) => [...(prev ?? []), farm])
      setName('')
      setSurfaceHa('')
      setShowForm(false)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Erreur inattendue.')
    } finally {
      setLocating(false)
      setSubmitting(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="flex-1 px-4 py-4">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-lg font-semibold text-slate-900">Mes fermes</Text>
          <Pressable onPress={() => setShowForm((v) => !v)}>
            <Text className="text-sm font-medium text-primary">{showForm ? 'Annuler' : '+ Ajouter'}</Text>
          </Pressable>
        </View>

        {syncInfo && <SyncStatus fromCache={syncInfo.fromCache} fetchedAt={syncInfo.fetchedAt} />}

        {showForm && (
          <View className="mb-4 gap-3 rounded-2xl bg-white p-4 shadow-sm">
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Nom de la parcelle"
              className="rounded-xl border border-slate-300 px-4 py-3 text-base"
            />
            <TextInput
              value={surfaceHa}
              onChangeText={setSurfaceHa}
              placeholder="Surface (ha)"
              keyboardType="decimal-pad"
              className="rounded-xl border border-slate-300 px-4 py-3 text-base"
            />
            <SelectField
              label="Région"
              value={region}
              options={REGIONS.map((r) => ({ label: r.nom, value: r.id }))}
              onChange={setRegion}
            />
            {error && <Text className="text-sm text-red-600">{error}</Text>}
            <Pressable
              onPress={() => void handleSubmit()}
              disabled={submitting || !name || !surfaceHa || !region}
              className="rounded-xl bg-primary py-3 disabled:opacity-40"
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-center text-base font-semibold text-white">
                  {locating ? 'Localisation…' : 'Enregistrer'}
                </Text>
              )}
            </Pressable>
          </View>
        )}

        {farms === null ? (
          <ActivityIndicator />
        ) : (
          <FlatList
            data={farms}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={<Text className="text-sm text-slate-500">Aucune ferme pour le moment.</Text>}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => router.push(`/farm/${item.id}`)}
                className="mb-3 rounded-2xl bg-white p-4 shadow-sm"
              >
                <Text className="text-base font-semibold text-slate-900">{item.name}</Text>
                <Text className="text-sm text-slate-500">{item.surfaceHa} ha</Text>
              </Pressable>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  )
}
