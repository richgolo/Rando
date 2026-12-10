// Tests for the SMS sender (supabase/functions/send-sms/sms.js).
// Uses a fake fetch, so no real texts are sent and no accounts are needed.
// Run with:  yarn test:sms

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toGhanaNumber, withLink, sendSms } from '../functions/send-sms/sms.js'

// Records what would have been sent and answers like the SMS service would.
function fakeFetch(status, body) {
  const calls = []
  const fn = async (url, init) => {
    calls.push({ url, init })
    return new Response(JSON.stringify(body), { status })
  }
  fn.calls = calls
  return fn
}

test('phone numbers are converted to 233 form', () => {
  assert.equal(toGhanaNumber('024 123 4567'), '233241234567')
  assert.equal(toGhanaNumber('+233 24 123 4567'), '233241234567')
  assert.equal(toGhanaNumber('0551234567'), '233551234567')
  assert.equal(toGhanaNumber('241234567'), '233241234567')
  assert.equal(toGhanaNumber('030 123 4567'), null) // landline
  assert.equal(toGhanaNumber('12345'), null)
  assert.equal(toGhanaNumber('+44 7700 900123'), null)
})

test('app link is added only when it still fits in one SMS', () => {
  assert.equal(withLink('Hi', 'https://farmhaul.app'), 'Hi https://farmhaul.app')
  const long = 'x'.repeat(150)
  assert.equal(withLink(long, 'https://farmhaul.app'), long)
  assert.equal(withLink('Hi', undefined), 'Hi')
})

test('default "log" provider sends nothing', async () => {
  const fetch = fakeFetch(200, {})
  const r = await sendSms({ phone: '0241234567', message: 'Hi', env: {}, fetch })
  assert.deepEqual(r, { ok: true, logged: true })
  assert.equal(fetch.calls.length, 0)
})

test('Arkesel request is built correctly', async () => {
  const fetch = fakeFetch(200, { status: 'success', data: [{ id: 'abc' }] })
  const env = { SMS_PROVIDER: 'arkesel', ARKESEL_API_KEY: 'k', SMS_SENDER_ID: 'FarmHaul' }
  const r = await sendSms({ phone: '024 123 4567', message: 'Hi', env, fetch })
  assert.deepEqual(r, { ok: true, id: 'abc' })
  const { url, init } = fetch.calls[0]
  assert.equal(url, 'https://sms.arkesel.com/api/v2/sms/send')
  assert.equal(init.headers['api-key'], 'k')
  assert.deepEqual(JSON.parse(init.body), { sender: 'FarmHaul', message: 'Hi', recipients: ['233241234567'] })
})

test('Arkesel error is reported, not thrown', async () => {
  const fetch = fakeFetch(422, { status: 'error', message: 'Insufficient balance' })
  const env = { SMS_PROVIDER: 'arkesel', ARKESEL_API_KEY: 'k', SMS_SENDER_ID: 'FarmHaul' }
  const r = await sendSms({ phone: '0241234567', message: 'Hi', env, fetch })
  assert.equal(r.ok, false)
  assert.match(r.error, /Insufficient balance/)
})

test('Hubtel request is built correctly', async () => {
  const fetch = fakeFetch(200, { messageId: 'm1' })
  const env = { SMS_PROVIDER: 'hubtel', HUBTEL_CLIENT_ID: 'id', HUBTEL_CLIENT_SECRET: 'sec', SMS_SENDER_ID: 'FarmHaul' }
  const r = await sendSms({ phone: '0241234567', message: 'Hi', env, fetch })
  assert.deepEqual(r, { ok: true, id: 'm1' })
  const { url, init } = fetch.calls[0]
  assert.equal(url, 'https://sms.hubtel.com/v1/messages/send')
  assert.equal(init.headers.Authorization, 'Basic ' + btoa('id:sec'))
  assert.deepEqual(JSON.parse(init.body), { From: 'FarmHaul', To: '233241234567', Content: 'Hi' })
})

test('Twilio request is built correctly', async () => {
  const fetch = fakeFetch(201, { sid: 'SM1' })
  const env = { SMS_PROVIDER: 'twilio', TWILIO_ACCOUNT_SID: 'AC1', TWILIO_AUTH_TOKEN: 't', TWILIO_FROM: '+15550001111' }
  const r = await sendSms({ phone: '0241234567', message: 'Hi', env, fetch })
  assert.deepEqual(r, { ok: true, id: 'SM1' })
  const { url, init } = fetch.calls[0]
  assert.equal(url, 'https://api.twilio.com/2010-04-01/Accounts/AC1/Messages.json')
  assert.equal(init.body.get('To'), '+233241234567')
  assert.equal(init.body.get('Body'), 'Hi')
})

test('missing settings, bad numbers and network errors fail cleanly', async () => {
  const noKey = await sendSms({ phone: '0241234567', message: 'Hi', env: { SMS_PROVIDER: 'arkesel' } })
  assert.match(noKey.error, /Missing settings: ARKESEL_API_KEY, SMS_SENDER_ID/)

  const unknown = await sendSms({ phone: '0241234567', message: 'Hi', env: { SMS_PROVIDER: 'pigeon' } })
  assert.match(unknown.error, /Unknown SMS_PROVIDER/)

  const env = { SMS_PROVIDER: 'arkesel', ARKESEL_API_KEY: 'k', SMS_SENDER_ID: 'FarmHaul' }
  const badPhone = await sendSms({ phone: '12345', message: 'Hi', env, fetch: fakeFetch(200, {}) })
  assert.match(badPhone.error, /Not a Ghana mobile number/)

  const offline = await sendSms({ phone: '0241234567', message: 'Hi', env, fetch: async () => { throw new Error('network down') } })
  assert.deepEqual(offline, { ok: false, error: 'arkesel: network down' })
})
