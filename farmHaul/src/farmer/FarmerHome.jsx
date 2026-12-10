import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { useData } from '../lib/useData'
import { ErrorBox, Loading } from '../components/ui'
import { Hero, MiniStat, Panel } from '../components/Dashboard'
import Icon from '../components/Icon'
import heroImage from '../assets/hero-farmer-dash.jpg'
import { farmerStats, loadMyRequests, stageOf } from './farmerData'
import { DeliveryCard, ProduceCard, RequestCard } from './FarmerCards'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function FarmerHome() {
  const { profile } = useAuth()
  const { data, error, loading, reload } = useData(loadMyRequests, [], { poll: true })
  const firstName = profile.full_name.split(/\s+/)[0]

  const requests = data ?? []
  const stats = farmerStats(requests)
  const waiting = requests.filter((r) => stageOf(r) === 'waiting')
  const moving = requests.filter((r) => stageOf(r) === 'moving')
  const dash = (n) => (loading ? '–' : n)

  const actions = [
    { to: '/farmer/new', icon: 'plusCircle', title: 'Post New Produce', text: 'Drivers send you prices', primary: true },
    { to: '/farmer/offers', icon: 'users', title: 'Compare Offers', text: stats.offers ? `${stats.offers} waiting for you` : 'Choose the best price', badge: stats.offers },
    { to: '/farmer/produce', icon: 'package', title: 'View My Listings', text: 'Everything you have posted' },
    { to: '/farmer/deliveries', icon: 'truck', title: 'Track Deliveries', text: stats.ongoing ? `${stats.ongoing} on the way now` : 'Follow loads to market' },
  ]

  return (
    <div className="dashboard farmer-dash">
      <Hero
        title={<>{greeting()}, <span className="nowrap">{firstName}</span></>}
        text="Manage your produce and deliveries all in one place."
        image={heroImage}
        cta="Post New Produce"
        ctaTo="/farmer/new"
        variant="market"
      />

      <ErrorBox error={error} onRetry={reload} />

      <div className="mini-stats">
        <MiniStat icon="list" label="Active Requests" value={dash(stats.activeRequests)} to="/farmer/requests" />
        <MiniStat icon="users" label="Available Offers" value={dash(stats.offers)} to="/farmer/offers" accent={stats.offers > 0} />
        <MiniStat icon="truck" label="Ongoing Deliveries" value={dash(stats.ongoing)} to="/farmer/deliveries" />
        <MiniStat icon="check" label="Completed Deliveries" value={dash(stats.completed)} to="/farmer/history" />
      </div>

      <nav className="quick-actions" aria-label="Quick actions">
        {actions.map((a) => (
          <Link key={a.to} to={a.to} className={`quick-action ${a.primary ? 'is-primary' : ''}`}>
            <span className="quick-action-icon"><Icon name={a.icon} size={22} /></span>
            <span className="quick-action-text">
              <strong>{a.title}</strong>
              <span>{a.text}</span>
            </span>
            {a.badge > 0 && <span className="quick-action-badge">{a.badge}</span>}
            <Icon name="chevron" size={18} className="quick-action-go" />
          </Link>
        ))}
      </nav>

      {loading && <Loading />}

      {!loading && requests.length === 0 && (
        <section className="farmer-empty">
          <div>
            <h2>Post your first load</h2>
            <p>Tell drivers what you are sending and where. Drivers nearby will send you their price, and you choose the one that suits you.</p>
            <Link className="btn btn-accent" to="/farmer/new"><Icon name="plus" size={18} /> Post New Produce</Link>
          </div>
        </section>
      )}

      {requests.length > 0 && (
        <Panel title="My Produce" viewAllTo="/farmer/produce">
          <div className="produce-grid">
            {requests.slice(0, 4).map((r) => <ProduceCard key={r.id} request={r} />)}
          </div>
        </Panel>
      )}

      {waiting.length > 0 && (
        <Panel title="Transport Requests" viewAllTo="/farmer/requests">
          <ul className="job-list">
            {waiting.slice(0, 3).map((r) => <li key={r.id}><RequestCard request={r} /></li>)}
          </ul>
        </Panel>
      )}

      {moving.length > 0 && (
        <Panel title="Ongoing Deliveries" viewAllTo="/farmer/deliveries">
          <div className="delivery-grid">
            {moving.slice(0, 4).map((r) => <DeliveryCard key={r.id} request={r} />)}
          </div>
        </Panel>
      )}
    </div>
  )
}
