/**
 * Placeholder personal data. Replace these values with your own.
 * Links come from env vars (see .env.example) so you don't hardcode them.
 *
 * NOTE: Projects are NOT here — they are fetched from the backend API
 * (see services/api.js + hooks/useProjects.js).
 */

const env = import.meta.env;

export const profile = {
  name: "Jai Akash", // use your name exactly as on your resume
  role: "Backend Developer · Node.js · Express.js · MongoDB",
  status: "Open to internship & full-time",
  summary:
    "I build REST APIs and full-stack applications with Node.js, Express.js, and MongoDB. Recent work: a full-stack e-commerce application and the backend for a stock analysis platform.",
};
export const about = {
  paragraphs: [
    "I'm a B.Tech Information Technology graduate focused on backend development, with experience building REST APIs and full-stack applications using Node.js, Express.js, MongoDB, and MySQL.",
    "I built a full-stack e-commerce application covering product, cart, order, and payment flows. I also built the backend for a stock analysis platform, including the API that serves LSTM model predictions to the frontend.",
    "I'm looking for a backend internship or entry-level role working on APIs, database design, authentication, and service integration. Next, I'm planning to build a real-time chat web application.",
  ],
  education: {
    degree: "B.Tech — Information Technology",
    school: "Anna University (KCG College of Technology)",
    years: "2022 – 2026",
  },
};

// Grouped skill tags. No progress bars — just tags, as requested.
export const skillGroups = [
  {
    title: "Backend",
    skills: [
      "Node.js",
      "Express.js",
      "REST APIs",
      "JWT Auth",
      "Stripe",
      "TypeScript",
    ],
  },
  {
    title: "Database",
    skills: ["MongoDB", "Mongoose", "Schema Design", "Indexing", "MySQL"],
  },
  {
    title: "Frontend",
    skills: ["React", "JavaScript (ES6+)", "HTML", "CSS", "Vite"],
  },
  {
    title: "Tools",
    skills: ["Git", "GitHub", "Postman", "VS Code", "npm", "Docker"],
  },
];

// Public links — sourced from env vars so deployment needs no code edit.
export const links = {
  email: env.VITE_CONTACT_EMAIL || "jai@example.com",
  github: env.VITE_GITHUB_URL || "https://github.com/yourusername",
  linkedin: env.VITE_LINKEDIN_URL || "https://www.linkedin.com/in/yourusername",
  resume: env.VITE_RESUME_URL || "/resume.pdf",
};
