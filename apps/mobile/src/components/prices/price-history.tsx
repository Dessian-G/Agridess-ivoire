import { useCallback, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { ActivityIndicator, FlatList, Text, View } from 'react-native'
import type { MarketPrice, MarketPriceStatus } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { getMyPriceHistory } from '../../repositories/prices'
import { getPendingPriceEntries, type PendingPriceEntry } from '../../lib/price-queue'
import { formatFcfa } from '../../lib/format'

const STATUS_LABELS: Record<MarketPriceStatus, string> = {
  draft: 'En validation',
  published: 'Publié',
}

type Row =
  | ({ kind: 'pending' } & PendingPriceEntry)
  | ({ kind: 'synced' } & MarketPrice)

// Combine les relevés pas encore synchronisés (uniquement locaux, SQLite,
// pas encore d'id serveur) et l'historique confirmé par l'API — §5.E
// ("Historique des relevés", base de rémunération éventuelle des agents).
export function PriceHistory() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const [rows, setRows] = useState<Row[] | null>(null)

  const load = useCallback(async () => {
    if (!accessToken) return
    const [history, pending] = await Promise.all([getMyPriceHistory(accessToken), getPendingPriceEntries()])
    setRows([
      ...pending.map((p): Row => ({ kind: 'pending', ...p })),
      ...history.prices.map((s): Row => ({ kind: 'synced', ...s })),
    ])
  }, [accessToken])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  if (rows === null) return <ActivityIndicator className="mt-4" />

  return (
    <FlatList
      className="px-4"
      data={rows}
      keyExtractor={(item, index) => (item.kind === 'synced' ? item.id : `pending-${index}`)}
      ListEmptyComponent={<Text className="mt-4 text-sm text-slate-500">Aucun relevé pour le moment.</Text>}
      contentContainerClassName="gap-3 py-4"
      renderItem={({ item }) => (
        <View className="rounded-2xl bg-white p-4 shadow-sm">
          <View className="mb-1 flex-row items-center justify-between">
            <Text className="text-base font-semibold text-slate-900">{item.product}</Text>
            <Text className={`text-xs font-medium ${item.kind === 'pending' ? 'text-orange-600' : 'text-slate-400'}`}>
              {item.kind === 'pending' ? 'En attente de synchro' : STATUS_LABELS[item.status]}
            </Text>
          </View>
          <Text className="text-sm text-slate-500">
            {item.market} — {formatFcfa(item.priceFcfa)} / {item.unit}
          </Text>
        </View>
      )}
    />
  )
}
