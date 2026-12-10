# Deployment

Use Node.js 24, Next.js framework detection, npm ci and npm run build. Demo mode requires no secrets. Set NEXT_PUBLIC_SITE_URL to the verified canonical production origin.

Verify GitHub CLI account identity and repository ownership before publishing. Inspect files, secrets and images, then create or push to the requested public target. Verify Vercel CLI identity and project before running vercel deploy --prod. Test the returned production URL via HTTP and Playwright.

A future connected mode requires DATABASE_URL, AUTH_SECRET, server-side LLM_API_KEY, provider OAuth credentials, and a durable job store such as REDIS_URL. These settings are reserved and do not activate connected functionality in this release. Host optional Python services independently from Vercel.
