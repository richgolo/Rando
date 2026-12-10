# Step 10: SMS alerts

## What we built
FarmHaul now sends a text message when something happens that the other person is waiting on:

| When | Who gets the text | Example |
|------|-------------------|---------|
| A transporter makes an offer | the farmer | *FarmHaul: Kojo offered GHS 450.00 to carry your 20 crates of Tomatoes from Techiman to Kumasi. Open FarmHaul to see offers and accept.* |
| The farmer accepts an offer | the chosen transporter | *FarmHaul: Ama accepted your offer of GHS 420.00 for 20 crates of Tomatoes. Pickup Fri 6 Nov at Techiman (Near the clinic). Farmer phone: 024 123 4567.* |
| An assigned job is cancelled | whoever didn't cancel it | *FarmHaul: Kojo cancelled the job for 20 crates of Tomatoes (Techiman to Kumasi, Fri 6 Nov). Reason: Truck broke down* |

## Why
Before this, a farmer only found out about an offer by opening the app and looking. Offers sat unseen and drivers moved on. An SMS reaches any phone, even with no data and with the app closed.

## How it works
```
offer saved ──► database trigger ──► new row in "notifications" (PENDING)
                                            │
                                 Database Webhook (Supabase)
                                            ▼
                               "send-sms" Edge Function
                       claims the row ──► SMS service ──► marks SENT / FAILED
```
1. **The database decides when to text.** Triggers on `offers`, `jobs` and `requests` add a row to a private `notifications` table holding the phone number and the finished message. Because this happens in the database, it works no matter which screen (or API call) made the change.
2. **A Database Webhook** in Supabase calls our Edge Function for every new row.
3. **The Edge Function** ([supabase/functions/send-sms/](../supabase/functions/send-sms/)) checks a shared secret, "claims" the row by switching it from PENDING to SENDING so a repeated call can't send twice, sends the text, and records SENT or FAILED with the error.

Safety rules:
- The app **can't read or write** `notifications` at all (tested). Only the Edge Function, using the service key, can.
- The SMS service's API key lives only in Edge Function secrets, never in the browser.
- **One alert per thing:** each row has a `dedupe_key`. If a transporter withdraws and re-offers on the same load, the farmer isn't texted again, so nobody can spam a farmer (or our SMS bill).
- If sending fails, the offer or acceptance is still saved. Alerts are extra; the app works without them.
- Every alert fits in one SMS (160 characters) for normal-length names, so each costs one message. The app link is added only when it still fits.

## Files
| File | What it holds |
|------|---------------|
| [supabase/migrations/20261105000000_sms_alerts.sql](../supabase/migrations/20261105000000_sms_alerts.sql) | `notifications` table, the three triggers, message wording |
| [supabase/functions/send-sms/index.ts](../supabase/functions/send-sms/index.ts) | The Edge Function the webhook calls |
| [supabase/functions/send-sms/sms.js](../supabase/functions/send-sms/sms.js) | Phone number clean-up and the Arkesel, Hubtel and Twilio connectors |
| [supabase/tests/sms.test.mjs](../supabase/tests/sms.test.mjs) | Tests for the connectors (`yarn test:sms`), using a fake network |

## Setting it up
You can do steps 1 to 5 with no SMS account. Until step 6, the function only **logs** each message instead of sending it, which is free and safe for demos.

1. **Database.** Supabase → *SQL Editor* → paste [20261105000000_sms_alerts.sql](../supabase/migrations/20261105000000_sms_alerts.sql) → *Run*.
2. **Deploy the function.** Either:
   - **CLI:** `npx supabase functions deploy send-sms --no-verify-jwt --project-ref <your-project-ref>`
   - **Dashboard:** *Edge Functions* → *Deploy a new function* → *Via editor*, name it `send-sms`, add both `index.ts` and `sms.js`, deploy. Then in the function's *Details*, turn **Enforce JWT verification off**. (Our own secret header protects it instead.)
3. **Secrets.** *Edge Functions* → *Secrets*, add:
   - `WEBHOOK_SECRET`: a long random string (e.g. run `openssl rand -hex 24`)
   - `SMS_PROVIDER`: `log`
   - `APP_URL`: your live site, e.g. `https://farmhaul.vercel.app` (optional)
4. **Webhook.** *Database* → *Webhooks* → *Create a new hook*:
   - Table `notifications`, event **Insert**
   - Type **Supabase Edge Functions**, function `send-sms`, method POST
   - Add an HTTP header `x-webhook-secret` with the same value as `WEBHOOK_SECRET`
   **Or, instead of the webhook form,** paste this in the SQL Editor (put in your function's URL and your `WEBHOOK_SECRET`; don't commit the real secret):
   ```sql
   create extension if not exists pg_net with schema extensions;
   create or replace function public.call_send_sms()
   returns trigger language plpgsql security definer set search_path = public as $$
   begin
     perform net.http_post(
       url     := 'https://<project-ref>.supabase.co/functions/v1/<function-name>',
       body    := jsonb_build_object('type', 'INSERT', 'table', 'notifications',
                                     'schema', 'public', 'record', to_jsonb(new)),
       headers := jsonb_build_object('Content-Type', 'application/json',
                                     'x-webhook-secret', '<WEBHOOK_SECRET>'));
     return new;
   end; $$;
   revoke execute on function public.call_send_sms() from public, anon, authenticated;
   create trigger notifications_send_sms after insert on public.notifications
     for each row execute function public.call_send_sms();
   ```
5. **Check it.** Make an offer on the live site. In *Table Editor* → `notifications`, the new row should change to **LOGGED** within a few seconds, and the function's *Logs* show the message.
6. **Go live with real texts.** Open an account with an SMS service, register the sender name **FarmHaul** (in Ghana, sender IDs must be approved, which can take a day or two), and add credit. Then change `SMS_PROVIDER` and add that service's settings:

| `SMS_PROVIDER` | Other secrets needed |
|----------------|----------------------|
| `arkesel` | `ARKESEL_API_KEY`, `SMS_SENDER_ID` (= `FarmHaul`) |
| `hubtel` | `HUBTEL_CLIENT_ID`, `HUBTEL_CLIENT_SECRET`, `SMS_SENDER_ID` |
| `twilio` | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` |

   Test with your own phone number first: sign up a test farmer and transporter with numbers you can see.

### If texts don't arrive
| What `notifications` shows | Likely cause |
|----------------------------|--------------|
| Row stays **PENDING** | Webhook missing, or its secret doesn't match (the function's logs show `401`) |
| **FAILED** | The `error` column says why: missing setting, bad number, no credit, sender ID not approved |
| Stuck on **SENDING** | The function crashed mid-send; check its logs |
| **LOGGED** | `SMS_PROVIDER` is still `log` |

## Limits
- Phone numbers typed at sign-up aren't verified yet, so a typo means that person gets no texts. Phone-number sign-in (on the roadmap) fixes this.
- Only Ghana mobile numbers (024…, 055…, +233…) are texted; anything else is marked FAILED.
- Editing a price doesn't send a new text; the farmer sees the new price in the app.
- Each text costs a small fee from the SMS service.

## How to explain it
- "The database decides *when* to text, so no screen can forget to send one, and nobody can trigger texts from the browser."
- "Texts go through a small server function that holds the SMS key. The key never reaches anyone's phone."
- "Every alert is logged with its result, so if a farmer says 'I never got a text', we can look it up."
- "We built it to work with Ghanaian SMS services like Arkesel and Hubtel, and we can switch with one setting."

## Questions judges might ask
- **Why SMS and not WhatsApp?** SMS reaches every phone, including basic phones and phones with no data. Sending WhatsApp messages from an app needs Meta business approval and message templates; it's a later step.
- **What does it cost?** Roughly a few pesewas per text with local services. One offer means one text, and the dedupe rule stops repeats.
- **What if the SMS service is down?** The offer is still saved, and the alert is marked FAILED with the reason. Nothing in the app breaks.
- **Couldn't someone spam a farmer with offers?** Each transporter triggers at most one text per load, however many times they withdraw and re-offer.
