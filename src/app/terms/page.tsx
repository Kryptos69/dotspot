import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms of Service" };

const sections: Array<[string, string[]]> = [
  ["1. The service", ["Dotspot aggregates and organises publicly listed Web3 opportunities. We are an index, not the organiser, employer or funder of any listing. Applications always happen on the official programme site."]],
  ["2. Accuracy", [
    "We verify listings against their official sources and show verification status and timestamps, but details (rewards, deadlines, eligibility) can change upstream at any time. Always confirm on the official page before applying, travelling or building.",
    "Never connect a wallet or share a seed phrase because a listing here told you to. Dotspot itself never asks for either.",
  ]],
  ["3. Accounts", ["You are responsible for your account credentials. Provide accurate information, do not impersonate programmes, and do not submit listings you do not have the right to share."]],
  ["4. Submissions & reports", [
    "Submitted opportunities enter moderation and may be edited, rejected or removed. By submitting you confirm the links are official and accurate to your knowledge.",
    "Reports are reviewed by moderators; filing a report does not guarantee removal, and abuse of the report system may lead to account suspension.",
  ]],
  ["5. Prohibited conduct", ["No scraping that circumvents access controls, no spam, no referral-link stuffing, no attempts to access other users’ private data or evade rate limits."]],
  ["6. Availability & liability", ["The service is provided “as is”. Source syncs can fail or be delayed; we surface those states rather than hiding them. To the extent permitted by law, Dotspot is not liable for applications, payments or losses arising from third-party listings."]],
  ["7. Changes", ["We may update these terms; material changes will be noted on this page with a new date. Continued use means acceptance."]],
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-ink dark:text-white sm:text-4xl">Terms of Service</h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated {new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date())}.</p>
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
