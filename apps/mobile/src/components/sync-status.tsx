import { Text, View } from 'react-native'

type Props = {
  fromCache: boolean
  fetchedAt: number
}

// Indicateur de connexion + date de dernière synchro, requis par le §8 dès
// qu'un écran affiche des données potentiellement mises en cache.
export function SyncStatus({ fromCache, fetchedAt }: Props) {
  if (!fromCache) return null
  const time = new Date(fetchedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  return (
    <View className="mb-3 rounded-lg bg-orange-50 px-3 py-2">
      <Text className="text-xs text-orange-700">Hors ligne — données de {time}</Text>
    </View>
  )
}
