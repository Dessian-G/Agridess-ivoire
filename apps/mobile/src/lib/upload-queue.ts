import { getDb } from './db'
import { compressImage } from './image-compression'
import { apiFetch } from './api'
import { uploadFile } from './uploads'

export type PhotoTarget = { kind: 'product' | 'crop'; id: string }

// File d'attente d'upload persistante (§8 : "Photos : compression + file
// d'upload"). Contrairement à write-queue.ts, la photo compressée reste sur
// disque (fichier local) jusqu'à l'envoi réussi — elle survit donc à un
// redémarrage de l'app, pas seulement à une perte de connexion temporaire.
export async function enqueuePhotoUpload(localUri: string, target: PhotoTarget): Promise<void> {
  const compressedUri = await compressImage(localUri)
  const db = await getDb()
  const id = crypto.randomUUID()
  await db.runAsync(
    'INSERT INTO upload_queue (id, local_uri, target_kind, target_id, status, attempts, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    id,
    compressedUri,
    target.kind,
    target.id,
    'pending',
    0,
    Date.now(),
  )
}

type PendingUpload = { id: string; localUri: string; targetKind: 'product' | 'crop'; targetId: string }

async function getPendingUploads(): Promise<PendingUpload[]> {
  const db = await getDb()
  const rows = await db.getAllAsync<{ id: string; local_uri: string; target_kind: string; target_id: string }>(
    "SELECT id, local_uri, target_kind, target_id FROM upload_queue WHERE status = 'pending' ORDER BY created_at ASC",
  )
  return rows.map((r) => ({
    id: r.id,
    localUri: r.local_uri,
    targetKind: r.target_kind as 'product' | 'crop',
    targetId: r.target_id,
  }))
}

export async function getPendingUploadCount(): Promise<number> {
  const db = await getDb()
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM upload_queue WHERE status = 'pending'",
  )
  return row?.count ?? 0
}

export async function drainUploadQueue(accessToken: string): Promise<void> {
  const db = await getDb()
  const pending = await getPendingUploads()

  for (const item of pending) {
    try {
      const url = await uploadFile(item.localUri, accessToken)
      const attachPath = item.targetKind === 'product' ? `/products/${item.targetId}/photos` : `/crops/${item.targetId}/photos`
      await apiFetch(attachPath, { method: 'POST', body: { url }, accessToken })
      await db.runAsync('DELETE FROM upload_queue WHERE id = ?', item.id)
    } catch {
      await db.runAsync('UPDATE upload_queue SET attempts = attempts + 1 WHERE id = ?', item.id)
      break
    }
  }
}
