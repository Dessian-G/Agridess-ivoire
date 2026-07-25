import type { Crop, CropStatus, NewCrop } from '@agridess/shared'
import { apiFetch } from '../lib/api'
import { fetchWithCache } from '../lib/read-cache'

export async function getCropsForFarm(
  accessToken: string,
  farmId: string,
): Promise<{ crops: Crop[]; fromCache: boolean; fetchedAt: number }> {
  const { value, fromCache, fetchedAt } = await fetchWithCache(`crops:${farmId}`, () =>
    apiFetch<Crop[]>(`/crops/by-farm/${farmId}`, { accessToken }),
  )
  return { crops: value, fromCache, fetchedAt }
}

export async function createCrop(accessToken: string, input: NewCrop): Promise<Crop> {
  return apiFetch<Crop>('/crops', { method: 'POST', body: input, accessToken })
}

export async function advanceCropStatus(accessToken: string, cropId: string, next: CropStatus): Promise<Crop> {
  return apiFetch<Crop>(`/crops/${cropId}/status`, { method: 'PATCH', body: { status: next }, accessToken })
}
