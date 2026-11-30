# JAVANA EXPORT Admin protection - integration starter

This bundle is a starter for gating `/admin` and `/admin/index.html` with Vercel Middleware and a Supabase session token stored in an HttpOnly cookie. It is NOT ready to deploy until the existing admin HTML is wired to `/api/admin-session` as described below and the route behavior is tested.

## Files
- `middleware.js`: Vercel Edge middleware that validates the token with Supabase Auth and checks `profiles.role`.
- `api/admin-session.js`: Node endpoint validates the access token/role and sets an HttpOnly cookie; also clears cookie on logout.
- `404.html`: generic not-found page.

## Vercel Environment Variables
Set these in Vercel Project Settings > Environment Variables for Production, Preview and Development as appropriate:
- `SUPABASE_URL` = Supabase project URL
- `SUPABASE_ANON_KEY` = publishable/anon key (NOT service-role)
- `PUBLIC_SITE_ORIGIN` = exact deployed website origin, e.g. `https://javana-export.vercel.app` (optional origin check)

## Important wiring required in admin HTML
1. After successful `signInWithPassword`, POST `{ action: 'login', access_token: data.session.access_token }` to `/api/admin-session` with JSON content-type. Only proceed to dashboard if this endpoint returns `ok:true`; otherwise sign out and show an error.
2. On `TOKEN_REFRESHED` events, call the same endpoint with the refreshed `session.access_token` so the cookie is renewed.
3. On initial `getSession()` with an existing session, synchronize its access token through `/api/admin-session` before displaying the app.
4. On logout, call `/api/admin-session` with `{action:'logout'}` and then Supabase `signOut()`.
5. Ensure `admin/index.html` is not exposed by alternate static paths, and test `/admin`, `/admin/`, and `/admin/index.html` directly. Middleware matcher here only covers these paths; expand to all admin assets/routes if the project adds them.

## Public nav
The public-site role check is already present in the supplied HTML. Keep its button hidden by default. The button visibility is UX only; middleware remains the route gate.

## Deployment warning
Do not deploy this starter alone. Wire the admin HTML login/session events first, then configure middleware and test with authorized roles and non-admin accounts. Vercel's Middleware file convention and framework behavior should be checked against the project's current deployment configuration before commit.
