import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { unwrap, useData } from '../lib/useData'
import { formatQty } from '../lib/format'
import { producePhoto } from '../lib/produce'
import { Empty, ErrorBox, Loading } from '../components/ui'
import { PageHeader } from '../components/Dashboard'
import Icon from '../components/Icon'
import { OfferCard } from './FarmerCards'

// Every live driver offer on the farmer's open loads, grouped by load, cheapest first.
// Row-level security means a farmer only sees drivers who offered on their own loads.
async function loadOffers() {
  return unwrap(
    await supabase
      .from('offers')
      .select(`id, transporter_id, price_ghs, message,
        request:requests!offers_request_id_fkey(id, status, produce, quantity, unit, pickup_area, destination_area, pickup_date),
        vehicle:vehicles!offers_vehicle_id_fkey(vehicle_type, capacity_amount, capacity_unit),
        transporter:profiles!offers_transporter_id_fkey(full_name, area)`)
      .eq('status', 'ACTIVE')
      .order('price_ghs'),
  )
}

export default function DriverOffers() {
  const { data, error, loading, reload } = useData(loadOffers, [], { poll: true })

  const groups = Object.values(
    (data ?? [])
      .filter((o) => o.request?.status === 'OPEN')
      .reduce((acc, o) => {
        acc[o.request.id] ??= { request: o.request, offers: [] }
        acc[o.request.id].offers.push(o)
        return acc
      }, {}),
  )

  return (
    <div className="farmer-page">
      <PageHeader
        title="Driver Offers"
        subtitle="Prices drivers have sent for your loads. Accept the one that suits you; the others are declined."
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading && <Loading />}

      {!loading && groups.length === 0 && (
        <Empty title="No driver offers right now" icon="users">
          <p className="muted">When a driver sends a price for one of your loads, it appears here. This page checks automatically.</p>
          <Link className="btn btn-accent" to="/farmer/new">Post Produce</Link>
        </Empty>
      )}

      {groups.map(({ request: r, offers }) => {
        // Offers arrive sorted by price; mark the cheapest only when it is strictly cheaper.
        const lowestId = offers.length > 1 && Number(offers[0].price_ghs) < Number(offers[1].price_ghs) ? offers[0].id : null
        return (
          <section key={r.id} className="panel offer-group">
            <div className="offer-group-head">
              <img src={producePhoto(r.produce)} alt="" />
              <div>
                <h2>{r.produce} <span>{formatQty(r.quantity, r.unit)}</span></h2>
                <p className="job-route-inline">
                  <span><Icon name="pin" size={15} className="job-pin-from" /> {r.pickup_area}</span>
                  <Icon name="arrow" size={13} />
                  <span><Icon name="pin" size={15} className="job-pin-to" /> {r.destination_area}</span>
                </p>
              </div>
              <Link to={`/farmer/requests/${r.id}`} className="view-all">Open load <Icon name="arrow" size={16} /></Link>
            </div>
            <div className="offer-grid">
              {offers.map((o) => <OfferCard key={o.id} offer={o} lowest={o.id === lowestId} onChanged={reload} />)}
            </div>
          </section>
        )
      })}
    </div>
  )
}
