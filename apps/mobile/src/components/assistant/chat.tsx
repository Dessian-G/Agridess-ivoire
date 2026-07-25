import { useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native'
import type { ChatMessage } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { sendChatMessage } from '../../repositories/assistant'
import { useNetworkStatus } from '../../hooks/use-network-status'
import { ApiError } from '../../lib/api'

// ⚠️ Connexion requise (§5.C) — pas de repli hors ligne pour l'assistant,
// contrairement au reste de l'app ; message clair plutôt qu'un échec silencieux.
export function Chat() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const online = useNetworkStatus()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSend() {
    if (!accessToken || !text.trim()) return
    const userMessage: ChatMessage = { role: 'user', content: text.trim() }
    const history = messages
    setMessages((prev) => [...prev, userMessage])
    setText('')
    setSending(true)
    setError(null)
    try {
      const reply = await sendChatMessage(accessToken, userMessage.content, history)
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Assistant indisponible.')
    } finally {
      setSending(false)
    }
  }

  return (
    <View className="flex-1">
      {!online && (
        <View className="bg-orange-50 px-4 py-2">
          <Text className="text-xs text-orange-700">Connexion requise pour utiliser l&apos;assistant.</Text>
        </View>
      )}
      <FlatList
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerClassName="gap-2 px-4 py-4"
        renderItem={({ item }) => (
          <View
            className={`max-w-[85%] rounded-2xl px-3 py-2 ${item.role === 'user' ? 'self-end bg-primary' : 'self-start bg-white'}`}
          >
            <Text className={item.role === 'user' ? 'text-white' : 'text-slate-900'}>{item.content}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text className="text-sm text-slate-500">
            Pose une question sur tes cultures, la météo, ou les bonnes pratiques agricoles.
          </Text>
        }
      />
      {error && <Text className="px-4 text-sm text-red-600">{error}</Text>}
      <View className="flex-row items-center gap-2 border-t border-slate-200 bg-white p-3">
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Écrire un message…"
          editable={online}
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-base"
        />
        <Pressable
          onPress={() => void handleSend()}
          disabled={!online || sending || !text.trim()}
          className="rounded-full bg-primary px-4 py-2 disabled:opacity-40"
        >
          {sending ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text className="text-sm font-medium text-white">Envoyer</Text>
          )}
        </Pressable>
      </View>
    </View>
  )
}
