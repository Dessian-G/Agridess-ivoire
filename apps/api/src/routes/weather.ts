import { Router } from 'express'
import { WeatherCache } from '../models/weather-cache'
import { fetchCurrentWeather } from '../lib/openweather'
import { slugify } from '../lib/slugify'
import { requireAuth } from '../middleware/auth'
import { serializeWeather } from '../lib/dto'

const SIX_HOURS_MS = 6 * 60 * 60 * 1000

export const weatherRouter = Router()
weatherRouter.use(requireAuth)

// Cache MongoDB 6h (§3, §8) : évite un appel OpenWeather à chaque requête
// tant que la donnée en cache reste fraîche.
weatherRouter.get('/', async (req, res) => {
  const city = typeof req.query.city === 'string' ? req.query.city : ''
  if (!city) {
    res.status(400).json({ error: 'Paramètre "city" requis' })
    return
  }
  const region = typeof req.query.region === 'string' ? req.query.region : undefined
  const cacheId = `${slugify(region ?? '')}-${slugify(city)}`

  const cached = await WeatherCache.findById(cacheId)
  if (cached && Date.now() - cached.fetchedAt.getTime() < SIX_HOURS_MS) {
    res.json(serializeWeather(cached))
    return
  }

  try {
    const reading = await fetchCurrentWeather(city)
    const updated = await WeatherCache.findByIdAndUpdate(
      cacheId,
      { _id: cacheId, city, region, ...reading, fetchedAt: new Date() },
      { upsert: true, new: true },
    )
    res.json(serializeWeather(updated))
  } catch (err) {
    // Échec (clé absente, quota OpenWeather…) : on retombe sur le cache
    // même expiré plutôt que de ne rien renvoyer.
    if (cached) {
      res.json(serializeWeather(cached))
      return
    }
    res.status(503).json({ error: err instanceof Error ? err.message : 'Météo indisponible' })
  }
})
