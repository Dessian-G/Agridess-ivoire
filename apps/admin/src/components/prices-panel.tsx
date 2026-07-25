import { useCallback, useEffect, useState } from 'react'
import type { MarketPrice } from '@agridess/shared'
import { useAuthStore } from '../stores/auth'
import { apiFetch } from '../lib/api'
import { formatFcfa } from '../lib/format'

// Validation/correction des relevés de prix (§5.G) — publie les relevés
// "draft" soumis par les agents terrain (voir routes/prices.ts).
export function PricesPanel() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const [drafts, setDrafts] = useState<MarketPrice[] | null>(null)

  const load = useCallback(async () => {
    if (!accessToken) return
    setDrafts(await apiFetch<MarketPrice[]>('/prices/drafts', { accessToken }))
  }, [accessToken])

  useEffect(() => {
    void load()
  }, [load])

  async function handlePublish(price: MarketPrice) {
    if (!accessToken) return
    await apiFetch(`/prices/${price.id}/publish`, { method: 'PATCH', accessToken })
    setDrafts((prev) => (prev ?? []).filter((p) => p.id !== price.id))
  }

  if (drafts === null) return <p className="text-sm text-slate-500">Chargement…</p>

  return (
    <div className="space-y-3">
      {drafts.length === 0 && <p className="text-sm text-slate-500">Aucun relevé en attente de validation.</p>}
      {drafts.map((price) => (
        <div key={price.id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
          <div>
            <p className="font-semibold text-slate-900">{price.product}</p>
            <p className="text-sm text-slate-500">
              {price.market} ({price.region}) — {formatFcfa(price.priceFcfa)} / {price.unit}
            </p>
          </div>
          <button
            onClick={() => void handlePublish(price)}
            className="rounded-full bg-green-700 px-4 py-2 text-sm font-medium text-white"
          >
            Publier
          </button>
        </div>
      ))}
    </div>
  )
}
