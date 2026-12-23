import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy Policy" };

const sections: Array<[string, string[]]> = [
  ["What we collect", [
    "Account data: email address and, if you provide it, display name, country, skills, preferred ecosystems and notification preferences.",
    "Activity data: opportunities you save, submissions you make, and reports you file.",
    "Technical data: standard server logs (IP address, browser type, pages visited) used for security and reliability.",
    "We never collect wallet private keys, seed phrases or passwords in plaintext. Authentication is handled by Supabase Auth.",
  ]],
  ["How we use it", [
    "To operate accounts, saved lists, reminders and personalised recommendations you opt into.",
    "To moderate community submissions and investigate reports.",
    "To keep the service secure (rate limiting, abuse prevention) and to understand aggregate usage.",
    "We do not sell personal data, and we do not send marketing email without explicit opt-in.",
  ]],
  ["Cookies & local storage", [
    "Dotspot uses local storage for preferences such as theme, saved items and session state. When Supabase Auth is configured, its cookies manage your sign-in session.",
    "You can clear these at any time in your browser settings; core browsing works without them.",
  ]],
  ["Third parties", [
    "Listings link out to official programme sites — those sites have their own privacy policies and we are not responsible for them.",
    "Hosting (Vercel) and authentication/database (Supabase) process data as our infrastructure providers under their own terms.",
  ]],
  ["Your rights", [
    "You may export or delete your account data at any time by contacting us. Deletion removes your profile, saved items, submissions attribution and notifications, subject to legal retention duties.",
    "You can withdraw from email notifications instantly via Preferences.",
  ]],
  ["Security", [
    "Transport encryption, environment-variable-protected secrets, Row Level Security in the database and server-side role checks protect accounts. No system is perfectly secure; report concerns via the Contact page.",
  ]],
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white sm:text-4xl">Privacy Policy</h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated {new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date())}. Plain-language summary — the authoritative commitments are the bullets below.</p>
      <div className="mt-8 space-y-8">
        {sections.map(([title, points]) => (
          <section key={title}>
            <h2 className="text-lg font-semibold text-ink dark:text-white">{title}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-neutral-500 dark:text-neutral-400">
              {points.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
