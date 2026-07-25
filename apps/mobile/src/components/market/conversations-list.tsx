import { useCallback, useState } from 'react'
import { useFocusEffect, useRouter } from 'expo-router'
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native'
import type { Conversation } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { getConversations } from '../../repositories/messages'

export function ConversationsList() {
  const router = useRouter()
  const accessToken = useAuthStore((s) => s.accessToken)
  const [conversations, setConversations] = useState<Conversation[] | null>(null)

  const load = useCallback(async () => {
    if (!accessToken) return
    setConversations(await getConversations(accessToken))
  }, [accessToken])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  return (
    <View className="flex-1 px-4 py-4">
      {conversations === null ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text className="text-sm text-slate-500">Aucune conversation pour le moment.</Text>}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/conversation/${item.id}`)}
              className="mb-3 rounded-2xl bg-white p-4 shadow-sm"
            >
              <Text className="text-sm text-slate-700">Conversation #{item.id.slice(-6)}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  )
}
