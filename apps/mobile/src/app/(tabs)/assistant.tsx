import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Chat } from '../../components/assistant/chat'
import { Calendar } from '../../components/assistant/calendar'

type SectionKey = 'chat' | 'calendar'

export default function Assistant() {
  const [section, setSection] = useState<SectionKey>('chat')

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="flex-row border-b border-slate-200 bg-white px-2 py-2">
        <Pressable
          onPress={() => setSection('chat')}
          className={`mx-1 rounded-full px-4 py-2 ${section === 'chat' ? 'bg-primary' : 'bg-slate-100'}`}
        >
          <Text className={`text-sm font-medium ${section === 'chat' ? 'text-white' : 'text-slate-600'}`}>Chat</Text>
        </Pressable>
        <Pressable
          onPress={() => setSection('calendar')}
          className={`mx-1 rounded-full px-4 py-2 ${section === 'calendar' ? 'bg-primary' : 'bg-slate-100'}`}
        >
          <Text className={`text-sm font-medium ${section === 'calendar' ? 'text-white' : 'text-slate-600'}`}>
            Calendrier
          </Text>
        </Pressable>
      </View>
      {section === 'chat' ? <Chat /> : <Calendar />}
    </SafeAreaView>
  )
}
