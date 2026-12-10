import { Link } from 'react-router-dom'
import { dayLabel, formatGhs, formatQty, timeAgo } from '../lib/format'
import { producePhoto } from '../lib/produce'
import { distanceKm, formatKm } from '../lib/towns'
import Icon from '../components/Icon'

// An open load shown to drivers: what and how much, the route, pickup day, rough
// distance, and the action. Farmers don't set a price; drivers send theirs on the
// job page, so the button opens that page (the existing offer process).
export default function JobCard({ request: r, offeredPrice, myArea }) {
  const offered = offeredPrice != null
  const tripKm = formatKm(distanceKm(r.pickup_area, r.destination_area))
  const fromMe = myArea ? distanceKm(myArea, r.pickup_area) : null
  const near = myArea === r.pickup_area

  return (
    <article className="job-card">
      <img className="job-photo" src={producePhoto(r.produce)} alt="" loading="lazy" />

      <div className="job-main">
        <div className="job-head">
          <div>
            <h3 className="job-title">{r.produce}</h3>
            <p className="job-qty">{formatQty(r.quantity, r.unit)}</p>
          </div>
          {offered
            ? <span className="job-badge job-badge-sent"><Icon name="check" size={13} /> Offer sent</span>
            : <span className="job-badge"><span className="job-badge-dot" /> Open for offers</span>}
        </div>

        <ol className="job-route">
          <li><Icon name="pin" size={16} className="job-pin-from" /><span className="job-route-label">Pickup</span> {r.pickup_area}</li>
          <li><Icon name="pin" size={16} className="job-pin-to" /><span className="job-route-label">Deliver to</span> {r.destination_area}</li>
        </ol>

        <p className="job-facts">
          <span><Icon name="calendar" size={15} /> Pickup {dayLabel(r.pickup_date)}</span>
          {tripKm && <span title="Straight-line distance between the towns. The road is longer."><Icon name="truck" size={15} /> {tripKm}</span>}
          <span className="job-posted"><Icon name="clock" size={15} /> Posted {timeAgo(r.created_at)}</span>
        </p>
      </div>

      <div className="job-side">
        <div className="job-price-block">
          {offered
            ? <><span className="job-price-note">Your offer</span><span className="job-price">{formatGhs(offeredPrice)}</span></>
            : <><span className="job-price-note">Price</span><span className="job-price-open">You set it</span></>}
        </div>
        {(near || fromMe != null) && (
          <span className={`job-near ${near ? 'is-near' : ''}`}>
            {near ? 'In your town' : `${formatKm(fromMe).replace('about ', '≈ ')} from ${myArea}`}
          </span>
        )}
        <Link className={`btn ${offered ? 'btn-outline' : 'btn-accent'} job-cta`} to={`/transporter/requests/${r.id}`}>
          {offered ? 'View your offer' : 'View job & make offer'} <Icon name="arrow" size={16} />
        </Link>
      </div>
    </article>
  )
}
