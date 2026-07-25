import { Schema, model, type InferSchemaType } from 'mongoose'

const marketPriceSchema = new Schema({
  agentId: { type: String, required: true },
  region: { type: String, required: true },
  market: { type: String, required: true },
  product: { type: String, required: true },
  priceFcfa: { type: Number, required: true },
  unit: { type: String, enum: ['kg', 'tonne', 'sac'], required: true },
  photoUrl: { type: String },
  lat: { type: Number },
  lng: { type: Number },
  status: { type: String, enum: ['draft', 'published'], required: true, default: 'draft' },
  recordedAt: { type: String, required: true },
  // Unique : garantit la synchro idempotente même si /prices/sync est
  // rejoué avec le même lot (§6, §8).
  clientId: { type: String, required: true, unique: true },
})

marketPriceSchema.index({ region: 1, product: 1, recordedAt: -1 })

export type MarketPriceDoc = InferSchemaType<typeof marketPriceSchema>
export const MarketPrice = model('MarketPrice', marketPriceSchema)
