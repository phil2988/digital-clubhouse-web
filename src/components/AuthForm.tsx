import { useState, type FormEvent } from 'react'
import { api, type User } from '../api/client'

interface Props {
  onLoggedIn: (user: User) => void
}

export function AuthForm({ onLoggedIn }: Props) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      onLoggedIn(isSignUp ? await api.register({ name, email, password }) : await api.login({ email, password }))
    } catch (err) {
      setError((err as Error).message)
      setSubmitting(false)
    }
  }

  function switchMode() {
    setIsSignUp(!isSignUp)
    setError(null)
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{isSignUp ? 'Create an account' : 'Log in'}</h2>
      <p className="muted">Log in to see and cancel your bookings. You can also book without an account.</p>
      {isSignUp && (
        <label>
          Name
          <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={200} required />
        </label>
      )}
      <label>
        Email
        <input
          // The administrator's login does not have to be an email address.
          type={isSignUp ? 'email' : 'text'}
          inputMode="email"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={200}
          required
        />
      </label>
      <label>
        {isSignUp ? 'Password (at least 8 characters)' : 'Password'}
        <input
          type="password"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={isSignUp ? 8 : undefined}
          maxLength={100}
          required
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={submitting}>
        {isSignUp ? 'Create account' : 'Log in'}
      </button>
      <button type="button" className="link" onClick={switchMode}>
        {isSignUp ? 'I already have an account' : 'Create an account'}
      </button>
    </form>
  )
}
