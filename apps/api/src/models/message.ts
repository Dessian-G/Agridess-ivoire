import { Schema, model, type InferSchemaType } from 'mongoose'

const messageSchema = new Schema({
  conversationId: { type: String, required: true },
  senderId: { type: String, required: true },
  text: { type: String, required: true },
  sentAt: { type: Date, required: true, default: () => new Date() },
})

export type MessageDoc = InferSchemaType<typeof messageSchema>
export const Message = model('Message', messageSchema)
