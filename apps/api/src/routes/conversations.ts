import { Router } from 'express'
import { z } from 'zod'
import { newMessageSchema } from '@agridess/shared'
import { Conversation, type ConversationDoc } from '../models/conversation'
import { Message } from '../models/message'
import { Product } from '../models/product'
import { requireAuth } from '../middleware/auth'
import { serializeConversation, serializeMessage } from '../lib/dto'
import { notifyUser } from '../lib/notify'
import type { HydratedDocument } from 'mongoose'

export const conversationsRouter = Router()
conversationsRouter.use(requireAuth)

conversationsRouter.get('/', async (req, res) => {
  const conversations = await Conversation.find({
    $or: [{ buyerId: req.userId }, { farmerId: req.userId }],
  })
  res.json(conversations.map(serializeConversation))
})

const startConversationSchema = z.object({ productId: z.string().min(1) })

// Id déterministe `${productId}_${buyerId}` : trouve-ou-crée, jamais de
// doublon pour un même couple (produit, acheteur) — seul l'acheteur
// démarre une conversation.
conversationsRouter.post('/', async (req, res) => {
  const parsed = startConversationSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Requête invalide' })
    return
  }

  const product = await Product.findById(parsed.data.productId)
  if (!product) {
    res.status(404).json({ error: 'Produit introuvable' })
    return
  }

  const id = `${parsed.data.productId}_${req.userId}`
  const conversation = await Conversation.findOneAndUpdate(
    { _id: id },
    { _id: id, buyerId: req.userId, farmerId: product.farmerId, productId: parsed.data.productId },
    { upsert: true, new: true },
  )
  res.json(serializeConversation(conversation))
})

async function assertParticipant(
  conversationId: string,
  userId: string,
): Promise<HydratedDocument<ConversationDoc> | null> {
  const conversation = await Conversation.findById(conversationId)
  if (!conversation) return null
  if (conversation.buyerId !== userId && conversation.farmerId !== userId) return null
  return conversation
}

conversationsRouter.get('/:conversationId/messages', async (req, res) => {
  const conversation = await assertParticipant(req.params.conversationId, req.userId)
  if (!conversation) {
    res.status(404).json({ error: 'Conversation introuvable' })
    return
  }
  const messages = await Message.find({ conversationId: req.params.conversationId }).sort({ sentAt: 1 })
  res.json(messages.map(serializeMessage))
})

conversationsRouter.post('/:conversationId/messages', async (req, res) => {
  const conversation = await assertParticipant(req.params.conversationId, req.userId)
  if (!conversation) {
    res.status(404).json({ error: 'Conversation introuvable' })
    return
  }
  const parsed = newMessageSchema.safeParse({ ...req.body, conversationId: req.params.conversationId })
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }
  const message = await Message.create({ ...parsed.data, senderId: req.userId })
  res.status(201).json(serializeMessage(message))

  const recipientId = conversation.buyerId === req.userId ? conversation.farmerId : conversation.buyerId
  void notifyUser(recipientId, 'Nouveau message', message.text)
})
