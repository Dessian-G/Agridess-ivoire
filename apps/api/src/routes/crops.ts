import { Router } from 'express'
import { z } from 'zod'
import { newCropSchema, NEXT_CROP_STATUS, type CropStatus } from '@agridess/shared'
import { Crop } from '../models/crop'
import { Farm } from '../models/farm'
import { requireAuth } from '../middleware/auth'
import { serializeCrop } from '../lib/dto'

export const cropsRouter = Router()
cropsRouter.use(requireAuth)

// Toutes les cultures de l'utilisateur (tous champs confondus), utilisé
// pour le calendrier agricole personnalisé à une étape ultérieure — pas
// besoin de passer par chaque ferme individuellement.
cropsRouter.get('/', async (req, res) => {
  const crops = await Crop.find({ userId: req.userId })
  res.json(crops.map(serializeCrop))
})

cropsRouter.get('/by-farm/:farmId', async (req, res) => {
  const crops = await Crop.find({ farmId: req.params.farmId, userId: req.userId })
  res.json(crops.map(serializeCrop))
})

cropsRouter.post('/', async (req, res) => {
  const parsed = newCropSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }

  // La ferme doit exister et appartenir à l'appelant (anti-usurpation).
  const farm = await Farm.findOne({ _id: parsed.data.farmId, userId: req.userId })
  if (!farm) {
    res.status(404).json({ error: 'Ferme introuvable' })
    return
  }

  const crop = await Crop.create({ ...parsed.data, userId: req.userId, status: 'semis' })
  res.status(201).json(serializeCrop(crop))
})

const updateStatusSchema = z.object({ status: z.string() })

// Seule la progression du statut est autorisée (semis -> croissance ->
// récolte -> terminée), jamais en arrière (voir NEXT_CROP_STATUS).
cropsRouter.patch('/:cropId/status', async (req, res) => {
  const parsed = updateStatusSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Requête invalide' })
    return
  }
  const crop = await Crop.findOne({ _id: req.params.cropId, userId: req.userId })
  if (!crop) {
    res.status(404).json({ error: 'Culture introuvable' })
    return
  }

  const next = NEXT_CROP_STATUS[crop.status as CropStatus]
  if (!next || next !== parsed.data.status) {
    res.status(400).json({ error: `Transition invalide depuis "${crop.status}"` })
    return
  }

  crop.status = next
  await crop.save()
  res.json(serializeCrop(crop))
})

const addPhotoSchema = z.object({ url: z.string().url() })

cropsRouter.post('/:cropId/photos', async (req, res) => {
  const parsed = addPhotoSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'URL invalide' })
    return
  }
  const crop = await Crop.findOneAndUpdate(
    { _id: req.params.cropId, userId: req.userId },
    { $push: { photos: parsed.data.url } },
    { new: true },
  )
  if (!crop) {
    res.status(404).json({ error: 'Culture introuvable' })
    return
  }
  res.json(serializeCrop(crop))
})

cropsRouter.delete('/:cropId', async (req, res) => {
  const result = await Crop.deleteOne({ _id: req.params.cropId, userId: req.userId })
  if (result.deletedCount === 0) {
    res.status(404).json({ error: 'Culture introuvable' })
    return
  }
  res.status(204).send()
})
