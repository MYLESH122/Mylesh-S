const { createClient } = require('@supabase/supabase-js');
const ws = require('ws');

/**
 * Returns the configured Supabase project URL.
 */
function getSupabaseUrl() {
  return String(process.env.SUPABASE_URL || '').trim();
}

/**
 * Returns the configured Supabase publishable / anon API key.
 */
function getSupabaseKey() {
  return String(
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || ''
  ).trim();
}

/**
 * Returns the authorized admin email address.
 */
function getAdminEmail() {
  return String(process.env.ADMIN_EMAIL || 'senthilkumarmylesh285@gmail.com').trim();
}

/**
 * Checks whether Supabase connection environment variables are configured.
 */
function isSupabaseConfigured() {
  const url = getSupabaseUrl();
  const key = getSupabaseKey();
  return Boolean(
    url &&
      key &&
      url.startsWith('https://') &&
      !url.includes('<project-ref>') &&
      !key.includes('<publishable-key>')
  );
}

/**
 * Creates a stateless Supabase client, optionally scoped with a user's Bearer JWT
 * so Postgres Row Level Security policies evaluate under that authenticated user.
 */
function createSupabaseClient(accessToken) {
  if (!isSupabaseConfigured()) {
    const err = new Error(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.'
    );
    err.statusCode = 503;
    throw err;
  }

  const options = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    realtime: {
      transport: ws,
    },
  };

  if (accessToken) {
    options.global = {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    };
  }

  return createClient(getSupabaseUrl(), getSupabaseKey(), options);
}

module.exports = {
  getSupabaseUrl,
  getSupabaseKey,
  getAdminEmail,
  isSupabaseConfigured,
  createSupabaseClient,
};
