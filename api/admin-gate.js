const fs = require('fs');
const path = require('path');
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const COOKIE = 'javana_admin_session';

function deny(res) {
  res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8').send('<!doctype html><title>404</title><h1>Not Found</h1>');
}
module.exports = async (req, res) => {
  const cookies = (req.headers.cookie || '').split(';').map(s => s.trim());
  const item = cookies.find(s => s.startsWith(`${COOKIE}=`));
  const token = item ? item.slice(COOKIE.length + 1) : '';
  if (!token || !SUPABASE_URL || !SUPABASE_ANON_KEY) return deny(res);
  try {
    const u = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } });
    if (!u.ok) return deny(res);
    const user = await u.json();
    const p = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(user.id)}&limit=1`, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } });
    if (!p.ok) return deny(res);
    const rows = await p.json();
    const role = rows && rows[0] && rows[0].role;
    if (!['ceo', 'cmo', 'secretary'].includes(role)) return deny(res);
    const html = fs.readFileSync(path.join(process.cwd(), 'admin', 'index.html'));
    res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').setHeader('Cache-Control', 'no-store').send(html);
  } catch (_) { return deny(res); }
};
