import { z } from 'zod'
import { unitSchema } from './product'

export const marketPriceStatusSchema = z.enum(['draft', 'published'])
export type MarketPriceStatus = z.infer<typeof marketPriceStatusSchema>

// clientId : généré côté mobile au moment du relevé (hors ligne), permet au
// serveur d'ignorer les doublons si /prices/sync est rejoué (§6, §8).
export const marketPriceSchema = z.object({
  id: z.string(),
  agentId: z.string().min(1),
  region: z.string().min(1),
  market: z.string().min(1),
  product: z.string().min(1),
  priceFcfa: z.number().int().positive(),
  unit: unitSchema,
  photoUrl: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  status: marketPriceStatusSchema,
  recordedAt: z.string(),
  clientId: z.string().min(1),
})
export type MarketPrice = z.infer<typeof marketPriceSchema>

// Toujours créé au statut "draft" — seul un admin publie.
export const newMarketPriceSchema = marketPriceSchema.omit({ id: true, agentId: true, status: true })
export type NewMarketPrice = z.infer<typeof newMarketPriceSchema>
