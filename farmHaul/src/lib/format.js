// "GH₵ 150" for whole amounts, "GH₵ 150.50" otherwise
export function formatGhs(amount) {
  const n = Number(amount)
  const digits = Number.isInteger(n) ? 0 : 2
  return `GH₵ ${n.toLocaleString('en-GH', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}

// "1 tonne", "20 crates", "500 kg"
export function formatQty(quantity, unit) {
  const n = Number(quantity)
  const singular = { crates: 'crate', bags: 'bag', tonnes: 'tonne' }
  return `${n.toLocaleString('en-GH')} ${n === 1 ? (singular[unit] ?? unit) : unit}`
}

// Short reference people can read out on the phone, e.g. "FH-3F9A"
export function shortId(uuid) {
  return `FH-${uuid.replace(/-/g, '').slice(0, 4).toUpperCase()}`
}

// "Today", "Tomorrow", or "Fri 6 Nov" for a plain YYYY-MM-DD date
export function dayLabel(isoDate) {
  if (isoDate === todayIso()) return 'Today'
  if (isoDate === todayIso(1)) return 'Tomorrow'
  return formatDate(isoDate)
}

// pickup_date is a plain date ("2026-10-30"); parse it as local, not UTC
export function formatDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function formatDateTime(ts) {
  return new Date(ts).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

// Local date as YYYY-MM-DD, `days` from today (0 = today, 1 = tomorrow).
export function todayIso(days = 0) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// PostgREST returns a one-to-one embed as an object, but older setups return an array.
export function one(x) {
  return Array.isArray(x) ? (x[0] ?? null) : (x ?? null)
}

// Turn database/API errors into messages a user can act on.
export function friendlyError(error) {
  if (!error) return null
  const msg = error.message || String(error)
  if (error.code === '23505') return 'You already have an active offer on this request.'
  if (error.code === '42501' || /row-level security|permission denied/i.test(msg)) {
    return 'You are not allowed to do that. The request may have closed, or this belongs to someone else.'
  }
  if (error.code === '23514') return 'Some values are not valid. Check amounts are above zero and all fields are filled.'
  if (error.code === 'PGRST116') return 'Not found, or you do not have access to it.'
  if (/Failed to fetch|NetworkError/i.test(msg)) return 'Network problem. Check your connection and try again.'
  return msg
}

// WhatsApp needs the number in international form without "+" or spaces:
// "024 123 4567" -> "233241234567", "+233 24 123 4567" -> "233241234567"
export function whatsappNumber(phone) {
  const digits = String(phone).replace(/\D/g, '')
  return digits.startsWith('0') ? `233${digits.slice(1)}` : digits
}

// Opens a WhatsApp chat with a pre-filled message. Without a phone, WhatsApp asks who to send it to.
export function whatsappLink(text, phone) {
  const to = phone ? whatsappNumber(phone) : ''
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`
}

// "just now", "25 min ago", "3 h ago", "2 days ago", then the date.
export function timeAgo(ts) {
  const mins = Math.round((Date.now() - new Date(ts).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}
