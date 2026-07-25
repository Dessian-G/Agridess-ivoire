import { z } from 'zod'

export const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1),
})
export type ChatMessage = z.infer<typeof chatMessageSchema>

// Historique géré côté client, renvoyé à chaque appel (§7 : "proxy Claude,
// historique inclus") — le serveur ne persiste aucune conversation.
export const chatRequestSchema = z.object({
  message: z.string().min(1),
  history: z.array(chatMessageSchema).default([]),
})
export type ChatRequest = z.infer<typeof chatRequestSchema>
