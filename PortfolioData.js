const mongoose = require('mongoose');

/**
 * Project Schema
 * Represents completed projects and project concepts displayed in the portfolio.
 */
const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Project title is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Project description is required'],
    trim: true,
  },
  techStack: {
    type: [String],
    default: [],
    set: (arr) => (Array.isArray(arr) ? arr.map((s) => String(s).trim()).filter(Boolean) : []),
  },
  githubLink: {
    type: String,
    trim: true,
    default: '',
  },
  liveLink: {
    type: String,
    trim: true,
    default: '',
  },
  category: {
    type: String,
    enum: {
      values: ['completed', 'concept'],
      message: "Category must be either 'completed' or 'concept'",
    },
    default: 'completed',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Certificate Schema
 * Represents course certificates and other participation/skill certificates.
 */
const certificateSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Certificate title is required'],
    trim: true,
  },
  issuer: {
    type: String,
    required: [true, 'Certificate issuer is required'],
    trim: true,
  },
  date: {
    type: String,
    trim: true,
    default: '',
  },
  type: {
    type: String,
    enum: {
      values: ['course', 'other'],
      message: "Certificate type must be either 'course' or 'other'",
    },
    required: [true, 'Certificate type is required'],
  },
  certificateLink: {
    type: String,
    trim: true,
    default: '',
  },
});

/**
 * Achievement Schema
 * Represents science expos, hackathons, and other awards.
 */
const achievementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Achievement title is required'],
    trim: true,
  },
  eventType: {
    type: String,
    enum: {
      values: ['science_expo', 'hackathon', 'other'],
      message: "Event type must be 'science_expo', 'hackathon', or 'other'",
    },
    required: [true, 'Event type is required'],
  },
  organization: {
    type: String,
    trim: true,
    default: '',
  },
  year: {
    type: String,
    trim: true,
    default: '',
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
});

/**
 * Message Schema
 * Stores visitor contact form submissions.
 */
const messageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
  },
  subject: {
    type: String,
    trim: true,
    default: '',
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Profile Schema
 * Singleton document storing resume PDF URL, career objective, and skills list.
 */
const profileSchema = new mongoose.Schema({
  resumePdfUrl: {
    type: String,
    trim: true,
    default: '',
  },
  careerObjective: {
    type: String,
    trim: true,
    default: '',
  },
  skills: {
    type: [String],
    default: [],
    set: (arr) => (Array.isArray(arr) ? arr.map((s) => String(s).trim()).filter(Boolean) : []),
  },
});

const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
const Certificate = mongoose.models.Certificate || mongoose.model('Certificate', certificateSchema);
const Achievement = mongoose.models.Achievement || mongoose.model('Achievement', achievementSchema);
const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
const Profile = mongoose.models.Profile || mongoose.model('Profile', profileSchema);

module.exports = {
  Project,
  Certificate,
  Achievement,
  Message,
  Profile,
};
