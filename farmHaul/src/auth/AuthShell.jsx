import { Link, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { PILOT_AREAS } from '../lib/constants'

const TAGLINE = 'Connecting farms to markets, one delivery at a time.'

// Who FarmHaul is for. Real facts only (no made-up user counts).
function TrustStrip() {
  const items = [
    { icon: 'user', title: 'Farmers', text: 'Post loads for free and compare prices' },
    { icon: 'truck', title: 'Transporters', text: 'Find loads nearby and set your own price' },
    { icon: 'pin', title: 'Agricultural logistics in Ghana', text: `Farm-to-market deliveries in ${PILOT_AREAS.length} towns` },
  ]
  return (
    <section className="trust" aria-label="Who FarmHaul is for">
      {items.map((i) => (
        <div key={i.title} className="trust-item">
          <span className="trust-icon"><Icon name={i.icon} size={20} /></span>
          <div>
            <p className="trust-title">{i.title}</p>
            <p className="trust-text">{i.text}</p>
          </div>
        </div>
      ))}
    </section>
  )
}

export function AuthFooter() {
  return (
    <footer className="auth-footer">
      <p>© {new Date().getFullYear()} FarmHaul</p>
      <nav aria-label="Company">
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/terms">Terms of Service</Link>
      </nav>
    </footer>
  )
}

function AuthPage({ trust, children }) {
  return (
    <div className="auth-page">
      {children}
      {trust && <TrustStrip />}
      <AuthFooter />
    </div>
  )
}

// Sign in: Ghanaian farm photo with the tagline, and the form beside it.
export function AuthSplit({ children }) {
  return (
    <AuthPage trust>
      <div className="auth-split">
        <section className="auth-photo">
          <p className="auth-photo-kicker">FarmHaul Ghana</p>
          <p className="auth-photo-title">{TAGLINE}</p>
          <p className="auth-photo-text">Farmers post loads. Local transporters send their price. Everyone follows the delivery to market.</p>
        </section>
        <section className="auth-form">{children}</section>
      </div>
    </AuthPage>
  )
}

const ROLES = {
  farmer: {
    title: 'I’m a farmer',
    points: ['Post a load of your produce', 'Get prices from drivers nearby', 'Follow your deliveries to market'],
  },
  transporter: {
    title: 'I’m a transporter',
    points: ['Find loads in your area', 'Set your own price for each trip', 'Grow your haulage business'],
  },
}

// Farmer and transporter sign-up: heading, a photo panel saying what the account is for, and the form.
export function RegisterLayout({ role, title, subtitle, children }) {
  const r = ROLES[role]
  const navigate = useNavigate()
  const location = useLocation()
  // Back to wherever they came from (front page or "choose account"); home if opened directly.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1))
  return (
    <AuthPage trust>
      <div className="register">
        <aside className={`role-photo role-photo-${role}`}>
          <p className="auth-photo-kicker">{r.title}</p>
          <p className="role-photo-title">{TAGLINE}</p>
          <ul>
            {r.points.map((p) => <li key={p}><Icon name="check" size={16} /> {p}</li>)}
          </ul>
        </aside>
        <section className="register-main">
          <button type="button" onClick={goBack} className="back-link"><Icon name="back" size={18} /> Back</button>
          <h1>{title}</h1>
          <p className="muted auth-lede">{subtitle}</p>
          {children}
        </section>
      </div>
    </AuthPage>
  )
}

// A single centred card: choose account type, forgot password, success messages.
export function AuthCard({ children, wide = false, trust = false }) {
  return (
    <AuthPage trust={trust}>
      <div className={`auth-card-solo ${wide ? 'wide' : ''}`}>{children}</div>
    </AuthPage>
  )
}
