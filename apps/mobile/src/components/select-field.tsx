import { useState } from 'react'
import { FlatList, Modal, Pressable, Text, View } from 'react-native'

type Option = { label: string; value: string }

type Props = {
  label: string
  value: string | null
  options: Option[]
  onChange: (value: string) => void
  placeholder?: string
}

// Sélecteur minimal réutilisable (région, culture, etc.) — pas de
// dépendance externe, juste une Modal + FlatList, cohérent avec le principe
// "léger" du §12.
export function SelectField({ label, value, options, onChange, placeholder = 'Choisir…' }: Props) {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value)

  return (
    <View>
      <Text className="mb-1 text-sm font-medium text-slate-700">{label}</Text>
      <Pressable
        onPress={() => setOpen(true)}
        className="rounded-xl border border-slate-300 px-4 py-3"
      >
        <Text className={selected ? 'text-base text-slate-900' : 'text-base text-slate-400'}>
          {selected?.label ?? placeholder}
        </Text>
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <View className="flex-1 bg-white pt-16">
          <Text className="px-4 pb-2 text-lg font-semibold text-slate-900">{label}</Text>
          <FlatList
            data={options}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onChange(item.value)
                  setOpen(false)
                }}
                className="border-b border-slate-100 px-4 py-4"
              >
                <Text className="text-base text-slate-900">{item.label}</Text>
              </Pressable>
            )}
          />
          <Pressable onPress={() => setOpen(false)} className="p-4">
            <Text className="text-center text-base font-medium text-green-700">Fermer</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  )
}
