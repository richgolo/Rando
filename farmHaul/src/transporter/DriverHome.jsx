import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { useData } from '../lib/useData'
import { formatGhs } from '../lib/format'
import { ErrorBox, Loading } from '../components/ui'
import { Hero, Panel, StatCard, StatGrid } from '../components/Dashboard'
import EarningsChart from '../components/EarningsChart'
import Icon from '../components/Icon'
import heroImage from '../assets/hero-truck.jpg'
import JobCard from './JobCard'
import { completedJobs, loadMyOffers, loadOpenRequests, monthlyEarnings, sum } from './driverData'

const SHOWN = 3

export default function DriverHome() {
  const { user, profile } = useAuth()
  const firstName = profile.full_name.split(/\s+/)[0]

  const { data, error, loading, reload } = useData(
    async () => {
      const [requests, offers] = await Promise.all([loadOpenRequests(), loadMyOffers(user.id)])
      return { requests, offers }
    },
    [],
    { poll: true },
  )

  const requests = data?.requests ?? []
  const offers = data?.offers ?? []
  const offered = Object.fromEntries(offers.filter((o) => o.status === 'ACTIVE').map((o) => [o.request_id, o.price_ghs]))
  const completed = completedJobs(offers)
  const months = monthlyEarnings(completed)
  const thisMonth = months.at(-1)
  const lastMonth = months.at(-2)

  // Loads in the driver's own area first, then the rest (already sorted by pickup date)
  const jobs = [...requests].sort((a, b) => (b.pickup_area === profile.area) - (a.pickup_area === profile.area)).slice(0, SHOWN)

  return (
    <div className="dashboard">
      <Hero
        title={<>Welcome back, <span className="nowrap">{firstName}!</span></>}
        text="Find deliveries, earn more with FarmHaul."
        image={heroImage}
        variant="right"
        cta="Browse Available Jobs"
        ctaTo="/transporter/loads"
      />

      <ErrorBox error={error} onRetry={reload} />

      <StatGrid>
        <StatCard icon="briefcase" tone="green" value={loading ? '–' : requests.length} label="Available Jobs" to="/transporter/loads" />
        <StatCard icon="check" tone="orange" value={loading ? '–' : completed.length} label="Completed" to="/transporter/jobs" />
        <StatCard icon="wallet" tone="mint" value={loading ? '–' : formatGhs(sum(completed))} label="Total Earnings" to="/transporter/earnings" />
      </StatGrid>

      <Panel title="Available Delivery Jobs" viewAllTo="/transporter/loads">
        {loading && <Loading />}
        {!loading && jobs.length === 0 && (
          <div className="panel-empty">
            <p className="empty-title">No open loads right now</p>
            <p className="muted">New loads appear here automatically when farmers post them.</p>
          </div>
        )}
        <ul className="job-list">
          {jobs.map((r) => (
            <li key={r.id}><JobCard request={r} offeredPrice={offered[r.id]} myArea={profile.area} /></li>
          ))}
        </ul>
      </Panel>

      <Link to="/transporter/earnings" className="activity">
        <span className="activity-icon"><Icon name="chart" size={24} /></span>
        <span className="activity-copy">
          <span className="activity-title">Your Activity</span>
          <span className="muted small">
            {completed.length === 0
              ? 'Your earnings show here once a farmer confirms a delivery.'
              : thisMonth.trips > 0
                ? `${thisMonth.trips} ${thisMonth.trips === 1 ? 'delivery' : 'deliveries'} this month. Keep up the good work!`
                : 'Keep up the good work!'}
          </span>
        </span>
        <span className="activity-chart"><EarningsChart months={months} height={70} showLabels={false} /></span>
        <span className="activity-month">
          <span className="muted small">This Month</span>
          <span className="activity-amount">
            {formatGhs(thisMonth.total)}
            {thisMonth.total > lastMonth.total && <Icon name="trendUp" size={16} className="trend-up" />}
          </span>
        </span>
      </Link>
    </div>
  )
}
