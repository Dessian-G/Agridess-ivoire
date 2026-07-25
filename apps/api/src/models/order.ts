import { Schema, model, type InferSchemaType } from 'mongoose'

const orderSchema = new Schema({
  buyerId: { type: String, required: true },
  farmerId: { type: String, required: true },
  productId: { type: String, required: true },
  quantity: { type: Number, required: true },
  amountFcfa: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'paid', 'delivered', 'cancelled'],
    required: true,
    default: 'pending',
  },
  createdAt: { type: Date, required: true, default: () => new Date() },
})

export type OrderDoc = InferSchemaType<typeof orderSchema>
export const Order = model('Order', orderSchema)
