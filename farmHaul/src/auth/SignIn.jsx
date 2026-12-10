import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { setRememberMe, supabase } from '../lib/supabase'
import { ghanaDigits } from '../lib/phone'
import { useAuth } from './AuthProvider'
import { ErrorBox, Field } from '../components/ui'
import { AuthSplit } from './AuthShell'
import { IconInput, PasswordInput } from './fields'

const PHONE_UNAVAILABLE = 'Signing in with a phone number is not available yet. Please use your email address.'

// Phone numbers aren't stored on the sign-in account, so a small server function
// finds the account for the number and checks the password (supabase/functions/phone-sign-in).
async function signInWithPhone(digits, password) {
  const { data, error } = await supabase.functions.invoke('phone-sign-in', { body: { phone: digits, password } })
  if (error) {
    const status = error.context?.status
    if (status === 401) return 'Wrong phone number or password.'
    if (status === 429) return 'Too many tries. Wait a few minutes and try again.'
    return PHONE_UNAVAILABLE
  }
  if (!data?.access_token) return PHONE_UNAVAILABLE
  const { error: sessionError } = await supabase.auth.setSession(data)
  return sessionError ?? null
}

export default function SignIn() {
  const { user, loading } = useAuth()
  const location = useLocation()
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (!loading && user) return <Navigate to={location.state?.from ?? '/'} replace />

  async function onSubmit(e) {
    e.preventDefault()
    const value = login.trim()
    const isEmail = value.includes('@')
    const digits = isEmail ? null : ghanaDigits(value)
    if (!isEmail && !digits) return setError('Enter your email address or your Ghana phone number.')

    setBusy(true)
    setError(null)
    setRememberMe(remember) // decides where the new session is kept
    let problem
    if (isEmail) {
      const { error } = await supabase.auth.signInWithPassword({ email: value, password })
      problem = error?.message === 'Invalid login credentials' ? 'Wrong email or password.' : error
    } else {
      problem = await signInWithPhone(digits, password)
    }
    setBusy(false)
    if (problem) setError(problem)
  }

  return (
    <AuthSplit>
      <h1>Welcome back!</h1>
      <p className="muted auth-lede">Sign in to your FarmHaul account.</p>
      <form onSubmit={onSubmit} className="form" noValidate>
        <Field label="Email or phone number">
          <IconInput
            icon="mail"
            required
            autoComplete="username"
            placeholder="Email or 024 123 4567"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
          />
        </Field>
        <Field label="Password">
          <PasswordInput required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <div className="auth-row">
          <label className="check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me
          </label>
          <Link to="/forgot-password" className="small">Forgot password?</Link>
        </div>
        <ErrorBox error={error} />
        <button className="btn btn-primary btn-auth" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button>
      </form>
      <p className="auth-switch">Don’t have an account? <Link to="/signup">Create one</Link></p>
    </AuthSplit>
  )
}
