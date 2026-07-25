import { useState, type FormEvent } from 'react'
import { brand } from '@agridess/shared'
import { useAuthStore } from '../stores/auth'
import { ApiError } from '../lib/api'

type Props = {
  onRequested: (phone: string) => void
}

export function PhoneEntry({ onRequested }: Props) {
  const requestOtp = useAuthStore((s) => s.requestOtp)
  const [phone, setPhone] = useState('+225')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await requestOtp(phone)
      onRequested(phone)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Connexion impossible — réessaie.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-center text-xl font-bold text-green-700">{brand.name} — Admin</h1>

        <div>
          <label htmlFor="phone" className="mb-1 block text-sm font-medium text-slate-700">
            Numéro de téléphone
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+225XXXXXXXXXX"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-base focus:border-green-600 focus:outline-none"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting || phone.length < 13}
          className="w-full rounded-xl bg-green-700 py-3 font-semibold text-white disabled:opacity-40"
        >
          {submitting ? '…' : 'Recevoir un code'}
        </button>
      </form>
    </div>
  )
}
