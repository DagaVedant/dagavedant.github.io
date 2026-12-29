import {
  Brain,
  Lightbulb,
  BarChart3,
  Mail,
  Phone,
  Github,
  Zap,
  BookOpen,
  Globe,
  GraduationCap,
  Headphones,
  Gamepad2,
  BookMarked,
  Mountain,
  Microscope,
  Activity,
  Mic,
  Shield,
  MapPin,
  Bot,
  Sprout,
  Code2,
  MessageSquare,
  Award,
  Calculator,
  Users,
  Medal,
  Star,
  Rocket,
  Trophy,
  Linkedin,
  Megaphone,
  Landmark,
  Terminal,
  Wrench,
} from "lucide-react";
import TennisBallIcon from "@/components/portfolio/TennisBallIcon";

export const personal = {
  firstName: "Vedant",
  lastName: "Daga",
  initials: "VD",
};

export const taglineParts = [
  { text: "Teaching IoT at 4-H and building hospital digital twins." },
];

export const contactLinks = [
  {
    icon: Mail,
    label: "Email",
    value: "vedantdaga04@gmail.com",
    href: "mailto:vedantdaga04@gmail.com",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+1 (609) 608-8060",
    href: "tel:+16096088060",
  },
  {
    icon: Globe,
    label: "Devpost",
    value: "https://devpost.com/Vedant-Daga",
    href: "https://devpost.com/Vedant-Daga",
  },
  {
    icon: Github,
    label: "GitHub",
    value: "github.com/DagaVedant",
    href: "https://github.com/DagaVedant",
  },
  {
    icon: Linkedin,
    label: "LinkedIn",
    value: "linkedin.com/in/vedantdaga04",
    href: "https://www.linkedin.com/in/vedantdaga04/",
  },
];

export const aboutBio = `I'm always building something. Mostly AI/ML, full-stack, and IoT, and I'm constantly picking up new tools because there's always something new worth messing with.`;

export const aboutHighlights = [
  {
    icon: Brain,
    title: "AI & Machine Learning",
    description:
      "I work with LSTMs and Transformers for finance, CNNs that read handwriting, and NLP pipelines.",
  },
  {
    icon: Zap,
    title: "Full-Stack Development",
    description:
      "I ship full web apps with React, Node.js, FastAPI, and TypeScript.",
  },
  {
    icon: Microscope,
    title: "IoT & Embedded Systems",
    description:
      "I mess around with Arduino and embedded hardware to build connected systems and automate stuff.",
  },
];

export const techCategories = [
  {
    category: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "HTML/CSS", "C/C++"],
  },
  {
    category: "AI and ML",
    items: [
      "PyTorch",
      "scikit-learn",
      "Transformers",
      "NumPy",
      "Pandas",
      "WandB",
      "Jupyter",
      "OpenAI API",
      "Ollama",
    ],
  },
  {
    category: "Web and backend",
    items: ["React", "Node.js", "FastAPI", "Streamlit", "Tailwind CSS"],
  },
  {
    category: "Simulation and routing",
    items: ["SimPy", "OR-Tools"],
  },
  {
    category: "Hardware",
    items: [
      "Arduino",
      "ESP32",
      "Raspberry Pi",
      "PCB Design",
      "CAD",
      "3D Printing",
      "Soldering",
    ],
  },
  {
    category: "Learning Next",
    items: [
      "Deep Learning",
      "LLM Fine-tuning",
      "Reinforcement Learning",
      "AI Fundamentals",
    ],
    dashed: true,
  },
];


export const projects = [
  {
    title: "Infralert",
    github: "https://github.com/DagaVedant/Infralert",
  },
  {
    title: "Overflow",
    github: "https://github.com/DagaVedant/Overflow",
  },
  {
    title: "SmartBin",
    github: "https://github.com/DagaVedant/Smart-Trash-Can",
  },
  {
    title: "PulseFlow AI",
    github: "https://github.com/DagaVedant/PulseFlow-AI",
  },
  {
    title: "StudyBuddy",
    github: "https://github.com/DagaVedant/StudyBuddy",
  },
  {
    title: "DumpGuard NJ",
    github: "https://github.com/DumpGuardCAC/DumpGuard_NJ06",
  },
  {
    title: "Signify",
    github: "https://github.com/Signify5/Sign-app",
  },
  {
    title: "Pi Computer Vision and AI",
    github: "https://github.com/DagaVedant/Raspberry-Pi-CV-and-AI",
  },
  {
    title: "Python Examples",
    github: "https://github.com/DagaVedant/Python-Examples",
  },
  {
    title: "Helios",
    github: "https://github.com/DagaVedant/Helios-HackPHS-2026",
  },
  {
    title: "Voice AI",
    github: "https://github.com/DagaVedant/Voice_AI",
  },
  {
    title: "GardenBuddy",
    github: "https://github.com/DagaVedant/GardenBuddy",
  },
  {
    title: "AI Portfolio Analyzer",
    github: "https://github.com/DagaVedant/AI-Portfolio-Analyzer",
  },
  {
    title: "Inventory Management System",
    github: "https://github.com/DagaVedant/Inventory-Management-System",
  },
  {
    title: "Not Going To Be Late To School",
    github: "https://github.com/DagaVedant/NotGoingToBeLateToSchool",
  },
  {
    title: "MiniPad",
    github: "https://github.com/DagaVedant/MiniPad",
  },
];

export const education = [
  {
    degree: "Sophomore at Edison Academy Magnet School",
    school: "Edison Academy Magnet School",
    period: "2025 - 2029",
    details: "One of the top public high schools in Middlesex County.",
    icon: GraduationCap,
  },
  {
    degree: "Independent Learning",
    school: "Online Courses and Personal Projects",
    period: "2023 - Present",
    details:
      "Teaching myself AI/ML, deep learning, full-stack dev, and embedded systems by just building stuff.",
    icon: BookOpen,
  },
];

export const leadershipIntro =
  "Outside of building software, I teach and lead. I've put in 600+ volunteer hours on STEM education and mentoring kids across New Jersey.";

export const leadership = [
  {
    role: "Teen State Council",
    org: "New Jersey 4-H",
    period: "Oct 2026 - Present",
    details: "",
    icon: Landmark,
  },
  {
    role: "4-H Ambassador",
    org: "Mercer County 4-H",
    period: "Nov 2026 - Present",
    details: "",
    icon: Megaphone,
  },
  {
    role: "Secretary",
    org: "Edison Academy Computer Science Club",
    period: "Oct 2026 - Present",
    details: "",
    icon: Terminal,
  },
  {
    role: "Software Lead",
    org: "NASA Human Exploration Rover Challenge",
    period: "2026 - Present",
    details:
      "Lead a 6-person team: schematics, part selection, proposal sections and the Design Review presentation to NASA. The 2026 proposal was accepted.",
    icon: Rocket,
  },
  {
    role: "Mechanical Builder and Drive Team",
    org: "FRC Team 10600",
    period: "2026",
    details:
      "Built the shooter, indexer and chassis. Champions at Brunswick Eruption 2026 and District Finalists.",
    icon: Wrench,
  },
  {
    role: "Hackathon Organizer",
    org: "Haven Princeton",
    period: "",
    details: "Ran a hackathon for over 70 teens from across New Jersey.",
    icon: Users,
  },
  {
    role: "Secretary",
    org: "Robbinsville 4-H Innovation Club",
    period: "2025 - Present",
    details:
      "Previously Head Reporter (2023 - 2025) and Member (2022 - 2023). Teach IoT classes to about 40 students a year (Arduino in 2024-25, ESP32 in 2025-26, Raspberry Pi this year), mentor a team of 6 fellow student teachers, and co-taught a 6-month IoT curriculum over Zoom for students in India.",
    icon: Users,
  },
  {
    role: "Co-founder and Teacher",
    org: "4-H Summer Learning Program",
    period: "2026 - Present",
    details:
      "A community STEM summer program for kids. I am planning its lessons and structure.",
    icon: Lightbulb,
  },
];

export const certifications = [
  {
    title: "Google AI",
    issuer: "Google",
    kind: "Professional Certificate",
    href: "https://www.coursera.org/account/accomplishments/specialization/BBZERR8S00VY",
    credentialId: "BBZERR8S00VY",
    verified: true,
  },
  {
    title: "Microsoft Python Development",
    issuer: "Microsoft",
    kind: "Professional Certificate",
    href: "https://www.coursera.org/account/accomplishments/specialization/QAKQDROT86TO",
    credentialId: "QAKQDROT86TO",
    verified: true,
  },
  {
    title: "OSHA 10-Hour General Industry",
    issuer: "CareerSafe",
    kind: "Certificate",
  },
];

export const certificationsInProgress = [];

export const hobbies = [
  {
    icon: Microscope,
    label: "Tinkering",
    description:
      "I love taking things apart, building circuits and messing with hardware.",
  },
  {
    icon: TennisBallIcon,
    label: "Tennis",
    description:
      "I love playing tennis with friends and for school. I made JV in my freshman season.",
  },
  {
    icon: Gamepad2,
    label: "Gaming",
    description:
      "I like strategy games mostly, really anything that makes me think or do math.",
  },
  {
    icon: BookMarked,
    label: "Reading",
    description:
      "I love sci-fi, mystery and fantasy. Favorite series: Inheritance Games by Jennifer Lynn Barnes.",
  },
  {
    icon: Mountain,
    label: "Outdoors",
    description:
      "I love hiking and exploring nature. Best trail I've done is Fairy Falls in Yellowstone.",
  },
  {
    icon: Headphones,
    label: "Music",
    description:
      "I love having music on: bus rides, my room, while I'm coding, doesn't matter.",
  },
];

export const recognitions = [
  {
    icon: Trophy,
    title: "1st in the Nation: 4-H AI in Agriculture Challenge",
    description:
      "First place nationally, ages 16 to 18, for HydroLeaf, an AI plant health checker for a hydroponic tower. It spots disease and nutrient deficiency from a photo, with 98% accuracy on test data.",
    year: "2026",
  },
  {
    icon: Medal,
    title: "3rd Place, Multiple Choice: TSA TEAMS Nationals",
    year: "2026",
  },
  {
    icon: Star,
    title: "Winner: Edison Academy Tech Expo",
    year: "2026",
  },
  {
    icon: Activity,
    title: "Best AI/ML Project: HackJPS",
    description:
      "In 2026 for PulseFlow AI, a hospital digital twin that simulates patient flow and predicts bottlenecks. In 2025 for VeggieBuddy, an AI diet-recommendation app I built with React, Flask, and the Google Maps Places API.",
    year: "2025, 2026",
  },
  {
    icon: Zap,
    title: "Top 10 Overall: MakeNJIT",
    description: "For RouteZero.",
    year: "2026",
  },
  {
    icon: Globe,
    title: "Honorable Mention: ILMUNC and SOCHUM at PMUNC",
    description: "Model United Nations.",
    year: "2026",
  },
  {
    icon: Star,
    title: "AP Scholar Award",
    description: "All 5s",
    year: "2026",
    minor: true, // only on /ide/
  },
  {
    icon: Medal,
    title: "Business Achievement Awards: FBLA",
    description: "Contributor, Leader, and Advocate levels.",
    year: "2026",
    minor: true,
  },
  {
    icon: Rocket,
    title: "Participant: NASA TechRise Student Challenge",
    year: "2025",
    tookPart: true, // not an award
  },
  {
    icon: Bot,
    title: "Qualified and Competed: VEX IQ World Championship",
    year: "2025",
  },
  {
    icon: Award,
    title: "Future AI Leader Award: 4-H",
    year: "2025",
    minor: true,
  },
  {
    icon: Calculator,
    title: "4th Place, 3rd as a Team: MCAMC Math Competition",
    year: "2025",
  },
];
