import { Schema, model, type InferSchemaType } from 'mongoose'

// _id déterministe `${productId}_${buyerId}` (posé explicitement à la
// création, voir routes/messages.ts) — une seule conversation par couple
// (produit, acheteur), jamais recréée en double.
const conversationSchema = new Schema({
  _id: { type: String, required: true },
  buyerId: { type: String, required: true },
  farmerId: { type: String, required: true },
  productId: { type: String, required: true },
})

export type ConversationDoc = InferSchemaType<typeof conversationSchema>
export const Conversation = model('Conversation', conversationSchema)
