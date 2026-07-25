const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

export class ApiError extends Error {}

// Bas niveau, sans état : le jeton est passé explicitement par l'appelant
// (voir stores/auth.ts) plutôt que lu depuis un état global, pour éviter
// tout import circulaire avec le store.
export async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown; accessToken?: string } = {},
): Promise<T> {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.accessToken ? { Authorization: `Bearer ${options.accessToken}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null

  if (!res.ok) {
    throw new ApiError(data?.error ?? `Erreur réseau (${res.status})`)
  }

  return data as T
}
