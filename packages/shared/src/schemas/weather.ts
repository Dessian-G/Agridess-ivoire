import { z } from 'zod'

export const weatherSchema = z.object({
  city: z.string().min(1),
  region: z.string().optional(),
  temperature: z.number(),
  rainMm: z.number(),
  forecast: z.string(),
  fetchedAt: z.string(),
})
export type Weather = z.infer<typeof weatherSchema>
