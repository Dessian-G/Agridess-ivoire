import type { NextFunction, Request, Response } from 'express'
import type { Role } from '@agridess/shared'
import { verifyAccessToken } from '../lib/jwt'
import { User } from '../models/user'

// Propriété posée par requireAuth, lue par tout handler placé derrière
// (voir routes/*.ts) — l'ordre des middlewares est ce qui garantit sa
// présence, pas le système de types.
declare global {
  namespace Express {
    interface Request {
      userId: string
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentification requise' })
    return
  }

  try {
    const payload = verifyAccessToken(header.slice('Bearer '.length))
    req.userId = payload.sub
    next()
  } catch {
    res.status(401).json({ error: 'Jeton invalide ou expiré' })
  }
}

// Relit le rôle en base à chaque requête plutôt que de le figer dans le
// jeton (voir lib/jwt.ts) — coût d'une lecture Mongo par requête protégée,
// acceptable à l'échelle MVP, et évite tout rôle obsolète après promotion.
export function requireRole(...roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findById(req.userId)
    if (!user?.role || !roles.includes(user.role as Role)) {
      res.status(403).json({ error: 'Accès refusé' })
      return
    }
    next()
  }
}
