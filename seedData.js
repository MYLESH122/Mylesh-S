const {
  buildProjectRow,
  buildCertificateRow,
  buildAchievementRow,
} = require('./models/PortfolioData');

const initialProjects = [
  {
    title: 'Waste2Watt AI',
    fullTitle:
      'Waste2Watt AI – AI-Powered Smart Waste Management and Energy Generation System',
    categoryLabel:
      'Artificial Intelligence | Sustainability | Renewable Energy | Smart Waste Management',
    description:
      'An innovative technology concept designed to transform suitable non-medical municipal and agricultural waste into useful energy through intelligent waste identification, classification and processing recommendations.',
    problem:
      'Improper waste disposal, increasing municipal waste and agricultural waste create environmental challenges and waste valuable resources.',
    solution:
      'Develop an AI-powered waste management platform that identifies and classifies suitable waste materials and supports efficient waste-to-energy processing decisions.',
    keyFeatures: [
      'AI-based waste identification',
      'Waste classification',
      'Municipal waste monitoring',
      'Agricultural waste classification',
      'Suitable waste-to-energy recommendations',
      'Smart waste segregation',
      'Processing and capacity monitoring',
      'Environmental impact tracking',
      'Dashboard and analytics',
      'Resource recovery insights',
    ],
    techStack: [
      'Artificial Intelligence',
      'Machine Learning',
      'Computer Vision',
      'Python',
      'Data Analytics',
      'IoT Integration',
      'Smart Monitoring',
    ],
    impact: [
      'Supports sustainable waste management',
      'Encourages resource recovery',
      'Reduces unsuitable waste disposal',
      'Promotes renewable energy awareness',
    ],
    note: 'Medical waste is excluded from this project.',
    githubLink: '',
    liveLink: '',
    category: 'concept',
  },
  {
    title: 'SightMate AI',
    fullTitle:
      'SightMate AI – AI-Powered Assistive Technology for Visually and Hearing Impaired People',
    categoryLabel:
      'Artificial Intelligence | Accessibility | Computer Vision | Assistive Technology',
    description:
      'An intelligent assistive technology concept designed to help people with visual and hearing impairments understand their surroundings through real-time camera-based AI, object recognition, voice guidance and accessibility features.',
    problem:
      'People with visual and hearing impairments face daily challenges in identifying objects, understanding their environment, recognising obstacles and accessing important information independently.',
    solution:
      'Create an AI-powered mobile application that uses smartphone camera capabilities and intelligent assistance to provide real-time environmental information.',
    keyFeatures: [
      'Real-time object detection',
      'Person detection',
      'Door identification',
      'Stairs and obstacle detection',
      'Pit and road hazard awareness',
      'Text recognition using OCR',
      'Currency recognition',
      'Tamil and English voice guidance',
      'Voice activation: "Hey Glass"',
      'SOS emergency assistance',
      'Live location sharing',
      'Offline support where technically possible',
      'Vibration-based alerts',
      'Caregiver assistance',
      'Environmental awareness',
    ],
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
    impact: [
      'Supports independent mobility',
      'Improves environmental awareness',
      'Helps users access information',
      'Promotes inclusive technology',
    ],
    note: 'Listed features describe the planned concept, not features that are already working.',
    githubLink: '',
    liveLink: '',
    category: 'concept',
  },
  {
    title: 'RoadGuard AI',
    fullTitle:
      'RoadGuard AI – AI-Powered Driver Safety and Real-Time Road Risk Alert System',
    categoryLabel:
      'Artificial Intelligence | Road Safety | Computer Vision | Smart Transportation',
    description:
      'An intelligent road safety concept designed to monitor potential driver fatigue and distraction and provide timely alerts to improve driving awareness.',
    problem:
      'Driver fatigue, distraction and reduced attention can increase road safety risks.',
    solution:
      'Develop an AI-powered monitoring system that analyses relevant visual indicators and provides alerts when potential fatigue or distraction is detected.',
    keyFeatures: [
      'Driver attention monitoring',
      'Drowsiness detection',
      'Eye closure monitoring',
      'Yawning detection',
      'Head-position analysis',
      'Distraction alerts',
      'Real-time warning notifications',
      'Camera-based monitoring',
      'Safety event logging',
      'Emergency notification concept',
    ],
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
    impact: [
      'Encourages safer driving behaviour',
      'Supports driver awareness',
      'Helps identify potential fatigue indicators',
    ],
    note: 'This is a safety-assistance concept, not a guaranteed accident-prevention system.',
    githubLink: '',
    liveLink: '',
    category: 'concept',
  },
  {
    title: 'Smart Bus Tracking System',
    fullTitle:
      'Smart Bus Tracking System – Automatic Bus Tracking and Passenger Information Platform',
    categoryLabel:
      'Smart Transportation | GPS | IoT | Mobile Application',
    description:
      'An intelligent transportation concept designed to help students and passengers track buses, understand route information and receive estimated arrival updates.',
    problem:
      'Passengers and college students often spend unnecessary time waiting for buses because they do not have reliable access to bus location and arrival information.',
    solution:
      'Develop a smart bus tracking platform that provides live bus location, route information and passenger updates.',
    keyFeatures: [
      'Live GPS bus tracking',
      'Real-time location updates',
      'Estimated arrival time',
      'Route identification',
      'Bus stop information',
      'Passenger information dashboard',
      'Student-friendly interface',
      'Driver interface',
      'Admin dashboard',
      'Notifications and updates',
    ],
    techStack: [
      'GPS',
      'IoT',
      'Flutter',
      'Firebase',
      'Google Maps API',
      'Mobile Application Development',
      'Real-Time Database',
    ],
    impact: [
      'Reduces uncertainty while waiting',
      'Improves passenger convenience',
      'Supports smart transportation',
      'Helps students plan journeys',
    ],
    note: '',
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
  siteConfig: {
    h: {
      name: 'MYLESH S',
      headline: 'B.Tech Artificial Intelligence & Data Science Student',
      tag: 'AI & Data Science Student | Aspiring AI Developer | Technology Innovator',
      intro:
        'An aspiring Artificial Intelligence and Data Science professional passionate about developing intelligent technology solutions, exploring emerging AI innovations and solving real-world challenges through creative engineering.',
    },
    photo: '',
    about: [
      'I am a first-year B.Tech Artificial Intelligence and Data Science student at Sri Venkateshwara Hi-Tech Engineering College, Gobi.',
      'I am passionate about Artificial Intelligence, Machine Learning, Generative AI, Data Science, software development and emerging technologies.',
      'I continuously improve my knowledge through professional certifications, internships, hackathons, science exhibitions and practical learning experiences.',
      'I enjoy transforming innovative ideas into meaningful technology solutions that address real-world problems. My ambition is to become a skilled AI professional, technology innovator and future leader.',
    ],
    edu: {
      degree: 'B.Tech – Artificial Intelligence and Data Science',
      inst: 'Sri Venkateshwara Hi-Tech Engineering College',
      loc: 'Gobi, Tamil Nadu, India',
      status: 'First Year',
    },
    intern: {
      role: 'AI-Powered Software Testing and Automation',
      co: 'Marcello Tech',
      cat: 'Artificial Intelligence | Software Testing | Automation',
      desc: 'Participated in an internship focused on AI-powered software testing and automation, gaining exposure to the application of artificial intelligence in software testing workflows.',
    },
    c: {
      email: 'senthilkumarmylesh285@gmail.com',
      phone: '8667051285',
      loc: 'Erode, Tamil Nadu, India',
      website: 'https://myleshs.vercel.app',
      linkedin: 'https://www.linkedin.com/in/mylesh-s-714378440',
      github: 'https://github.com/senthilkumarmylesh285-hash',
      unstop: 'https://unstop.com/u/myless15148',
    },
    footerText: '© 2026 Mylesh S — All rights reserved.',
  },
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
      site_config: initialProfile.siteConfig,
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
