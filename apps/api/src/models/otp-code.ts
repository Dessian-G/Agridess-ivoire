import { Schema, model, type InferSchemaType } from 'mongoose'

// Un seul code actif par numéro (upsert à chaque demande) — TTL Mongo pour
// la purge automatique (§9 : node-cron gère l'agrégation/refresh, pas le
// ménage des codes expirés, autant laisser Mongo s'en charger nativement).
const otpCodeSchema = new Schema({
  phone: { type: String, required: true, unique: true },
  codeHash: { type: String, required: true },
  attempts: { type: Number, required: true, default: 0 },
  expiresAt: { type: Date, required: true },
})

otpCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export type OtpCodeDoc = InferSchemaType<typeof otpCodeSchema>
export const OtpCode = model('OtpCode', otpCodeSchema)
