import type { Category } from "./types";

export const CATEGORIES: Category[] = [
  { slug: "hackathons", label: "Hackathons", group: "Build", description: "International, online, offline, university and ecosystem hackathons — including AI + Web3 tracks.", icon: "Trophy" },
  { slug: "grants", label: "Grants & Funding", group: "Fund", description: "Ecosystem grants, developer grants, startup funding, research and public-goods funding.", icon: "HandCoins" },
  { slug: "bounties", label: "Bounties", group: "Earn", description: "Coding, smart-contract, design, content, research and security bounties.", icon: "Target" },
  { slug: "jobs", label: "Web3 Jobs", group: "Careers", description: "Full-time, part-time and remote roles at Web3 companies and foundations.", icon: "Briefcase" },
  { slug: "internships", label: "Internships", group: "Careers", description: "Internships and entry-level programmes to start your Web3 career.", icon: "GraduationCap" },
  { slug: "ambassador", label: "Ambassador Programs", group: "Community", description: "Represent protocols, run community chapters and grow ecosystems.", icon: "Megaphone" },
  { slug: "testnets", label: "Testnets", group: "Build", description: "Incentivised testnets and early network participation.", icon: "FlaskConical" },
  { slug: "quests", label: "Quests & Campaigns", group: "Earn", description: "Learning quests, campaigns and community missions.", icon: "Compass" },
  { slug: "accelerators", label: "Accelerators", group: "Fund", description: "Accelerators, incubators and startup competitions.", icon: "Rocket" },
  { slug: "events", label: "Events & Conferences", group: "Community", description: "Conferences, meetups and workshops worth travelling for.", icon: "CalendarDays" },
  { slug: "scholarships", label: "Scholarships & Fellowships", group: "Careers", description: "Scholarships, fellowships and developer education programmes.", icon: "BookOpen" },
  { slug: "open-source", label: "Open-Source Programs", group: "Build", description: "Paid GitHub issues and open-source contribution programmes.", icon: "GitBranch" },
  { slug: "research", label: "Research Opportunities", group: "Fund", description: "Research grants, bounties and academic collaboration.", icon: "Microscope" },
  { slug: "bug-bounties", label: "Bug Bounties", group: "Earn", description: "Security programmes paying for responsible disclosure.", icon: "ShieldAlert" },
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
