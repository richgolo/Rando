import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { unwrap, useData } from '../lib/useData'
import { formatDate, formatQty, one, timeAgo, whatsappLink } from '../lib/format'
import { producePhoto } from '../lib/produce'
import { distanceKm, formatKm } from '../lib/towns'
import { Empty, ErrorBox, Loading, StatusBadge } from '../components/ui'
import Icon from '../components/Icon'
import RequestSummary from '../components/RequestSummary'
import RouteMap from '../components/RouteMap'
import { OfferCard } from './FarmerCards'

export default function RequestDetail() {
  const { id } = useParams()
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState(null)

  const { data, error, loading, reload } = useData(
    async () => {
      const [request, offers] = await Promise.all([
        supabase.from('requests').select('*, job:jobs!jobs_request_id_fkey(id, status)').eq('id', id).single().then(unwrap),
        supabase
          .from('offers')
          .select(`*,
            vehicle:vehicles!offers_vehicle_id_fkey(vehicle_type, capacity_amount, capacity_unit),
            transporter:profiles!offers_transporter_id_fkey(full_name, area)`)
          .eq('request_id', id)
          .order('price_ghs')
          .then(unwrap),
      ])
      return { request, offers }
    },
    [id],
    { poll: true }, // new offers appear without a manual refresh
  )

  const back = (
    <Link className="back-link" to="/farmer/requests"><Icon name="back" size={16} /> Transport requests</Link>
  )

  if (loading) return <Loading />
  if (!data) return <div className="job-page">{back}<ErrorBox error={error} onRetry={reload} /></div>

  const { request, offers } = data
  const job = one(request.job)
  const activeOffers = offers.filter((o) => o.status === 'ACTIVE')
  // Offers come sorted by price; mark the cheapest only when it is strictly cheaper.
  const lowestId =
    activeOffers.length > 1 && Number(activeOffers[0].price_ghs) < Number(activeOffers[1].price_ghs) ? activeOffers[0].id : null
  const km = formatKm(distanceKm(request.pickup_area, request.destination_area))

  async function cancel() {
    setBusy(true)
    setActionError(null)
    const { error } = await supabase.rpc('cancel_request', { p_request_id: id })
    setBusy(false)
    setConfirmCancel(false)
    if (error) setActionError(error)
    reload()
  }

  return (
    <div className="job-page">
      {back}

      <header className="job-page-head">
        <img src={producePhoto(request.produce)} alt="" className="job-page-photo" />
        <div className="job-page-title">
          <StatusBadge status={request.status} />
          <h1>{request.produce}</h1>
          <p>{formatQty(request.quantity, request.unit)} · Posted {timeAgo(request.created_at)}{km && <> · {km} trip</>}</p>
        </div>
      </header>

      <ErrorBox error={error} onRetry={reload} />
      <ErrorBox error={actionError} />

      <div className="job-page-grid">
        <div className="job-page-details">
          <section className="card">
            <h2 className="card-heading">Load and route</h2>
            <RequestSummary request={request} showLandmarks />
            {request.status === 'CANCELLED' && request.cancel_reason && (
              <p className="muted">Reason: {request.cancel_reason}</p>
            )}
          </section>
          <section className="card map-card">
            <h2 className="card-heading">Map</h2>
            <RouteMap from={request.pickup_area} to={request.destination_area} />
          </section>
        </div>

        <div className="job-page-action">
          {job && (
            <div className="card highlight">
              <p><strong>You chose a driver for this load.</strong></p>
              <Link className="btn btn-primary" to={`/jobs/${job.id}`}>Track delivery</Link>
            </div>
          )}

          {request.status === 'OPEN' && (
            <>
              <h2 className="offers-heading">Driver offers <span>{activeOffers.length}</span></h2>
              {activeOffers.length === 0 ? (
                <Empty title="No offers yet" icon="clock">
                  <p className="muted">Drivers in the area can see your load. This page checks for new offers automatically.</p>
                </Empty>
              ) : (
                activeOffers.map((o) => <OfferCard key={o.id} offer={o} lowest={o.id === lowestId} onChanged={reload} />)
              )}

              <a
                className="btn btn-whatsapp share-btn"
                href={whatsappLink(
                  `Transport needed: ${Number(request.quantity)} ${request.unit} of ${request.produce}, ` +
                  `${request.pickup_area} to ${request.destination_area}, pickup ${formatDate(request.pickup_date)}. ` +
                  `Send your price on FarmHaul: ${window.location.origin}/transporter/requests/${request.id}`,
                )}
                target="_blank"
                rel="noreferrer"
              >
                <Icon name="chat" size={16} /> Share with drivers on WhatsApp
              </a>

              <div className="danger-zone">
                {confirmCancel ? (
                  <div className="confirm">
                    <p>Cancel this request? Drivers will no longer see it.</p>
                    <div className="row">
                      <button className="btn btn-danger" disabled={busy} onClick={cancel}>Yes, cancel request</button>
                      <button className="btn" disabled={busy} onClick={() => setConfirmCancel(false)}>Back</button>
                    </div>
                  </div>
                ) : (
                  <button className="btn btn-ghost" onClick={() => setConfirmCancel(true)}>Cancel request</button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
