import { BookOpen, Briefcase, CalendarDays, Compass, FlaskConical, GitBranch, GraduationCap, HandCoins, Megaphone, Microscope, Rocket, ShieldAlert, Target, Trophy } from "lucide-react";
import type { CategorySlug } from "@/lib/types";

const MAP: Record<CategorySlug, typeof Trophy> = {
  hackathons: Trophy, grants: HandCoins, bounties: Target, jobs: Briefcase,
  internships: GraduationCap, ambassador: Megaphone, testnets: FlaskConical,
  quests: Compass, accelerators: Rocket, events: CalendarDays,
  scholarships: BookOpen, "open-source": GitBranch, research: Microscope, "bug-bounties": ShieldAlert,
};

export function CategoryIcon({ slug, size = 20, className }: { slug: CategorySlug; size?: number; className?: string }) {
  const Icon = MAP[slug] ?? Trophy;
  return <Icon size={size} className={className} aria-hidden />;
}
