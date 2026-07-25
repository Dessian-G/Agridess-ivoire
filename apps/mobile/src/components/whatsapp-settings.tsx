import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native'
import { useAuthStore } from '../stores/auth'
import { updateWhatsappApiKey } from '../repositories/settings'

// La clé CallMeBot ne peut être obtenue qu'en écrivant soi-même au bot
// WhatsApp (§3) — impossible à automatiser, d'où ce champ où l'utilisateur
// la colle lui-même.
export function WhatsAppSettings() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const user = useAuthStore((s) => s.user)
  const [apiKey, setApiKey] = useState(user?.whatsappApiKey ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    if (!accessToken) return
    setSaving(true)
    setSaved(false)
    try {
      await updateWhatsappApiKey(accessToken, apiKey || undefined)
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <View className="rounded-2xl bg-white p-4 shadow-sm">
      <Text className="mb-1 text-sm font-semibold text-slate-900">Notifications WhatsApp (facultatif)</Text>
      <Text className="mb-3 text-xs text-slate-500">
        Envoie « I allow callmebot to send me messages » au +34 644 41 87 20 sur WhatsApp pour recevoir ta clé, puis
        colle-la ici.
      </Text>
      <TextInput
        value={apiKey}
        onChangeText={setApiKey}
        placeholder="Clé CallMeBot"
        className="mb-2 rounded-xl border border-slate-300 px-4 py-3 text-base"
      />
      <Pressable
        onPress={() => void handleSave()}
        disabled={saving}
        className="self-start rounded-full bg-primary px-4 py-2 disabled:opacity-40"
      >
        {saving ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text className="text-sm font-medium text-white">Enregistrer</Text>
        )}
      </Pressable>
      {saved && <Text className="mt-2 text-xs text-green-700">Enregistré ✓</Text>}
    </View>
  )
}
