import { z } from 'zod'

export const unitSchema = z.enum(['kg', 'tonne', 'sac'])
export type Unit = z.infer<typeof unitSchema>

export const productSchema = z.object({
  id: z.string(),
  farmerId: z.string().min(1),
  cropId: z.string().optional(),
  title: z.string().min(1),
  quantity: z.number().positive(),
  unit: unitSchema,
  priceFcfa: z.number().int().positive(),
  currency: z.literal('XOF'),
  region: z.string().min(1),
  available: z.boolean(),
  photos: z.array(z.string()),
  createdAt: z.string(),
})
export type Product = z.infer<typeof productSchema>

export const newProductSchema = productSchema.omit({
  id: true,
  farmerId: true,
  currency: true,
  available: true,
  photos: true,
  createdAt: true,
})
export type NewProduct = z.infer<typeof newProductSchema>
