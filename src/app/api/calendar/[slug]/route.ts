import { getOpportunityBySlug } from "@/lib/data";

export const dynamic = "force-dynamic";

function icsDate(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
function esc(s: string) { return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }

/** GET /api/calendar/<slug>.ics — downloadable deadline reminder file. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug.replace(/\.ics$/i, "");
  const { opportunity } = await getOpportunityBySlug(slug);
  if (!opportunity?.applicationDeadline) return new Response("No deadline for this opportunity", { status: 404 });
  const stamp = icsDate(new Date().toISOString());
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dotspot//Deadline//EN",
    "BEGIN:VEVENT",
    `UID:${opportunity.slug}@dotspot`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${icsDate(opportunity.applicationDeadline)}`,
    `SUMMARY:${esc(`Deadline: ${opportunity.title}`)}`,
    `DESCRIPTION:${esc(`${opportunity.description}\nApply: ${opportunity.applicationUrl}`)}`,
    `URL:${opportunity.applicationUrl}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Application deadline tomorrow", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return new Response(body, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${opportunity.slug}-deadline.ics"` } });
}
