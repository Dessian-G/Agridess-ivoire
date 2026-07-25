import { useState } from 'react'
import * as ImagePicker from 'expo-image-picker'
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native'
import { enqueuePhotoUpload, type PhotoTarget } from '../lib/upload-queue'

type Props = {
  photos: string[]
  target: PhotoTarget
}

// Sélecteur + galerie réutilisé pour les photos de cultures et de produits
// (§5.B, §5.D, §8). enqueuePhotoUpload ne fait que mettre en file — les
// URI locales tout juste prises restent affichées ici (avec un badge "en
// attente") jusqu'à ce que le parent recharge les données depuis l'API une
// fois l'upload confirmé.
export function PhotoPicker({ photos, target }: Props) {
  const [pendingLocalUris, setPendingLocalUris] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handlePick() {
    setError(null)
    const permission = await ImagePicker.requestCameraPermissionsAsync()
    if (permission.status !== 'granted') {
      setError('Accès à la caméra refusé.')
      return
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 })
    if (result.canceled || !result.assets[0]) return

    const uri = result.assets[0].uri
    setBusy(true)
    try {
      await enqueuePhotoUpload(uri, target)
      setPendingLocalUris((prev) => [...prev, uri])
    } catch {
      setError("Échec de l'ajout de la photo.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <View className="mt-2">
      <View className="flex-row flex-wrap gap-2">
        {photos.map((url) => (
          <Image key={url} source={{ uri: url }} className="h-16 w-16 rounded-lg" />
        ))}
        {pendingLocalUris
          .filter((uri) => !photos.includes(uri))
          .map((uri) => (
            <View key={uri} className="h-16 w-16 overflow-hidden rounded-lg opacity-50">
              <Image source={{ uri }} className="h-16 w-16 rounded-lg" />
              <View className="absolute inset-0 items-center justify-center bg-black/30">
                <Text className="text-[10px] font-medium text-white">En attente</Text>
              </View>
            </View>
          ))}
        <Pressable
          onPress={() => void handlePick()}
          disabled={busy}
          className="h-16 w-16 items-center justify-center rounded-lg border border-dashed border-slate-300"
        >
          {busy ? <ActivityIndicator size="small" /> : <Text className="text-xs text-slate-500">+ Photo</Text>}
        </Pressable>
      </View>
      {error && <Text className="mt-1 text-xs text-red-600">{error}</Text>}
    </View>
  )
}
