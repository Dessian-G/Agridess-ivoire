import type { Unit } from '@agridess/shared'
import { getDb } from './db'
import { compressImage } from './image-compression'
import { uploadFile } from './uploads'
import { refreshAccessToken } from './api'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

export type NewPriceEntry = {
  region: string
  market: string
  product: string
  priceFcfa: number
  unit: Unit
  lat?: number
  lng?: number
  recordedAt: string
  localPhotoUri?: string
}

// Capture 100% hors ligne (§5.E, §8) : chaque relevé est écrit en SQLite
// immédiatement (clientId généré ici), puis synchronisé en un seul lot
// (pas un par un) via POST /prices/sync dès que le réseau revient —
// déterminant sur une connexion 2G/3G instable (§12).
export async function enqueuePriceEntry(entry: NewPriceEntry): Promise<void> {
  const clientId = crypto.randomUUID()
  const localPhotoUri = entry.localPhotoUri ? await compressImage(entry.localPhotoUri) : null

  const db = await getDb()
  await db.runAsync(
    `INSERT INTO price_queue
      (client_id, region, market, product, price_fcfa, unit, local_photo_uri, photo_url, lat, lng, recorded_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    clientId,
    entry.region,
    entry.market,
    entry.product,
    entry.priceFcfa,
    entry.unit,
    localPhotoUri,
    null,
    entry.lat ?? null,
    entry.lng ?? null,
    entry.recordedAt,
    Date.now(),
  )
}

type PriceQueueRow = {
  client_id: string
  region: string
  market: string
  product: string
  price_fcfa: number
  unit: string
  local_photo_uri: string | null
  photo_url: string | null
  lat: number | null
  lng: number | null
  recorded_at: string
}

async function getQueuedPrices(): Promise<PriceQueueRow[]> {
  const db = await getDb()
  return db.getAllAsync<PriceQueueRow>(
    `SELECT client_id, region, market, product, price_fcfa, unit, local_photo_uri, photo_url, lat, lng, recorded_at
     FROM price_queue ORDER BY created_at ASC`,
  )
}

export async function getPendingPriceCount(): Promise<number> {
  const db = await getDb()
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM price_queue')
  return row?.count ?? 0
}

export type PendingPriceEntry = {
  market: string
  product: string
  priceFcfa: number
  unit: string
  recordedAt: string
}

// Pour l'écran d'historique : les relevés pas encore synchronisés
// n'existent que localement (pas encore d'id serveur), affichés avec un
// badge "en attente" en attendant leur tour dans /prices/sync.
export async function getPendingPriceEntries(): Promise<PendingPriceEntry[]> {
  const rows = await getQueuedPrices()
  return rows.map((r) => ({
    market: r.market,
    product: r.product,
    priceFcfa: r.price_fcfa,
    unit: r.unit,
    recordedAt: r.recorded_at,
  }))
}

// Envoie tous les relevés en attente en un seul appel /prices/sync — pas un
// par relevé. Si la photo d'un relevé n'a pas encore pu être envoyée à
// Cloudinary, on synchronise quand même la donnée (la partie critique)
// sans la photo plutôt que de tout bloquer.
type SyncEntry = {
  clientId: string
  region: string
  market: string
  product: string
  priceFcfa: number
  unit: string
  photoUrl: string | undefined
  lat: number | undefined
  lng: number | undefined
  recordedAt: string
}

export async function drainPriceQueue(accessToken: string): Promise<void> {
  const db = await getDb()
  const queued = await getQueuedPrices()
  if (queued.length === 0) return

  const batch: SyncEntry[] = []
  for (const item of queued) {
    let photoUrl = item.photo_url ?? undefined
    if (!photoUrl && item.local_photo_uri) {
      try {
        photoUrl = await uploadFile(item.local_photo_uri, accessToken)
        await db.runAsync('UPDATE price_queue SET photo_url = ? WHERE client_id = ?', photoUrl, item.client_id)
      } catch {
        // Photo pas envoyée cette fois — le relevé part quand même sans elle.
      }
    }
    batch.push({
      clientId: item.client_id,
      region: item.region,
      market: item.market,
      product: item.product,
      priceFcfa: item.price_fcfa,
      unit: item.unit,
      photoUrl,
      lat: item.lat ?? undefined,
      lng: item.lng ?? undefined,
      recordedAt: item.recorded_at,
    })
  }

  const syncBatch = (token: string) =>
    fetch(`${API_URL}/api/v1/prices/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(batch),
    })

  try {
    let res = await syncBatch(accessToken)
    if (res.status === 401) {
      const newToken = await refreshAccessToken()
      if (newToken) res = await syncBatch(newToken)
    }
    if (!res.ok) throw new Error(`Synchro échouée (${res.status})`)

    const clientIds = batch.map((b) => b.clientId)
    await db.runAsync(
      `DELETE FROM price_queue WHERE client_id IN (${clientIds.map(() => '?').join(',')})`,
      ...clientIds,
    )
  } catch {
    // Hors ligne ou erreur serveur : rien n'est perdu, on réessaiera au
    // prochain retour réseau (voir hooks/use-auto-sync.ts).
  }
}
