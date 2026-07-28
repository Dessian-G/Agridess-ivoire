const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

type Options = { method?: string; body?: unknown; accessToken?: string }
type RefreshHandler = () => Promise<string | null>

// Injecté par le store d'auth au démarrage (voir stores/auth.ts) plutôt
// qu'importé ici, pour éviter tout import circulaire avec le store.
let refreshHandler: RefreshHandler | null = null

export function setRefreshHandler(handler: RefreshHandler): void {
  refreshHandler = handler
}

// Exposé pour les files d'attente qui parlent directement à fetch (upload
// multipart, sync par lot) et ont besoin du même rafraîchissement.
export async function refreshAccessToken(): Promise<string | null> {
  return refreshHandler ? refreshHandler() : null
}

async function rawFetch<T>(path: string, options: Options) {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.accessToken ? { Authorization: `Bearer ${options.accessToken}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null
  return { res, data }
}

// Bas niveau : le jeton est passé explicitement par l'appelant (voir
// stores/auth.ts) plutôt que lu depuis un état global, pour éviter tout
// import circulaire avec le store. Un 401 sur une requête authentifiée
// déclenche un rafraîchissement automatique (une seule fois) puis rejoue la
// requête — sinon chaque écran devrait gérer lui-même l'expiration du jeton
// d'accès (15 min) en pleine session.
export async function apiFetch<T>(path: string, options: Options = {}): Promise<T> {
  let { res, data } = await rawFetch<T>(path, options)

  if (res.status === 401 && options.accessToken) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      ;({ res, data } = await rawFetch<T>(path, { ...options, accessToken: newToken }))
    }
  }

  if (!res.ok) {
    throw new ApiError(data?.error ?? `Erreur réseau (${res.status})`, res.status)
  }

  return data as T
}
