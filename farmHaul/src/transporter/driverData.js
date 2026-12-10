import { supabase } from '../lib/supabase'
import { unwrap } from '../lib/useData'
import { one } from '../lib/format'

export const FINISHED = ['CONFIRMED', 'CANCELLED']
export const ON_THE_WAY = ['ASSIGNED', 'PICKED_UP', 'DELIVERED']

// All of this driver's offers, with the job if the farmer accepted it.
export async function loadMyOffers(userId) {
  return unwrap(
    await supabase
      .from('offers')
      .select(`id, request_id, price_ghs, status, created_at,
        request:requests!offers_request_id_fkey(id, produce, quantity, unit, pickup_area, destination_area, pickup_date),
        job:jobs!jobs_accepted_offer_id_fkey(id, status, created_at, delivered_at, confirmed_at)`)
      .eq('transporter_id', userId)
      .order('created_at', { ascending: false }),
  )
}

// Open loads from every area, soonest pickup first.
export async function loadOpenRequests() {
  return unwrap(
    await supabase
      .from('requests')
      // Only the columns a driver needs to decide. The farmer's phone isn't here.
      .select('id, produce, quantity, unit, pickup_area, destination_area, pickup_date, created_at')
      .eq('status', 'OPEN')
      .order('pickup_date'),
  )
}

// Earnings count once the farmer confirms the delivery arrived.
export function completedJobs(offers) {
  return offers
    .filter((o) => one(o.job)?.status === 'CONFIRMED')
    .map((o) => {
      const job = one(o.job)
      return { ...o, job, paidOn: new Date(job.confirmed_at ?? job.delivered_at ?? job.created_at) }
    })
}

export function activeJobs(offers) {
  return offers.filter((o) => ON_THE_WAY.includes(one(o.job)?.status))
}

export const sum = (list) => list.reduce((total, o) => total + Number(o.price_ghs), 0)

// Earnings for each of the last `count` months (oldest first), for the chart.
export function monthlyEarnings(completed, count = 6) {
  const now = new Date()
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1)
    const inMonth = completed.filter((o) => o.paidOn.getFullYear() === d.getFullYear() && o.paidOn.getMonth() === d.getMonth())
    return {
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleDateString('en-GB', { month: 'short' }),
      total: sum(inMonth),
      trips: inMonth.length,
    }
  })
}
