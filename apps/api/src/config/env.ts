import { z } from 'zod'

// Seules les variables déjà consommées par du code sont requises ici — les
// autres secrets du §9 (ANTHROPIC_API_KEY, OPENWEATHER_KEY, CLOUDINARY_*,
// SMS_API_KEY) rejoindront ce schéma au fur et à mesure de leur étape.
const envSchema = z.object({
  PORT: z.string().default('4000'),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI manquant'),
  JWT_SECRET: z.string().min(1, 'JWT_SECRET manquant'),
})

export const env = envSchema.parse(process.env)
