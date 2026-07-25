import type { MarketPrice } from '@agridess/shared'
import { apiFetch } from '../lib/api'
import { fetchWithCache } from '../lib/read-cache'

export async function getPublishedPrices(
  region?: string,
): Promise<{ prices: MarketPrice[]; fromCache: boolean; fetchedAt: number }> {
  const path = region ? `/prices?region=${encodeURIComponent(region)}` : '/prices'
  const { value, fromCache, fetchedAt } = await fetchWithCache(`prices:${region ?? 'all'}`, () =>
    apiFetch<MarketPrice[]>(path),
  )
  return { prices: value, fromCache, fetchedAt }
}

export async function getMyPriceHistory(
  accessToken: string,
): Promise<{ prices: MarketPrice[]; fromCache: boolean; fetchedAt: number }> {
  const { value, fromCache, fetchedAt } = await fetchWithCache('prices:mine', () =>
    apiFetch<MarketPrice[]>('/prices/mine', { accessToken }),
  )
  return { prices: value, fromCache, fetchedAt }
}
