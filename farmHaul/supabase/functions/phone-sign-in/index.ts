// phone-sign-in: lets people sign in with their phone number instead of email.
//
// FarmHaul accounts sign in with email + password; the phone number is on the
// profile. This finds the account(s) with that number (user_ids_for_phone, which
// only the service role can call), then asks Supabase Auth to check the password
// for each account's email. It never sends back an email address: either a
// session, or the same "wrong phone number or password" answer.
// Setup steps: docs/11-phone-sign-in.md

const env = Deno.env.toObject()
const anonKey = env.SUPABASE_ANON_KEY
const service = {
  apikey: env.SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
  'Content-Type': 'application/json',
}

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const WRONG = { error: 'Wrong phone number or password' }

// The 9 digits after +233 (same rule as src/lib/phone.js).
function ghanaDigits(input: unknown) {
  let d = String(input ?? '').replace(/\D/g, '')
  if (d.startsWith('233') && d.length === 12) d = d.slice(3)
  if (d.startsWith('0') && d.length === 10) d = d.slice(1)
  return /^[25]\d{8}$/.test(d) ? d : null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (req.method !== 'POST') return reply(405, { error: 'Use POST' })

  const body = await req.json().catch(() => null)
  const digits = ghanaDigits(body?.phone)
  const password = typeof body?.password === 'string' ? body.password : ''
  if (!digits || !password) return reply(401, WRONG)

  const found = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/user_ids_for_phone`, {
    method: 'POST',
    headers: service,
    body: JSON.stringify({ p_digits: digits }),
  })
  if (!found.ok) {
    console.error('Phone lookup failed:', found.status, await found.text())
    return reply(500, { error: 'Could not sign in right now' })
  }
  const ids = (await found.json()) as string[]

  // A number can belong to more than one account (e.g. a farmer who also drives).
  // Try each; the password decides which one it is.
  for (const id of ids) {
    const u = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users/${id}`, { headers: service })
    if (!u.ok) continue
    const { email } = await u.json()
    if (!email) continue

    const token = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      // No X-Forwarded-For: a caller could fake it to get around Supabase's sign-in limits.
      headers: { apikey: anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (token.status === 429) return reply(429, { error: 'Too many tries' })
    if (token.ok) {
      const session = await token.json()
      return reply(200, { access_token: session.access_token, refresh_token: session.refresh_token })
    }
  }
  return reply(401, WRONG)
})
