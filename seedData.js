const {
  buildProjectRow,
  buildCertificateRow,
  buildAchievementRow,
} = require('./models/PortfolioData');

const initialProjects = [
  {
    title: 'Waste2Watt AI',
    description:
      'An innovative technology concept designed to transform suitable non-medical municipal and agricultural waste into useful energy through intelligent waste identification, classification and processing recommendations.',
    techStack: [
      'Artificial Intelligence',
      'Machine Learning',
      'Computer Vision',
      'Python',
      'Data Analytics',
      'IoT Integration',
      'Smart Monitoring',
    ],
    githubLink: '',
    liveLink: '',
    category: 'concept',
  },
  {
    title: 'SightMate AI',
    description:
      'An intelligent assistive technology concept designed to help people with visual and hearing impairments understand their surroundings through real-time camera-based AI, object recognition, voice guidance and accessibility features.',
    techStack: [
      'Flutter',
      'Dart',
      'Python',
      'FastAPI',
      'Computer Vision',
      'AI Models',
      'Firebase',
      'Google Maps API',
      'Speech Recognition',
      'Text-to-Speech',
      'OCR',
    ],
    githubLink: '',
    liveLink: '',
    category: 'concept',
  },
  {
    title: 'RoadGuard AI',
    description:
      'An intelligent road safety concept designed to monitor potential driver fatigue and distraction and provide timely alerts to improve driving awareness.',
    techStack: [
      'Python',
      'Artificial Intelligence',
      'Computer Vision',
      'Machine Learning',
      'OpenCV',
      'Deep Learning',
      'Camera Integration',
      'IoT Integration',
    ],
    githubLink: '',
    liveLink: '',
    category: 'concept',
  },
  {
    title: 'Smart Bus Tracking System',
    description:
      'An intelligent transportation concept designed to help students and passengers track buses, understand route information and receive estimated arrival updates.',
    techStack: [
      'GPS',
      'IoT',
      'Flutter',
      'Firebase',
      'Google Maps API',
      'Mobile Application Development',
      'Real-Time Database',
    ],
    githubLink: '',
    liveLink: '',
    category: 'concept',
  },
];

const initialCertificates = [
  { title: 'AI for Business Professionals', issuer: 'HP', type: 'course' },
  { title: 'Strategic Planning in the AI Age', issuer: 'HP', type: 'course' },
  { title: 'Data Science and Analytics', issuer: 'HP', type: 'course' },
  { title: 'Introduction to Cyber Security Awareness', issuer: 'HP', type: 'course' },
  { title: 'Business Email and AI for Beginners', issuer: 'HP', type: 'course' },
  { title: 'Introduction to Digital Business Skills', issuer: 'HP', type: 'course' },
  { title: 'Fundamentals of Machine Learning and Artificial Intelligence', issuer: 'AWS', type: 'course' },
  { title: 'Prompt Engineering with ChatGPT', issuer: 'Simplilearn', type: 'course' },
  { title: 'Introduction to Front-End Development', issuer: 'Simplilearn', type: 'course' },
  { title: 'Unlocking AI for Everyone – Beginner', issuer: 'Skill India', type: 'course' },
  { title: 'Generative AI Essentials', issuer: 'Tata', type: 'course' },
  { title: 'AI Foundation', issuer: 'Tata', type: 'course' },
  { title: 'Python Basics', issuer: 'Unstop', type: 'course' },
  { title: 'AI Fundamentals: Foundations for Understanding AI', issuer: 'IBM', type: 'course' },
  { title: 'Generative AI and Prompt Engineering Masterclass', issuer: 'NeuroLearn AI', type: 'course' },
  { title: 'Autonomous AI Agents and LLM Tool Orchestration', issuer: 'NeuroLearn AI', type: 'course' },
  { title: 'AI Shiksha – AI Literacy for Everyone', issuer: 'Digital India', type: 'course' },
  { title: 'Prompt Battle Participation Certificate', issuer: 'Excel College', type: 'other' },
  { title: 'PPT Participation Certificate', issuer: 'Excel College', type: 'other' },
  { title: 'Web and App Development Certificate', issuer: 'R.D. National College', type: 'other' },
];

const initialAchievements = [
  {
    title: 'NIT Silchar College Hackathon',
    eventType: 'other',
    organization: 'NIT Silchar',
    year: 'First Prize',
    description: 'Featured achievement',
  },
  {
    title: 'Science Expo',
    eventType: 'science_expo',
    organization: 'B.K.N. Higher Secondary School, Nasiyanur',
    year: 'Second Prize',
    description: 'Science Expo award',
  },
  {
    title: 'Science Expo',
    eventType: 'science_expo',
    organization: 'Sri Venkateshwara Hi-Tech Engineering College',
    year: 'Second Prize',
    description: 'Science Expo award',
  },
  {
    title: 'First Commit National Hackathon',
    eventType: 'hackathon',
    organization: 'National Hackathon',
    year: '2026',
    description: 'Participation Certificate',
  },
  {
    title: 'Operation Word Zero',
    eventType: 'hackathon',
    organization: 'Hackathon',
    year: '2026',
    description: 'Participation Certificate',
  },
  {
    title: 'Aivora 2K26 Global AI Innovation Hackathon',
    eventType: 'hackathon',
    organization: 'Aivora 2K26',
    year: '2026',
    description: 'Participation Certificate',
  },
  {
    title: 'Innovothan',
    eventType: 'hackathon',
    organization: 'Faculty of Engineering and Technology, Agra College x Nimblux',
    year: '2026',
    description: 'Participation Certificate',
  },
];

const initialProfile = {
  resumePdfUrl: '',
  careerObjective:
    'To become a skilled AI professional and technology innovator by building intelligent solutions for real-world problems.',
  skills: [
    'Artificial Intelligence Fundamentals',
    'Machine Learning Fundamentals',
    'Generative AI',
    'Prompt Engineering',
    'Python Fundamentals',
    'Data Science and Analytics',
    'Autonomous AI Agents',
    'LLM Tool Orchestration',
    'Front-End Development',
    'Cybersecurity Awareness',
    'Software Testing Fundamentals',
    'AI-Powered Automation',
    'Problem Solving',
    'Team Collaboration',
    'Presentation Skills',
  ],
};

async function countRows(supabase, table) {
  const { count, error } = await supabase
    .from(table)
    .select('id', { count: 'exact', head: true });
  if (error) {
    throw error;
  }
  return count || 0;
}

/**
 * Populates empty Supabase portfolio tables with initial data.
 * Safe to invoke repeatedly (never overwrites existing records).
 */
async function seedDatabase(supabase) {
  const inserted = { projects: 0, certificates: 0, achievements: 0, profile: 0 };

  if ((await countRows(supabase, 'projects')) === 0) {
    const rows = initialProjects.map(buildProjectRow);
    const { error } = await supabase.from('projects').insert(rows);
    if (error) throw error;
    inserted.projects = rows.length;
  }

  if ((await countRows(supabase, 'certificates')) === 0) {
    const rows = initialCertificates.map(buildCertificateRow);
    const { error } = await supabase.from('certificates').insert(rows);
    if (error) throw error;
    inserted.certificates = rows.length;
  }

  if ((await countRows(supabase, 'achievements')) === 0) {
    const rows = initialAchievements.map(buildAchievementRow);
    const { error } = await supabase.from('achievements').insert(rows);
    if (error) throw error;
    inserted.achievements = rows.length;
  }

  if ((await countRows(supabase, 'profile')) === 0) {
    const { error } = await supabase.from('profile').insert({
      id: 1,
      resume_pdf_url: initialProfile.resumePdfUrl,
      career_objective: initialProfile.careerObjective,
      skills: initialProfile.skills,
      quote: '',
      quote_author: '',
    });
    if (error) throw error;
    inserted.profile = 1;
  }

  return inserted;
}

module.exports = {
  initialProjects,
  initialCertificates,
  initialAchievements,
  initialProfile,
  seedDatabase,
};
