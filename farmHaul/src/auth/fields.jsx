import { useState } from 'react'
import Icon from '../components/Icon'
import { GhanaFlag } from '../components/Layout'

// Text box with an icon at the start. Use inside <Field>, which gives the label.
export function IconInput({ icon, ...props }) {
  return (
    <span className="input-icon">
      <Icon name={icon} size={18} />
      <input {...props} />
    </span>
  )
}

export function IconSelect({ icon, children, ...props }) {
  return (
    <span className="input-icon">
      <Icon name={icon} size={18} />
      <select {...props}>{children}</select>
    </span>
  )
}

// Password box with a show / hide button.
export function PasswordInput(props) {
  const [shown, setShown] = useState(false)
  return (
    <span className="input-icon has-toggle">
      <Icon name="lock" size={18} />
      <input type={shown ? 'text' : 'password'} {...props} />
      <button
        type="button"
        className="input-toggle"
        onClick={() => setShown(!shown)}
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
      >
        <Icon name={shown ? 'eyeOff' : 'eye'} size={18} />
      </button>
    </span>
  )
}

// Ghana number: "+233" is shown in front, people type the rest.
export function PhoneInput(props) {
  return (
    <span className="input-phone">
      <span className="input-phone-code" aria-hidden="true"><GhanaFlag /> +233</span>
      <input type="tel" inputMode="tel" autoComplete="tel-national" placeholder="24 123 4567" {...props} />
    </span>
  )
}
