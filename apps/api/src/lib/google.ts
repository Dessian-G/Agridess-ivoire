import { OAuth2Client, type TokenPayload } from 'google-auth-library'

// L'app mobile utilise @react-native-google-signin avec un seul
// webClientId (Google Cloud Console) — c'est cette valeur qui se retrouve
// dans le champ `aud` de l'idToken, quelle que soit la plateforme
// (Android/iOS), donc une seule audience suffit ici.
const client = new OAuth2Client()

export async function verifyGoogleIdToken(idToken: string): Promise<TokenPayload> {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error('GOOGLE_CLIENT_ID non configuré côté serveur')
  }

  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  })

  const payload = ticket.getPayload()
  if (!payload) {
    throw new Error('Jeton Google invalide : payload vide')
  }
  return payload
}
