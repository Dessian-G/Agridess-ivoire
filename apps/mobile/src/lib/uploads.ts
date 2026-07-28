import { refreshAccessToken } from './api'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

async function doUpload(uri: string, accessToken: string) {
  const formData = new FormData()
  formData.append('file', { uri, name: 'photo.jpg', type: 'image/jpeg' } as unknown as Blob)

  const res = await fetch(`${API_URL}/api/v1/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: formData,
  })
  const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null
  return { res, data }
}

// Bas niveau, partagé par upload-queue.ts (photos produits/cultures) et
// price-queue.ts (photo facultative d'un relevé de prix). En multipart, ne
// passe pas par apiFetch — on rejoue donc ici le même rafraîchissement
// automatique sur 401 (voir lib/api.ts).
export async function uploadFile(uri: string, accessToken: string): Promise<string> {
  let { res, data } = await doUpload(uri, accessToken)

  if (res.status === 401) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      ;({ res, data } = await doUpload(uri, newToken))
    }
  }

  if (!res.ok || !data?.url) {
    throw new Error(data?.error ?? `Erreur upload (${res.status})`)
  }
  return data.url
}
