import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/AuthProvider'
import { unwrap, useData } from '../lib/useData'
import { PILOT_AREAS } from '../lib/constants'
import { formatGhs, todayIso } from '../lib/format'
import { distanceKm } from '../lib/towns'
import { Empty, ErrorBox, Loading } from '../components/ui'
import { MiniStat, PageHeader } from '../components/Dashboard'
import Icon from '../components/Icon'
import JobCard from './JobCard'
import VehiclePrompt from './VehiclePrompt'
import { activeJobs, completedJobs, loadMyOffers, loadOpenRequests, sum } from './driverData'

const DATES = {
  any: 'Any date',
  today: 'Today',
  tomorrow: 'Tomorrow',
  week: 'Next 7 days',
}
const SORTS = {
  nearest: 'Nearest to me',
  newest: 'Newest',
  soonest: 'Pickup soonest',
}
const NO_FILTERS = { q: '', pickup: 'all', destination: 'all', date: 'any' }

export default function FindLoads() {
  const { user, profile } = useAuth()
  const [filters, setFilters] = useState(NO_FILTERS)
  const [sort, setSort] = useState('nearest')

  const { data, error, loading, reload } = useData(
    async () => {
      // Open loads only carry what a driver needs to decide. The farmer's phone
      // isn't in this table at all, and their profile is hidden by RLS.
      const [requests, offers, vehicles] = await Promise.all([
        loadOpenRequests(),
        loadMyOffers(user.id),
        supabase.from('vehicles').select('id').eq('transporter_id', user.id).eq('active', true).then(unwrap),
      ])
      const offered = Object.fromEntries(offers.filter((o) => o.status === 'ACTIVE').map((o) => [o.request_id, o.price_ghs]))
      const completed = completedJobs(offers)
      return {
        requests,
        offered,
        hasVehicle: vehicles.length > 0,
        stats: { active: activeJobs(offers).length, completed: completed.length, earned: sum(completed) },
      }
    },
    [],
    { poll: true },
  )

  const shown = useMemo(() => {
    if (!data) return []
    const q = filters.q.trim().toLowerCase()
    const today = todayIso()
    const lastDay = { today, tomorrow: todayIso(1), week: todayIso(7) }[filters.date]
    const firstDay = filters.date === 'tomorrow' ? todayIso(1) : today
    const list = data.requests.filter((r) =>
      (!q || [r.pickup_area, r.destination_area, r.produce].some((v) => v.toLowerCase().includes(q))) &&
      (filters.pickup === 'all' || r.pickup_area === filters.pickup) &&
      (filters.destination === 'all' || r.destination_area === filters.destination) &&
      (filters.date === 'any' || (r.pickup_date >= firstDay && r.pickup_date <= lastDay)),
    )
    const away = (r) => distanceKm(profile.area, r.pickup_area) ?? Infinity
    const by = {
      nearest: (a, b) => away(a) - away(b) || a.pickup_date.localeCompare(b.pickup_date),
      newest: (a, b) => b.created_at.localeCompare(a.created_at),
      soonest: (a, b) => a.pickup_date.localeCompare(b.pickup_date),
    }[sort]
    return [...list].sort(by)
  }, [data, filters, sort, profile.area])

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value })
  const filtered = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS)

  return (
    <div className="loads-page">
      <PageHeader
        title="Available Jobs"
        subtitle="Open loads from farmers across Ghana. Send your price and the farmer picks the offer that suits them."
      />

      <ErrorBox error={error} onRetry={reload} />
      {loading && <Loading />}

      {data && (
        <>
          <div className="mini-stats">
            <MiniStat icon="search" label="Available Jobs" value={data.requests.length} />
            <MiniStat icon="truck" label="Active Deliveries" value={data.stats.active} to="/transporter/jobs" />
            <MiniStat icon="check" label="Completed Deliveries" value={data.stats.completed} to="/transporter/earnings" />
            <MiniStat icon="wallet" label="Total Earnings" value={formatGhs(data.stats.earned)} to="/transporter/earnings" accent />
          </div>

          {!data.hasVehicle && <VehiclePrompt />}

          <section className="loads-filters" aria-label="Search and filter jobs">
            <label className="loads-search">
              <Icon name="search" size={18} />
              <span className="sr-only">Search jobs</span>
              <input
                type="search"
                value={filters.q}
                onChange={set('q')}
                placeholder="Search a town or produce"
              />
            </label>
            <div className="loads-filter-row">
              <FilterSelect label="Pickup" value={filters.pickup} onChange={set('pickup')} all="Any town" options={PILOT_AREAS} />
              <FilterSelect label="Destination" value={filters.destination} onChange={set('destination')} all="Any town" options={PILOT_AREAS} />
              <FilterSelect label="Pickup date" value={filters.date} onChange={set('date')} entries={Object.entries(DATES)} />
              <FilterSelect label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} entries={Object.entries(SORTS)} />
            </div>
          </section>

          <div className="loads-count">
            <p>
              <strong>{shown.length}</strong> {shown.length === 1 ? 'job' : 'jobs'}
              {filtered ? ' match your search' : ' open now'}
              {sort === 'nearest' && <span className="muted"> · nearest to {profile.area} first</span>}
            </p>
            {filtered && <button className="btn btn-ghost btn-small" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>}
          </div>

          {shown.length === 0 ? (
            <Empty title={filtered ? 'No jobs match your search' : 'No open loads right now'} icon="search">
              <p className="muted">This list updates by itself when farmers post new loads.</p>
              {filtered && <button className="btn btn-soft" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>}
            </Empty>
          ) : (
            <ul className="job-list">
              {shown.map((r) => (
                <li key={r.id}><JobCard request={r} offeredPrice={data.offered[r.id]} myArea={profile.area} /></li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

function FilterSelect({ label, value, onChange, all, options, entries }) {
  return (
    <label className="loads-filter">
      <span className="loads-filter-label">{label}</span>
      <select value={value} onChange={onChange}>
        {all && <option value="all">{all}</option>}
        {options?.map((o) => <option key={o}>{o}</option>)}
        {entries?.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </label>
  )
}
