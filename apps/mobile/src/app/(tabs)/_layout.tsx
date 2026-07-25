import { Redirect, Tabs } from 'expo-router'
import { useAuthStore } from '../../stores/auth'

// Garde d'accès : protège aussi contre une navigation directe vers un lien
// profond de cet onglet sans être authentifié / profil complété.
export default function TabsLayout() {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)

  if (status !== 'signed-in' || !user?.fullName) {
    return <Redirect href="/" />
  }

  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#15803D' }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="farms" options={{ title: 'Fermes' }} />
      <Tabs.Screen name="market" options={{ title: 'Marché' }} />
      <Tabs.Screen name="prices" options={{ title: 'Prix' }} />
      <Tabs.Screen name="assistant" options={{ title: 'Assistant' }} />
    </Tabs>
  )
}
