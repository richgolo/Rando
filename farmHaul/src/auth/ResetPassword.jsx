import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthProvider'
import { ErrorBox, Field, Loading } from '../components/ui'
import { AuthCard } from './AuthShell'
import { PasswordInput } from './fields'

// Opened from the reset email: the link signs the person in, then they pick a new password.
export default function ResetPassword() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (loading) return <Loading />
  if (!user) {
    return (
      <AuthCard>
        <h1>This link has expired</h1>
        <p className="muted auth-lede">Reset links work once and only for a short time. Ask for a new one.</p>
        <Link className="btn btn-primary btn-auth" to="/forgot-password">Send a new link</Link>
      </AuthCard>
    )
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (password.length < 6) return setError('Use at least 6 characters.')
    if (password !== confirm) return setError('The passwords do not match.')
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) return setError(error)
    navigate('/', { replace: true })
  }

  return (
    <AuthCard>
      <h1>Choose a new password</h1>
      <p className="muted auth-lede">For {user.email}</p>
      <form onSubmit={onSubmit} className="form" noValidate>
        <Field label="New password">
          <PasswordInput autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
        </Field>
        <Field label="Confirm new password">
          <PasswordInput autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        <ErrorBox error={error} />
        <button className="btn btn-primary btn-auth" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
      </form>
    </AuthCard>
  )
}
