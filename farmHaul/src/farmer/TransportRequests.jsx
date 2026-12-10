import { Link } from 'react-router-dom'
import { useData } from '../lib/useData'
import { Empty, ErrorBox, Loading } from '../components/ui'
import { PageHeader } from '../components/Dashboard'
import Icon from '../components/Icon'
import { loadMyRequests, stageOf } from './farmerData'
import { RequestCard } from './FarmerCards'

// Loads still waiting for a driver, with how many offers each has.
export default function TransportRequests() {
  const { data, error, loading, reload } = useData(loadMyRequests, [], { poll: true })
  const open = (data ?? []).filter((r) => stageOf(r) === 'waiting')

  return (
    <div className="farmer-page">
      <PageHeader
        title="Transport Requests"
        subtitle="Loads waiting for a driver. Open one to compare the prices drivers sent you."
        action={<Link className="btn btn-accent" to="/farmer/new"><Icon name="plus" size={18} /> Post Produce</Link>}
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading && <Loading />}

      {!loading && open.length === 0 && (
        <Empty title="No loads waiting for a driver" icon="list">
          <p className="muted">When you post produce, it stays here until you accept a driver’s offer.</p>
          <Link className="btn btn-accent" to="/farmer/new">Post Produce</Link>
        </Empty>
      )}

      <ul className="job-list">
        {open.map((r) => <li key={r.id}><RequestCard request={r} /></li>)}
      </ul>
    </div>
  )
}
