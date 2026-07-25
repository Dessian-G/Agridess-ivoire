import { useCallback, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { ActivityIndicator, FlatList, Text, View } from 'react-native'
import { REGIONS, type MarketPrice } from '@agridess/shared'
import { getPublishedPrices } from '../../repositories/prices'
import { formatFcfa } from '../../lib/format'
import { SelectField } from '../select-field'
import { SyncStatus } from '../sync-status'

export function BrowsePrices() {
  const [region, setRegion] = useState<string | null>(null)
  const [prices, setPrices] = useState<MarketPrice[] | null>(null)
  const [syncInfo, setSyncInfo] = useState<{ fromCache: boolean; fetchedAt: number } | null>(null)

  const load = useCallback(async () => {
    const result = await getPublishedPrices(region ?? undefined)
    setPrices(result.prices)
    setSyncInfo({ fromCache: result.fromCache, fetchedAt: result.fetchedAt })
  }, [region])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  return (
    <View className="flex-1 px-4 py-4">
      <View className="mb-3">
        <SelectField
          label="Région"
          value={region}
          options={[{ label: 'Toutes les régions', value: '' }, ...REGIONS.map((r) => ({ label: r.nom, value: r.id }))]}
          onChange={(v) => setRegion(v || null)}
        />
      </View>

      {syncInfo && <SyncStatus fromCache={syncInfo.fromCache} fetchedAt={syncInfo.fetchedAt} />}

      {prices === null ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={prices}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text className="text-sm text-slate-500">Aucun prix publié pour le moment.</Text>}
          renderItem={({ item }) => (
            <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
              <Text className="text-base font-semibold text-slate-900">{item.product}</Text>
              <Text className="text-sm text-slate-500">
                {item.market} — {formatFcfa(item.priceFcfa)} / {item.unit}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  )
}
