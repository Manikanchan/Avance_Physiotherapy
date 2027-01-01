# Avance Physiotherapy (AP)

Near-**zero cost** clinic website: booking, patient/staff/admin portals, WhatsApp + email, multi-doctor ready — no servers to manage.

**Lead doctor:** Dr Aarti Thakur (more doctors addable from Admin)

## Stack ($0 fixed monthly)

| Piece | Free tier |
|-------|-----------|
| App hosting | [Vercel Hobby](https://vercel.com) |
| Auth + DB + files | [Supabase Free](https://supabase.com) |
| Email | [Resend Free](https://resend.com) (3k/mo) |
| WhatsApp | `wa.me` links + staff one-click (no Twilio) |
| Reminder cron | GitHub Actions → `/api/reminders` |
| Payments (later) | Razorpay (no monthly fee) |

Demo mode runs **without** Supabase keys so you can design and click through today.

## Quick start

```bash
# Needs Node 20+
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Explore portals (demo)

- `/login` → Patient / Staff / Admin
- `/book` → appointment wizard
- `/staff/reminders` → one-click WhatsApp
- `/admin/doctors` → Dr Aarti + “add doctor” ready

## Connect free backends

1. Create a **Supabase** free project.
2. Run `supabase/migrations/001_initial.sql` (and optionally `002_auth_profile_trigger.sql`) in the SQL editor.
3. Copy `.env.example` → `.env.local` and paste:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **Secret** key → `SUPABASE_SERVICE_ROLE_KEY`
   - Resend key → `RESEND_API_KEY`
4. Restart `npm run dev`.
5. Sign up at `/login` (new users are `patient`). Promote roles in Supabase → **Table Editor → profiles**.
6. Auth tip: Authentication → Providers → Email → disable “Confirm email” while testing.
7. Deploy to **Vercel** with the same env vars.
8. Optional: GitHub Actions `APP_URL` + `CRON_SECRET` for `/api/reminders`.

Update clinic WhatsApp/email/address via `NEXT_PUBLIC_CLINIC_*` env vars.

## Roadmap in this repo

| Phase | Status in UI |
|-------|----------------|
| 0–1 Marketing, booking, portals, records shell | **Live (demo data)** |
| 1.5 Exercises + email reminders | **Live** — `/doctor/exercises`, `/staff/exercises`, `/api/book`, `/api/reminders` |
| 2 Intake/consent, plans, progress photos | **Live** — patient forms/plan/photos; doctor/staff review |
| 2.5 Waitlist + cancel→offer | **Live** — staff cancel feeds WhatsApp waitlist offers |
| 3 Packages, Razorpay, analytics | **Live** — catalog, pay-at-clinic, Razorpay order API, analytics |

### Try paths

- `/staff` — Confirm / Cancel → waitlist WhatsApp offer  
- `/patient/waitlist` — join queue  
- `/admin/packages` — catalog + assign; `/patient/packages` to buy/view  
- `/admin/analytics` — bookings, revenue, popular services  
- `POST /api/payments/create-order` — Razorpay when keys set (else skipped)  
- `/patient/forms`, `/doctor/plans`, `/patient/photos` — Phase 2 care tools |

## Brand

- Short mark: **AP** with exercise-pattern motif  
- Theme: Rebecca purple `#663399` on plum / lilac / mist  
- Favicon: `public/favicon.svg`

## Scripts

- `npm run dev` — local development  
- `npm run build` — production build  
- `npm run start` — serve build  

## Licence

Private clinic project — all rights reserved.
# Avance_Physiotherapy
