import { headers } from "next/headers";
import { detectBot } from "@kismet-tech/edge-events";
import { publishedNights } from "../server/nightly-rates";

export async function ReaderCalendar({ homeId, ratesHref }: { homeId: string; ratesHref: string }) {
  const { botName } = detectBot((await headers()).get("user-agent") || "");
  // Presentation only. A training classification also includes ordinary
  // search crawlers such as Googlebot, which should see the guest page.
  if (!availabilityReaders.has(botName || "")) return null;
  const nights = await publishedNights(homeId).catch(() => null);
  return (
    <section aria-label="Nightly availability">
      <h2>Nightly availability</h2>
      {nights?.length ? (
        <table>
          <caption>Nightly prices before taxes and fees. The final quote confirms the total.</caption>
          <thead><tr><th>Date</th><th>Availability</th><th>Nightly rate</th></tr></thead>
          <tbody>{nights.map(night => (
            <tr key={night.date}><th scope="row">{night.date}</th><td>{night.availability}</td><td>{night.nightlyRate}</td></tr>
          ))}</tbody>
        </table>
      ) : <p>Nightly availability is currently unavailable.</p>}
      <a href={ratesHref}>Rates in Markdown</a>
    </section>
  );
}

const availabilityReaders = new Set(["GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "Claude-User",
  "PerplexityBot", "Perplexity-User", "Meta-ExternalAgent", "Google-Extended"]);
