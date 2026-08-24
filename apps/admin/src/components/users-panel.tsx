import { useCallback, useEffect, useState } from 'react'
import type { User } from '@agridess/shared'
import { useAuthStore } from '../stores/auth'
import { apiFetch } from '../lib/api'

// Validation des vendeurs et agents terrain — KYC léger (§5.G).
export function UsersPanel() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const [users, setUsers] = useState<User[] | null>(null)

  const load = useCallback(async () => {
    if (!accessToken) return
    setUsers(await apiFetch<User[]>('/admin/users', { accessToken }))
  }, [accessToken])

  useEffect(() => {
    void load()
  }, [load])

  async function handleVerify(user: User) {
    if (!accessToken) return
    const updated = await apiFetch<User>(`/admin/users/${user.id}/verify`, { method: 'PATCH', accessToken })
    setUsers((prev) => (prev ?? []).map((u) => (u.id === user.id ? updated : u)))
  }

  async function handlePromote(user: User, role: 'agent' | 'admin') {
    if (!accessToken) return
    const updated = await apiFetch<User>(`/admin/users/${user.id}/role`, {
      method: 'PATCH',
      body: { role },
      accessToken,
    })
    setUsers((prev) => (prev ?? []).map((u) => (u.id === user.id ? updated : u)))
  }

  if (users === null) return <p className="text-sm text-slate-500">Chargement…</p>

  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th className="px-4 py-3">Nom</th>
            <th className="px-4 py-3">Téléphone</th>
            <th className="px-4 py-3">Rôle</th>
            <th className="px-4 py-3">Région</th>
            <th className="px-4 py-3">Vérifié</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-slate-100">
              <td className="px-4 py-3">{u.fullName ?? '—'}</td>
              <td className="px-4 py-3">{u.phone ?? '—'}</td>
              <td className="px-4 py-3">{u.role ?? '—'}</td>
              <td className="px-4 py-3">{u.region ?? '—'}</td>
              <td className="px-4 py-3">{u.verified ? 'Oui' : 'Non'}</td>
              <td className="space-x-2 px-4 py-3">
                {!u.verified && (
                  <button
                    onClick={() => void handleVerify(u)}
                    className="rounded-full bg-green-700 px-3 py-1 text-xs font-medium text-white"
                  >
                    Vérifier
                  </button>
                )}
                {u.role !== 'agent' && (
                  <button
                    onClick={() => void handlePromote(u, 'agent')}
                    className="rounded-full border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    Promouvoir agent
                  </button>
                )}
                {u.role !== 'admin' && (
                  <button
                    onClick={() => void handlePromote(u, 'admin')}
                    className="rounded-full border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    Promouvoir admin
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
