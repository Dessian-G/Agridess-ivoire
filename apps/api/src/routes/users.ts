import { Router } from 'express'
import { completeProfileSchema, updatePushTokenSchema, updateWhatsappSchema } from '@agridess/shared'
import { User } from '../models/user'
import { serializeUser } from '../lib/dto'
import { requireAuth } from '../middleware/auth'

export const usersRouter = Router()

usersRouter.use(requireAuth)

usersRouter.get('/me', async (req, res) => {
  const user = await User.findById(req.userId)
  if (!user) {
    res.status(404).json({ error: 'Utilisateur introuvable' })
    return
  }
  res.json(serializeUser(user))
})

// Complète le profil juste après la première vérification OTP — fullName,
// role (auto-inscriptible uniquement), region, city (voir schemas/user.ts).
usersRouter.patch('/me', async (req, res) => {
  const parsed = completeProfileSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }

  let user
  try {
    user = await User.findByIdAndUpdate(req.userId, parsed.data, { new: true })
  } catch (err) {
    // `phone` optionnel + index unique sparse (voir models/user.ts) : un
    // compte Google qui complète son profil peut entrer un numéro déjà pris
    // par un autre compte (OTP ou Google) — E11000 attendu ici, pas un bug.
    if (err instanceof Error && 'code' in err && err.code === 11000) {
      res.status(409).json({ error: 'Ce numéro de téléphone est déjà utilisé par un autre compte' })
      return
    }
    // Pas de middleware d'erreur global dans cette API (Express 4 ne
    // rattrape pas les rejets async) : on répond ici plutôt que de laisser
    // la requête pendre indéfiniment.
    res.status(500).json({ error: 'Erreur serveur' })
    return
  }
  if (!user) {
    res.status(404).json({ error: 'Utilisateur introuvable' })
    return
  }
  res.json(serializeUser(user))
})

// Réenregistré à chaque lancement de l'app (le token Expo peut changer) —
// séparé de la complétion de profil, pas un champ "une seule fois".
usersRouter.patch('/me/push-token', async (req, res) => {
  const parsed = updatePushTokenSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Requête invalide' })
    return
  }
  const user = await User.findByIdAndUpdate(req.userId, parsed.data, { new: true })
  if (!user) {
    res.status(404).json({ error: 'Utilisateur introuvable' })
    return
  }
  res.json(serializeUser(user))
})

// Clé CallMeBot fournie par l'utilisateur lui-même (§3) — optionnelle, un
// champ vide/absent désactive simplement le canal WhatsApp.
usersRouter.patch('/me/whatsapp', async (req, res) => {
  const parsed = updateWhatsappSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: 'Requête invalide' })
    return
  }
  const user = await User.findByIdAndUpdate(req.userId, { whatsappApiKey: parsed.data.whatsappApiKey }, { new: true })
  if (!user) {
    res.status(404).json({ error: 'Utilisateur introuvable' })
    return
  }
  res.json(serializeUser(user))
})
