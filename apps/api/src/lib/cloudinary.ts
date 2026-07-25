import { v2 as cloudinary } from 'cloudinary'

let configured = false

function ensureConfigured(): boolean {
  if (configured) return true
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) return false
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  })
  configured = true
  return true
}

// Tant que CLOUDINARY_* n'est pas configuré, l'upload échoue proprement
// (503, message clair) plutôt que de planter — même logique que
// lib/sms.ts pour SMS_API_KEY.
export async function uploadImage(buffer: Buffer, folder: string): Promise<string> {
  if (!ensureConfigured()) {
    throw new Error("Upload non configuré côté serveur — CLOUDINARY_* manquant dans l'environnement.")
  }
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: 'image' }, (err, result) => {
        if (err || !result) {
          reject(err instanceof Error ? err : new Error("Échec de l'upload Cloudinary"))
          return
        }
        resolve(result.secure_url)
      })
      .end(buffer)
  })
}
