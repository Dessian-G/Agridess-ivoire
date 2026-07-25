import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { otpRequestSchema, otpVerifySchema } from '@agridess/shared'
import { OtpCode } from '../models/otp-code'
import { User } from '../models/user'
import { sendOtpSms } from '../lib/sms'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../lib/jwt'
import { serializeUser } from '../lib/dto'

const OTP_TTL_MS = 5 * 60 * 1000
const MAX_ATTEMPTS = 5

export const authRouter = Router()

authRouter.post('/otp/request', async (req, res) => {
  const parsed = otpRequestSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }
  const { phone } = parsed.data

  const code = String(Math.floor(100000 + Math.random() * 900000))
  const codeHash = await bcrypt.hash(code, 10)

  await OtpCode.findOneAndUpdate(
    { phone },
    { codeHash, attempts: 0, expiresAt: new Date(Date.now() + OTP_TTL_MS) },
    { upsert: true },
  )

  await sendOtpSms(phone, code)
  res.json({ ok: true })
})

authRouter.post('/otp/verify', async (req, res) => {
  const parsed = otpVerifySchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Requête invalide' })
    return
  }
  const { phone, code } = parsed.data

  const otp = await OtpCode.findOne({ phone })
  if (!otp || otp.expiresAt < new Date()) {
    res.status(400).json({ error: 'Code expiré — redemande un code' })
    return
  }
  if (otp.attempts >= MAX_ATTEMPTS) {
    res.status(400).json({ error: 'Trop de tentatives — redemande un code' })
    return
  }

  const valid = await bcrypt.compare(code, otp.codeHash)
  if (!valid) {
    otp.attempts += 1
    await otp.save()
    res.status(400).json({ error: 'Code incorrect' })
    return
  }

  await OtpCode.deleteOne({ phone })

  let user = await User.findOne({ phone })
  if (!user) {
    user = await User.create({ phone })
  }

  const accessToken = signAccessToken(user._id.toString())
  const refreshToken = signRefreshToken(user._id.toString())

  res.json({ accessToken, refreshToken, user: serializeUser(user) })
})

authRouter.post('/refresh', async (req, res) => {
  const refreshToken = req.body?.refreshToken
  if (typeof refreshToken !== 'string') {
    res.status(400).json({ error: 'refreshToken manquant' })
    return
  }

  try {
    const payload = verifyRefreshToken(refreshToken)
    const user = await User.findById(payload.sub)
    if (!user) {
      res.status(401).json({ error: 'Utilisateur introuvable' })
      return
    }
    res.json({ accessToken: signAccessToken(user._id.toString()) })
  } catch {
    res.status(401).json({ error: 'Jeton de rafraîchissement invalide' })
  }
})
