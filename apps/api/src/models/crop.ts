import { Schema, model, type InferSchemaType } from 'mongoose'

const cropSchema = new Schema({
  farmId: { type: String, required: true },
  userId: { type: String, required: true },
  culture: { type: String, required: true },
  plantedAt: { type: String, required: true },
  status: {
    type: String,
    enum: ['semis', 'croissance', 'recolte', 'termine'],
    required: true,
    default: 'semis',
  },
  photos: { type: [String], required: true, default: [] },
})

export type CropDoc = InferSchemaType<typeof cropSchema>
export const Crop = model('Crop', cropSchema)
