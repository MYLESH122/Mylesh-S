const jwt = require('jsonwebtoken');

/**
 * Verifies the Authorization: Bearer <token> header for protected admin routes.
 */
function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized: Missing or invalid Authorization header.',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      error: 'Unauthorized: Bearer token is empty.',
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      error: 'Server configuration error: JWT_SECRET is not set.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    return next();
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Unauthorized: Token has expired. Please log in again.'
        : 'Unauthorized: Invalid token.';
    return res.status(401).json({ error: message });
  }
}

module.exports = authenticateAdmin;
