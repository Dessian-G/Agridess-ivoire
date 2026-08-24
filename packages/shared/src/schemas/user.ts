import { z } from 'zod'

// Numérotation ivoirienne à 10 chiffres (depuis 2021), préfixée +225.
export const phoneSchema = z.string().regex(/^\+225\d{10}$/, 'Numéro invalide — format attendu : +225XXXXXXXXXX')

export const roleSchema = z.enum(['farmer', 'buyer', 'coop', 'agent', 'admin'])
export type Role = z.infer<typeof roleSchema>

// Rôles que l'utilisateur peut choisir lui-même à l'inscription — `agent`
// et `admin` restent réservés à une promotion côté admin (même logique que
// AgriConnect Afrique : rôle élevé jamais auto-attribuable).
export const selfServiceRoleSchema = z.enum(['farmer', 'buyer', 'coop'])
export type SelfServiceRole = z.infer<typeof selfServiceRoleSchema>

export const userSchema = z.object({
  id: z.string(),
  fullName: z.string().min(1),
  // Optionnel : un compte créé via Google (voir googleAuthSchema) n'a pas
  // de téléphone tant que l'utilisateur ne l'a pas renseigné à l'étape de
  // complétion de profil (§10 — connexion Google ajoutée en complément de
  // l'OTP, pas en remplacement).
  phone: phoneSchema.optional(),
  email: z.string().email().optional(),
  role: roleSchema,
  region: z.string().min(1),
  city: z.string().min(1),
  verified: z.boolean(),
  pushToken: z.string().optional(),
  // Fourni par l'utilisateur lui-même (§3 : "WhatsApp : CallMeBot") — la clé
  // CallMeBot ne peut être obtenue qu'en écrivant soi-même au bot WhatsApp,
  // impossible à automatiser côté serveur.
  whatsappApiKey: z.string().optional(),
  createdAt: z.string(),
})
export type User = z.infer<typeof userSchema>

export const otpRequestSchema = z.object({
  phone: phoneSchema,
})
export type OtpRequest = z.infer<typeof otpRequestSchema>

export const otpVerifySchema = z.object({
  phone: phoneSchema,
  code: z.string().regex(/^\d{6}$/, 'Code à 6 chiffres attendu'),
})
export type OtpVerify = z.infer<typeof otpVerifySchema>

// Complète le profil juste après la première vérification OTP (fullName,
// role, region, city ne sont connus qu'à ce moment-là — voir §7/§10).
// `phone` optionnel ici : absent pour un compte OTP (déjà connu depuis
// l'inscription), requis côté mobile uniquement quand un compte Google n'en
// a pas encore (voir CompleteProfile côté app).
export const completeProfileSchema = z.object({
  fullName: z.string().min(1),
  role: selfServiceRoleSchema,
  region: z.string().min(1),
  city: z.string().min(1),
  phone: phoneSchema.optional(),
})
export type CompleteProfile = z.infer<typeof completeProfileSchema>

export const updatePushTokenSchema = z.object({ pushToken: z.string().min(1) })
export type UpdatePushToken = z.infer<typeof updatePushTokenSchema>

export const updateWhatsappSchema = z.object({ whatsappApiKey: z.string().min(1).optional() })
export type UpdateWhatsapp = z.infer<typeof updateWhatsappSchema>

export const authTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
})
export type AuthTokens = z.infer<typeof authTokensSchema>

// L'app mobile n'envoie que l'idToken obtenu via GoogleSignin — le serveur
// le revérifie lui-même auprès de Google (audience = GOOGLE_CLIENT_ID) et
// n'extrait sub/email/name que du payload vérifié, jamais de champs
// fournis tels quels par le client (voir lib/google.ts côté API).
export const googleAuthSchema = z.object({
  idToken: z.string().min(1),
})
export type GoogleAuth = z.infer<typeof googleAuthSchema>
