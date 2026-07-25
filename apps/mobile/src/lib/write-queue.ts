import { getDb } from './db'
import { apiFetch } from './api'

export type QueuedWrite = {
  id: string
  method: string
  path: string
  body: Record<string, unknown>
}

// File d'attente d'écriture idempotente (§8, priorité #1 du §12) — chaque
// entrée porte un clientId (embarqué dans le corps) que le serveur peut
// utiliser pour ignorer les doublons si la requête est rejouée après une
// coupure. Consommée en premier lieu par les relevés de prix agents.
export async function enqueueWrite(method: string, path: string, body: Record<string, unknown>): Promise<string> {
  const db = await getDb()
  const id = crypto.randomUUID()
  await db.runAsync(
    'INSERT INTO write_queue (id, method, path, body, status, attempts, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    id,
    method,
    path,
    JSON.stringify({ ...body, clientId: id }),
    'pending',
    0,
    Date.now(),
  )
  return id
}

export async function getPendingWrites(): Promise<QueuedWrite[]> {
  const db = await getDb()
  const rows = await db.getAllAsync<{ id: string; method: string; path: string; body: string }>(
    "SELECT id, method, path, body FROM write_queue WHERE status = 'pending' ORDER BY created_at ASC",
  )
  return rows.map((r) => ({ id: r.id, method: r.method, path: r.path, body: JSON.parse(r.body) as Record<string, unknown> }))
}

export async function getPendingCount(): Promise<number> {
  const db = await getDb()
  const row = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM write_queue WHERE status = 'pending'",
  )
  return row?.count ?? 0
}

// Envoie les écritures en attente dans l'ordre. S'arrête au premier échec
// plutôt que de boucler sur tout le reste (probablement hors ligne pour la
// même raison) — on réessaiera au prochain retour réseau.
export async function drainQueue(accessToken: string): Promise<void> {
  const db = await getDb()
  const pending = await getPendingWrites()

  for (const item of pending) {
    try {
      await apiFetch(item.path, { method: item.method, body: item.body, accessToken })
      await db.runAsync('DELETE FROM write_queue WHERE id = ?', item.id)
    } catch {
      await db.runAsync('UPDATE write_queue SET attempts = attempts + 1 WHERE id = ?', item.id)
      break
    }
  }
}
