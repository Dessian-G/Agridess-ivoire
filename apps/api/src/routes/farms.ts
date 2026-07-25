import { Router } from 'express'
import { newFarmSchema, updateFarmSchema } from '@agridess/shared'
import { Farm } from '../models/farm'
import { Crop } from '../models/crop'
import { requireAuth } from '../middleware/auth'
import { serializeFarm } from '../lib/dto'

export const farmsRouter = Router()
farmsRouter.use(requireAuth)

farmsRouter.get('/', async (req, res) => {
  const farms = await Farm.find({ userId: req.userId })
  res.json(farms.map(serializeFarm))
})

farmsRouter.post('/', async (req, res) => {
  const parsed = newFarmSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }
  const { lat, lng, name, surfaceHa, region } = parsed.data
  const farm = await Farm.create({
    userId: req.userId,
    name,
    surfaceHa,
    region,
    location: { type: 'Point', coordinates: [lng, lat] },
  })
  res.status(201).json(serializeFarm(farm))
})

// Seuls nom/surface/région peuvent être corrigés — la localisation
// d'origine reste figée (voir updateFarmSchema).
farmsRouter.patch('/:farmId', async (req, res) => {
  const parsed = updateFarmSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }
  const farm = await Farm.findOneAndUpdate({ _id: req.params.farmId, userId: req.userId }, parsed.data, {
    new: true,
  })
  if (!farm) {
    res.status(404).json({ error: 'Ferme introuvable' })
    return
  }
  res.json(serializeFarm(farm))
})

farmsRouter.delete('/:farmId', async (req, res) => {
  const farm = await Farm.findOneAndDelete({ _id: req.params.farmId, userId: req.userId })
  if (!farm) {
    res.status(404).json({ error: 'Ferme introuvable' })
    return
  }
  await Crop.deleteMany({ farmId: farm._id.toString() })
  res.status(204).send()
})
