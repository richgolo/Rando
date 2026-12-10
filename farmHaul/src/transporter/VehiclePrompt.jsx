import { Link } from 'react-router-dom'
import truckPhoto from '../assets/auth-transporter.jpg'
import Icon from '../components/Icon'

// Shown to a driver with no vehicle yet: offers need one, so this is the first step.
export default function VehiclePrompt({ compact = false }) {
  return (
    <section className={`vehicle-prompt ${compact ? 'compact' : ''}`}>
      <div className="vehicle-prompt-photo" style={{ backgroundImage: `url(${truckPhoto})` }} role="img" aria-label="A truck loaded with plantains at a market in Accra" />
      <div className="vehicle-prompt-body">
        <p className="vehicle-prompt-kicker"><Icon name="truck" size={16} /> One step before your first offer</p>
        <h2>Your vehicle, your opportunities.</h2>
        <p>Add your vehicle details to start accepting delivery requests from farmers across Ghana.</p>
        <Link className="btn btn-primary vehicle-prompt-btn" to="/transporter/vehicles">
          <Icon name="plus" size={18} /> Add Vehicle
        </Link>
      </div>
    </section>
  )
}
