# Sign in and sign up

## Pages
| Address | What it is |
|---------|------------|
| `/signup` | Choose account type: farmer or transporter |
| `/signup/farmer` | Farmer registration: name, phone (+233), email, farm location, password |
| `/signup/transporter` | Transporter registration: the same, plus vehicle type, registration number, capacity and operating location |
| `/signin` | Sign in with email **or** phone number, "Remember me", forgot password |
| `/forgot-password` | Sends a reset link by email |
| `/reset-password` | Where the reset link lands; choose a new password |

The front page's "I'm a farmer" and "I'm a transporter" buttons go straight to the matching registration page. Old links like `/signup?role=farmer` still work.

## How it fits the existing accounts
- Accounts are still Supabase email + password accounts. The role (`farmer` or `transporter`), name, phone and area are saved by the same database trigger as before.
- "Farm location" and "Operating location" are the profile's `area`.
- Phone numbers are saved as `+233 24 123 4567`.
- **Transporter vehicle:** a vehicle can only be saved once the person is signed in. So sign-up keeps it on the account as `first_vehicle`, and the app turns it into a real vehicle the first time the transporter is signed in ([src/auth/firstVehicle.js](../src/auth/firstVehicle.js)). It then appears under *My Vehicles*.
- **Remember me** unticked: the session is kept only until the browser tab is closed.

## Setting it up
1. **Reset password link.** Supabase → *Authentication* → *URL Configuration* → *Redirect URLs*: add `https://<your-site>/reset-password` (and `http://localhost:5173/reset-password` for local testing). Without this, the email link opens the front page instead; the app still sends the person to the reset page.
2. **Sign in with phone number** (optional; email sign-in works without it):
   1. *SQL Editor* → paste [20261210000000_phone_sign_in.sql](../supabase/migrations/20261210000000_phone_sign_in.sql) → *Run*.
   2. Deploy the function:
      - **CLI:** `npx supabase functions deploy phone-sign-in --no-verify-jwt --project-ref <your-project-ref>`
      - **Dashboard:** *Edge Functions* → *Deploy a new function* → *Via editor*, name it `phone-sign-in`, paste [index.ts](../supabase/functions/phone-sign-in/index.ts), deploy, then turn **Enforce JWT verification off** (people aren't signed in yet when they call it).
   
   No secrets to add: it uses the `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` that every function already has. Until it is deployed, the sign-in page asks people to use their email instead.

## Things to know
- **Phone sign-in and Supabase's sign-in limits.** Supabase limits password sign-ins per IP address. Phone sign-ins all come from the function's address, so they share one limit. That is fine for the pilot; if many people sign in by phone at once, some may be asked to wait a few minutes.
- Two accounts can have the same phone number (e.g. someone who is both a farmer and a driver). Phone sign-in tries each; the password decides which account opens.
- Not included: "Continue with Google" and a Terms & Conditions checkbox (FarmHaul has no terms page yet).
