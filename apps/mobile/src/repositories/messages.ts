import type { Conversation, Message } from '@agridess/shared'
import { apiFetch } from '../lib/api'

export async function getConversations(accessToken: string): Promise<Conversation[]> {
  return apiFetch<Conversation[]>('/conversations', { accessToken })
}

export async function startConversation(accessToken: string, productId: string): Promise<Conversation> {
  return apiFetch<Conversation>('/conversations', { method: 'POST', body: { productId }, accessToken })
}

export async function getMessages(accessToken: string, conversationId: string): Promise<Message[]> {
  return apiFetch<Message[]>(`/conversations/${conversationId}/messages`, { accessToken })
}

export async function sendMessage(accessToken: string, conversationId: string, text: string): Promise<Message> {
  return apiFetch<Message>(`/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: { text },
    accessToken,
  })
}
