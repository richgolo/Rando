import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { setRememberMe, supabase } from '../lib/supabase'
import { formatGhanaPhone, ghanaDigits } from '../lib/phone'
import { useAuth } from './AuthProvider'
import { PILOT_AREAS, UNITS, VEHICLE_TYPES } from '../lib/constants'
import { ErrorBox, Field } from '../components/ui'
import Icon from '../components/Icon'
import { AuthCard, RegisterLayout } from './AuthShell'
import { IconInput, IconSelect, PasswordInput, PhoneInput } from './fields'

// /signup: pick the kind of account. (Old links used /signup?role=…)
export function SignUpChoice() {
  const { user, loading } = useAuth()
  const [params] = useSearchParams()
  const role = params.get('role')
  if (role === 'farmer' || role === 'transporter') return <Navigate to={`/signup/${role}`} replace />
  if (!loading && user) return <Navigate to="/" replace />

  return (
    <AuthCard wide trust>
      <h1>Create your account</h1>
      <p className="muted auth-lede">Choose how you will use FarmHaul.</p>
      <div className="role-choices">
        <Link to="/signup/farmer" className="role-choice">
          <span className="role-choice-icon"><Icon name="user" size={24} /></span>
          <span>
            <strong>I’m a farmer</strong>
            <span className="muted small">I need my produce moved to market</span>
          </span>
          <Icon name="chevron" size={20} />
        </Link>
        <Link to="/signup/transporter" className="role-choice">
          <span className="role-choice-icon"><Icon name="truck" size={24} /></span>
          <span>
            <strong>I’m a transporter</strong>
            <span className="muted small">I have a vehicle and carry loads</span>
          </span>
          <Icon name="chevron" size={20} />
        </Link>
      </div>
      <p className="auth-switch">Already have an account? <Link to="/signin">Sign in</Link></p>
    </AuthCard>
  )
}

const COPY = {
  farmer: {
    title: 'Farmer Registration',
    subtitle: 'Join FarmHaul and get your produce to market.',
    location: 'Farm location',
    locationHint: 'The town nearest your farm. Drivers there will see your loads.',
  },
  transporter: {
    title: 'Transporter Registration',
    subtitle: 'Join FarmHaul and start accepting delivery jobs.',
    location: 'Operating location',
    locationHint: 'The town you work from. You will see loads picked up there first.',
  },
}

const EMPTY = {
  full_name: '', phone: '', email: '', area: '', password: '', confirm: '',
  vehicle_type: '', plate: '', capacity_amount: '', capacity_unit: UNITS[0],
}

// /signup/farmer and /signup/transporter
export default function Register({ role }) {
  const { user, loading } = useAuth()
  const copy = COPY[role]
  const isTransporter = role === 'transporter'
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(null) // 'ready' (signed in) or 'check-email'

  if (done === 'ready') return <AllSet />
  if (done === 'check-email') return <CheckEmail email={form.email.trim()} />
  if (!loading && user) return <Navigate to="/" replace />

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  function validate() {
    const errs = {}
    if (form.full_name.trim().length < 2) errs.full_name = 'Enter your full name'
    if (!ghanaDigits(form.phone)) errs.phone = 'Enter a Ghana mobile number, e.g. 24 123 4567'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Enter your email address'
    if (!form.area) errs.area = 'Choose a town'
    if (isTransporter) {
      if (!form.vehicle_type) errs.vehicle_type = 'Choose your vehicle type'
      if (!form.plate.trim()) errs.plate = 'Enter the number plate, e.g. GT-1234-20'
      if (!(Number(form.capacity_amount) > 0)) errs.capacity_amount = 'Enter how much it can carry, e.g. 40'
    }
    if (form.password.length < 6) errs.password = 'Use at least 6 characters'
    else if (form.confirm !== form.password) errs.confirm = 'The passwords do not match'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    setError(null)
    setRememberMe(true)
    // The "data" fields are saved on the auth user; a database trigger copies
    // role, name, phone and area into the profiles table (see the SQL migration).
    // The vehicle is saved as a real vehicle on first sign-in (firstVehicle.js).
    const { data, error } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: {
          role,
          full_name: form.full_name.trim(),
          phone: formatGhanaPhone(ghanaDigits(form.phone)),
          area: form.area,
          ...(isTransporter && {
            first_vehicle: {
              vehicle_type: form.vehicle_type,
              plate_or_label: form.plate.trim().toUpperCase(),
              capacity_amount: Number(form.capacity_amount),
              capacity_unit: form.capacity_unit,
            },
          }),
        },
      },
    })
    setBusy(false)
    if (error) return setError(error)
    // If email confirmation is switched on in Supabase, there is no session yet.
    setDone(data.session ? 'ready' : 'check-email')
  }

  return (
    <RegisterLayout role={role} title={copy.title} subtitle={copy.subtitle}>
      <form onSubmit={onSubmit} className="form" noValidate>
        <Field label="Full name" error={errors.full_name}>
          <IconInput icon="user" value={form.full_name} onChange={set('full_name')} autoComplete="name" placeholder="e.g. Ama Mensah" />
        </Field>
        <Field label="Phone number" error={errors.phone} hint="Only shown to the other person once an offer is accepted.">
          <PhoneInput value={form.phone} onChange={set('phone')} />
        </Field>
        <Field label="Email address" error={errors.email}>
          <IconInput icon="mail" type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@example.com" />
        </Field>

        {isTransporter && (
          <>
            <div className="form-grid">
              <Field label="Vehicle type" error={errors.vehicle_type}>
                <IconSelect icon="truck" value={form.vehicle_type} onChange={set('vehicle_type')}>
                  <option value="" disabled>Choose…</option>
                  {VEHICLE_TYPES.map((t) => <option key={t}>{t}</option>)}
                </IconSelect>
              </Field>
              <Field label="Vehicle registration number" error={errors.plate}>
                <IconInput icon="id" value={form.plate} onChange={set('plate')} placeholder="GT-1234-20" autoCapitalize="characters" />
              </Field>
            </div>
            <Field label="How much can it carry?" error={errors.capacity_amount}>
              <span className="input-pair">
                <input type="number" inputMode="decimal" min="0" step="any" value={form.capacity_amount} onChange={set('capacity_amount')} placeholder="e.g. 40" aria-label="Capacity" />
                <select value={form.capacity_unit} onChange={set('capacity_unit')} aria-label="Unit">
                  {UNITS.map((u) => <option key={u}>{u}</option>)}
                </select>
              </span>
            </Field>
          </>
        )}

        <Field label={copy.location} error={errors.area} hint={copy.locationHint}>
          <IconSelect icon="pin" value={form.area} onChange={set('area')}>
            <option value="" disabled>Choose a town</option>
            {PILOT_AREAS.map((a) => <option key={a}>{a}</option>)}
          </IconSelect>
        </Field>
        <div className="form-grid">
          <Field label="Password" error={errors.password}>
            <PasswordInput value={form.password} onChange={set('password')} autoComplete="new-password" placeholder="At least 6 characters" />
          </Field>
          <Field label="Confirm password" error={errors.confirm}>
            <PasswordInput value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
          </Field>
        </div>
        <ErrorBox error={error} />
        <button className="btn btn-primary btn-auth" disabled={busy}>{busy ? 'Creating account…' : 'Create Account'}</button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/signin">Sign in</Link></p>
    </RegisterLayout>
  )
}

function AllSet() {
  return (
    <AuthCard>
      <div className="auth-done">
        <span className="done-icon"><Icon name="check" size={40} /></span>
        <h1>You’re all set!</h1>
        <p className="muted">Your FarmHaul account has been created.</p>
        <Link className="btn btn-primary btn-auth" to="/">Go to Dashboard</Link>
      </div>
    </AuthCard>
  )
}

function CheckEmail({ email }) {
  return (
    <AuthCard>
      <div className="auth-done">
        <span className="done-icon"><Icon name="mail" size={36} /></span>
        <h1>Check your email</h1>
        <p className="muted">We sent a confirmation link to <strong>{email}</strong>. Open it, then sign in.</p>
        <Link className="btn btn-primary btn-auth" to="/signin">Go to Sign In</Link>
      </div>
    </AuthCard>
  )
}
