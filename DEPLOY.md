# Deploy Avance to Vercel

Service mode (`home` | `clinic` | `both`) drives book CTA + notice copy.
Default in code is **both**. Override with `NEXT_PUBLIC_SERVICE_MODE`.

## 1. Environment variables (Production + Preview)

| Name | Notes |
|------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret — server only |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL, e.g. `https://your-app.vercel.app` |
| `RESEND_API_KEY` | From Resend |
| `RESEND_FROM_EMAIL` | Verified domain sender, or `Avance Physiotherapy <onboarding@resend.dev>` |
| `NEXT_PUBLIC_CLINIC_EMAIL` | Clinic inbox for booking alerts |
| `NEXT_PUBLIC_CLINIC_WHATSAPP` | Digits only, e.g. `919971337916` |
| `NEXT_PUBLIC_CLINIC_PHONE_DISPLAY` | Display format |
| `NEXT_PUBLIC_CLINIC_ADDRESS` | `BTM 4th Stage, Royal Shelters, Stage 4, Bommanahalli` |
| `NEXT_PUBLIC_CLINIC_CITY` | `Bengaluru, Karnataka 560114` |
| `CRON_SECRET` | Long random string (**required** in production for `/api/reminders`) |
| `NEXT_PUBLIC_ENABLE_DEMO_PORTALS` | Must be `false` |
| `NEXT_PUBLIC_SERVICE_MODE` | `both` (or `home` / `clinic`) |
| `GOOGLE_PLACES_API_KEY` | Places API (New) — live rating on site |

Optional: `NEXT_PUBLIC_CLINIC_NOTICE`, `NEXT_PUBLIC_GOOGLE_PLACE_ID`, Razorpay keys.

Then **Redeploy**.

## 2. Supabase Auth URLs

Authentication → URL Configuration:

- **Site URL:** your production URL
- **Redirect URLs** (required for password reset):
  - `http://localhost:3000/**`
  - `http://localhost:3000/auth/callback`
  - `https://YOUR_DOMAIN/**`
  - `https://YOUR_DOMAIN/auth/callback`
- Password reset emails are sent via **Resend** (not Supabase’s built-in mailer).
  With `onboarding@resend.dev`, mail only arrives at your Resend account email.
  Verify a domain in Resend for real patient inboxes.

Apply SQL migrations in `supabase/migrations/` (001–005). Set at least one
`profiles.role` to `staff` / `admin` / `doctor` for portal access.
Migration `004` enables doctor/staff patient reviews (`visit_notes`).
Migration `005` creates the public `doctor-photos` storage bucket (also
auto-created on first admin upload if missing).

## 3. Resend

`onboarding@resend.dev` can only email your Resend account address. For real
patient email, verify a domain and set `RESEND_FROM_EMAIL` to that domain.
Bookings still save without email — patients are told you’ll confirm on WhatsApp.

## 4. Smoke test

- `/` — hero, reviews strip, footer
- `/book` — create appointment → row in Supabase `appointments`
- `/login` — no demo portal shortcuts
- `/staff` — confirm booking (after staff login)
- `/api/health` — `checks.supabase: true`
- Write-a-review link opens Google

## 5. CLI

```bash
npx vercel login
npx vercel env pull
npx vercel --prod
```
