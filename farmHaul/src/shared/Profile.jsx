import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'
import { PILOT_AREAS } from '../lib/constants'
import { ErrorBox, Field } from '../components/ui'
import { PageHeader } from '../components/Dashboard'
import { initials } from '../components/Layout'

const PHONE_RE = /^\+?[0-9 ]{9,16}$/

// The database lets people change only their own name, phone and area.
export default function Profile() {
  const { user, profile, refreshProfile } = useAuth()
  const [form, setForm] = useState({ full_name: profile.full_name, phone: profile.phone, area: profile.area })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  const set = (k) => (e) => {
    setSaved(false)
    setForm({ ...form, [k]: e.target.value })
  }
  const areas = PILOT_AREAS.includes(form.area) ? PILOT_AREAS : [form.area, ...PILOT_AREAS]

  async function onSubmit(e) {
    e.preventDefault()
    const errs = {}
    if (form.full_name.trim().length < 2) errs.full_name = 'Enter your name'
    if (!PHONE_RE.test(form.phone.trim())) errs.phone = 'Enter a phone number, e.g. 024 123 4567'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setBusy(true)
    setError(null)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: form.full_name.trim(), phone: form.phone.trim(), area: form.area })
      .eq('id', user.id)
    setBusy(false)
    if (error) return setError(error)
    await refreshProfile()
    setSaved(true)
  }

  return (
    <>
      <PageHeader title="Profile" subtitle="Your details on FarmHaul." />
      <div className="profile-grid">
        <section className="card profile-card">
          <span className="avatar avatar-xl" aria-hidden="true">{initials(profile.full_name)}</span>
          <p className="profile-name">{profile.full_name}</p>
          <span className="pill pill-best">{profile.role === 'farmer' ? 'Farmer' : 'Driver'}</span>
          <dl className="profile-facts">
            <div><dt>Area</dt><dd>{profile.area}</dd></div>
            <div><dt>Phone</dt><dd>{profile.phone}</dd></div>
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            <div><dt>Member since</dt><dd>{new Date(profile.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</dd></div>
          </dl>
        </section>

        <form className="card form" onSubmit={onSubmit} noValidate>
          <h2>Edit details</h2>
          <Field label="Full name" error={errors.full_name}>
            <input value={form.full_name} onChange={set('full_name')} autoComplete="name" />
          </Field>
          <Field label="Phone" error={errors.phone} hint="Only shown to the other person once an offer is accepted. Text alerts go to this number.">
            <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
          </Field>
          <Field label="Area">
            <select value={form.area} onChange={set('area')}>
              {areas.map((a) => <option key={a}>{a}</option>)}
            </select>
          </Field>
          <ErrorBox error={error} />
          {saved && <p className="success" role="status">Saved.</p>}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </form>
      </div>
    </>
  )
}
