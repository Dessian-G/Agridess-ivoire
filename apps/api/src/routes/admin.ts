import { Router } from 'express'
import { z } from 'zod'
import { User } from '../models/user'
import { Order } from '../models/order'
import { Product } from '../models/product'
import { MarketPrice } from '../models/market-price'
import { requireAuth, requireRole } from '../middleware/auth'
import { serializeUser } from '../lib/dto'
import { notifyUser } from '../lib/notify'

export const adminRouter = Router()
adminRouter.use(requireAuth, requireRole('admin'))

// Liste complète, sans pagination — acceptable à l'échelle pilote (voir
// aussi /stats plus bas), à revoir avant une vraie montée en charge.
adminRouter.get('/users', async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 })
  res.json(users.map(serializeUser))
})

// `agent` et `admin` ne sont jamais auto-inscriptibles (voir
// schemas/user.ts) — seule une promotion admin peut les attribuer.
const assignRoleSchema = z.object({ role: z.enum(['agent', 'admin']) })

adminRouter.patch('/users/:userId/role', async (req, res) => {
  const parsed = assignRoleSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Requête invalide' })
    return
  }
  const user = await User.findByIdAndUpdate(req.params.userId, { role: parsed.data.role }, { new: true })
  if (!user) {
    res.status(404).json({ error: 'Utilisateur introuvable' })
    return
  }
  res.json(serializeUser(user))
})

adminRouter.patch('/users/:userId/verify', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.userId, { verified: true }, { new: true })
  if (!user) {
    res.status(404).json({ error: 'Utilisateur introuvable' })
    return
  }
  res.json(serializeUser(user))

  void notifyUser(user._id.toString(), 'Compte vérifié', 'Ton compte a été vérifié — tu peux publier tes annonces.')
})

type RegionalStats = { region: string; activeFarmers: number; sales: number; priceEntries: number }

// Agrégation naïve, tout en mémoire (collections complètes chargées puis
// regroupées en JS) plutôt qu'un pipeline Mongo — pilot-scale, comme le
// reste de ce dashboard admin ; à revoir avant une vraie montée en charge.
adminRouter.get('/stats', async (_req, res) => {
  const [farmers, deliveredOrders, products, publishedPrices] = await Promise.all([
    User.find({ role: 'farmer', verified: true }),
    Order.find({ status: 'delivered' }),
    Product.find(),
    MarketPrice.find({ status: 'published' }),
  ])

  const productRegionById = new Map(products.map((p) => [p._id.toString(), p.region]))
  const byRegion = new Map<string, RegionalStats>()
  function ensure(region: string): RegionalStats {
    let stats = byRegion.get(region)
    if (!stats) {
      stats = { region, activeFarmers: 0, sales: 0, priceEntries: 0 }
      byRegion.set(region, stats)
    }
    return stats
  }

  for (const farmer of farmers) {
    if (farmer.region) ensure(farmer.region).activeFarmers += 1
  }
  for (const order of deliveredOrders) {
    const region = productRegionById.get(order.productId)
    if (region) ensure(region).sales += 1
  }
  for (const price of publishedPrices) {
    ensure(price.region).priceEntries += 1
  }

  res.json(Array.from(byRegion.values()).sort((a, b) => a.region.localeCompare(b.region)))
})
