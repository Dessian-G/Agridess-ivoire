import { useCallback, useState } from 'react'
import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { Message } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { getMessages, sendMessage } from '../../repositories/messages'

export default function ConversationDetail() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>()
  const accessToken = useAuthStore((s) => s.accessToken)
  const userId = useAuthStore((s) => s.user?.id)

  const [messages, setMessages] = useState<Message[] | null>(null)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  const load = useCallback(async () => {
    if (!accessToken || !conversationId) return
    setMessages(await getMessages(accessToken, conversationId))
  }, [accessToken, conversationId])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  async function handleSend() {
    if (!accessToken || !conversationId || !text.trim()) return
    setSending(true)
    try {
      const message = await sendMessage(accessToken, conversationId, text.trim())
      setMessages((prev) => [...(prev ?? []), message])
      setText('')
    } finally {
      setSending(false)
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <Stack.Screen options={{ title: 'Conversation', headerShown: true }} />

      {messages === null ? (
        <ActivityIndicator className="flex-1" />
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerClassName="gap-2 px-4 py-4"
          renderItem={({ item }) => {
            const isMine = item.senderId === userId
            return (
              <View className={`max-w-[80%] rounded-2xl px-3 py-2 ${isMine ? 'self-end bg-primary' : 'self-start bg-white'}`}>
                <Text className={isMine ? 'text-white' : 'text-slate-900'}>{item.text}</Text>
              </View>
            )
          }}
        />
      )}

      <View className="flex-row items-center gap-2 border-t border-slate-200 bg-white p-3">
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Écrire un message…"
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-base"
        />
        <Pressable
          onPress={() => void handleSend()}
          disabled={sending || !text.trim()}
          className="rounded-full bg-primary px-4 py-2 disabled:opacity-40"
        >
          <Text className="text-sm font-medium text-white">Envoyer</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}
