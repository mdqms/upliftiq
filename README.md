# Upliftiq Monorepo – MVP Setup Guide

## 1. Prerequisites

- GitHub account
- Supabase (free tier)
- Google Play Console (for in-app subscriptions)
- Firebase (for Cloud Messaging)
- Vercel (for admin dashboard)
- Android Studio (for app build)

## 2. Repository Setup

1. **Clone this repo:**
   ```
   git clone https://github.com/mdqms/upliftiq.git
   cd upliftiq
   ```

2. **Install pnpm:**
   ```
   npm install -g pnpm
   pnpm install
   ```

3. **Copy env file and fill secrets:**
   ```
   cp .env.example .env
   # Edit with your Supabase, FCM, Play, etc. keys
   ```

## 3. Supabase

- Go to Supabase dashboard, use SQL Editor
- Paste and run `infra/schema.sql`
- Create admin user in Auth, then update their role in SQL

## 4. Firebase FCM

- Create Firebase project
- Add Android app, download `google-services.json` into `/apps/android/app`
- Get Server Key from Cloud Messaging settings (add to `.env`)

## 5. Google Play Billing

- Setup Play Console, add app, add in-app product: `Upliftiq.premium`
- Enable 30-day free trial
- Generate Service Account for API, base64 encode JSON, set in `.env`

## 6. Edge Functions

- In Supabase dashboard, Functions tab: create new functions
- Paste code from `/apps/functions/*`
- Set env vars in Supabase dashboard

## 7. Admin Dashboard

- Deploy `/apps/admin` to Vercel (connect GitHub)
- Set env vars in Vercel dashboard

## 8. Android App

- Open `/apps/android` in Android Studio
- Add your `google-services.json`
- Build and run on device

## 9. Scheduling

- If Supabase scheduled functions: configure to run `sendDailyQuotes` every 15 min, `refreshSubscriptions` daily
- Or use GitHub Actions cron (see `infra/.github/workflows/cron.yml`)

## 10. Go Live!

- Test registration, FCM, quote delivery, Play Billing, admin dashboard
- Invite users!

---

**Support:**  
- For issues, open a GitHub Issue in this repo.
- For Play Billing API, see Google docs.