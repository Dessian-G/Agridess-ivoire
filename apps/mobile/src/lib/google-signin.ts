import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin'

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID

let configured = false

function ensureConfigured() {
  if (configured) return
  if (!WEB_CLIENT_ID) {
    throw new Error('EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID manquant — connexion Google indisponible.')
  }
  // webClientId (et non un éventuel androidClientId) est l'audience de
  // l'idToken vérifié côté serveur (voir apps/api/src/lib/google.ts) —
  // c'est la même valeur quelle que soit la plateforme.
  GoogleSignin.configure({ webClientId: WEB_CLIENT_ID })
  configured = true
}

// Retourne l'idToken à envoyer à POST /auth/google, ou null si l'utilisateur
// a annulé lui-même (pas une erreur à afficher).
export async function signInWithGoogle(): Promise<string | null> {
  ensureConfigured()

  try {
    await GoogleSignin.hasPlayServices()
    const response = await GoogleSignin.signIn()
    if (!isSuccessResponse(response)) {
      return null
    }
    if (!response.data.idToken) {
      throw new Error('Connexion Google impossible — réessaie.')
    }
    return response.data.idToken
  } catch (err) {
    if (isErrorWithCode(err)) {
      if (err.code === statusCodes.SIGN_IN_CANCELLED) {
        return null
      }
      if (err.code === statusCodes.IN_PROGRESS) {
        throw new Error('Connexion Google déjà en cours — patiente.')
      }
      if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error('Google Play Services indisponible sur cet appareil.')
      }
    }
    throw new Error('Connexion Google impossible — réessaie.')
  }
}
