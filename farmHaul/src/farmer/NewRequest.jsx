import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'
import { COMMON_PRODUCE, PILOT_AREAS, UNITS } from '../lib/constants'
import { todayIso } from '../lib/format'
import { ErrorBox, Field } from '../components/ui'
import Icon from '../components/Icon'

export default function NewRequest() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    produce: '',
    quantity: '',
    unit: UNITS[0],
    pickup_area: profile.area,
    pickup_landmark: '',
    destination_area: PILOT_AREAS.find((a) => a !== profile.area) ?? PILOT_AREAS[0],
    destination_landmark: '',
    pickup_date: '',
    notes: '',
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  // Friendly checks in the browser. The database checks the same rules again,
  // so nobody can skip them by calling the API directly.
  function validate() {
    const errs = {}
    if (!form.produce.trim()) errs.produce = 'What are you transporting?'
    if (!(Number(form.quantity) > 0)) errs.quantity = 'Enter an amount above 0'
    if (!form.pickup_landmark.trim()) errs.pickup_landmark = 'Add a landmark so the driver can find you'
    if (!form.destination_landmark.trim()) errs.destination_landmark = 'Add a landmark for the drop-off'
    if (!form.pickup_date) errs.pickup_date = 'Choose a pickup date'
    else if (form.pickup_date < todayIso()) errs.pickup_date = 'Pickup date cannot be in the past'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setBusy(true)
    setError(null)
    const { data, error } = await supabase
      .from('requests')
      .insert({
        ...form,
        produce: form.produce.trim(),
        quantity: Number(form.quantity),
        pickup_landmark: form.pickup_landmark.trim(),
        destination_landmark: form.destination_landmark.trim(),
        notes: form.notes.trim() || null,
      })
      .select('id')
      .single()
    setBusy(false)
    if (error) return setError(error)
    navigate(`/farmer/requests/${data.id}`)
  }

  // Tap-to-fill buttons: they only fill the same fields the farmer could type into.
  const pick = (k, value) => setForm({ ...form, [k]: value })
  const dates = [
    { label: 'Today', value: todayIso() },
    { label: 'Tomorrow', value: todayIso(1) },
  ]

  return (
    <>
      <Link className="back-link" to="/farmer"><Icon name="back" size={16} /> Dashboard</Link>
      <h1 className="form-title">Post produce</h1>
      <p className="muted form-intro">Tell drivers what you're sending and where. Drivers nearby will send you their prices.</p>

      <form onSubmit={onSubmit} className="form-steps" noValidate>
        <fieldset className="card form step-card">
          <legend className="step-head"><span className="step-badge"><Icon name="package" size={18} /></span>What are you sending?</legend>
          <Field label="Produce" error={errors.produce}>
            <input value={form.produce} onChange={set('produce')} placeholder="e.g. Tomatoes" />
          </Field>
          <div className="chips" aria-label="Common produce">
            {COMMON_PRODUCE.map((p) => (
              <button type="button" key={p} className={`chip ${form.produce === p ? 'selected' : ''}`} onClick={() => pick('produce', p)}>{p}</button>
            ))}
          </div>
          <Field label="Amount" error={errors.quantity}>
            <input type="number" inputMode="decimal" min="0" step="any" value={form.quantity} onChange={set('quantity')} placeholder="e.g. 20" />
          </Field>
          <div className="segmented" role="radiogroup" aria-label="Unit">
            {UNITS.map((u) => (
              <button type="button" role="radio" aria-checked={form.unit === u} key={u}
                className={form.unit === u ? 'selected' : ''} onClick={() => pick('unit', u)}>{u}</button>
            ))}
          </div>
        </fieldset>

        <fieldset className="card form step-card">
          <legend className="step-head"><span className="step-badge"><Icon name="pin" size={18} /></span>Pickup: where is the load?</legend>
          <Field label="Town">
            <select value={form.pickup_area} onChange={set('pickup_area')}>
              {PILOT_AREAS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </Field>
          <Field label="Landmark" error={errors.pickup_landmark} hint="A place the driver can ask anyone about">
            <input value={form.pickup_landmark} onChange={set('pickup_landmark')} placeholder="e.g. Behind the Methodist school" />
          </Field>
        </fieldset>

        <fieldset className="card form step-card">
          <legend className="step-head"><span className="step-badge step-badge-end"><Icon name="pin" size={18} /></span>Drop-off: where is it going?</legend>
          <Field label="Town">
            <select value={form.destination_area} onChange={set('destination_area')}>
              {PILOT_AREAS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </Field>
          <Field label="Landmark" error={errors.destination_landmark}>
            <input value={form.destination_landmark} onChange={set('destination_landmark')} placeholder="e.g. Main market, tomato section" />
          </Field>
        </fieldset>

        <fieldset className="card form step-card">
          <legend className="step-head"><span className="step-badge"><Icon name="calendar" size={18} /></span>When should it be picked up?</legend>
          <div className="chips" aria-label="Quick dates">
            {dates.map((d) => (
              <button type="button" key={d.label} className={`chip ${form.pickup_date === d.value ? 'selected' : ''}`} onClick={() => pick('pickup_date', d.value)}>{d.label}</button>
            ))}
          </div>
          <Field label="Pickup date" error={errors.pickup_date}>
            <input type="date" min={todayIso()} value={form.pickup_date} onChange={set('pickup_date')} />
          </Field>
          <Field label="Notes (optional)">
            <textarea rows={3} maxLength={500} value={form.notes} onChange={set('notes')} placeholder="e.g. Crates are by the roadside, call when you reach the junction" />
          </Field>
        </fieldset>

        <ErrorBox error={error} />
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Posting…' : 'Post produce'}</button>
      </form>
    </>
  )
}
