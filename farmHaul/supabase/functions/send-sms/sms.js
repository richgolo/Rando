// SMS helpers shared by the send-sms Edge Function and its tests.
// Plain JavaScript with no Deno or Node imports, so both can load it.

// Turn what people type ("024 123 4567", "+233 24 123 4567") into the
// international form SMS services want ("233241234567").
// Returns null for anything that isn't a Ghana mobile number.
export function toGhanaNumber(phone) {
  let d = String(phone ?? '').replace(/\D/g, '')
  if (d.length === 10 && d.startsWith('0')) d = '233' + d.slice(1)
  else if (d.length === 9) d = '233' + d
  return /^233[25]\d{8}$/.test(d) ? d : null
}

// Add the app link only if the text still fits in one SMS (160 characters),
// so each alert costs one message.
export function withLink(message, appUrl) {
  if (!appUrl) return message
  const longer = `${message} ${appUrl}`
  return longer.length <= 160 ? longer : message
}

const basic = (user, pass) => 'Basic ' + btoa(`${user}:${pass}`)

async function readJson(res) {
  try { return await res.json() } catch { return {} }
}

// Each SMS service: which settings it needs, and how to send one message.
// Returns { ok: true, id } or { ok: false, error }.
export const providers = {
  // Default: sends nothing, just records the message. Use it until an SMS account is set up.
  log: {
    needs: [],
    async send() {
      return { ok: true, logged: true }
    },
  },

  // Arkesel (Ghana): https://developers.arkesel.com
  arkesel: {
    needs: ['ARKESEL_API_KEY', 'SMS_SENDER_ID'],
    async send({ to, text, env, fetch }) {
      const res = await fetch('https://sms.arkesel.com/api/v2/sms/send', {
        method: 'POST',
        headers: { 'api-key': env.ARKESEL_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: env.SMS_SENDER_ID, message: text, recipients: [to] }),
      })
      const body = await readJson(res)
      if (res.ok && body.status === 'success') return { ok: true, id: body.data?.[0]?.id ?? null }
      return { ok: false, error: `Arkesel ${res.status}: ${body.message ?? 'send failed'}` }
    },
  },

  // Hubtel (Ghana): https://developers.hubtel.com
  hubtel: {
    needs: ['HUBTEL_CLIENT_ID', 'HUBTEL_CLIENT_SECRET', 'SMS_SENDER_ID'],
    async send({ to, text, env, fetch }) {
      const res = await fetch('https://sms.hubtel.com/v1/messages/send', {
        method: 'POST',
        headers: {
          Authorization: basic(env.HUBTEL_CLIENT_ID, env.HUBTEL_CLIENT_SECRET),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ From: env.SMS_SENDER_ID, To: to, Content: text }),
      })
      const body = await readJson(res)
      if (res.ok) return { ok: true, id: body.messageId ?? null }
      return { ok: false, error: `Hubtel ${res.status}: ${body.message ?? 'send failed'}` }
    },
  },

  // Twilio (international): https://www.twilio.com/docs/messaging
  twilio: {
    needs: ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM'],
    async send({ to, text, env, fetch }) {
      const sid = env.TWILIO_ACCOUNT_SID
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: basic(sid, env.TWILIO_AUTH_TOKEN),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({ To: `+${to}`, From: env.TWILIO_FROM, Body: text }),
      })
      const body = await readJson(res)
      if (res.ok) return { ok: true, id: body.sid ?? null }
      return { ok: false, error: `Twilio ${res.status}: ${body.message ?? 'send failed'}` }
    },
  },
}

// Send one alert. `env` is a plain object of settings, `fetch` is injectable for tests.
export async function sendSms({ phone, message, env, fetch = globalThis.fetch }) {
  const name = (env.SMS_PROVIDER || 'log').toLowerCase()
  const provider = providers[name]
  if (!provider) return { ok: false, error: `Unknown SMS_PROVIDER "${name}"` }

  const missing = provider.needs.filter(k => !env[k])
  if (missing.length) return { ok: false, error: `Missing settings: ${missing.join(', ')}` }

  const to = toGhanaNumber(phone)
  if (!to) return { ok: false, error: `Not a Ghana mobile number: "${phone}"` }

  const text = withLink(message, env.APP_URL)
  try {
    return await provider.send({ to, text, env, fetch })
  } catch (e) {
    return { ok: false, error: `${name}: ${e.message}` }
  }
}
