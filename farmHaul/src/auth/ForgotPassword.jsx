import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ErrorBox, Field } from '../components/ui'
import Icon from '../components/Icon'
import { AuthCard } from './AuthShell'
import { IconInput } from './fields'

// Sends a "reset your password" email. The link opens /reset-password.
// That address must be in Supabase: Authentication → URL Configuration → Redirect URLs.
export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter the email address you signed up with.')
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setBusy(false)
    if (error) return setError(error)
    setSent(true)
  }

  if (sent) {
    return (
      <AuthCard>
        <div className="auth-done">
          <span className="done-icon"><Icon name="mail" size={36} /></span>
          <h1>Check your email</h1>
          <p className="muted">If <strong>{email.trim()}</strong> has a FarmHaul account, we have sent it a link to choose a new password.</p>
          <Link className="btn btn-primary btn-auth" to="/signin">Back to Sign In</Link>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard>
      <Link to="/signin" className="back-link"><Icon name="back" size={18} /> Back to sign in</Link>
      <h1>Forgot your password?</h1>
      <p className="muted auth-lede">Enter your email address and we will send you a link to choose a new one.</p>
      <form onSubmit={onSubmit} className="form" noValidate>
        <Field label="Email address">
          <IconInput icon="mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </Field>
        <ErrorBox error={error} />
        <button className="btn btn-primary btn-auth" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
      </form>
    </AuthCard>
  )
}
