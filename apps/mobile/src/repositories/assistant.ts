import type { ChatMessage } from '@agridess/shared'
import { apiFetch } from '../lib/api'

export async function sendChatMessage(accessToken: string, message: string, history: ChatMessage[]): Promise<string> {
  const result = await apiFetch<{ reply: string }>('/assistant/chat', {
    method: 'POST',
    body: { message, history },
    accessToken,
  })
  return result.reply
}

export async function generateCalendar(accessToken: string): Promise<string> {
  const result = await apiFetch<{ calendar: string }>('/assistant/calendar', { method: 'POST', accessToken })
  return result.calendar
}
