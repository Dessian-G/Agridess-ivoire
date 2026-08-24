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

  let response: Awaited<ReturnType<typeof GoogleSignin.signIn>>
  try {
    await GoogleSignin.hasPlayServices()
    response = await GoogleSignin.signIn()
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
      // Code non reconnu par la lib (ex. DEVELOPER_ERROR = SHA-1/package
      // non enregistré côté Google Cloud) — affiché temporairement pour
      // diagnostiquer, à remplacer par un message générique une fois la
      // config OAuth validée en conditions réelles.
      throw new Error(`Connexion Google impossible (code ${err.code}) — réessaie.`)
    }
    throw new Error('Connexion Google impossible — réessaie.')
  }

  if (!isSuccessResponse(response)) {
    return null
  }
  if (!response.data.idToken) {
    throw new Error('Connexion Google impossible — idToken manquant (vérifie webClientId).')
  }
  return response.data.idToken
}
