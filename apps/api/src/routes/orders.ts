import { Router } from 'express'
import { z } from 'zod'
import { newOrderSchema, orderStatusSchema } from '@agridess/shared'
import { Order } from '../models/order'
import { Product } from '../models/product'
import { requireAuth } from '../middleware/auth'
import { serializeOrder } from '../lib/dto'
import { notifyUser } from '../lib/notify'

export const ordersRouter = Router()
ordersRouter.use(requireAuth)

ordersRouter.get('/', async (req, res) => {
  const orders = await Order.find({ $or: [{ buyerId: req.userId }, { farmerId: req.userId }] }).sort({
    createdAt: -1,
  })
  res.json(orders.map(serializeOrder))
})

// Le vendeur indiqué correspond toujours au vrai propriétaire du produit
// commandé (anti-usurpation), toujours créée au statut "pending".
ordersRouter.post('/', async (req, res) => {
  const parsed = newOrderSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }

  const product = await Product.findById(parsed.data.productId)
  if (!product) {
    res.status(404).json({ error: 'Produit introuvable' })
    return
  }

  const order = await Order.create({
    ...parsed.data,
    buyerId: req.userId,
    farmerId: product.farmerId,
    status: 'pending',
  })
  res.status(201).json(serializeOrder(order))

  void notifyUser(product.farmerId, 'Nouvelle commande', `Une commande pour "${product.title}" vient d'arriver.`)
})

const updateStatusSchema = z.object({ status: orderStatusSchema })

const ORDER_STATUS_LABELS = {
  pending: 'en attente',
  accepted: 'acceptée',
  paid: 'payée',
  delivered: 'livrée',
  cancelled: 'annulée',
} as const

// L'acheteur ne peut qu'annuler une commande encore en attente ; le vendeur
// fait avancer pending -> accepted -> paid -> delivered, jamais en arrière
// ni en sautant une étape.
ordersRouter.patch('/:orderId/status', async (req, res) => {
  const parsed = updateStatusSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Requête invalide' })
    return
  }
  const order = await Order.findOne({
    _id: req.params.orderId,
    $or: [{ buyerId: req.userId }, { farmerId: req.userId }],
  })
  if (!order) {
    res.status(404).json({ error: 'Commande introuvable' })
    return
  }

  const isBuyer = order.buyerId === req.userId
  const isFarmer = order.farmerId === req.userId
  const target = parsed.data.status

  const allowed =
    (isBuyer && order.status === 'pending' && target === 'cancelled') ||
    (isFarmer &&
      ((order.status === 'pending' && target === 'accepted') ||
        (order.status === 'accepted' && target === 'paid') ||
        (order.status === 'paid' && target === 'delivered')))

  if (!allowed) {
    res.status(400).json({ error: `Transition invalide de "${order.status}" vers "${target}"` })
    return
  }

  order.status = target
  await order.save()
  res.json(serializeOrder(order))

  if (isFarmer) {
    void notifyUser(order.buyerId, 'Commande mise à jour', `Ta commande est maintenant "${ORDER_STATUS_LABELS[target]}".`)
  } else {
    void notifyUser(order.farmerId, 'Commande annulée', "Une commande a été annulée par l'acheteur.")
  }
})
