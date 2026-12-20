function adminAuth(req, res, next) {
  const expected = process.env.ADMIN_TOKEN || 'obverse-admin-2026';
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const headerToken = (req.headers['x-admin-token'] || '').toString().trim();
  const token = bearerToken || headerToken;

  if (!token || token !== expected) {
    return res.status(401).json({ error: 'Unauthorized: valid admin token required' });
  }
  return next();
}

module.exports = { adminAuth };
