import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../lib/useData'
import { Empty, ErrorBox, Loading } from '../components/ui'
import { PageHeader } from '../components/Dashboard'
import Icon from '../components/Icon'
import { loadMyRequests, stageOf } from './farmerData'
import { ProduceCard } from './FarmerCards'

const TABS = [
  ['all', 'All'],
  ['waiting', 'Waiting for a driver'],
  ['moving', 'On the way'],
  ['done', 'Completed'],
  ['cancelled', 'Cancelled'],
]

// Every load the farmer has posted, as photo cards.
export default function MyProduce() {
  const { data, error, loading, reload } = useData(loadMyRequests, [], { poll: true })
  const [tab, setTab] = useState('all')

  const requests = data ?? []
  const count = (key) => (key === 'all' ? requests.length : requests.filter((r) => stageOf(r) === key).length)
  const shown = tab === 'all' ? requests : requests.filter((r) => stageOf(r) === tab)

  return (
    <div className="farmer-page">
      <PageHeader
        title="My Produce"
        subtitle="Everything you have posted, newest first."
        action={<Link className="btn btn-accent" to="/farmer/new"><Icon name="plus" size={18} /> Post Produce</Link>}
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading && <Loading />}

      {!loading && requests.length === 0 && (
        <Empty title="You haven’t posted any produce yet" icon="package">
          <p className="muted">Post a load and drivers in your area can send you their price.</p>
          <Link className="btn btn-accent" to="/farmer/new">Post Produce</Link>
        </Empty>
      )}

      {requests.length > 0 && (
        <>
          <div className="chips farmer-tabs" role="tablist" aria-label="Filter by stage">
            {TABS.filter(([key]) => key === 'all' || count(key) > 0).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`chip ${tab === key ? 'selected' : ''}`}
                onClick={() => setTab(key)}
              >
                {label} <span className="chip-count">{count(key)}</span>
              </button>
            ))}
          </div>
          <div className="produce-grid">
            {shown.map((r) => <ProduceCard key={r.id} request={r} />)}
          </div>
        </>
      )}
    </div>
  )
}
