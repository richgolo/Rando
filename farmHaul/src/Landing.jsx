import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PILOT_AREAS } from './lib/constants'
import Icon from './components/Icon'
import { BrandMark } from './components/Layout'
import logo from './assets/logo-header.png'
import heroPhoto from './assets/auth-transporter.jpg'
import sackPhoto from './assets/hero-farmer.jpg'
import farmerPhoto from './assets/auth-farmer.jpg'
import lorryPhoto from './assets/landing-lorry.jpg'

const NAV_LINKS = [
  ['#how', 'How it works'],
  ['#farmers', 'For farmers'],
  ['#transporters', 'For transporters'],
  ['#towns', 'Towns'],
]

const ROLES = [
  {
    to: '/signup/farmer',
    icon: 'sprout',
    title: 'I’m a Farmer',
    text: 'Find reliable transport for your harvest.',
    points: ['Free to post a load', 'Compare prices from drivers nearby'],
  },
  {
    to: '/signup/transporter',
    icon: 'truck',
    title: 'I’m a Transporter',
    text: 'Find loads and earn with your vehicle.',
    points: ['See loads in your area', 'Set your own price for each trip'],
  },
]

// Only facts that are true of the app today: no invented user counts.
const FACTS = [
  { value: String(PILOT_AREAS.length), label: 'Towns across Ghana', text: 'From Tamale in the north to Takoradi on the coast.' },
  { value: 'Free', label: 'To post a load', text: 'Farmers post loads and receive offers at no cost.' },
  { value: 'Direct', label: 'Farmer to transporter', text: 'You agree the price and pay the driver yourself. No middlemen.' },
  { value: 'Private', label: 'Until you choose', text: 'Your phone number is shared only with the driver you accept.' },
]

const STEPS = [
  {
    icon: 'package',
    title: 'Post Your Load',
    text: 'Tell us the pickup town, destination, produce type and how much you are sending.',
  },
  {
    icon: 'tag',
    title: 'Compare Transport Offers',
    text: 'Transporters nearby send you their price in cedis. Compare vehicles and prices, then pick the offer that suits you.',
  },
  {
    icon: 'route',
    title: 'Get Your Produce Delivered',
    text: 'Call or WhatsApp your driver, then follow the load from pickup to market and confirm when it arrives.',
  },
]

const AUDIENCES = [
  {
    id: 'farmers',
    kicker: 'For farmers',
    title: 'Stop searching for a truck at the last minute.',
    text: 'Post your harvest once and let drivers who are already heading your way come to you with a price.',
    points: [
      'Free to post, with no fee taken from your sale',
      'See each driver’s vehicle and price before you choose',
      'Know when your produce is picked up and delivered',
    ],
    photo: farmerPhoto,
    photoAlt: 'A Ghanaian farmer working in his field',
    to: '/signup/farmer',
    cta: 'Join as a farmer',
  },
  {
    id: 'transporters',
    kicker: 'For transporters',
    title: 'Fill your empty space on every trip.',
    text: 'See loads that farmers have posted near you, send your own price and get paid directly by the farmer.',
    points: [
      'New loads from farmers in your area',
      'You set the price for every trip',
      'Add your vehicles once and offer in seconds',
    ],
    photo: lorryPhoto,
    photoAlt: 'A lorry driving on a country road',
    to: '/signup/transporter',
    cta: 'Join as a transporter',
    flip: true,
  },
]

// Front page for people who are not signed in yet.
export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const close = () => setMenuOpen(false)

  return (
    <div className="lp">
      <header className={`lp-nav ${menuOpen ? 'is-open' : ''}`}>
        <div className="lp-nav-inner">
          <Link to="/" className="lp-logo" onClick={close}>
            <img src={logo} alt="FarmHaul" />
          </Link>
          <nav className="lp-nav-links" aria-label="Sections">
            {NAV_LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <div className="lp-nav-actions">
            <Link className="lp-btn lp-btn-quiet" to="/signin">Sign in</Link>
            <Link className="lp-btn lp-btn-primary" to="/signup">Create account</Link>
          </div>
          <button
            className="lp-menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="lp-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={24} />
          </button>
        </div>
        <div id="lp-menu" className="lp-menu" hidden={!menuOpen}>
          <nav aria-label="Sections">
            {NAV_LINKS.map(([href, label]) => (
              <a key={href} href={href} onClick={close}>{label} <Icon name="chevron" size={18} /></a>
            ))}
          </nav>
          <div className="lp-menu-actions">
            <Link className="lp-btn lp-btn-primary lp-btn-lg" to="/signup" onClick={close}>Create account</Link>
            <Link className="lp-btn lp-btn-outline lp-btn-lg" to="/signin" onClick={close}>Sign in</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-hero-glow" aria-hidden="true" />
          <div className="lp-wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <p className="lp-pill"><span className="lp-pill-dot" /> Now in {PILOT_AREAS.length} towns across Ghana</p>
              <h1>
                Move Your Harvest. <span>Reach More Markets.</span> Get There Faster.
              </h1>
              <p className="lp-lede">
                Connect with trusted local transporters, compare delivery prices, and get your farm produce to market without the stress.
              </p>
              <div className="lp-hero-ctas">
                <Link className="lp-btn lp-btn-accent lp-btn-lg" to="/signup">Get Started <Icon name="arrow" size={18} /></Link>
                <a className="lp-btn lp-btn-ghost-light lp-btn-lg" href="#how">See how it works</a>
              </div>
              <p className="lp-signin-line">Already have an account? <Link to="/signin">Sign in</Link></p>
            </div>

            <div className="lp-hero-visual">
              <img
                className="lp-hero-photo"
                src={heroPhoto}
                alt="A pickup truck loaded with plantain at a market in Accra"
                fetchPriority="high"
                width="1000"
                height="917"
              />
              <img className="lp-hero-inset" src={sackPhoto} alt="" loading="lazy" />
              <div className="lp-float lp-float-top">
                <span className="lp-float-icon"><Icon name="tag" size={18} /></span>
                <span><strong>Drivers send their price</strong><small>You choose the best offer</small></span>
              </div>
              <div className="lp-float lp-float-bottom">
                <span className="lp-float-icon lp-float-icon-warm"><Icon name="route" size={18} /></span>
                <span><strong>Farm gate to market</strong><small>Follow every delivery</small></span>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-roles" aria-label="Choose how you use FarmHaul">
          <div className="lp-wrap lp-roles-grid">
            {ROLES.map((r) => (
              <Link key={r.to} to={r.to} className="lp-role">
                <span className="lp-role-icon"><Icon name={r.icon} size={28} /></span>
                <span className="lp-role-body">
                  <span className="lp-role-title">{r.title}</span>
                  <span className="lp-role-text">{r.text}</span>
                  <span className="lp-role-points">
                    {r.points.map((p) => <span key={p}><Icon name="check" size={15} /> {p}</span>)}
                  </span>
                </span>
                <span className="lp-role-cta">Get Started <Icon name="arrow" size={18} /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="lp-section lp-trust" aria-labelledby="trust-title">
          <div className="lp-wrap">
            <div className="lp-head">
              <p className="lp-kicker">Why FarmHaul</p>
              <h2 id="trust-title">Built for the way produce really moves in Ghana</h2>
            </div>
            <div className="lp-facts">
              {FACTS.map((f) => (
                <div key={f.label} className="lp-fact">
                  <span className="lp-fact-value">{f.value}</span>
                  <span className="lp-fact-label">{f.label}</span>
                  <p>{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="lp-section lp-how" aria-labelledby="how-title">
          <div className="lp-wrap">
            <div className="lp-head">
              <p className="lp-kicker">How it works</p>
              <h2 id="how-title">From farm gate to market in three steps</h2>
              <p>No phone calls around town looking for a vehicle. Post once and the offers come to you.</p>
            </div>
            <ol className="lp-steps">
              {STEPS.map((s, i) => (
                <li key={s.title} className="lp-step">
                  <span className="lp-step-top">
                    <span className="lp-step-icon"><Icon name={s.icon} size={26} /></span>
                    <span className="lp-step-num">Step {i + 1}</span>
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {AUDIENCES.map((a) => (
          <section key={a.id} id={a.id} className="lp-section lp-audience" aria-labelledby={`${a.id}-title`}>
            <div className={`lp-wrap lp-audience-grid ${a.flip ? 'is-flipped' : ''}`}>
              <div className="lp-audience-photo">
                <img src={a.photo} alt={a.photoAlt} loading="lazy" />
              </div>
              <div className="lp-audience-copy">
                <p className="lp-kicker">{a.kicker}</p>
                <h2 id={`${a.id}-title`}>{a.title}</h2>
                <p className="lp-audience-text">{a.text}</p>
                <ul>
                  {a.points.map((p) => <li key={p}><span><Icon name="check" size={15} /></span>{p}</li>)}
                </ul>
                <Link className="lp-btn lp-btn-primary lp-btn-lg" to={a.to}>{a.cta} <Icon name="arrow" size={18} /></Link>
              </div>
            </div>
          </section>
        ))}

        <section id="towns" className="lp-section lp-towns" aria-labelledby="towns-title">
          <div className="lp-wrap">
            <div className="lp-head">
              <p className="lp-kicker">Where we operate</p>
              <h2 id="towns-title">Live in {PILOT_AREAS.length} towns across Ghana</h2>
              <p>Post a load from any of these towns, or deliver to them.</p>
            </div>
            <ul className="lp-town-list">
              {PILOT_AREAS.map((t) => <li key={t}><Icon name="pin" size={15} /> {t}</li>)}
            </ul>
          </div>
        </section>

        <section className="lp-cta">
          <div className="lp-wrap lp-cta-inner">
            <div>
              <h2>Ready to move your next harvest?</h2>
              <p>Create a free account in a couple of minutes and post your first load today.</p>
            </div>
            <div className="lp-cta-buttons">
              <Link className="lp-btn lp-btn-accent lp-btn-lg" to="/signup/farmer"><Icon name="sprout" size={18} /> I’m a Farmer</Link>
              <Link className="lp-btn lp-btn-ghost-light lp-btn-lg" to="/signup/transporter"><Icon name="truck" size={18} /> I’m a Transporter</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer-grid">
          <div className="lp-footer-brand">
            <BrandMark light />
            <p>Connecting farms to markets, one delivery at a time.</p>
          </div>
          <nav aria-label="Product">
            <p>Product</p>
            <a href="#how">How it works</a>
            <Link to="/signup/farmer">For farmers</Link>
            <Link to="/signup/transporter">For transporters</Link>
            <Link to="/signin">Sign in</Link>
          </nav>
          <nav aria-label="Company">
            <p>Company</p>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <nav aria-label="Legal">
            <p>Legal</p>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </nav>
        </div>
        <div className="lp-wrap lp-footer-base">
          <span>© {new Date().getFullYear()} FarmHaul. Made for farmers and transporters in Ghana.</span>
          <span>Built for the Codetrain 6-Week Innovation Challenge.</span>
        </div>
      </footer>
    </div>
  )
}
