import { Schema, model, type InferSchemaType } from 'mongoose'

const productSchema = new Schema({
  farmerId: { type: String, required: true },
  cropId: { type: String },
  title: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, enum: ['kg', 'tonne', 'sac'], required: true },
  priceFcfa: { type: Number, required: true },
  currency: { type: String, enum: ['XOF'], required: true, default: 'XOF' },
  region: { type: String, required: true },
  available: { type: Boolean, required: true, default: true },
  photos: { type: [String], required: true, default: [] },
  createdAt: { type: Date, required: true, default: () => new Date() },
})

export type ProductDoc = InferSchemaType<typeof productSchema>
export const Product = model('Product', productSchema)
