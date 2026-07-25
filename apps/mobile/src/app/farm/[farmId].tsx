import { useCallback, useState } from 'react'
import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NEXT_CROP_STATUS, type Crop, type CropStatus } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { advanceCropStatus, createCrop, getCropsForFarm } from '../../repositories/crops'
import { ApiError } from '../../lib/api'
import { SelectField } from '../../components/select-field'
import { SyncStatus } from '../../components/sync-status'
import { PhotoPicker } from '../../components/photo-picker'

const CULTURES = [
  'Cacao',
  'Café',
  'Anacarde (cajou)',
  'Hévéa',
  'Palmier à huile',
  'Manioc',
  'Maïs',
  'Igname',
  'Riz',
  'Banane plantain',
  'Coton',
  'Autre',
].map((c) => ({ label: c, value: c }))

const STATUS_LABELS: Record<CropStatus, string> = {
  semis: 'Semis',
  croissance: 'Croissance',
  recolte: 'Récolte',
  termine: 'Terminée',
}

export default function FarmDetail() {
  const { farmId } = useLocalSearchParams<{ farmId: string }>()
  const accessToken = useAuthStore((s) => s.accessToken)

  const [crops, setCrops] = useState<Crop[] | null>(null)
  const [syncInfo, setSyncInfo] = useState<{ fromCache: boolean; fetchedAt: number } | null>(null)
  const [culture, setCulture] = useState<string | null>(null)
  const [plantedAt, setPlantedAt] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!accessToken || !farmId) return
    const result = await getCropsForFarm(accessToken, farmId)
    setCrops(result.crops)
    setSyncInfo({ fromCache: result.fromCache, fetchedAt: result.fetchedAt })
  }, [accessToken, farmId])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  async function handleAdd() {
    if (!accessToken || !farmId || !culture) return
    setSubmitting(true)
    setError(null)
    try {
      const crop = await createCrop(accessToken, { farmId, culture, plantedAt })
      setCrops((prev) => [...(prev ?? []), crop])
      setCulture(null)
      setPlantedAt('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erreur inattendue.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAdvance(crop: Crop) {
    if (!accessToken) return
    const next = NEXT_CROP_STATUS[crop.status]
    if (!next) return
    const updated = await advanceCropStatus(accessToken, crop.id, next)
    setCrops((prev) => (prev ?? []).map((c) => (c.id === crop.id ? updated : c)))
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <Stack.Screen options={{ title: 'Cultures', headerShown: true }} />
      <View className="flex-1 px-4 py-4">
        {syncInfo && <SyncStatus fromCache={syncInfo.fromCache} fetchedAt={syncInfo.fetchedAt} />}

        <View className="mb-4 gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <Text className="text-sm font-semibold text-slate-900">Ajouter une culture</Text>
          <SelectField label="Culture" value={culture} options={CULTURES} onChange={setCulture} />
          <TextInput
            value={plantedAt}
            onChangeText={setPlantedAt}
            placeholder="Date de plantation (AAAA-MM-JJ)"
            className="rounded-xl border border-slate-300 px-4 py-3 text-base"
          />
          {error && <Text className="text-sm text-red-600">{error}</Text>}
          <Pressable
            onPress={() => void handleAdd()}
            disabled={submitting || !culture || !plantedAt}
            className="rounded-xl bg-primary py-3 disabled:opacity-40"
          >
            {submitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-center text-base font-semibold text-white">Ajouter</Text>
            )}
          </Pressable>
        </View>

        {crops === null ? (
          <ActivityIndicator />
        ) : (
          <FlatList
            data={crops}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={<Text className="text-sm text-slate-500">Aucune culture pour le moment.</Text>}
            renderItem={({ item }) => (
              <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
                <View className="mb-1 flex-row items-center justify-between">
                  <Text className="text-base font-semibold text-slate-900">{item.culture}</Text>
                  <Text className="text-xs text-slate-400">{STATUS_LABELS[item.status]}</Text>
                </View>
                <Text className="mb-2 text-sm text-slate-500">Planté le {item.plantedAt}</Text>
                {NEXT_CROP_STATUS[item.status] && (
                  <Pressable
                    onPress={() => void handleAdvance(item)}
                    className="self-start rounded-full bg-primary px-3 py-1.5"
                  >
                    <Text className="text-xs font-medium text-white">
                      Passer à « {STATUS_LABELS[NEXT_CROP_STATUS[item.status]!]} »
                    </Text>
                  </Pressable>
                )}
                <PhotoPicker photos={item.photos} target={{ kind: 'crop', id: item.id }} />
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  )
}
