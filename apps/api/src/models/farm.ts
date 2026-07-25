import { Schema, model, type InferSchemaType } from 'mongoose'

// Sous-schéma dédié (plutôt qu'un objet imbriqué nu) pour que Mongoose
// infère bien `location` comme requis — un objet imbriqué nu n'aurait pas
// pu être marqué required au niveau du champ parent.
const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
  { _id: false },
)

const farmSchema = new Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  surfaceHa: { type: Number, required: true },
  location: { type: pointSchema, required: true },
  region: { type: String, required: true },
})

// Index géospatial requis par le §6 du CLAUDE.md.
farmSchema.index({ location: '2dsphere' })

export type FarmDoc = InferSchemaType<typeof farmSchema>
export const Farm = model('Farm', farmSchema)
