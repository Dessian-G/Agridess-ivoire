import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuthStore } from '../../stores/auth'
import { BrowsePrices } from '../../components/prices/browse-prices'
import { RecordPrice } from '../../components/prices/record-price'
import { PriceHistory } from '../../components/prices/price-history'

type SectionKey = 'browse' | 'record' | 'history'

export default function Prices() {
  const isAgent = useAuthStore((s) => s.user?.role === 'agent')
  const [section, setSection] = useState<SectionKey>('browse')

  const sections: { key: SectionKey; label: string }[] = isAgent
    ? [
        { key: 'browse', label: 'Consulter' },
        { key: 'record', label: 'Relevé' },
        { key: 'history', label: 'Historique' },
      ]
    : [{ key: 'browse', label: 'Consulter' }]

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      {isAgent && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="max-h-14 flex-none border-b border-slate-200 bg-white"
        >
          <View className="flex-row px-2 py-2">
            {sections.map((s) => (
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
      )}

      {section === 'browse' && <BrowsePrices />}
      {section === 'record' && (
        <ScrollView contentContainerClassName="p-4">
          <RecordPrice />
        </ScrollView>
      )}
      {section === 'history' && <PriceHistory />}
    </SafeAreaView>
  )
}
