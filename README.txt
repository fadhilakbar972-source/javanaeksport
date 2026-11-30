JAVANA EXPORT ADMIN GATE — STARTER FILES

These are starter files and are NOT yet deployed or verified.

Files:
- api/admin-session.js: verifies Supabase access token and role; sets HttpOnly cookie
- api/admin-gate.js: checks cookie, verifies user and role, then reads admin/index.html
- api/admin-logout.js: clears gate cookie
- admin-login.html: login page and cookie bootstrap
- vercel.json: rewrites admin routes and includes admin HTML in gate function
- package.json: minimal project metadata

Before deployment:
1. Set Vercel project environment variables SUPABASE_URL and SUPABASE_ANON_KEY (publishable key).
2. Validate the profiles table query, role names and RLS behavior.
3. IMPORTANT: the admin static asset and rewrites must be tested for alternate URL/path bypasses and deployment behavior. If Vercel still serves the original static file directly, this design is not secure until that is prevented.
4. Verify login/logout, refresh, role checks and all existing dashboard functions in a preview deployment.
5. The existing admin HTML login overlay may still run; integration may require adapting it after tests.

Do not add any service_role key to this project or browser files.
