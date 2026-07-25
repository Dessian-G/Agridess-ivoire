import { getDb } from './db'

// Cache lecture générique (§8 : "dernière réponse API stockée") — repli
// hors ligne pour les fermes/cultures/produits/prix (tout ce qui n'a pas sa
// propre file d'écriture dédiée, voir write-queue.ts).
export async function readCached<T>(key: string): Promise<{ value: T; fetchedAt: number } | null> {
  const db = await getDb()
  const row = await db.getFirstAsync<{ value: string; fetched_at: number }>(
    'SELECT value, fetched_at FROM cache WHERE key = ?',
    key,
  )
  if (!row) return null
  return { value: JSON.parse(row.value) as T, fetchedAt: row.fetched_at }
}

export async function writeCache(key: string, value: unknown): Promise<void> {
  const db = await getDb()
  await db.runAsync(
    `INSERT INTO cache (key, value, fetched_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, fetched_at = excluded.fetched_at`,
    key,
    JSON.stringify(value),
    Date.now(),
  )
}

// Réseau d'abord ; si la requête échoue (hors ligne ou erreur), repli sur
// le cache le plus récent — l'appelant sait toujours si la donnée vient du
// cache et depuis quand (§8 : indicateur de connexion + date de synchro).
export async function fetchWithCache<T>(
  key: string,
  fetcher: () => Promise<T>,
): Promise<{ value: T; fromCache: boolean; fetchedAt: number }> {
  try {
    const value = await fetcher()
    await writeCache(key, value)
    return { value, fromCache: false, fetchedAt: Date.now() }
  } catch (err) {
    const cached = await readCached<T>(key)
    if (cached) return { value: cached.value, fromCache: true, fetchedAt: cached.fetchedAt }
    throw err
  }
}
