import { z } from 'zod'

// Id déterministe côté serveur : `${productId}_${buyerId}` — une seule
// conversation par couple (produit, acheteur), jamais recréée en double.
export const conversationSchema = z.object({
  id: z.string(),
  buyerId: z.string().min(1),
  farmerId: z.string().min(1),
  productId: z.string().min(1),
})
export type Conversation = z.infer<typeof conversationSchema>

export const messageSchema = z.object({
  id: z.string(),
  conversationId: z.string().min(1),
  senderId: z.string().min(1),
  text: z.string().min(1),
  sentAt: z.string(),
})
export type Message = z.infer<typeof messageSchema>

export const newMessageSchema = messageSchema.omit({ id: true, senderId: true, sentAt: true })
export type NewMessage = z.infer<typeof newMessageSchema>
