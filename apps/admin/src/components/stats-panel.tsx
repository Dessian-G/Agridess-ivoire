import { useCallback, useEffect, useState } from 'react'
import { useAuthStore } from '../stores/auth'
import { apiFetch } from '../lib/api'

type RegionalStats = { region: string; activeFarmers: number; sales: number; priceEntries: number }

// Statistiques par région (§5.G) : agriculteurs actifs, ventes, relevés.
export function StatsPanel() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const [stats, setStats] = useState<RegionalStats[] | null>(null)

  const load = useCallback(async () => {
    if (!accessToken) return
    setStats(await apiFetch<RegionalStats[]>('/admin/stats', { accessToken }))
  }, [accessToken])

  useEffect(() => {
    void load()
  }, [load])

  if (stats === null) return <p className="text-sm text-slate-500">Chargement…</p>

  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th className="px-4 py-3">Région</th>
            <th className="px-4 py-3">Agriculteurs actifs</th>
            <th className="px-4 py-3">Ventes</th>
            <th className="px-4 py-3">Relevés publiés</th>
          </tr>
        </thead>
        <tbody>
          {stats.length === 0 && (
            <tr>
              <td className="px-4 py-3 text-slate-500" colSpan={4}>
                Pas encore de données.
              </td>
            </tr>
          )}
          {stats.map((s) => (
            <tr key={s.region} className="border-b border-slate-100">
              <td className="px-4 py-3">{s.region}</td>
              <td className="px-4 py-3">{s.activeFarmers}</td>
              <td className="px-4 py-3">{s.sales}</td>
              <td className="px-4 py-3">{s.priceEntries}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
