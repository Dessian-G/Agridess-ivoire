import { Router } from 'express'
import { z } from 'zod'
import { newMarketPriceSchema } from '@agridess/shared'
import { MarketPrice } from '../models/market-price'
import { requireAuth, requireRole } from '../middleware/auth'
import { serializeMarketPrice } from '../lib/dto'
import { notifyUser } from '../lib/notify'

export const pricesRouter = Router()

// Consultation publique des prix publiés (§10 MVP), filtrée par région.
pricesRouter.get('/', async (req, res) => {
  const query: Record<string, unknown> = { status: 'published' }
  if (typeof req.query.region === 'string') query.region = req.query.region
  const prices = await MarketPrice.find(query).sort({ recordedAt: -1 })
  res.json(prices.map(serializeMarketPrice))
})

// Historique des relevés de l'agent (§5.E — base de rémunération
// éventuelle), tous statuts confondus.
pricesRouter.get('/mine', requireAuth, requireRole('agent'), async (req, res) => {
  const prices = await MarketPrice.find({ agentId: req.userId }).sort({ recordedAt: -1 })
  res.json(prices.map(serializeMarketPrice))
})

const syncSchema = z.array(newMarketPriceSchema)

// Synchro d'un lot de relevés capturés hors ligne (§7, §8) — idempotente
// via clientId : un relevé déjà connu (rejeu après coupure réseau pendant
// la synchro) est simplement renvoyé tel quel, jamais dupliqué.
pricesRouter.post('/sync', requireAuth, requireRole('agent'), async (req, res) => {
  const parsed = syncSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }

  const results = []
  for (const entry of parsed.data) {
    const existing = await MarketPrice.findOne({ clientId: entry.clientId })
    if (existing) {
      results.push(serializeMarketPrice(existing))
      continue
    }
    const created = await MarketPrice.create({ ...entry, agentId: req.userId, status: 'draft' })
    results.push(serializeMarketPrice(created))
  }
  res.json(results)
})

// Validation admin avant publication (§5.E, §5.G) — interface dédiée côté
// apps/admin (dashboard web).
pricesRouter.get('/drafts', requireAuth, requireRole('admin'), async (req, res) => {
  const prices = await MarketPrice.find({ status: 'draft' }).sort({ recordedAt: -1 })
  res.json(prices.map(serializeMarketPrice))
})

pricesRouter.patch('/:priceId/publish', requireAuth, requireRole('admin'), async (req, res) => {
  const price = await MarketPrice.findOneAndUpdate(
    { _id: req.params.priceId, status: 'draft' },
    { status: 'published' },
    { new: true },
  )
  if (!price) {
    res.status(404).json({ error: 'Relevé introuvable ou déjà publié' })
    return
  }
  res.json(serializeMarketPrice(price))

  void notifyUser(price.agentId, 'Relevé publié', `Ton relevé pour "${price.product}" a été publié.`)
})
