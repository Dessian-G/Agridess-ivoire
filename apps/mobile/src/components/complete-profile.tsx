import { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { REGIONS, type SelfServiceRole } from '@agridess/shared'
import { useAuthStore } from '../stores/auth'
import { ApiError } from '../lib/api'
import { SelectField } from './select-field'

const ROLE_OPTIONS: { label: string; value: SelfServiceRole }[] = [
  { label: 'Agriculteur', value: 'farmer' },
  { label: 'Acheteur', value: 'buyer' },
  { label: 'Coopérative', value: 'coop' },
]

export function CompleteProfile() {
  const completeProfile = useAuthStore((s) => s.completeProfile)
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<SelfServiceRole | null>(null)
  const [region, setRegion] = useState<string | null>(null)
  const [city, setCity] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = fullName.trim().length > 0 && role && region && city.trim().length > 0

  async function handleSubmit() {
    if (!role || !region) return
    setSubmitting(true)
    setError(null)
    try {
      await completeProfile({ fullName, role, region, city })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Connexion impossible — réessaie.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ScrollView contentContainerClassName="flex-grow justify-center gap-4 px-6 py-12">
      <Text className="text-center text-xl font-bold text-slate-900">Complète ton profil</Text>

      <View>
        <Text className="mb-1 text-sm font-medium text-slate-700">Nom complet</Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          className="rounded-xl border border-slate-300 px-4 py-3 text-base"
        />
      </View>

      <SelectField label="Tu es…" value={role} options={ROLE_OPTIONS} onChange={(v) => setRole(v as SelfServiceRole)} />

      <SelectField
        label="Région"
        value={region}
        options={REGIONS.map((r) => ({ label: r.nom, value: r.id }))}
        onChange={setRegion}
      />

      <View>
        <Text className="mb-1 text-sm font-medium text-slate-700">Ville</Text>
        <TextInput
          value={city}
          onChangeText={setCity}
          className="rounded-xl border border-slate-300 px-4 py-3 text-base"
        />
      </View>

      {error && <Text className="text-sm text-red-600">{error}</Text>}

      <Pressable
        onPress={() => void handleSubmit()}
        disabled={submitting || !canSubmit}
        className="rounded-xl bg-primary py-3 disabled:opacity-40"
      >
        {submitting ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-center text-base font-semibold text-white">Continuer</Text>
        )}
      </Pressable>
    </ScrollView>
  )
}
