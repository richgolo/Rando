import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { SUPPORT_CONTACT } from '../lib/constants'
import { whatsappLink } from '../lib/format'
import { PageHeader } from '../components/Dashboard'
import Icon from '../components/Icon'

// What the SMS alerts (supabase/migrations/..._sms_alerts.sql) send to each role
const ALERTS = {
  farmer: ['A driver sends a price for one of your loads', 'A delivery you accepted is cancelled'],
  transporter: ['A farmer accepts your offer (with their phone number)', 'A job you were given is cancelled'],
}

export default function Settings() {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()

  function handleSignOut() {
    navigate('/', { replace: true })
    signOut()
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Alerts, help and your account." />

      <section className="card settings-card">
        <span className="settings-icon"><Icon name="phone" size={20} /></span>
        <div className="settings-body">
          <h2>Text message alerts</h2>
          <p className="muted">We send a text to <strong>{profile.phone}</strong> when:</p>
          <ul className="check-list">
            {ALERTS[profile.role].map((a) => <li key={a}><Icon name="check" size={16} /> {a}</li>)}
          </ul>
          <Link to="/profile" className="small">Change your phone number</Link>
        </div>
      </section>

      <section className="card settings-card">
        <span className="settings-icon"><Icon name="chat" size={20} /></span>
        <div className="settings-body">
          <h2>Help and support</h2>
          <p className="muted">{SUPPORT_CONTACT.name}: {SUPPORT_CONTACT.phone}</p>
          <div className="settings-actions">
            <a className="btn btn-whatsapp btn-small" href={whatsappLink('Hello FarmHaul, I need help with', SUPPORT_CONTACT.phone)} target="_blank" rel="noreferrer">
              <Icon name="chat" size={16} /> WhatsApp
            </a>
            <a className="btn btn-outline btn-small" href={`tel:${SUPPORT_CONTACT.phone.replace(/\s/g, '')}`}>
              <Icon name="phone" size={16} /> Call
            </a>
          </div>
        </div>
      </section>

      <section className="card settings-card">
        <span className="settings-icon"><Icon name="shield" size={20} /></span>
        <div className="settings-body">
          <h2>Account</h2>
          <p className="muted">Signed in as {user.email}</p>
          <div className="settings-actions">
            <button className="btn btn-outline btn-small" onClick={handleSignOut}><Icon name="logout" size={16} /> Sign out</button>
          </div>
        </div>
      </section>
    </>
  )
}
