import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'

const MAX_WIDTH = 1280
const JPEG_QUALITY = 0.7

// Redimensionne et recompresse une photo avant envoi (§8 : "Compression +
// file d'attente d'upload") — réduit la consommation de données mobiles,
// déterminant en zone rurale à connectivité limitée (§12).
export async function compressImage(uri: string): Promise<string> {
  const context = ImageManipulator.manipulate(uri)
  const manipulated = await context.resize({ width: MAX_WIDTH }).renderAsync()
  const result = await manipulated.saveAsync({ format: SaveFormat.JPEG, compress: JPEG_QUALITY })
  context.release()
  manipulated.release()
  return result.uri
}
