import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BrowseProducts } from '../../components/market/browse-products'
import { MyListings } from '../../components/market/my-listings'
import { MyOrders } from '../../components/market/my-orders'
import { ConversationsList } from '../../components/market/conversations-list'

const SECTIONS = [
  { key: 'browse', label: 'Parcourir' },
  { key: 'listings', label: 'Mes annonces' },
  { key: 'orders', label: 'Commandes' },
  { key: 'messages', label: 'Messages' },
] as const

type SectionKey = (typeof SECTIONS)[number]['key']

export default function Market() {
  const [section, setSection] = useState<SectionKey>('browse')

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="max-h-14 flex-none border-b border-slate-200 bg-white">
        <View className="flex-row px-2 py-2">
          {SECTIONS.map((s) => (
            <Pressable
              key={s.key}
              onPress={() => setSection(s.key)}
              className={`mx-1 rounded-full px-4 py-2 ${section === s.key ? 'bg-primary' : 'bg-slate-100'}`}
            >
              <Text className={`text-sm font-medium ${section === s.key ? 'text-white' : 'text-slate-600'}`}>
                {s.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {section === 'browse' && <BrowseProducts />}
      {section === 'listings' && <MyListings />}
      {section === 'orders' && <MyOrders />}
      {section === 'messages' && <ConversationsList />}
    </SafeAreaView>
  )
}
