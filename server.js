require('dotenv').config();

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const {
  createSupabaseClient,
  getAdminEmail,
  isSupabaseConfigured,
} = require('./lib/supabase');
const {
  isValidUuid,
  normalizeText,
  normalizeStringArray,
  buildProjectRow,
  buildCertificateRow,
  buildAchievementRow,
  buildMessageRow,
  mapProject,
  mapCertificate,
  mapAchievement,
  mapMessage,
  mapProfile,
} = require('./models/PortfolioData');
const authenticateAdmin = require('./middleware/auth');
const { seedDatabase } = require('./seedData');

const app = express();
const PORT = process.env.PORT || 5050;

// CORS configuration: supports comma-separated origins in CORS_ORIGIN or '*' by default
const allowedOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '5mb' }));

/**
 * Middleware to guarantee Supabase is configured before DB operations.
 */
function ensureDB(req, res, next) {
  if (!isSupabaseConfigured()) {
    const err = new Error(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.'
    );
    err.statusCode = 503;
    return next(err);
  }
  return next();
}

/**
 * Constant-time string comparison using SHA-256 digests so lengths never leak.
 */
function safeEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Async route wrapper to forward rejected promises to Express error middleware.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

function assertSupabaseOk(result) {
  if (result.error) {
    const err = new Error(result.error.message || 'Supabase query failed.');
    err.code = result.error.code;
    err.statusCode = result.status && result.status >= 400 ? result.status : 500;
    throw err;
  }
  return result.data;
}

/**
 * Shared handler factory for creating resources in Supabase.
 */
function createResourceHandler(table, buildRow, mapRow) {
  return asyncHandler(async (req, res) => {
    const payload = buildRow(req.body || {});
    const created = assertSupabaseOk(
      await req.supabase.from(table).insert(payload).select().single()
    );
    return res.status(201).json(mapRow(created));
  });
}

/**
 * Shared handler factory for updating resources by UUID in Supabase.
 */
function updateResourceHandler(table, resourceName, buildRow, mapRow) {
  return asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidUuid(id)) {
      return res.status(400).json({ error: `Invalid ${resourceName} ID.` });
    }

    const payload = buildRow(req.body || {});
    const updated = assertSupabaseOk(
      await req.supabase.from(table).update(payload).eq('id', id).select()
    );

    if (!updated || updated.length === 0) {
      return res.status(404).json({ error: `${resourceName} not found.` });
    }

    return res.status(200).json(mapRow(updated[0]));
  });
}

/**
 * Shared handler factory for deleting a resource by UUID in Supabase.
 */
function deleteResourceHandler(table, resourceName) {
  return asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidUuid(id)) {
      return res.status(400).json({ error: `Invalid ${resourceName} ID.` });
    }

    const deleted = assertSupabaseOk(
      await req.supabase.from(table).delete().eq('id', id).select('id')
    );

    if (!deleted || deleted.length === 0) {
      return res.status(404).json({ error: `${resourceName} not found.` });
    }

    return res.status(200).json({
      message: `${resourceName} deleted successfully.`,
      id: deleted[0].id,
    });
  });
}

// Health check
app.get(
  ['/api', '/api/health'],
  asyncHandler(async (req, res) => {
    const dbConfigured = isSupabaseConfigured();
    let dbConnected = false;

    if (dbConfigured) {
      try {
        const supabase = createSupabaseClient();
        const { error } = await supabase.from('profile').select('id').limit(1);
        dbConnected = !error;
      } catch (err) {
        dbConnected = false;
      }
    }

    res.status(200).json({
      status: 'ok',
      service: 'MYLESH S Portfolio API',
      database: 'supabase',
      dbConfigured,
      dbConnected,
      timestamp: new Date().toISOString(),
    });
  })
);

// Serve the portfolio HTML page at root when present (cached for serverless speed)
let cachedHtml = null;
app.get('/', (req, res) => {
  if (!cachedHtml) {
    const candidates = [
      path.join(__dirname, 'index.html'),
      path.join(__dirname, 'Mylesh S. – AI & Data Science Student.html'),
    ];
    for (const filePath of candidates) {
      if (fs.existsSync(filePath)) {
        cachedHtml = fs.readFileSync(filePath, 'utf8');
        break;
      }
    }
  }
  if (cachedHtml) {
    return res.status(200).type('text/html; charset=utf-8').send(cachedHtml);
  }
  return res.status(200).json({
    status: 'ok',
    service: 'MYLESH S Portfolio API',
  });
});

/**
 * Sends an email notification via Nodemailer when SMTP credentials are configured.
 * Returns true if email was sent, false if SMTP is not configured or failed.
 */
async function sendEmailNotification({ name, email, subject, message }) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const recipient = process.env.NOTIFY_EMAIL || getAdminEmail() || user;

  if (!user || !pass || !recipient || pass.includes('your_16_char')) {
    return false;
  }

  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const mailSubject = subject
      ? `[Portfolio Contact] ${subject}`
      : `[Portfolio Contact] New message from ${name}`;

    await transporter.sendMail({
      from: `"MYLESH S Portfolio" <${user}>`,
      to: recipient,
      replyTo: email,
      subject: mailSubject,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || '(No subject)'}\n\nMessage:\n${message}`,
    });

    return true;
  } catch (err) {
    console.warn('Email notification failed (message still saved to Supabase):', err.message);
    return false;
  }
}

/**
 * POST /api/admin/login
 * Authenticates admin credentials against Supabase Auth and returns the JWT access token.
 */
app.post(
  '/api/admin/login',
  ensureDB,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const expectedEmail = getAdminEmail().toLowerCase();

    if (!safeEqual(normalizedEmail, expectedEmail)) {
      return res.status(401).json({
        error: 'Invalid email or password.',
      });
    }

    const supabase = createSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: String(password),
    });

    if (error || !data || !data.session || !data.session.access_token) {
      return res.status(401).json({
        error: 'Invalid email or password.',
      });
    }

    return res.status(200).json({
      token: data.session.access_token,
      expiresIn: data.session.expires_in || 3600,
    });
  })
);

// ==========================================
// Public Routes
// ==========================================

/**
 * GET /api/portfolio
 * Returns projects (newest first), certificates, achievements, and profile from Supabase.
 */
app.get(
  '/api/portfolio',
  ensureDB,
  asyncHandler(async (req, res) => {
    const supabase = createSupabaseClient();

    const [projRes, certRes, achRes, profRes] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('certificates').select('*').order('created_at', { ascending: false }),
      supabase.from('achievements').select('*').order('created_at', { ascending: false }),
      supabase.from('profile').select('*').eq('id', 1).maybeSingle(),
    ]);

    const projects = assertSupabaseOk(projRes).map(mapProject);
    const certificates = assertSupabaseOk(certRes).map(mapCertificate);
    const achievements = assertSupabaseOk(achRes).map(mapAchievement);
    const profile = mapProfile(assertSupabaseOk(profRes));

    return res.status(200).json({
      projects,
      certificates,
      achievements,
      profile,
    });
  })
);

/**
 * POST /api/contact
 * Saves a visitor contact form submission to Supabase (if configured) and emails the owner (if SMTP is configured).
 */
app.post(
  '/api/contact',
  asyncHandler(async (req, res) => {
    const payload = buildMessageRow(req.body || {});
    let savedToDb = false;

    if (isSupabaseConfigured()) {
      try {
        const supabase = createSupabaseClient();
        // Do not chain .select() here because anon role only has INSERT privilege on messages
        const { error } = await supabase.from('messages').insert(payload);
        if (error) {
          throw error;
        }
        savedToDb = true;
      } catch (dbErr) {
        console.warn('Contact DB save failed:', dbErr.message);
      }
    }

    const emailSent = await sendEmailNotification(payload);

    if (!savedToDb && !emailSent) {
      return res.status(503).json({
        error: 'Neither Supabase nor SMTP email is configured on the backend yet.',
      });
    }

    let statusText = 'Message processed successfully.';
    if (savedToDb && emailSent) {
      statusText = 'Message saved to database and emailed successfully.';
    } else if (savedToDb) {
      statusText = 'Message saved to database successfully.';
    } else if (emailSent) {
      statusText = 'Message emailed successfully.';
    }

    return res.status(201).json({
      message: statusText,
      savedToDb,
      emailSent,
      data: { ...payload, createdAt: new Date().toISOString() },
    });
  })
);

// ==========================================
// Protected Admin Routes
// ==========================================

app.post(
  '/api/admin/seed',
  authenticateAdmin,
  ensureDB,
  asyncHandler(async (req, res) => {
    const inserted = await seedDatabase(req.supabase);
    return res.status(200).json({
      message: 'Initial portfolio data synced to Supabase.',
      inserted,
    });
  })
);

app.post(
  '/api/projects',
  authenticateAdmin,
  ensureDB,
  createResourceHandler('projects', buildProjectRow, mapProject)
);

app.put(
  '/api/projects/:id',
  authenticateAdmin,
  ensureDB,
  updateResourceHandler('projects', 'Project', buildProjectRow, mapProject)
);

app.delete(
  '/api/projects/:id',
  authenticateAdmin,
  ensureDB,
  deleteResourceHandler('projects', 'Project')
);

app.post(
  '/api/certificates',
  authenticateAdmin,
  ensureDB,
  createResourceHandler('certificates', buildCertificateRow, mapCertificate)
);

app.put(
  '/api/certificates/:id',
  authenticateAdmin,
  ensureDB,
  updateResourceHandler('certificates', 'Certificate', buildCertificateRow, mapCertificate)
);

app.delete(
  '/api/certificates/:id',
  authenticateAdmin,
  ensureDB,
  deleteResourceHandler('certificates', 'Certificate')
);

app.post(
  '/api/achievements',
  authenticateAdmin,
  ensureDB,
  createResourceHandler('achievements', buildAchievementRow, mapAchievement)
);

app.put(
  '/api/achievements/:id',
  authenticateAdmin,
  ensureDB,
  updateResourceHandler('achievements', 'Achievement', buildAchievementRow, mapAchievement)
);

app.delete(
  '/api/achievements/:id',
  authenticateAdmin,
  ensureDB,
  deleteResourceHandler('achievements', 'Achievement')
);

/**
 * POST / PUT /api/profile
 * Creates or updates the singleton Profile row and siteConfig in Supabase.
 */
const upsertProfileHandler = asyncHandler(async (req, res) => {
  const {
    resumePdfUrl,
    careerObjective,
    skills,
    quote,
    quoteAuthor,
    siteConfig,
  } = req.body || {};
  const updates = {};

  if (resumePdfUrl !== undefined) {
    updates.resume_pdf_url = normalizeText(resumePdfUrl);
  }
  if (careerObjective !== undefined) {
    updates.career_objective = normalizeText(careerObjective);
  }
  if (quote !== undefined) {
    updates.quote = normalizeText(quote);
  }
  if (quoteAuthor !== undefined) {
    updates.quote_author = normalizeText(quoteAuthor);
  }
  if (skills !== undefined) {
    if (!Array.isArray(skills)) {
      return res.status(400).json({
        error: 'skills must be an array of strings.',
      });
    }
    updates.skills = normalizeStringArray(skills);
  }
  if (siteConfig !== undefined) {
    if (!siteConfig || typeof siteConfig !== 'object' || Array.isArray(siteConfig)) {
      return res.status(400).json({
        error: 'siteConfig must be a JSON object.',
      });
    }
    const existingRes = await req.supabase
      .from('profile')
      .select('site_config')
      .eq('id', 1)
      .maybeSingle();
    const existingConfig =
      existingRes.data &&
      existingRes.data.site_config &&
      typeof existingRes.data.site_config === 'object'
        ? existingRes.data.site_config
        : {};
    updates.site_config = { ...existingConfig, ...siteConfig };
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      error:
        'Provide at least one of resumePdfUrl, careerObjective, skills, quote, quoteAuthor, or siteConfig.',
    });
  }

  updates.id = 1;
  updates.updated_at = new Date().toISOString();

  const saved = assertSupabaseOk(
    await req.supabase
      .from('profile')
      .upsert(updates, { onConflict: 'id' })
      .select()
      .single()
  );

  return res.status(200).json(mapProfile(saved));
});

app.post('/api/profile', authenticateAdmin, ensureDB, upsertProfileHandler);
app.put('/api/profile', authenticateAdmin, ensureDB, upsertProfileHandler);

/**
 * GET /api/messages
 * Returns all contact form messages sorted newest first.
 */
app.get(
  '/api/messages',
  authenticateAdmin,
  ensureDB,
  asyncHandler(async (req, res) => {
    const rows = assertSupabaseOk(
      await req.supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false })
    );
    return res.status(200).json(rows.map(mapMessage));
  })
);

app.delete(
  '/api/messages/:id',
  authenticateAdmin,
  ensureDB,
  deleteResourceHandler('messages', 'Message')
);

// 404 handler for unknown API endpoints
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }

  if (err.code === '23514' || err.code === '22P02' || err.code === '23502') {
    return res.status(400).json({ error: err.message || 'Validation failed.' });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({
    error: 'Internal server error.',
  });
});

// Start HTTP server when executed directly (`node server.js`)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(
      `Supabase configured: ${isSupabaseConfigured() ? 'yes' : 'no (set SUPABASE_URL & SUPABASE_PUBLISHABLE_KEY)'}`
    );
  });
}

module.exports = app;
