const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function createValidationError(message) {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
}

function normalizeText(value) {
  return String(value == null ? '' : value).trim();
}

function normalizeStringArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.map((item) => String(item).trim()).filter(Boolean);
}

function isValidUuid(id) {
  return UUID_REGEX.test(String(id || '').trim());
}

/**
 * Validates and normalizes an incoming Project payload for Supabase insertion/update.
 */
function buildProjectRow(body = {}) {
  const title = normalizeText(body.title);
  const description = normalizeText(body.description);
  const category = normalizeText(body.category || 'completed') || 'completed';

  if (!title) {
    throw createValidationError('Project title is required.');
  }
  if (!description) {
    throw createValidationError('Project description is required.');
  }
  if (category !== 'completed' && category !== 'concept') {
    throw createValidationError("Category must be either 'completed' or 'concept'.");
  }

  return {
    title,
    description,
    full_title: normalizeText(body.fullTitle),
    category_label: normalizeText(body.categoryLabel),
    problem: normalizeText(body.problem),
    solution: normalizeText(body.solution),
    key_features: normalizeStringArray(body.keyFeatures),
    tech_stack: normalizeStringArray(body.techStack),
    impact: normalizeStringArray(body.impact),
    note: normalizeText(body.note),
    github_link: normalizeText(body.githubLink),
    live_link: normalizeText(body.liveLink),
    category,
  };
}

/**
 * Validates and normalizes an incoming Certificate payload for Supabase insertion/update.
 */
function buildCertificateRow(body = {}) {
  const title = normalizeText(body.title);
  const issuer = normalizeText(body.issuer);
  const type = normalizeText(body.type);

  if (!title) {
    throw createValidationError('Certificate title is required.');
  }
  if (!issuer) {
    throw createValidationError('Certificate issuer is required.');
  }
  if (type !== 'course' && type !== 'other') {
    throw createValidationError("Certificate type must be either 'course' or 'other'.");
  }

  return {
    title,
    issuer,
    date: normalizeText(body.date),
    type,
    certificate_link: normalizeText(body.certificateLink),
  };
}

/**
 * Validates and normalizes an incoming Achievement payload for Supabase insertion/update.
 */
function buildAchievementRow(body = {}) {
  const title = normalizeText(body.title);
  const eventType = normalizeText(body.eventType);

  if (!title) {
    throw createValidationError('Achievement title is required.');
  }
  if (
    eventType !== 'science_expo' &&
    eventType !== 'hackathon' &&
    eventType !== 'other'
  ) {
    throw createValidationError(
      "Event type must be 'science_expo', 'hackathon', or 'other'."
    );
  }

  return {
    title,
    event_type: eventType,
    organization: normalizeText(body.organization),
    year: normalizeText(body.year),
    description: normalizeText(body.description),
  };
}

/**
 * Validates and normalizes an incoming contact Message payload.
 */
function buildMessageRow(body = {}) {
  const name = normalizeText(body.name);
  const email = normalizeText(body.email).toLowerCase();
  const subject = normalizeText(body.subject);
  const message = normalizeText(body.message);

  if (!name || !email || !message) {
    throw createValidationError('Name, email, and message are required.');
  }
  if (!EMAIL_REGEX.test(email)) {
    throw createValidationError('Please provide a valid email address.');
  }

  return { name, email, subject, message };
}

function mapProject(row) {
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    description: row.description,
    fullTitle: row.full_title || '',
    categoryLabel: row.category_label || '',
    problem: row.problem || '',
    solution: row.solution || '',
    keyFeatures: Array.isArray(row.key_features) ? row.key_features : [],
    techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
    impact: Array.isArray(row.impact) ? row.impact : [],
    note: row.note || '',
    githubLink: row.github_link || '',
    liveLink: row.live_link || '',
    category: row.category || 'completed',
    createdAt: row.created_at,
  };
}

function mapCertificate(row) {
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    issuer: row.issuer,
    date: row.date || '',
    type: row.type,
    certificateLink: row.certificate_link || '',
    createdAt: row.created_at,
  };
}

function mapAchievement(row) {
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    eventType: row.event_type,
    organization: row.organization || '',
    year: row.year || '',
    description: row.description || '',
    createdAt: row.created_at,
  };
}

function mapMessage(row) {
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject || '',
    message: row.message,
    createdAt: row.created_at,
  };
}

function mapProfile(row) {
  if (!row) {
    return {
      resumePdfUrl: '',
      careerObjective: '',
      skills: [],
      quote: '',
      quoteAuthor: '',
      siteConfig: {},
    };
  }
  return {
    resumePdfUrl: row.resume_pdf_url || '',
    careerObjective: row.career_objective || '',
    skills: Array.isArray(row.skills) ? row.skills : [],
    quote: row.quote || '',
    quoteAuthor: row.quote_author || '',
    siteConfig:
      row.site_config && typeof row.site_config === 'object' ? row.site_config : {},
  };
}

module.exports = {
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
};
