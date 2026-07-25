const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

// Bas niveau, partagé par upload-queue.ts (photos produits/cultures) et
// price-queue.ts (photo facultative d'un relevé de prix).
export async function uploadFile(uri: string, accessToken: string): Promise<string> {
  const formData = new FormData()
  formData.append('file', { uri, name: 'photo.jpg', type: 'image/jpeg' } as unknown as Blob)

  const res = await fetch(`${API_URL}/api/v1/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: formData,
  })
  const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null
  if (!res.ok || !data?.url) {
    throw new Error(data?.error ?? `Erreur upload (${res.status})`)
  }
  return data.url
}
