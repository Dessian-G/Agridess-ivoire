import jwt from 'jsonwebtoken'
import { env } from '../config/env'

const ACCESS_TOKEN_TTL = '15m'
const REFRESH_TOKEN_TTL = '30d'

// Le rôle ne voyage pas dans le jeton : à la première vérification OTP,
// l'utilisateur n'a pas encore de rôle (profil pas complété), et un rôle
// figé dans le jeton deviendrait obsolète dès qu'un admin le change.
// requireRole (middleware/auth.ts) relit le rôle en base à chaque requête.
export type AccessTokenPayload = { sub: string; type: 'access' }
export type RefreshTokenPayload = { sub: string; type: 'refresh' }

export function signAccessToken(userId: string): string {
  const payload: AccessTokenPayload = { sub: userId, type: 'access' }
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_TTL })
}

export function signRefreshToken(userId: string): string {
  const payload: RefreshTokenPayload = { sub: userId, type: 'refresh' }
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: REFRESH_TOKEN_TTL })
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const payload = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload
  if (payload.type !== 'access') throw new Error('Jeton invalide : type inattendu')
  return payload
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const payload = jwt.verify(token, env.JWT_SECRET) as RefreshTokenPayload
  if (payload.type !== 'refresh') throw new Error('Jeton invalide : type inattendu')
  return payload
}
