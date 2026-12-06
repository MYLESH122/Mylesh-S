require('dotenv').config();

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

const {
  Project,
  Certificate,
  Achievement,
  Message,
  Profile,
} = require('./models/PortfolioData');
const authenticateAdmin = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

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
app.use(express.json({ limit: '1mb' }));

/**
 * Cached MongoDB connection for both persistent servers (Render)
 * and serverless environments (Vercel).
 */
let cachedConnectionPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  if (!cachedConnectionPromise) {
    cachedConnectionPromise = mongoose
      .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((err) => {
        cachedConnectionPromise = null;
        throw err;
      });
  }

  return cachedConnectionPromise;
}

/**
 * Middleware to guarantee an active MongoDB connection before DB operations.
 */
async function ensureDB(req, res, next) {
  try {
    await connectDB();
    return next();
  } catch (err) {
    return next(err);
  }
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

/**
 * Shared handler factory for creating resources.
 */
function createResourceHandler(Model, pickFields) {
  return asyncHandler(async (req, res) => {
    const payload = pickFields(req.body || {});
    const created = await Model.create(payload);
    return res.status(201).json(created);
  });
}

/**
 * Shared handler factory for deleting a resource by MongoDB ObjectId.
 */
function deleteResourceHandler(Model, resourceName) {
  return asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: `Invalid ${resourceName} ID.` });
    }

    const deleted = await Model.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: `${resourceName} not found.` });
    }

    return res.status(200).json({
      message: `${resourceName} deleted successfully.`,
      id: deleted._id,
    });
  });
}

// Health check
app.get(['/api', '/api/health'], (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'MYLESH S Portfolio API',
    timestamp: new Date().toISOString(),
  });
});

// Serve the portfolio HTML page at root when present (cached for serverless speed)
let cachedHtml = null;
app.get('/', (req, res) => {
  if (!cachedHtml) {
    const htmlPath = path.join(__dirname, 'Mylesh S. – AI & Data Science Student.html');
    if (fs.existsSync(htmlPath)) {
      cachedHtml = fs.readFileSync(htmlPath, 'utf8');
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
  const recipient = process.env.NOTIFY_EMAIL || process.env.ADMIN_EMAIL || user;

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
    console.warn('Email notification failed (message still saved to MongoDB):', err.message);
    return false;
  }
}

/**
 * POST /api/admin/login
 * Verifies ADMIN_EMAIL and ADMIN_PASSWORD from .env and returns a 24h JWT.
 */
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email and password are required.',
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;

  if (!adminEmail || !adminPassword || !jwtSecret) {
    return res.status(500).json({
      error: 'Server authentication environment variables are not configured.',
    });
  }

  const emailMatches = safeEqual(
    String(email).trim().toLowerCase(),
    String(adminEmail).trim().toLowerCase()
  );
  const passwordMatches = safeEqual(String(password), String(adminPassword));

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({
      error: 'Invalid email or password.',
    });
  }

  const token = jwt.sign(
    { role: 'admin', email: adminEmail },
    jwtSecret,
    { expiresIn: '24h' }
  );

  return res.status(200).json({
    token,
    expiresIn: '24h',
  });
});

// ==========================================
// Public Routes
// ==========================================

/**
 * GET /api/portfolio
 * Returns projects (newest first), certificates, achievements, and profile.
 */
app.get(
  '/api/portfolio',
  ensureDB,
  asyncHandler(async (req, res) => {
    const [projects, certificates, achievements, profile] = await Promise.all([
      Project.find().sort({ createdAt: -1 }).lean(),
      Certificate.find().sort({ _id: -1 }).lean(),
      Achievement.find().sort({ _id: -1 }).lean(),
      Profile.findOne().lean(),
    ]);

    return res.status(200).json({
      projects,
      certificates,
      achievements,
      profile: profile || {
        resumePdfUrl: '',
        careerObjective: '',
        skills: [],
      },
    });
  })
);

/**
 * POST /api/contact
 * Saves a visitor contact form submission to MongoDB and emails the owner if SMTP is configured.
 */
app.post(
  '/api/contact',
  ensureDB,
  asyncHandler(async (req, res) => {
    const { name, email, subject, message } = req.body || {};
    const savedMessage = await Message.create({ name, email, subject, message });
    const emailSent = await sendEmailNotification({
      name: savedMessage.name,
      email: savedMessage.email,
      subject: savedMessage.subject,
      message: savedMessage.message,
    });

    return res.status(201).json({
      message: emailSent
        ? 'Message received and emailed successfully.'
        : 'Message saved to database successfully.',
      emailSent,
      data: savedMessage,
    });
  })
);

// ==========================================
// Protected Admin Routes
// ==========================================

app.post(
  '/api/projects',
  authenticateAdmin,
  ensureDB,
  createResourceHandler(Project, (body) => ({
    title: body.title,
    description: body.description,
    techStack: body.techStack,
    githubLink: body.githubLink,
    liveLink: body.liveLink,
    category: body.category,
  }))
);

app.delete(
  '/api/projects/:id',
  authenticateAdmin,
  ensureDB,
  deleteResourceHandler(Project, 'Project')
);

app.post(
  '/api/certificates',
  authenticateAdmin,
  ensureDB,
  createResourceHandler(Certificate, (body) => ({
    title: body.title,
    issuer: body.issuer,
    date: body.date,
    type: body.type,
    certificateLink: body.certificateLink,
  }))
);

app.delete(
  '/api/certificates/:id',
  authenticateAdmin,
  ensureDB,
  deleteResourceHandler(Certificate, 'Certificate')
);

app.post(
  '/api/achievements',
  authenticateAdmin,
  ensureDB,
  createResourceHandler(Achievement, (body) => ({
    title: body.title,
    eventType: body.eventType,
    organization: body.organization,
    year: body.year,
    description: body.description,
  }))
);

app.delete(
  '/api/achievements/:id',
  authenticateAdmin,
  ensureDB,
  deleteResourceHandler(Achievement, 'Achievement')
);

/**
 * POST /api/profile
 * Creates or updates the singleton Profile document (resumePdfUrl, careerObjective, skills).
 */
app.post(
  '/api/profile',
  authenticateAdmin,
  ensureDB,
  asyncHandler(async (req, res) => {
    const { resumePdfUrl, careerObjective, skills } = req.body || {};
    const updates = {};

    if (resumePdfUrl !== undefined) {
      updates.resumePdfUrl = resumePdfUrl;
    }
    if (careerObjective !== undefined) {
      updates.careerObjective = careerObjective;
    }
    if (skills !== undefined) {
      if (!Array.isArray(skills)) {
        return res.status(400).json({
          error: 'skills must be an array of strings.',
        });
      }
      updates.skills = skills;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: 'Provide at least one of resumePdfUrl, careerObjective, or skills.',
      });
    }

    const profile = await Profile.findOneAndUpdate(
      {},
      { $set: updates },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.status(200).json(profile);
  })
);

/**
 * GET /api/messages
 * Returns all contact form messages sorted newest first.
 */
app.get(
  '/api/messages',
  authenticateAdmin,
  ensureDB,
  asyncHandler(async (req, res) => {
    const messages = await Message.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json(messages);
  })
);

// 404 handler for unknown API endpoints
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      error: details[0] || 'Validation failed.',
      details,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      error: `Invalid value for ${err.path}.`,
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({
    error: 'Internal server error.',
  });
});

// Start HTTP server when executed directly (`node server.js`)
if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    });
}

module.exports = app;
