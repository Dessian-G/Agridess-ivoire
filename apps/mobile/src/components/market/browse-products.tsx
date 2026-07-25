import { useCallback, useState } from 'react'
import { useFocusEffect, useRouter } from 'expo-router'
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native'
import { REGIONS, type Product } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { getAvailableProducts } from '../../repositories/products'
import { startConversation } from '../../repositories/messages'
import { formatFcfa } from '../../lib/format'
import { SelectField } from '../select-field'
import { SyncStatus } from '../sync-status'

export function BrowseProducts() {
  const router = useRouter()
  const accessToken = useAuthStore((s) => s.accessToken)
  const [region, setRegion] = useState<string | null>(null)
  const [products, setProducts] = useState<Product[] | null>(null)
  const [syncInfo, setSyncInfo] = useState<{ fromCache: boolean; fetchedAt: number } | null>(null)
  const [contactingId, setContactingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    const result = await getAvailableProducts(region ?? undefined)
    setProducts(result.products)
    setSyncInfo({ fromCache: result.fromCache, fetchedAt: result.fetchedAt })
  }, [region])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  async function handleContact(product: Product) {
    if (!accessToken) return
    setContactingId(product.id)
    try {
      const conversation = await startConversation(accessToken, product.id)
      router.push(`/conversation/${conversation.id}`)
    } finally {
      setContactingId(null)
    }
  }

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

      {products === null ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text className="text-sm text-slate-500">Aucune annonce pour le moment.</Text>}
          renderItem={({ item }) => (
            <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
              <Text className="text-base font-semibold text-slate-900">{item.title}</Text>
              <Text className="mb-2 text-sm text-slate-500">
                {item.quantity} {item.unit} — {formatFcfa(item.priceFcfa)}
              </Text>
              <Pressable
                onPress={() => void handleContact(item)}
                disabled={contactingId === item.id}
                className="self-start rounded-full bg-primary px-3 py-1.5 disabled:opacity-40"
              >
                <Text className="text-xs font-medium text-white">
                  {contactingId === item.id ? 'Ouverture…' : 'Contacter le vendeur'}
                </Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  )
}
