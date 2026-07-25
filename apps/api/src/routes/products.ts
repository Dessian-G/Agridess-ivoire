import { Router } from 'express'
import { z } from 'zod'
import { newProductSchema } from '@agridess/shared'
import { Product } from '../models/product'
import { User } from '../models/user'
import { requireAuth } from '../middleware/auth'
import { serializeProduct } from '../lib/dto'

export const productsRouter = Router()

// Lecture publique des annonces disponibles (§7), filtrée par région pour
// rester pertinent dans un pays où les marchés sont très locaux (§12).
productsRouter.get('/', async (req, res) => {
  const query: Record<string, unknown> = { available: true }
  if (typeof req.query.region === 'string') query.region = req.query.region
  const products = await Product.find(query).sort({ createdAt: -1 })
  res.json(products.map(serializeProduct))
})

productsRouter.get('/mine', requireAuth, async (req, res) => {
  const products = await Product.find({ farmerId: req.userId }).sort({ createdAt: -1 })
  res.json(products.map(serializeProduct))
})

// Publication réservée aux fermiers vérifiés (§7 — KYC léger, §5.G) ;
// jamais appliqué côté mobile seulement, toujours revérifié ici.
productsRouter.post('/', requireAuth, async (req, res) => {
  const parsed = newProductSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }

  const user = await User.findById(req.userId)
  if (!user?.verified) {
    res.status(403).json({ error: "Compte pas encore vérifié par un administrateur — publication impossible." })
    return
  }

  const product = await Product.create({
    ...parsed.data,
    farmerId: req.userId,
    currency: 'XOF',
    available: true,
    photos: [],
  })
  res.status(201).json(serializeProduct(product))
})

const updateAvailabilitySchema = z.object({ available: z.boolean() })

productsRouter.patch('/:productId', requireAuth, async (req, res) => {
  const parsed = updateAvailabilitySchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Requête invalide' })
    return
  }
  const product = await Product.findOneAndUpdate(
    { _id: req.params.productId, farmerId: req.userId },
    { available: parsed.data.available },
    { new: true },
  )
  if (!product) {
    res.status(404).json({ error: 'Annonce introuvable' })
    return
  }
  res.json(serializeProduct(product))
})

const addPhotoSchema = z.object({ url: z.string().url() })

productsRouter.post('/:productId/photos', requireAuth, async (req, res) => {
  const parsed = addPhotoSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'URL invalide' })
    return
  }
  const product = await Product.findOneAndUpdate(
    { _id: req.params.productId, farmerId: req.userId },
    { $push: { photos: parsed.data.url } },
    { new: true },
  )
  if (!product) {
    res.status(404).json({ error: 'Annonce introuvable' })
    return
  }
  res.json(serializeProduct(product))
})
