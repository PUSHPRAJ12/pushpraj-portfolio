export const profile = {
  name: "Pushpraj Singour",
  firstName: "Pushpraj",
  lastName: "Singour",
  role: "Computer Science Student & MERN Stack Developer",
  tagline: "CS Student · MERN Stack · DSA in C/C++",
  location: "Indore, Madhya Pradesh",
  phone: "+91 9691039247",
  phoneHref: "tel:+919691039247",
  email: "pushprajsingour@gmail.com",
  emailHref: "mailto:pushprajsingour@gmail.com",
  summary:
    "Motivated Computer Science student with knowledge of MERN Stack, React.js, C, C++, and JavaScript. Skilled in building web applications and solving problems using Data Structures and Algorithms. Quick learner with interest in software development and new technologies.",
  heroBlurb:
    "Building full-stack MERN web applications and sharpening problem-solving through Data Structures & Algorithms in C and C++.",
  portrait: "/images/pushpraj-singour.jpeg",
  stats: [
    { value: "8.3", label: "B.Tech CGPA" },
    { value: "MERN", label: "Core Stack" },
    { value: "2027", label: "Graduating" },
    { value: "3+", label: "Certifications" },
  ],
};

export const socials = {
  linkedin: "https://www.linkedin.com/in/pushpraj-singour-b73338294",
  github: "https://github.com/PUSHPRAJ12",
};

export interface SkillGroup {
  index: string;
  category: string;
  accent: "lime" | "terracotta" | "ivory";
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    index: "01",
    category: "Programming Languages",
    accent: "lime",
    items: ["C", "C++", "JavaScript"],
  },
  {
    index: "02",
    category: "Frontend",
    accent: "terracotta",
    items: ["HTML", "CSS", "React.js"],
  },
  {
    index: "03",
    category: "Backend",
    accent: "ivory",
    items: ["Node.js", "Express.js"],
  },
  {
    index: "04",
    category: "Database",
    accent: "lime",
    items: ["MySQL", "MongoDB"],
  },
  {
    index: "05",
    category: "Tools",
    accent: "terracotta",
    items: ["Git", "GitHub", "VS Code"],
  },
];

export const softSkills = [
  "Problem Solving",
  "Team Collaboration",
  "Communication Skills",
  "Time Management",
  "Adaptability",
];

export interface ProjectItem {
  number: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  status: string;
  stack: string[];
  description: string;
  highlights: string[];
  accent: "lime" | "terracotta";
  mockup: "qr" | "exam";
  href?: string;
  hrefLabel?: string;
  repoHref?: string;
}

export const projects: ProjectItem[] = [
  {
    number: "01",
    title: "DINEZA - Smart QR Ordering System",
    shortTitle: "DINEZA",
    eyebrow: "MERN Stack · Restaurant Tech",
    status: "Completed",
    stack: ["MongoDB", "Express.js", "React.js", "Node.js"],
    description:
      "A smart QR-based restaurant ordering system allowing customers to scan QR codes and browse digital menus right from their table.",
    highlights: [
      "Developed a smart QR-based restaurant ordering system using MongoDB, Express.js, React.js, and Node.js.",
      "Designed a responsive interface that allows customers to scan QR codes and access restaurant menus digitally.",
      "Implemented features including menu browsing, cart management, order placement, and restaurant order management.",
    ],
    accent: "lime",
    mockup: "qr",
    href: "https://dineza-smart-qr-ordering-system.vercel.app",
    hrefLabel: "Live preview",
    repoHref: socials.github,
  },
  {
    number: "02",
    title: "Online Examination System",
    shortTitle: "ExamCore",
    eyebrow: "MERN Stack · EdTech Platform",
    status: "Completed",
    stack: ["MongoDB", "Express.js", "React.js", "Node.js"],
    description:
      "A web-based examination platform engineered for smooth assessments, secure user authentication, and automated result processing.",
    highlights: [
      "Developed a web-based online examination system using MongoDB, Express.js, React.js, and Node.js.",
      "Implemented user authentication, exam management, and result processing functionalities.",
      "Designed a responsive and user-friendly interface for students and administrators.",
    ],
    accent: "terracotta",
    mockup: "exam",
    repoHref: socials.github,
  },
];

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  score: string;
  location: string;
  current?: boolean;
}

export const education: EducationItem[] = [
  {
    period: "2023 – 2027",
    degree: "B.Tech in Computer Science",
    institution: "IPS Academy",
    location: "Indore, MP",
    score: "CGPA: 8.3",
    current: true,
  },
  {
    period: "2023",
    degree: "Senior Secondary (12th)",
    institution: "Maharishi Vidya Mandir",
    location: "Mandla, MP",
    score: "70%",
  },
  {
    period: "2021",
    degree: "Secondary (10th)",
    institution: "Maharishi Vidya Mandir",
    location: "Mandla, MP",
    score: "87%",
  },
];

export interface CertificationItem {
  index: string;
  title: string;
  issuer: string;
  tag: string;
}

export const certifications: CertificationItem[] = [
  {
    index: "01",
    title: "Programming in C",
    issuer: "NPTEL",
    tag: "Core Language",
  },
  {
    index: "02",
    title: "Programming in Java",
    issuer: "NPTEL",
    tag: "OOP & Fundamentals",
  },
  {
    index: "03",
    title: "Mastering Data Structures & Algorithms using C/C++",
    issuer: "Udemy",
    tag: "Problem Solving",
  },
];

export interface JourneyMilestone {
  number: string;
  category: string;
  period: string;
  title: string;
  organization: string;
  summary: string;
  metric: string;
  altitude: string;
  accent: "lime" | "terracotta";
  isRunway?: boolean;
}

export interface ExperienceItem {
  period: string;
  exactDates: string;
  role: string;
  company: string;
  status: string;
  description: string;
  stack: string[];
}

export const experience: ExperienceItem[] = [
  {
    period: "Jul 2026 – Oct 2026",
    exactDates: "7 July 2026 – 31 October 2026",
    role: "Full Stack Developer Intern",
    company: "Infograins Software Solutions Pvt. Ltd.",
    status: "Completed",
    description:
      "Worked across product flows and full-stack implementation using React, Vite, Redux Toolkit, Node.js, Express, MongoDB, JWT, Bcrypt, Cloudinary, Nodemailer, and Socket.IO.",
    stack: [
      "React",
      "Vite",
      "Redux Toolkit",
      "Node.js",
      "Express",
      "MongoDB",
      "JWT",
      "Bcrypt",
      "Cloudinary",
      "Nodemailer",
      "Socket.IO",
    ],
  },
];

export const journeyMilestones: JourneyMilestone[] = [
  {
    number: "01",
    category: "Foundation",
    period: "2021",
    title: "Secondary (10th)",
    organization: "Maharishi Vidya Mandir, Mandla, MP",
    summary:
      "Built strong fundamentals in mathematics, science, and structured problem solving.",
    metric: "87%",
    altitude: "FL 050 · 5,000 FT",
    accent: "lime",
  },
  {
    number: "02",
    category: "Academic",
    period: "2023",
    title: "Senior Secondary (12th)",
    organization: "Maharishi Vidya Mandir, Mandla, MP",
    summary:
      "Completed higher secondary education and committed to pursuing Computer Science.",
    metric: "70%",
    altitude: "FL 100 · 10,000 FT",
    accent: "terracotta",
  },
  {
    number: "03",
    category: "Degree",
    period: "2023 – 2027",
    title: "B.Tech in Computer Science",
    organization: "IPS Academy, Indore",
    summary:
      "Studying core CS concepts, data structures, databases, and full-stack software development.",
    metric: "CGPA 8.3",
    altitude: "FL 160 · 16,000 FT",
    accent: "lime",
  },
  {
    number: "04",
    category: "Certifications",
    period: "Core & DSA",
    title: "C, Java & DSA Mastery",
    organization: "NPTEL · Udemy",
    summary:
      "Earned certifications in Programming in C, Programming in Java, and DSA using C/C++.",
    metric: "3 Certs",
    altitude: "FL 220 · 22,000 FT",
    accent: "terracotta",
  },
  {
    number: "05",
    category: "Full-Stack Build",
    period: "MERN Stack",
    title: "Online Examination System",
    organization: "EdTech Web Platform",
    summary:
      "Implemented authentication, exam management, result processing, and responsive portals.",
    metric: "Completed",
    altitude: "FL 270 · 27,000 FT",
    accent: "lime",
  },
  {
    number: "06",
    category: "Internship",
    period: "Jul 2026 – Oct 2026",
    title: "Full Stack Developer Intern",
    organization: "Infograins Software Solutions Pvt. Ltd.",
    summary:
      "Completed full-stack internship working across product flows with React, Vite, Redux Toolkit, Node.js, Express, MongoDB, JWT, Cloudinary, Nodemailer, and Socket.IO.",
    metric: "Completed",
    altitude: "FL 330 · 33,000 FT",
    accent: "terracotta",
  },
  {
    number: "07",
    category: "Flagship Launch",
    period: "MERN Stack · Live",
    title: "DINEZA - Smart QR Ordering System",
    organization: "Restaurant Ordering Platform",
    summary:
      "Delivered digital QR menu browsing, cart management, ordering flow, and restaurant management.",
    metric: "Live & Ready",
    altitude: "TAKEOFF · CRUISE",
    accent: "lime",
    isRunway: true,
  },
];
