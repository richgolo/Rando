import { Link } from 'react-router-dom'
import { useData } from '../lib/useData'
import { Empty, ErrorBox, Loading } from '../components/ui'
import { PageHeader, Panel } from '../components/Dashboard'
import Icon from '../components/Icon'
import { jobOf, loadMyRequests, stageOf } from './farmerData'
import { DeliveryCard } from './FarmerCards'

// Loads a driver has been chosen for: the ones on the way, then the finished ones.
// history=true (/farmer/history) shows only the finished and cancelled ones.
export default function MyDeliveries({ history = false }) {
  const { data, error, loading, reload } = useData(loadMyRequests, [], { poll: !history })

  const requests = data ?? []
  const moving = requests.filter((r) => stageOf(r) === 'moving')
  // Cancelled loads that never had a driver belong to the produce list, not here.
  const finished = requests.filter((r) => stageOf(r) === 'done' || (stageOf(r) === 'cancelled' && jobOf(r)))
  const nothing = history ? finished.length === 0 : moving.length + finished.length === 0

  return (
    <div className="farmer-page">
      <PageHeader
        title={history ? 'Delivery History' : 'My Deliveries'}
        subtitle={history
          ? 'Deliveries that were completed or cancelled.'
          : 'Follow each load from pickup to market. Loads appear here once you accept a driver.'}
        action={history
          ? <Link className="btn btn-outline" to="/farmer/deliveries">Back to deliveries</Link>
          : <Link className="btn btn-accent" to="/farmer/new"><Icon name="plus" size={18} /> Post Produce</Link>}
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading && <Loading />}

      {!loading && nothing && (
        <Empty title={history ? 'No past deliveries yet' : 'No deliveries yet'} icon={history ? 'history' : 'truck'}>
          <p className="muted">
            {history
              ? 'Completed and cancelled deliveries will be listed here.'
              : 'Accept a driver’s offer on one of your loads and the delivery will show here.'}
          </p>
          {!history && <Link className="btn btn-accent" to="/farmer/offers">See driver offers</Link>}
        </Empty>
      )}

      {!history && moving.length > 0 && (
        <Panel title={`On the way (${moving.length})`}>
          <div className="delivery-grid">{moving.map((r) => <DeliveryCard key={r.id} request={r} />)}</div>
        </Panel>
      )}
      {finished.length > 0 && (
        <Panel title={`Completed (${finished.length})`}>
          <div className="delivery-grid">{finished.map((r) => <DeliveryCard key={r.id} request={r} />)}</div>
        </Panel>
      )}
    </div>
  )
}
