# Cohort Library

Study library for the cohort. **Admin uploads manually** at `/#admin`:
**Which** (type) → **Where** (cohort + sprint/week/topic) → **What**
(title, link, notes). It appears in the library instantly.
No Discord bot needed.

## Setup (Supabase = storage for uploads)
1. supabase.com → create project → SQL Editor → paste `supabase/schema.sql` → Run.
2. Settings → API → copy Project URL + `service_role` key.
3. Vercel → import repo, Root Directory = `cohort-library`, add env vars
   from `.env.example`, Deploy.

No Supabase yet? Site still shows the built-in list in `src/data.js`;
admin uploads just can't persist for students until step 1–3 are done.

Local dev with admin API: `npx vercel dev` (plain `npm run dev` is frontend-only).

## Discord sign-in (roles → courses)
1. discord.com/developers/applications → New Application → **OAuth2**:
   - Client ID + Client Secret → Vercel env (`DISCORD_CLIENT_ID/SECRET`).
   - Redirects → add `https://cohort-library.vercel.app/api/auth/discord/callback`.
2. **Bot** tab → Reset Token → `DISCORD_BOT_TOKEN`; invite bot to your server
   (View Channel + Read Message History). Copy server ID (Developer Mode →
   right-click server) → `DISCORD_GUILD_ID`.
3. Set `AUTH_SECRET` (long random) + `SITE_URL` in Vercel, redeploy.
Students sign in with Discord; their server roles + mapped courses
(Data/UI-UX/RustBridge by role name, or `DISCORD_ROLE_COURSE_MAP` JSON)
show on Home and mark their class cards “Your course”.
Sessions are signed httpOnly cookies (`api/auth/*`) — no tokens in browser JS.

## Studying
Bookmark + mark-done on any card (saved in browser), reading progress,
focus mode, share link, download note as .md, export library JSON.
