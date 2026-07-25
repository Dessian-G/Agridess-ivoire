import { Schema, model, type InferSchemaType } from 'mongoose'

// _id = slugify(region)-slugify(city) — une entrée par ville, réécrite à
// chaque rafraîchissement plutôt que d'accumuler un historique (§3, §6).
const weatherCacheSchema = new Schema({
  _id: { type: String, required: true },
  city: { type: String, required: true },
  region: { type: String },
  temperature: { type: Number, required: true },
  rainMm: { type: Number, required: true },
  forecast: { type: String, required: true },
  fetchedAt: { type: Date, required: true },
})

export type WeatherCacheDoc = InferSchemaType<typeof weatherCacheSchema>
export const WeatherCache = model('WeatherCache', weatherCacheSchema)
