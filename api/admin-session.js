const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const COOKIE = 'javana_admin_session';

function send(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8').send(JSON.stringify(body));
}

module.exports = async (req, res) => {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return send(res, 500, { error: 'Server configuration missing.' });
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
  const token = req.body && req.body.access_token;
  if (typeof token !== 'string' || !token) return send(res, 401, { error: 'Missing access token.' });

  try {
    const u = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` }
    });
    if (!u.ok) return send(res, 401, { error: 'Invalid session.' });
    const user = await u.json();
    const p = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(user.id)}&limit=1`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` }
    });
    if (!p.ok) return send(res, 403, { error: 'Role check failed.' });
    const rows = await p.json();
    const role = rows && rows[0] && rows[0].role;
    if (!['ceo', 'cmo', 'secretary'].includes(role)) return send(res, 403, { error: 'Forbidden.' });
    res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600`);
    return send(res, 200, { ok: true, role });
  } catch (_) {
    return send(res, 500, { error: 'Session verification failed.' });
  }
};
