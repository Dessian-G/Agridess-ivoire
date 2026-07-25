import { Router } from 'express'
import { chatRequestSchema } from '@agridess/shared'
import { Crop } from '../models/crop'
import { User } from '../models/user'
import { requireAuth } from '../middleware/auth'
import { chatWithAssistant, generateFarmCalendar } from '../lib/claude'

export const assistantRouter = Router()
assistantRouter.use(requireAuth)

// ⚠️ Connexion requise (§5.C) — aucun repli hors ligne pour l'assistant,
// contrairement aux autres lectures ; le mobile l'indique clairement.
assistantRouter.post('/chat', async (req, res) => {
  const parsed = chatRequestSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }
  try {
    const reply = await chatWithAssistant(parsed.data.message, parsed.data.history)
    res.json({ reply })
  } catch (err) {
    res.status(503).json({ error: err instanceof Error ? err.message : 'Assistant indisponible' })
  }
})

// Calendrier personnalisé (§5.C) construit à partir des cultures réelles
// de l'utilisateur et de sa région — pas listé explicitement au §7 mais
// nécessaire à cette capacité du module.
assistantRouter.post('/calendar', async (req, res) => {
  const user = await User.findById(req.userId)
  if (!user?.region) {
    res.status(400).json({ error: 'Profil incomplet — région manquante' })
    return
  }
  const crops = await Crop.find({ userId: req.userId })
  if (crops.length === 0) {
    res.status(400).json({ error: 'Ajoute au moins une culture avant de générer un calendrier' })
    return
  }

  try {
    const calendar = await generateFarmCalendar(
      crops.map((c) => ({ culture: c.culture, plantedAt: c.plantedAt })),
      user.region,
    )
    res.json({ calendar })
  } catch (err) {
    res.status(503).json({ error: err instanceof Error ? err.message : 'Assistant indisponible' })
  }
})
