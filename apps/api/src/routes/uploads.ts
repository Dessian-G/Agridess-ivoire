import { Router } from 'express'
import multer from 'multer'
import { requireAuth } from '../middleware/auth'
import { uploadImage } from '../lib/cloudinary'

// Mémoire (pas de disque) : les fichiers sont petits (photos compressées
// côté mobile avant envoi, §8) et passent directement à Cloudinary.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } })

export const uploadsRouter = Router()
uploadsRouter.use(requireAuth)

uploadsRouter.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Fichier manquant' })
    return
  }
  try {
    const url = await uploadImage(req.file.buffer, `agridess/${req.userId}`)
    res.json({ url })
  } catch (err) {
    res.status(503).json({ error: err instanceof Error ? err.message : "Échec de l'upload" })
  }
})
