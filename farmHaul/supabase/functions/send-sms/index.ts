// send-sms: Supabase Edge Function that sends one queued FarmHaul alert.
//
// A Database Webhook calls this for every new row in public.notifications.
// It claims the row (so a repeated call can't send twice), sends the text
// through the SMS service named in SMS_PROVIDER, and records the result.
// Setup steps: docs/10-sms-alerts.md

import { sendSms } from './sms.js'

const env = Deno.env.toObject()
const restUrl = `${env.SUPABASE_URL}/rest/v1/notifications`
const serviceHeaders = {
  apikey: env.SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
  'Content-Type': 'application/json',
  Prefer: 'return=representation',
}

// Update one notification row. `onlyIfStatus` makes the update conditional.
async function updateRow(id: number, changes: Record<string, unknown>, onlyIfStatus?: string) {
  const filter = `id=eq.${id}` + (onlyIfStatus ? `&status=eq.${onlyIfStatus}` : '')
  const res = await fetch(`${restUrl}?${filter}`, {
    method: 'PATCH',
    headers: serviceHeaders,
    body: JSON.stringify(changes),
  })
  if (!res.ok) throw new Error(`Database update failed: ${res.status} ${await res.text()}`)
  return (await res.json()) as Array<{ id: number; phone: string; message: string }>
}

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  // Only the webhook knows this secret, so nobody else can trigger texts.
  if (!env.WEBHOOK_SECRET || req.headers.get('x-webhook-secret') !== env.WEBHOOK_SECRET) {
    return reply(401, { error: 'Not allowed' })
  }

  const payload = await req.json().catch(() => null)
  const id = Number(payload?.record?.id)
  if (payload?.table !== 'notifications' || payload?.type !== 'INSERT' || !Number.isInteger(id)) {
    return reply(400, { error: 'Expected a new notifications row' })
  }

  // Claim it: PENDING -> SENDING. If nothing comes back, it was already handled.
  // We read phone and message from the database, not from the request body.
  const [row] = await updateRow(id, { status: 'SENDING' }, 'PENDING')
  if (!row) return reply(200, { skipped: 'already handled' })

  const result = await sendSms({ phone: row.phone, message: row.message, env })

  await updateRow(id, result.ok
    ? { status: result.logged ? 'LOGGED' : 'SENT', provider_id: result.id ?? null, sent_at: new Date().toISOString() }
    : { status: 'FAILED', error: result.error })

  if (result.logged) console.log(`[log only] would text ${row.phone.slice(0, 4)}***: ${row.message}`)
  if (!result.ok) console.error(`Alert ${id} failed: ${result.error}`)
  return reply(200, { id, ok: result.ok })
})
