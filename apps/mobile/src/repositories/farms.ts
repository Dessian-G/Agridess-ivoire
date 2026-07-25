import type { Farm, NewFarm, UpdateFarm } from '@agridess/shared'
import { apiFetch } from '../lib/api'
import { fetchWithCache } from '../lib/read-cache'

export async function getFarms(
  accessToken: string,
): Promise<{ farms: Farm[]; fromCache: boolean; fetchedAt: number }> {
  const { value, fromCache, fetchedAt } = await fetchWithCache('farms', () =>
    apiFetch<Farm[]>('/farms', { accessToken }),
  )
  return { farms: value, fromCache, fetchedAt }
}

// Création/modification non mises en file (§8 : seule la lecture des
// fermes est mise en cache, contrairement aux relevés de prix agents) —
// nécessite d'être en ligne, l'appelant affiche l'erreur réseau le cas
// échéant.
export async function createFarm(accessToken: string, input: NewFarm): Promise<Farm> {
  return apiFetch<Farm>('/farms', { method: 'POST', body: input, accessToken })
}

export async function updateFarm(accessToken: string, farmId: string, input: UpdateFarm): Promise<Farm> {
  return apiFetch<Farm>(`/farms/${farmId}`, { method: 'PATCH', body: input, accessToken })
}

export async function deleteFarm(accessToken: string, farmId: string): Promise<void> {
  await apiFetch<void>(`/farms/${farmId}`, { method: 'DELETE', accessToken })
}
