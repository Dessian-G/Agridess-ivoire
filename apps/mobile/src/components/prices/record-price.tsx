import { useState } from 'react'
import * as Location from 'expo-location'
import * as ImagePicker from 'expo-image-picker'
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native'
import { REGIONS, type Unit } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { enqueuePriceEntry } from '../../lib/price-queue'
import { SelectField } from '../select-field'

const UNIT_OPTIONS: { label: string; value: Unit }[] = [
  { label: 'kg', value: 'kg' },
  { label: 'tonne', value: 'tonne' },
  { label: 'sac', value: 'sac' },
]

// Formulaire 100% hors ligne (§5.E, §8) : enqueuePriceEntry écrit toujours
// en local d'abord, qu'on soit en ligne ou non — la synchro se fait à part
// (hooks/use-auto-sync.ts), jamais depuis ce formulaire directement.
export function RecordPrice() {
  const profile = useAuthStore((s) => s.user)
  const [region, setRegion] = useState<string | null>(profile?.region ?? null)
  const [market, setMarket] = useState('')
  const [product, setProduct] = useState('')
  const [priceFcfa, setPriceFcfa] = useState('')
  const [unit, setUnit] = useState<Unit>('kg')
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function handlePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync()
    if (permission.status !== 'granted') return
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 })
    if (!result.canceled && result.assets[0]) setPhotoUri(result.assets[0].uri)
  }

  async function handleSubmit() {
    if (!region) return
    setSubmitting(true)
    setMessage(null)
    try {
      let lat: number | undefined
      let lng: number | undefined
      const permission = await Location.requestForegroundPermissionsAsync()
      if (permission.status === 'granted') {
        const position = await Location.getCurrentPositionAsync({})
        lat = position.coords.latitude
        lng = position.coords.longitude
      }

      await enqueuePriceEntry({
        region,
        market,
        product,
        priceFcfa: Math.round(Number(priceFcfa)),
        unit,
        lat,
        lng,
        recordedAt: new Date().toISOString(),
        localPhotoUri: photoUri ?? undefined,
      })

      setMarket('')
      setProduct('')
      setPriceFcfa('')
      setPhotoUri(null)
      setMessage('Relevé enregistré — sera synchronisé automatiquement.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <View className="gap-3 rounded-2xl bg-white p-4 shadow-sm">
      <Text className="text-sm font-semibold text-slate-900">Nouveau relevé</Text>
      <SelectField
        label="Région"
        value={region}
        options={REGIONS.map((r) => ({ label: r.nom, value: r.id }))}
        onChange={setRegion}
      />
      <TextInput
        value={market}
        onChangeText={setMarket}
        placeholder="Marché (ex : Grand marché de Bouaké)"
        className="rounded-xl border border-slate-300 px-4 py-3 text-base"
      />
      <TextInput
        value={product}
        onChangeText={setProduct}
        placeholder="Produit (ex : Cacao)"
        className="rounded-xl border border-slate-300 px-4 py-3 text-base"
      />
      <View className="flex-row gap-2">
        <TextInput
          value={priceFcfa}
          onChangeText={setPriceFcfa}
          placeholder="Prix (FCFA)"
          keyboardType="number-pad"
          className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-base"
        />
        <View className="w-28">
          <SelectField label="" value={unit} options={UNIT_OPTIONS} onChange={(v) => setUnit(v as Unit)} />
        </View>
      </View>
      <Pressable
        onPress={() => void handlePhoto()}
        className="self-start rounded-full border border-slate-300 px-3 py-1.5"
      >
        <Text className="text-xs font-medium text-slate-700">
          {photoUri ? 'Photo prise ✓' : '+ Photo (facultatif)'}
        </Text>
      </Pressable>
      {message && <Text className="text-sm text-green-700">{message}</Text>}
      <Pressable
        onPress={() => void handleSubmit()}
        disabled={submitting || !region || !market || !product || !priceFcfa}
        className="rounded-xl bg-primary py-3 disabled:opacity-40"
      >
        {submitting ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-center text-base font-semibold text-white">Enregistrer le relevé</Text>
        )}
      </Pressable>
    </View>
  )
}
