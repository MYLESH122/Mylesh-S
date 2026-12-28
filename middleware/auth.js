const {
  createSupabaseClient,
  getAdminEmail,
  isSupabaseConfigured,
} = require('../lib/supabase');

/**
 * Verifies the Authorization: Bearer <token> header against Supabase Auth
 * and attaches an RLS-authenticated Supabase client to req.supabase.
 */
async function authenticateAdmin(req, res, next) {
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

  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      error:
        'Supabase is not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.',
    });
  }

  try {
    const supabase = createSupabaseClient();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data || !data.user || !data.user.email) {
      return res.status(401).json({
        error: 'Unauthorized: Invalid or expired token. Please log in again.',
      });
    }

    const expectedEmail = getAdminEmail().toLowerCase();
    if (data.user.email.trim().toLowerCase() !== expectedEmail) {
      return res.status(403).json({
        error: 'Forbidden: Account is not authorized as admin.',
      });
    }

    req.admin = data.user;
    req.supabase = createSupabaseClient(token);
    return next();
  } catch (err) {
    return res.status(401).json({
      error: 'Unauthorized: Invalid token.',
    });
  }
}

module.exports = authenticateAdmin;
