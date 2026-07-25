import { z } from 'zod'

export const orderStatusSchema = z.enum(['pending', 'accepted', 'paid', 'delivered', 'cancelled'])
export type OrderStatus = z.infer<typeof orderStatusSchema>

// MVP : mise en relation, paiement hors app (§5.D) — "paid" ne reflète donc
// qu'une confirmation manuelle, aucune passerelle de paiement intégrée.
export const orderSchema = z.object({
  id: z.string(),
  buyerId: z.string().min(1),
  farmerId: z.string().min(1),
  productId: z.string().min(1),
  quantity: z.number().positive(),
  amountFcfa: z.number().int().positive(),
  status: orderStatusSchema,
  createdAt: z.string(),
})
export type Order = z.infer<typeof orderSchema>

export const newOrderSchema = orderSchema.omit({
  id: true,
  buyerId: true,
  farmerId: true,
  status: true,
  createdAt: true,
})
export type NewOrder = z.infer<typeof newOrderSchema>
