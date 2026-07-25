import type { Weather } from '@agridess/shared'
import { apiFetch } from '../lib/api'
import { fetchWithCache } from '../lib/read-cache'

export async function getWeather(
  accessToken: string,
  city: string,
  region?: string,
): Promise<{ weather: Weather; fromCache: boolean; fetchedAt: number }> {
  const params = new URLSearchParams({ city, ...(region ? { region } : {}) })
  const { value, fromCache, fetchedAt } = await fetchWithCache(`weather:${region ?? ''}:${city}`, () =>
    apiFetch<Weather>(`/weather?${params.toString()}`, { accessToken }),
  )
  return { weather: value, fromCache, fetchedAt }
}
