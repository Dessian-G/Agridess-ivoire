import { useCallback, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native'
import { REGIONS, type Product, type Unit } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { createProduct, getMyProducts, setProductAvailability } from '../../repositories/products'
import { ApiError } from '../../lib/api'
import { formatFcfa } from '../../lib/format'
import { SelectField } from '../select-field'
import { PhotoPicker } from '../photo-picker'
import { SyncStatus } from '../sync-status'

const UNIT_OPTIONS: { label: string; value: Unit }[] = [
  { label: 'kg', value: 'kg' },
  { label: 'tonne', value: 'tonne' },
  { label: 'sac', value: 'sac' },
]

export function MyListings() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const profile = useAuthStore((s) => s.user)

  const [products, setProducts] = useState<Product[] | null>(null)
  const [syncInfo, setSyncInfo] = useState<{ fromCache: boolean; fetchedAt: number } | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState<Unit>('kg')
  const [priceFcfa, setPriceFcfa] = useState('')
  const [region, setRegion] = useState<string | null>(profile?.region ?? null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!accessToken) return
    const result = await getMyProducts(accessToken)
    setProducts(result.products)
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
      const product = await createProduct(accessToken, {
        title,
        quantity: Number(quantity),
        unit,
        priceFcfa: Math.round(Number(priceFcfa)),
        region,
      })
      setProducts((prev) => [product, ...(prev ?? [])])
      setTitle('')
      setQuantity('')
      setPriceFcfa('')
      setShowForm(false)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Ton compte n'est peut-être pas encore vérifié par un administrateur.",
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggle(product: Product) {
    if (!accessToken) return
    const updated = await setProductAvailability(accessToken, product.id, !product.available)
    setProducts((prev) => (prev ?? []).map((p) => (p.id === product.id ? updated : p)))
  }

  return (
    <View className="flex-1 px-4 py-4">
      <View className="mb-3 flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-slate-900">Mes annonces</Text>
        <Pressable onPress={() => setShowForm((v) => !v)}>
          <Text className="text-sm font-medium text-primary">{showForm ? 'Annuler' : '+ Publier'}</Text>
        </Pressable>
      </View>

      {profile && !profile.verified && (
        <View className="mb-3 rounded-lg bg-orange-50 px-3 py-2">
          <Text className="text-xs text-orange-700">
            Compte en attente de vérification par un administrateur. Tu peux préparer ton annonce, mais la
            publication sera refusée tant que ton compte n&apos;est pas vérifié.
          </Text>
        </View>
      )}

      {syncInfo && <SyncStatus fromCache={syncInfo.fromCache} fetchedAt={syncInfo.fetchedAt} />}

      {showForm && (
        <View className="mb-4 gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Produit (ex : Cacao séché)"
            className="rounded-xl border border-slate-300 px-4 py-3 text-base"
          />
          <View className="flex-row gap-2">
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              placeholder="Quantité"
              keyboardType="decimal-pad"
              className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-base"
            />
            <View className="w-28">
              <SelectField label="" value={unit} options={UNIT_OPTIONS} onChange={(v) => setUnit(v as Unit)} />
            </View>
          </View>
          <TextInput
            value={priceFcfa}
            onChangeText={setPriceFcfa}
            placeholder="Prix (FCFA / unité)"
            keyboardType="number-pad"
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
            disabled={submitting || !title || !quantity || !priceFcfa || !region}
            className="rounded-xl bg-primary py-3 disabled:opacity-40"
          >
            {submitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-center text-base font-semibold text-white">Publier</Text>
            )}
          </Pressable>
        </View>
      )}

      {products === null ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text className="text-sm text-slate-500">Aucune annonce pour le moment.</Text>}
          renderItem={({ item }) => (
            <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
              <View className="mb-1 flex-row items-center justify-between">
                <Text className="text-base font-semibold text-slate-900">{item.title}</Text>
                <Text className={`text-xs font-medium ${item.available ? 'text-green-700' : 'text-slate-400'}`}>
                  {item.available ? 'Disponible' : 'Retiré'}
                </Text>
              </View>
              <Text className="mb-2 text-sm text-slate-500">
                {item.quantity} {item.unit} — {formatFcfa(item.priceFcfa)}
              </Text>
              <Pressable
                onPress={() => void handleToggle(item)}
                className="mb-2 self-start rounded-full border border-slate-300 px-3 py-1.5"
              >
                <Text className="text-xs font-medium text-slate-700">
                  {item.available ? 'Retirer du marché' : 'Remettre en vente'}
                </Text>
              </Pressable>
              <PhotoPicker photos={item.photos} target={{ kind: 'product', id: item.id }} />
            </View>
          )}
        />
      )}
    </View>
  )
}
