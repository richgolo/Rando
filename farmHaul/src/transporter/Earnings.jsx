import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { useData } from '../lib/useData'
import { formatGhs, formatQty } from '../lib/format'
import { Empty, ErrorBox, Loading } from '../components/ui'
import { PageHeader, Panel, StatCard, StatGrid } from '../components/Dashboard'
import EarningsChart from '../components/EarningsChart'
import { activeJobs, completedJobs, loadMyOffers, monthlyEarnings, sum } from './driverData'

export default function Earnings() {
  const { user } = useAuth()
  const { data, error, loading, reload } = useData(() => loadMyOffers(user.id), [], { poll: true })

  const offers = data ?? []
  const completed = completedJobs(offers).sort((a, b) => b.paidOn - a.paidOn)
  const onTheWay = activeJobs(offers)
  const months = monthlyEarnings(completed)

  return (
    <>
      <PageHeader
        title="Earnings"
        subtitle="Money from deliveries the farmer has confirmed. Payment is agreed between you and the farmer."
      />
      <ErrorBox error={error} onRetry={reload} />
      {loading ? <Loading /> : (
        <>
          <StatGrid>
            <StatCard icon="wallet" tone="green" value={formatGhs(sum(completed))} label="Total Earnings" />
            <StatCard icon="calendar" tone="orange" value={formatGhs(months.at(-1).total)} label="This Month" />
            <StatCard icon="truck" tone="mint" value={formatGhs(sum(onTheWay))} label={`On the way (${onTheWay.length})`} to="/transporter/jobs" />
          </StatGrid>

          <Panel title="Last 6 months">
            <EarningsChart months={months} width={900} height={220} />
          </Panel>

          <Panel title={`Completed deliveries (${completed.length})`}>
            {completed.length === 0 ? (
              <Empty title="No completed deliveries yet" icon="wallet">
                <p className="muted">Once a farmer confirms that their load arrived, the trip shows here.</p>
                <Link className="btn btn-accent" to="/transporter/loads">Browse Available Jobs</Link>
              </Empty>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Date</th><th>Item</th><th>Route</th><th className="col-amount">Amount</th></tr>
                  </thead>
                  <tbody>
                    {completed.map((o) => (
                      <tr key={o.id}>
                        <td data-label="Date">{o.paidOn.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                        <td data-label="Item" className="cell-item">
                          <Link to={`/jobs/${o.job.id}`}>{o.request.produce} ({formatQty(o.request.quantity, o.request.unit)})</Link>
                        </td>
                        <td data-label="Route">{o.request.pickup_area} → {o.request.destination_area}</td>
                        <td data-label="Amount" className="col-amount"><span className="price">{formatGhs(o.price_ghs)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </>
      )}
    </>
  )
}
