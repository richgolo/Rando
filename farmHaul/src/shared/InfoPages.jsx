import { Link } from 'react-router-dom'
import { PILOT_AREAS, SUPPORT_CONTACT } from '../lib/constants'
import { whatsappLink } from '../lib/format'
import { AuthFooter } from '../auth/AuthShell'
import Icon from '../components/Icon'

// About, Contact, Privacy and Terms: linked from the sign-in and sign-up footer.
// Privacy and Terms describe what the app actually does today. They are plain-language
// pilot versions, not documents reviewed by a lawyer.
const UPDATED = '10 December 2026'

function InfoPage({ title, lede, children }) {
  return (
    <div className="auth-page">
      <article className="info-page">
        <h1>{title}</h1>
        {lede && <p className="info-lede">{lede}</p>}
        {children}
      </article>
      <AuthFooter />
    </div>
  )
}

export function About() {
  return (
    <InfoPage title="About FarmHaul" lede="Connecting farms to markets, one delivery at a time.">
      <p>
        Getting produce from the farm to the market is one of the hardest parts of farming in Ghana. Farmers lose
        harvests while they wait for a vehicle, and transporters drive home with empty space. FarmHaul brings the two
        together.
      </p>
      <h2>How it works</h2>
      <ol>
        <li><strong>Farmers post a load:</strong> what they are sending, how much, from where to where, and on which day.</li>
        <li><strong>Transporters nearby send their price</strong> in cedis. The farmer compares offers and picks one.</li>
        <li><strong>Both follow the delivery</strong> from pickup to market, and the farmer confirms when it arrives.</li>
      </ol>
      <h2>Where we work</h2>
      <p>FarmHaul is in its pilot, serving {PILOT_AREAS.length} towns: {PILOT_AREAS.join(', ')}.</p>
      <p>It was built for the Codetrain 6-Week Innovation Challenge.</p>
      <p><Link to="/signup">Create an account</Link> or <Link to="/contact">get in touch</Link>.</p>
    </InfoPage>
  )
}

export function Contact() {
  const tel = `tel:${SUPPORT_CONTACT.phone.replace(/\s/g, '')}`
  return (
    <InfoPage title="Contact us" lede="Questions about a delivery, your account or working with FarmHaul? We are happy to help.">
      <div className="contact-card">
        <span className="trust-icon"><Icon name="phone" size={20} /></span>
        <div>
          <p className="trust-title">{SUPPORT_CONTACT.name}</p>
          <p className="muted">{SUPPORT_CONTACT.phone}</p>
        </div>
        <div className="contact-card-actions">
          <a className="btn btn-whatsapp" href={whatsappLink('Hello FarmHaul, I need help with', SUPPORT_CONTACT.phone)} target="_blank" rel="noreferrer">
            <Icon name="chat" size={18} /> WhatsApp
          </a>
          <a className="btn" href={tel}><Icon name="phone" size={18} /> Call</a>
        </div>
      </div>
      <p className="muted">
        Having trouble with a delivery? Call the other person first: their number is on the delivery page once an offer is accepted.
      </p>
    </InfoPage>
  )
}

export function Privacy() {
  return (
    <InfoPage title="Privacy Policy" lede={`Pilot version · Last updated ${UPDATED}`}>
      <p>This page explains, in plain language, what FarmHaul stores about you and who can see it.</p>
      <h2>What we store</h2>
      <ul>
        <li>Your account: name, phone number, email address, town, and whether you are a farmer or a transporter.</li>
        <li>Transporters: the vehicles you add (type, number plate and capacity).</li>
        <li>Your loads, offers and deliveries, and the history of each delivery (picked up, delivered, confirmed).</li>
        <li>The text-message alerts we send you about offers, accepted offers and cancellations.</li>
      </ul>
      <p>We do not collect payment details or your location. FarmHaul does not handle payments.</p>
      <h2>Who can see your details</h2>
      <ul>
        <li>Your phone number is kept private until an offer is accepted. Then the farmer and the transporter on that delivery can see each other’s number.</li>
        <li>When a transporter sends a price, the farmer who posted the load can see that transporter’s name, town, phone number and vehicle.</li>
        <li>Transporters can see open loads, but not who posted them, until their offer is accepted.</li>
        <li>People who are not signed in cannot see anything.</li>
      </ul>
      <h2>Who we share it with</h2>
      <p>
        Your data is stored with Supabase, our database provider. To send alerts, your phone number and the message are
        passed to our SMS provider. Job maps are loaded from OpenStreetMap, which sees your internet address but not your account. We do not sell your data or use it for advertising.
      </p>
      <h2>Your choices</h2>
      <p>
        You can change your name, phone number and town on your Profile page. To delete your account, <Link to="/contact">contact us</Link>.
      </p>
    </InfoPage>
  )
}

export function Terms() {
  return (
    <InfoPage title="Terms of Service" lede={`Pilot version · Last updated ${UPDATED}`}>
      <p>By creating a FarmHaul account you agree to these simple rules for the pilot.</p>
      <h2>What FarmHaul does</h2>
      <p>
        FarmHaul helps farmers and transporters find each other. FarmHaul does not own vehicles, carry goods or take
        payments. The delivery is an agreement between the farmer and the transporter.
      </p>
      <h2>Prices and payment</h2>
      <p>The transporter sets the price in their offer. The farmer chooses whether to accept it. Payment is arranged directly between the two of you.</p>
      <h2>Your responsibilities</h2>
      <ul>
        <li>Give your real name and a phone number you answer.</li>
        <li>Describe loads honestly: what it is, how much, and where it is going.</li>
        <li>Transporters: only offer on loads your vehicle can carry, and arrive when agreed.</li>
        <li>Keep your password private. You are responsible for what happens on your account.</li>
        <li>If you can no longer do a delivery, cancel it in the app and give a reason, so the other person is told.</li>
      </ul>
      <h2>Accounts</h2>
      <p>We may close accounts used to post false loads, mislead other users, or harass anyone.</p>
      <h2>Questions</h2>
      <p><Link to="/contact">Contact us</Link> if anything here is unclear.</p>
    </InfoPage>
  )
}
