import { supabase } from '../lib/supabase'
import { unwrap } from '../lib/useData'
import { one } from '../lib/format'

export const FINISHED = ['CONFIRMED', 'CANCELLED']
export const ON_THE_WAY = ['ASSIGNED', 'PICKED_UP', 'DELIVERED']

// Every load this farmer posted, newest first, with its offers and (once one is
// accepted) the delivery job, driver and vehicle. Row-level security means this
// only ever returns the signed-in farmer's own loads, and only shows drivers who
// offered on them.
export async function loadMyRequests() {
  return unwrap(
    await supabase
      .from('requests')
      .select(`*,
        offers!offers_request_id_fkey(id, status, transporter_id, price_ghs),
        job:jobs!jobs_request_id_fkey(id, status, created_at, picked_up_at, delivered_at, confirmed_at,
          offer:offers!jobs_accepted_offer_id_fkey(price_ghs,
            vehicle:vehicles!offers_vehicle_id_fkey(vehicle_type, plate_or_label, capacity_amount, capacity_unit),
            transporter:profiles!offers_transporter_id_fkey(full_name, phone, area)))`)
      .order('created_at', { ascending: false }),
  )
}

export function liveOffers(r) {
  return (r.offers ?? []).filter((o) => o.status === 'ACTIVE')
}

export function activeOfferCount(r) {
  return liveOffers(r).length
}

// The cheapest live offer's price, or null.
export function bestPrice(r) {
  const prices = liveOffers(r).map((o) => Number(o.price_ghs))
  return prices.length ? Math.min(...prices) : null
}

// The delivery job (with driver and vehicle), once the farmer accepted an offer.
export function jobOf(r) {
  const job = one(r.job)
  return job ? { ...job, offer: one(job.offer) } : null
}

// Which stage a load is at, from the farmer's point of view.
//   waiting: posted, collecting driver offers
//   moving:  a driver was chosen and the delivery is under way
//   done:    delivered and confirmed
//   cancelled
export function stageOf(r) {
  if (r.status === 'OPEN') return 'waiting'
  if (r.status === 'CANCELLED') return 'cancelled'
  if (r.status === 'CONFIRMED') return 'done'
  return 'moving'
}

// The four numbers on the farmer dashboard.
export function farmerStats(requests) {
  const waiting = requests.filter((r) => stageOf(r) === 'waiting')
  return {
    activeRequests: waiting.length,
    offers: waiting.reduce((n, r) => n + activeOfferCount(r), 0),
    ongoing: requests.filter((r) => stageOf(r) === 'moving').length,
    completed: requests.filter((r) => stageOf(r) === 'done').length,
  }
}

// Where a load's card should open: the delivery once a driver is chosen, otherwise the load and its offers.
export function loadLink(r) {
  const job = jobOf(r)
  return job && r.status !== 'CANCELLED' ? `/jobs/${job.id}` : `/farmer/requests/${r.id}`
}
