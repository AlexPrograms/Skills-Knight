import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useUserStore } from '../stores/userStore'

export function Auth() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [form, setForm] = useState({ email: '', username: '', password: '', dateOfBirth: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { setUser, setAccessToken } = useUserStore()

  const loginMutation = useMutation({
    mutationFn: api.login,
    onSuccess: (data) => {
      setUser(data.user)
      setAccessToken(data.accessToken)
      navigate(data.user.onboardingDone ? '/' : '/onboarding')
    },
    onError: () => setError('Invalid email or password'),
  })

  const registerMutation = useMutation({
    mutationFn: api.register,
    onSuccess: (data) => {
      setUser(data.user)
      setAccessToken(data.accessToken)
      navigate('/onboarding')
    },
    onError: (err: any) => {
      setError(err?.response?.data?.error ?? 'Registration failed')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (mode === 'login') {
      loginMutation.mutate({ email: form.email, password: form.password })
    } else {
      registerMutation.mutate(form)
    }
  }

  const isPending = loginMutation.isPending || registerMutation.isPending

  return (
    <div className="min-h-screen bg-night-950 flex flex-col items-center justify-center px-6">
      {/* Logo */}
      <motion.div
        className="mb-8 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-6xl mb-2">⚔️</div>
        <h1 className="font-display text-4xl text-gold-400">Skills Knight</h1>
        <p className="text-night-600 text-sm font-body mt-1">Turn learning into adventure</p>
      </motion.div>

      {/* Tab switcher */}
      <div className="flex bg-night-800 rounded-full p-1 mb-6 w-full max-w-xs">
        {(['login', 'register'] as const).map((m) => (
          <button
            key={m}
            className={`flex-1 py-2 rounded-full text-sm font-semibold font-body transition-all ${mode === m ? 'bg-gold-400 text-night-950' : 'text-night-600'}`}
            onClick={() => { setMode(m); setError('') }}
          >
            {m === 'login' ? 'Sign In' : 'Join'}
          </button>
        ))}
      </div>

      {/* Form */}
      <motion.form
        key={mode}
        className="w-full max-w-xs space-y-3"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        onSubmit={handleSubmit}
      >
        <input
          className="w-full bg-night-800 border border-night-700 rounded-2xl px-4 py-3 text-white font-body placeholder:text-night-600 focus:outline-none focus:border-gold-400"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          required
        />

        {mode === 'register' && (
          <>
            <input
              className="w-full bg-night-800 border border-night-700 rounded-2xl px-4 py-3 text-white font-body placeholder:text-night-600 focus:outline-none focus:border-gold-400"
              type="text"
              placeholder="Username (letters, numbers, _)"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              required
              pattern="^[a-zA-Z0-9_]+$"
              minLength={3}
              maxLength={30}
            />
            <div>
              <label className="text-xs text-night-600 font-body ml-1 mb-1 block">Date of Birth</label>
              <input
                className="w-full bg-night-800 border border-night-700 rounded-2xl px-4 py-3 text-white font-body focus:outline-none focus:border-gold-400"
                type="date"
                value={form.dateOfBirth}
                onChange={e => setForm(f => ({ ...f, dateOfBirth: e.target.value }))}
                required
              />
            </div>
          </>
        )}

        <input
          className="w-full bg-night-800 border border-night-700 rounded-2xl px-4 py-3 text-white font-body placeholder:text-night-600 focus:outline-none focus:border-gold-400"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
          required
          minLength={8}
        />

        {error && (
          <p className="text-red-400 text-sm font-body text-center">{error}</p>
        )}

        <motion.button
          type="submit"
          className="w-full bg-gold-400 text-night-950 font-display text-lg py-3 rounded-2xl disabled:opacity-50"
          disabled={isPending}
          whileTap={{ scale: 0.97 }}
        >
          {isPending ? '...' : mode === 'login' ? 'Enter the Kingdom' : 'Begin Your Quest'}
        </motion.button>
      </motion.form>

      <p className="text-night-600 text-xs font-body mt-6 text-center">
        Must be 13+ to join. By signing up you agree to our Terms.
      </p>
    </div>
  )
}
