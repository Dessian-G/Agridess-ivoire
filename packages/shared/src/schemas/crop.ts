import { z } from 'zod'

export const cropStatusSchema = z.enum(['semis', 'croissance', 'recolte', 'termine'])
export type CropStatus = z.infer<typeof cropStatusSchema>

// Liste non exhaustive (§6 donne 'cacao','manioc','maïs','anacarde'... à
// titre d'exemple) — champ texte libre côté schéma, sélection guidée côté UI.
// `photos` n'apparaît pas dans le modèle Mongoose du §6 (qui liste juste
// les champs cœur) mais §5.B demande explicitement "Photos (compression
// locale, file d'attente d'upload hors ligne)" pour les cultures — ajouté
// ici, comme sur products, à l'Étape 4 en même temps que l'infra d'upload.
export const cropSchema = z.object({
  id: z.string(),
  farmId: z.string().min(1),
  userId: z.string().min(1),
  culture: z.string().min(1),
  plantedAt: z.string(),
  status: cropStatusSchema,
  photos: z.array(z.string()),
})
export type Crop = z.infer<typeof cropSchema>

// Toujours créée au statut "semis", sans photo — ni l'un ni l'autre n'est
// fourni par l'appelant.
export const newCropSchema = cropSchema.omit({ id: true, userId: true, status: true, photos: true })
export type NewCrop = z.infer<typeof newCropSchema>

// Progression à sens unique (semis -> croissance -> récolte -> terminée),
// jamais en arrière — partagé entre l'API (validation) et le mobile (UI).
export const NEXT_CROP_STATUS: Partial<Record<CropStatus, CropStatus>> = {
  semis: 'croissance',
  croissance: 'recolte',
  recolte: 'termine',
}
