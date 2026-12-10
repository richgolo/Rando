import { Link } from 'react-router-dom'
import Icon from './Icon'

// Photo banner at the top of each dashboard.
// variant 'right' keeps a wide subject (the truck) clear of the headline.
export function Hero({ title, text, image, cta, ctaTo, variant }) {
  return (
    <section className={`hero ${variant ? `hero-${variant}` : ''}`} style={{ '--hero-image': `url(${image})` }}>
      <div className="hero-copy">
        <h1>{title}</h1>
        <p>{text}</p>
        {cta && (
          <Link className="btn btn-accent" to={ctaTo}>
            {cta} <Icon name="arrow" size={18} />
          </Link>
        )}
      </div>
    </section>
  )
}

// tone: 'green' | 'orange' | 'mint' (the three card colours in the design)
export function StatCard({ icon, value, label, tone = 'green', to }) {
  const body = (
    <>
      <span className="stat-card-icon"><Icon name={icon} size={22} /></span>
      <span className="stat-card-value">{value}</span>
      <span className="stat-card-label">{label}</span>
    </>
  )
  const className = `stat-card stat-card-${tone}`
  return to ? <Link to={to} className={`${className} stat-card-link`}>{body}</Link> : <div className={className}>{body}</div>
}

// Small stat tile used on the Available Jobs page and the farmer dashboard.
export function MiniStat({ icon, label, value, to, accent = false }) {
  const body = (
    <>
      <span className="mini-stat-icon"><Icon name={icon} size={18} /></span>
      <span className="mini-stat-text">
        <span className="mini-stat-value">{value}</span>
        <span className="mini-stat-label">{label}</span>
      </span>
    </>
  )
  const className = `mini-stat ${accent ? 'mini-stat-accent' : ''}`
  return to ? <Link to={to} className={className}>{body}</Link> : <div className={className}>{body}</div>
}

export function StatGrid({ children }) {
  return <div className="stat-grid">{children}</div>
}

// White card with a title row and an optional "View all" link.
export function Panel({ title, viewAllTo, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-head">
        <h2>{title}</h2>
        {viewAllTo && (
          <Link to={viewAllTo} className="view-all">View all <Icon name="arrow" size={16} /></Link>
        )}
      </div>
      {children}
    </section>
  )
}

// Page title used on the inner pages, so they match the dashboards.
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
