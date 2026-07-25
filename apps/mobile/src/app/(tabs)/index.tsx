import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { brand } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { WeatherCard } from '../../components/weather-card'
import { WhatsAppSettings } from '../../components/whatsapp-settings'

// Tableau de bord agriculteur (§5.A) — la météo est le premier bloc
// construit ; conseil IA du jour, prix régionaux et notifications
// rejoindront cet écran au fil de leurs étapes respectives.
export default function Accueil() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView contentContainerClassName="gap-4 p-4">
        <View>
          <Text className="text-2xl font-bold text-primary">{brand.name}</Text>
          <Text className="text-base text-slate-500">Bienvenue, {user?.fullName}.</Text>
        </View>

        <WeatherCard />

        <WhatsAppSettings />

        <Pressable onPress={() => void logout()} className="self-start">
          <Text className="text-sm text-slate-400 underline">Déconnexion</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  )
}
