import { apiFetch } from '../lib/api'

export async function updateWhatsappApiKey(accessToken: string, whatsappApiKey: string | undefined): Promise<void> {
  await apiFetch('/users/me/whatsapp', { method: 'PATCH', body: { whatsappApiKey }, accessToken })
}
