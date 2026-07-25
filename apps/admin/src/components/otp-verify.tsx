import { useState, type FormEvent } from 'react'
import { useAuthStore } from '../stores/auth'
import { ApiError } from '../lib/api'

type Props = {
  phone: string
  onBack: () => void
}

export function OtpVerify({ phone, onBack }: Props) {
  const verifyOtp = useAuthStore((s) => s.verifyOtp)
  const [code, setCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await verifyOtp(phone, code)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Connexion impossible — réessaie.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-center text-lg font-bold text-slate-900">Code de vérification</h1>
        <p className="text-center text-sm text-slate-500">Envoyé par SMS au {phone}</p>

        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          maxLength={6}
          placeholder="123456"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center text-2xl tracking-widest focus:border-green-600 focus:outline-none"
        />

        {error && <p className="text-center text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting || code.length !== 6}
          className="w-full rounded-xl bg-green-700 py-3 font-semibold text-white disabled:opacity-40"
        >
          {submitting ? '…' : 'Valider'}
        </button>

        <button type="button" onClick={onBack} className="w-full text-center text-sm text-slate-500">
          Changer de numéro
        </button>
      </form>
    </div>
  )
}
