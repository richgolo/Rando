import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PILOT_AREAS } from './lib/constants'
import Icon from './components/Icon'
import logo from './assets/logo-header.png'
import heroPhoto from './assets/hero-farmer.jpg'
import cocoaPhoto from './assets/auth-signin.jpg'
import fieldPhoto from './assets/auth-farmer.jpg'
import producePhoto from './assets/produce.jpg'
import truckPhoto from './assets/auth-transporter.jpg'
import lorryPhoto from './assets/landing-lorry.jpg'

const MENU_LINKS = [
  ['#about', 'What is FarmHaul'],
  ['#how', 'How it works'],
  ['#towns', 'Towns'],
]

// Two cards per audience, switched with the pills above them.
const ROLE_CARDS = {
  farmer: {
    label: 'For farmers',
    signup: '/signup/farmer',
    cards: [
      {
        title: 'Post your load',
        text: 'Add the pickup town, destination, produce and quantity. Posting is free, and drivers nearby can see it.',
        photo: producePhoto,
        alt: 'Fresh vegetables piled at a market',
      },
      {
        title: 'Compare offers and follow delivery',
        text: 'Drivers send you their price in cedis. Choose one, call them, and follow the load until you confirm it arrived.',
        photo: truckPhoto,
        alt: 'A pickup truck loaded with plantain at a market in Accra',
      },
    ],
  },
  transporter: {
    label: 'For transporters',
    signup: '/signup/transporter',
    cards: [
      {
        title: 'Find loads near you',
        text: 'See loads farmers have posted around your area, with the route, produce, quantity and pickup day.',
        photo: lorryPhoto,
        alt: 'A lorry on a country road',
      },
      {
        title: 'Set your price, get paid directly',
        text: 'Send your own price for each trip. When the farmer accepts, you get their number and they pay you directly.',
        photo: truckPhoto,
        alt: 'A driver loading plantain onto a pickup truck',
      },
    ],
  },
}

// Front page for people who are not signed in yet.
export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [role, setRole] = useState('farmer')

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const close = () => setMenuOpen(false)
  const current = ROLE_CARDS[role]

  return (
    <div className="lp">
      <div className="lp-frame">
        {/* Hero: photo in a rounded frame, header on top of it */}
        <section className="lp-hero">
          <img className="lp-hero-photo" src={heroPhoto} alt="" fetchPriority="high" />
          <header className="lp-top">
            <Link to="/" className="lp-logo" onClick={close}><img src={logo} alt="FarmHaul" /></Link>
            <div className="lp-top-actions">
              <Link to="/signin" className="lp-pill-btn lp-signin">Sign in</Link>
              <button
                className="lp-pill-btn"
                aria-expanded={menuOpen}
                aria-controls="lp-menu"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                menu <Icon name={menuOpen ? 'close' : 'menu'} size={18} />
              </button>
            </div>
            <div id="lp-menu" className="lp-menu" hidden={!menuOpen}>
              <nav aria-label="Sections">
                {MENU_LINKS.map(([href, label]) => (
                  <a key={href} href={href} onClick={close}>{label} <Icon name="arrow" size={16} /></a>
                ))}
                <Link to="/about" onClick={close}>About us <Icon name="arrow" size={16} /></Link>
                <Link to="/contact" onClick={close}>Contact <Icon name="arrow" size={16} /></Link>
              </nav>
              <div className="lp-menu-actions">
                <Link className="lp-btn lp-btn-green" to="/signup" onClick={close}>Create account</Link>
                <Link className="lp-btn lp-btn-light" to="/signin" onClick={close}>Sign in</Link>
              </div>
            </div>
          </header>

          <div className="lp-hero-bottom">
            <div className="lp-hero-copy">
              <h1>Move Your Harvest. Reach More Markets. Get There Faster.</h1>
              <p>Connect with trusted local transporters, compare delivery prices, and get your farm produce to market without the stress.</p>
              <Link to="/signup" className="lp-arrow-btn">
                <span>get started</span>
                <span className="lp-arrow-circle"><Icon name="arrowUpRight" size={18} /></span>
              </Link>
            </div>
            <aside className="lp-mission">
              <span className="lp-tag lp-tag-white"><span className="lp-dot" /> Our mission</span>
              <p>We help Ghanaian farmers get their harvest to market on time, and help local drivers fill their vehicles, across {PILOT_AREAS.length} towns.</p>
            </aside>
          </div>
        </section>

        {/* Who we are */}
        <section id="about" className="lp-row">
          <span className="lp-tag"><span className="lp-dot" /> What is FarmHaul?</span>
          <h2 className="lp-statement">
            <em>FarmHaul is a farm logistics platform</em> connecting farmers who need to move their harvest with local transporters who have space in their vehicles, across {PILOT_AREAS.length} towns in Ghana.
          </h2>
        </section>

        <div className="lp-tiles">
          <div className="lp-tile lp-tile-photo">
            <img src={cocoaPhoto} alt="A farmer spreading cocoa beans to dry" loading="lazy" />
          </div>
          <div className="lp-tile lp-tile-grey">
            <h3>Free to post a load</h3>
            <p>farmers post loads and receive offers from drivers at no cost.</p>
          </div>
          <div className="lp-tile lp-tile-photo">
            <img src={fieldPhoto} alt="A farmer working in his field" loading="lazy" />
          </div>
          <div className="lp-tile lp-tile-green">
            <h3>Direct to the driver</h3>
            <p>you agree the price and pay the driver yourself. Your number is shared only with the driver you choose.</p>
          </div>
        </div>

        {/* How it works, per audience */}
        <section id="how" className="lp-row">
          <span className="lp-tag"><span className="lp-dot" /> How it works</span>
          <div>
            <h2 className="lp-statement">
              <em>Post once, compare offers,</em> and follow every load from the farm gate to the market.
            </h2>
            <div className="lp-switch" role="tablist" aria-label="Who are you?">
              {Object.entries(ROLE_CARDS).map(([key, r]) => (
                <button
                  key={key}
                  role="tab"
                  aria-selected={role === key}
                  aria-controls="lp-role-cards"
                  className={role === key ? 'is-active' : ''}
                  onClick={() => setRole(key)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div id="lp-role-cards" className="lp-cards" role="tabpanel">
          {current.cards.map((c, i) => (
            <article key={c.title} className="lp-card">
              <img src={c.photo} alt={c.alt} loading="lazy" />
              <div className="lp-card-body">
                <div>
                  <span className="lp-card-step">Step {i + 1}</span>
                  <h3>{c.title}</h3>
                </div>
                <div>
                  <p>{c.text}</p>
                  <Link to={current.signup} className="lp-text-link">get started <Icon name="arrowUpRight" size={16} /></Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Towns */}
        <section id="towns" className="lp-row">
          <span className="lp-tag"><span className="lp-dot" /> Where we operate</span>
          <div>
            <h2 className="lp-statement">
              <em>Live in {PILOT_AREAS.length} towns</em> across Ghana, from Tamale in the north to Takoradi on the coast.
            </h2>
            <ul className="lp-towns">
              {PILOT_AREAS.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </section>

        {/* Choose your side */}
        <section className="lp-join" aria-label="Create an account">
          <Link to="/signup/farmer" className="lp-join-card lp-join-farmer">
            <span className="lp-join-icon"><Icon name="sprout" size={26} /></span>
            <span className="lp-join-text">
              <strong>I’m a Farmer</strong>
              <span>Find reliable transport for your harvest.</span>
            </span>
            <span className="lp-arrow-btn lp-arrow-btn-sm">
              <span>Get Started</span>
              <span className="lp-arrow-circle"><Icon name="arrowUpRight" size={16} /></span>
            </span>
          </Link>
          <Link to="/signup/transporter" className="lp-join-card lp-join-driver">
            <span className="lp-join-icon"><Icon name="truck" size={26} /></span>
            <span className="lp-join-text">
              <strong>I’m a Transporter</strong>
              <span>Find loads and earn with your vehicle.</span>
            </span>
            <span className="lp-arrow-btn lp-arrow-btn-sm">
              <span>Get Started</span>
              <span className="lp-arrow-circle"><Icon name="arrowUpRight" size={16} /></span>
            </span>
          </Link>
        </section>

        <footer className="lp-footer">
          <div className="lp-footer-top">
            <div className="lp-footer-brand">
              <img className="lp-footer-logo" src={logo} alt="FarmHaul" />
              <p>Connecting farms to markets, one delivery at a time.</p>
            </div>
            <nav aria-label="Footer">
              <a href="#how">How it works</a>
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/terms">Terms of Service</Link>
              <Link to="/signin">Sign in</Link>
            </nav>
          </div>
          <div className="lp-footer-base">
            <span>© {new Date().getFullYear()} FarmHaul</span>
            <span>Built for the Codetrain 6-Week Innovation Challenge.</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
