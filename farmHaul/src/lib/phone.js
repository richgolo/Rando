// Ghana phone numbers. Sign-up shows "+233" in front of the box, so people
// type the rest: "24 123 4567" or, out of habit, "024 123 4567".

// The 9 digits after +233, or null if it isn't a Ghana mobile number.
export function ghanaDigits(input) {
  let d = String(input ?? '').replace(/\D/g, '')
  if (d.startsWith('233') && d.length === 12) d = d.slice(3)
  if (d.startsWith('0') && d.length === 10) d = d.slice(1)
  return /^[25]\d{8}$/.test(d) ? d : null
}

// "241234567" -> "+233 24 123 4567" (the form saved on the profile).
export function formatGhanaPhone(digits) {
  return `+233 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`
}
