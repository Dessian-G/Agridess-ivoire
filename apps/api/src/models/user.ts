import { Schema, model, type InferSchemaType } from 'mongoose'

// fullName/role/region/city sont optionnels côté Mongoose : à la toute
// première vérification OTP, seul `phone` est connu (à la première
// connexion Google, seuls googleId/email le sont). L'utilisateur n'est
// "complet" qu'après l'appel à PATCH /users/me (voir routes/users.ts) —
// c'est cet état intermédiaire que le mobile utilise pour décider d'afficher
// l'écran de complétion de profil. `phone` et `email` sont sparse : un compte
// Google n'a pas de téléphone tant qu'il n'est pas renseigné, un compte OTP
// n'a jamais d'email — l'index unique ne doit donc pas porter sur les
// documents qui n'ont pas le champ du tout.
const userSchema = new Schema({
  fullName: { type: String },
  phone: { type: String, unique: true, sparse: true },
  email: { type: String, unique: true, sparse: true },
  googleId: { type: String, unique: true, sparse: true },
  passwordHash: { type: String },
  role: { type: String, enum: ['farmer', 'buyer', 'coop', 'agent', 'admin'] },
  region: { type: String },
  city: { type: String },
  verified: { type: Boolean, required: true, default: false },
  pushToken: { type: String },
  whatsappApiKey: { type: String },
  createdAt: { type: Date, required: true, default: () => new Date() },
})

export type UserDoc = InferSchemaType<typeof userSchema>
export const User = model('User', userSchema)
