import { z } from 'zod'

export const farmSchema = z.object({
  id: z.string(),
  userId: z.string().min(1),
  name: z.string().min(1),
  surfaceHa: z.number().positive(),
  lat: z.number(),
  lng: z.number(),
  region: z.string().min(1),
})
export type Farm = z.infer<typeof farmSchema>

export const newFarmSchema = farmSchema.omit({ id: true, userId: true })
export type NewFarm = z.infer<typeof newFarmSchema>

// La localisation d'origine reste figée après création (comme sur
// AgriConnect Afrique) — seuls nom/surface/région peuvent être corrigés.
export const updateFarmSchema = farmSchema.pick({ name: true, surfaceHa: true, region: true }).partial()
export type UpdateFarm = z.infer<typeof updateFarmSchema>
