import { useEffect, useState } from 'react'
import { brand } from '@agridess/shared'
import { useAuthStore } from './stores/auth'
import { PhoneEntry } from './components/phone-entry'
import { OtpVerify } from './components/otp-verify'
import { UsersPanel } from './components/users-panel'
import { PricesPanel } from './components/prices-panel'
import { StatsPanel } from './components/stats-panel'

type SectionKey = 'users' | 'prices' | 'stats'

const SECTIONS: { key: SectionKey; label: string }[] = [
  { key: 'users', label: 'Utilisateurs' },
  { key: 'prices', label: 'Prix à valider' },
  { key: 'stats', label: 'Statistiques' },
]

function App() {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const hydrate = useAuthStore((s) => s.hydrate)
  const logout = useAuthStore((s) => s.logout)
  const [pendingPhone, setPendingPhone] = useState<string | null>(null)
  const [section, setSection] = useState<SectionKey>('users')

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500">Chargement…</p>
      </div>
    )
  }

  if (status === 'signed-out') {
    return pendingPhone ? (
      <OtpVerify phone={pendingPhone} onBack={() => setPendingPhone(null)} />
    ) : (
      <PhoneEntry onRequested={setPendingPhone} />
    )
  }

  // Le rôle admin est requis côté serveur sur chaque route /admin/* — ce
  // garde-fou côté client n'est qu'un confort d'affichage, pas une mesure
  // de sécurité (voir middleware/auth.ts, requireRole).
  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-center">
        <div>
          <p className="text-lg font-semibold text-slate-900">Accès réservé aux administrateurs</p>
          <p className="mt-1 text-sm text-slate-500">Ce compte n&apos;a pas les droits nécessaires.</p>
          <button onClick={logout} className="mt-4 text-sm text-green-700 underline">
            Se déconnecter
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <span className="text-base font-semibold text-slate-900">{brand.name} — Admin</span>
        <button onClick={logout} className="text-xs font-medium text-slate-400 underline">
          Déconnexion
        </button>
      </header>

      <nav className="flex gap-2 border-b border-slate-200 bg-white px-6 py-2">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            onClick={() => setSection(s.key)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${
              section === s.key ? 'bg-green-700 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <main className="p-6">
        {section === 'users' && <UsersPanel />}
        {section === 'prices' && <PricesPanel />}
        {section === 'stats' && <StatsPanel />}
      </main>
    </div>
  )
}

export default App
