import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { STATUS_LABELS } from '../lib/constants'
import { dayLabel, formatGhs, formatQty, timeAgo } from '../lib/format'
import { producePhoto } from '../lib/produce'
import { distanceKm, formatKm } from '../lib/towns'
import { ErrorBox } from '../components/ui'
import Icon from '../components/Icon'
import { initials } from '../components/Layout'
import { activeOfferCount, bestPrice, jobOf, loadLink, stageOf } from './farmerData'

// Cards for the farmer pages. They only show what FarmHaul stores: farmers don't
// set a price (drivers send theirs), there are no driver ratings or photos, and
// no live location, so none of those are shown.

const DELIVERY_STEPS = ['ASSIGNED', 'PICKED_UP', 'DELIVERED', 'CONFIRMED']

export function StageBadge({ request: r }) {
  const stage = stageOf(r)
  if (stage === 'waiting') {
    const n = activeOfferCount(r)
    return n > 0
      ? <span className="fbadge fbadge-offers">{n} {n === 1 ? 'offer' : 'offers'}</span>
      : <span className="fbadge fbadge-waiting"><span className="fbadge-dot" /> Waiting for offers</span>
  }
  if (stage === 'moving') return <span className="fbadge fbadge-moving">{STATUS_LABELS[jobOf(r)?.status ?? r.status]}</span>
  if (stage === 'done') return <span className="fbadge fbadge-done"><Icon name="check" size={12} /> Completed</span>
  return <span className="fbadge fbadge-cancelled">Cancelled</span>
}

function offerLine(r) {
  const stage = stageOf(r)
  const job = jobOf(r)
  if (stage === 'waiting') {
    const n = activeOfferCount(r)
    return n ? <><strong>{formatGhs(bestPrice(r))}</strong> best of {n} {n === 1 ? 'offer' : 'offers'}</> : 'No offers yet'
  }
  if (stage === 'cancelled') return 'Cancelled'
  return job?.offer ? <><strong>{formatGhs(job.offer.price_ghs)}</strong> agreed</> : null
}

// My Produce: one card per load, photo first.
export function ProduceCard({ request: r }) {
  return (
    <Link to={loadLink(r)} className="produce-card">
      <div className="produce-card-photo" style={{ backgroundImage: `url(${producePhoto(r.produce)})` }}>
        <StageBadge request={r} />
      </div>
      <div className="produce-card-body">
        <h3>{r.produce}</h3>
        <p className="produce-card-qty">{formatQty(r.quantity, r.unit)}</p>
        <p className="produce-card-line"><span className="nowrap"><Icon name="pin" size={15} /> {r.pickup_area}</span> <Icon name="arrow" size={12} /> <span className="nowrap">{r.destination_area}</span></p>
        <p className="produce-card-offer">{offerLine(r)}</p>
        <p className="produce-card-posted">Posted {timeAgo(r.created_at)}</p>
      </div>
    </Link>
  )
}

// Transport Requests: route first, with how many drivers have offered.
export function RequestCard({ request: r }) {
  const n = activeOfferCount(r)
  const best = bestPrice(r)
  const km = formatKm(distanceKm(r.pickup_area, r.destination_area))
  return (
    <article className="job-card request-card">
      <img className="job-photo" src={producePhoto(r.produce)} alt="" loading="lazy" />
      <div className="job-main">
        <div className="job-head">
          <div>
            <h3 className="job-title">{r.produce}</h3>
            <p className="job-qty">{formatQty(r.quantity, r.unit)}</p>
          </div>
          <StageBadge request={r} />
        </div>
        <ol className="job-route">
          <li><Icon name="pin" size={16} className="job-pin-from" /><span className="job-route-label">Pickup</span> {r.pickup_area}</li>
          <li><Icon name="pin" size={16} className="job-pin-to" /><span className="job-route-label">Deliver to</span> {r.destination_area}</li>
        </ol>
        <p className="job-facts">
          <span><Icon name="calendar" size={15} /> Pickup {dayLabel(r.pickup_date)}</span>
          {km && <span title="Straight-line distance between the towns. The road is longer."><Icon name="truck" size={15} /> {km}</span>}
          <span className="job-posted"><Icon name="clock" size={15} /> Posted {timeAgo(r.created_at)}</span>
        </p>
      </div>
      <div className="job-side">
        <div className="job-price-block">
          <span className="job-price-note">Driver offers</span>
          <span className="job-price">{n}</span>
        </div>
        <span className="job-near">{best != null ? `Lowest ${formatGhs(best)}` : 'Drivers nearby can see it'}</span>
        <Link className={`btn ${n ? 'btn-accent' : 'btn-outline'} job-cta`} to={`/farmer/requests/${r.id}`}>
          {n ? 'View driver offers' : 'View request'} <Icon name="arrow" size={16} />
        </Link>
      </div>
    </article>
  )
}

// My Deliveries: who is carrying it, in what, and how far along it is.
export function DeliveryCard({ request: r }) {
  const job = jobOf(r)
  const driver = job?.offer?.transporter
  const vehicle = job?.offer?.vehicle
  const step = DELIVERY_STEPS.indexOf(job?.status)
  return (
    <article className="delivery-card">
      <div className="delivery-head">
        <img className="delivery-photo" src={producePhoto(r.produce)} alt="" loading="lazy" />
        <div className="delivery-title">
          <div className="delivery-title-row">
            <h3>{r.produce} <span>{formatQty(r.quantity, r.unit)}</span></h3>
            <StageBadge request={r} />
          </div>
          <p className="job-route-inline">
            <span><Icon name="pin" size={15} className="job-pin-from" /> {r.pickup_area}</span>
            <Icon name="arrow" size={13} />
            <span><Icon name="pin" size={15} className="job-pin-to" /> {r.destination_area}</span>
          </p>
        </div>
      </div>

      {driver && (
        <div className="delivery-driver">
          <span className="avatar" aria-hidden="true">{initials(driver.full_name)}</span>
          <div>
            <p className="delivery-driver-name">{driver.full_name}</p>
            {vehicle && <p className="muted small">{vehicle.vehicle_type} · <span className="nowrap">{vehicle.plate_or_label}</span></p>}
          </div>
          {job?.offer && <span className="delivery-price">{formatGhs(job.offer.price_ghs)}</span>}
        </div>
      )}

      {r.status !== 'CANCELLED' && step >= 0 && (
        <ol className="mini-progress" aria-label="Delivery progress">
          {DELIVERY_STEPS.map((s, i) => (
            <li key={s} className={i <= step ? 'done' : ''}><span>{STATUS_LABELS[s].replace('Transporter assigned', 'Assigned').replace('Confirmed by farmer', 'Confirmed')}</span></li>
          ))}
        </ol>
      )}

      <div className="delivery-foot">
        <span className="muted small">
          {job?.status === 'DELIVERED' ? 'The driver says it has arrived. Please confirm.' : `Pickup ${dayLabel(r.pickup_date)}`}
        </span>
        {job && (
          <Link className={`btn btn-xs ${job.status === 'DELIVERED' ? 'btn-accent' : 'btn-outline'}`} to={`/jobs/${job.id}`}>
            {job.status === 'DELIVERED' ? 'Confirm delivery' : r.status === 'CONFIRMED' || r.status === 'CANCELLED' ? 'View details' : 'Track delivery'}
          </Link>
        )}
      </div>
    </article>
  )
}

// One driver's offer, with the Accept button. Accepting calls the existing
// accept_offer database function, which assigns the driver and declines the rest.
export function OfferCard({ offer: o, lowest = false, onChanged }) {
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const name = o.transporter?.full_name ?? 'Driver'

  async function accept() {
    setBusy(true)
    setError(null)
    const { data: jobId, error } = await supabase.rpc('accept_offer', { p_offer_id: o.id })
    setBusy(false)
    setConfirming(false)
    if (error) {
      setError(error)
      return onChanged?.()
    }
    navigate(`/jobs/${jobId}`)
  }

  return (
    <article className={`offer-tile ${lowest ? 'is-lowest' : ''}`}>
      {lowest && <span className="fbadge fbadge-done offer-tile-flag">Lowest price</span>}
      <div className="offer-tile-head">
        <span className="avatar" aria-hidden="true">{initials(name)}</span>
        <div className="offer-tile-who">
          <p className="offer-tile-name">{name}</p>
          {o.transporter?.area && <p className="muted small"><Icon name="pin" size={13} /> {o.transporter.area}</p>}
        </div>
        <span className="offer-tile-price">{formatGhs(o.price_ghs)}</span>
      </div>
      {o.vehicle && (
        <dl className="offer-tile-facts">
          <div><dt>Vehicle</dt><dd>{o.vehicle.vehicle_type}</dd></div>
          <div><dt>Carries up to</dt><dd>{formatQty(o.vehicle.capacity_amount, o.vehicle.capacity_unit)}</dd></div>
        </dl>
      )}
      {o.message && <p className="offer-tile-message">“{o.message}”</p>}
      <ErrorBox error={error} />
      {confirming ? (
        <div className="confirm">
          <p>Accept {name}’s offer of {formatGhs(o.price_ghs)}? Other offers on this load will be declined.</p>
          <div className="row">
            <button className="btn btn-primary" disabled={busy} onClick={accept}>{busy ? 'Accepting…' : 'Yes, accept'}</button>
            <button className="btn" disabled={busy} onClick={() => setConfirming(false)}>Back</button>
          </div>
        </div>
      ) : (
        <button className="btn btn-primary offer-tile-accept" onClick={() => setConfirming(true)}>Accept Offer</button>
      )}
    </article>
  )
}
