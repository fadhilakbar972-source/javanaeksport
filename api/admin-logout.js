module.exports = (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');
  res.setHeader('Set-Cookie', 'javana_admin_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  res.status(200).json({ ok: true });
};
