import { usePathname,useSearchParams } from "next/navigation";
import { SonnyIcon } from "./sonny-icon";
import { GuestAccountButton, savesConfig } from "./guest/account";
import { useEffect, useRef, useState } from "react";
import {
  defineStayParam,
  useGuestSaves,
  useStayQuery,
} from "@kismet-tech/sdk/react";
import { Calendar, dateLabel, type Dates } from "./calendar";
import { BrandLink } from "./brand-link";
export const townKey = defineStayParam({
  key: "x-marketplace-town",
  mode: "data",
}).key;
export const queryKey = defineStayParam({
  key: "x-marketplace-query",
  mode: "data",
}).key;
export function SearchHeader({ towns }: { towns: string[] }) {
  const pathname = usePathname() || "/";
  const { guestSavesSnapshot } = useGuestSaves(savesConfig);
  const savedCount = guestSavesSnapshot.count;
  const [stay] = useStayQuery(),
    p = useSearchParams() || new URLSearchParams();
  const [town, setTown] = useState(p.get(townKey) || p.get("town") || "");
  const [query, setQuery] = useState(p.get(queryKey) || p.get("q") || "");
  const [dates, setDates] = useState<Dates>({
    checkIn: stay.checkIn,
    checkOut: stay.checkOut,
  });
  useEffect(() => {
    setDates({ checkIn: stay.checkIn, checkOut: stay.checkOut });
  }, [stay.checkIn, stay.checkOut]);
  const [guests, setGuests] = useState(stay.guests || 0);
  useEffect(() => setGuests(stay.guests || 0), [stay.guests]);
  const [panel, setPanel] = useState(""),
    [compact, setCompact] = useState(false);
  const mapView =
    stay.layout === "map" && pathname.replace(/\/$/, "") === "/search";
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const scroll = () => {
      if (window.scrollY > 140) setCompact(true);
      else if (window.scrollY < 35) setCompact(false);
    };
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setPanel("");
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        root.current
          ?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')
          ?.focus();
        setPanel("");
      }
    };
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  function submit() {
    const q = new URLSearchParams();
    if (mapView) q.set("layout", "map");
    for (const [k, v] of Object.entries({
      [townKey]: town,
      [queryKey]: query.trim(),
      guests: guests || "",
      ...dates,
    }))
      if (v) q.set(k, String(v));
    location.assign("/search" + (q.size ? "?" + q : ""));
  }
  const tabs = [
    ["/", "keys", "Homes"],
    ["/blog", "compass", "Guidebook"],
  ] as const;
  const field = (label: string, value: string, id: string) => (
    <button
      type="button"
      className="search-field"
      aria-expanded={panel === id}
      onClick={() => setPanel(panel === id ? "" : id)}
    >
      <b>{label}</b>
      <span>{value}</span>
    </button>
  );
  return (
    <header
      ref={root}
      className={[
        (compact || mapView) && !panel ? "compact" : "",
        "market-header",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="bar">
        <BrandLink />
        <nav aria-label="Main navigation">
          {tabs.map(([url, icon, label]) => (
            <a
              key={url}
              className={
                (
                  url === "/blog"
                    ? pathname.startsWith(url)
                    : !pathname.startsWith("/blog")
                )
                  ? "active"
                  : ""
              }
              href={url}
            >
              <SonnyIcon name={icon} className="keepsake" />
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a
            className="saved-link"
            href="/search?saved=1"
            aria-label={
              guestSavesSnapshot.hydrated
                ? `Saved homes (${savedCount})`
                : "Saved homes"
            }
            aria-current={
              pathname.replace(/\/$/, "") === "/search" &&
              p.has("saved")
                ? "page"
                : undefined
            }
          >
            <span aria-hidden="true" className="saved-icon">
              {savedCount ? "♥" : "♡"}
            </span>
            <span className="saved-label">Saved homes</span>
            {savedCount > 0 && (
              <span className="saved-count" aria-hidden="true">
                {savedCount}
              </span>
            )}
          </a>
          {process.env.NEXT_PUBLIC_GUEST_AUTH_ENABLED === "true" && (
            <GuestAccountButton />
          )}
        </div>
      </div>
      <div className="search-wrap">
        <button
          type="button"
          className="compact-search"
          onClick={() => setPanel("where")}
          aria-label="Edit search"
        >
          <SonnyIcon name="magnifying-glass" />
          <span>{town || query || "Search homes"}</span>
        </button>
        <form className="search-pill" action="/properties/" method="get" onSubmit={event => {event.preventDefault(); submit();}}>
          <input type="hidden" name="checkIn" value={dates.checkIn || ""} />
          <input type="hidden" name="checkOut" value={dates.checkOut || ""} />
          <input type="hidden" name="guests" value={guests || ""} />
          {field("Where", town || query || "Search destinations", "where")}
          {field(
            "When",
            dates.checkIn
              ? dateLabel(dates.checkIn) +
                  (dates.checkOut ? " – " + dateLabel(dates.checkOut) : "")
              : "Add dates",
            "when",
          )}
          {field("Who", guests ? guests + " guests" : "Add guests", "who")}
          <button className="search-go" aria-label="Search" type="submit">
            <SonnyIcon name="magnifying-glass" />
            <span>Search</span>
          </button>
        </form>
        {panel && (
          <section
            className={"popover " + panel}
            aria-label={
              panel === "where"
                ? "Choose a destination"
                : panel === "who"
                  ? "Choose guests"
                  : "Select dates"
            }
          >
            {panel === "where" && (
              <>
                <label>
                  Search homes
                  <input
                    autoFocus
                    type="search"
                    value={query}
                    placeholder="Ask about a stay…"
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") submit();
                    }}
                  />
                </label>
                {["", ...towns].map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTown(t);
                      setPanel("when");
                    }}
                  >
                    <span aria-hidden="true">⌖</span>
                    {t || "All destinations"}
                  </button>
                ))}
              </>
            )}
            {panel === "when" && (
              <Calendar
                months={2}
                dates={dates}
                change={(v) => {
                  setDates(v);
                  if (v.checkOut) setPanel("who");
                }}
              />
            )}
            {panel === "who" && (
              <div className="guests">
                <b>Guests</b>
                <button
                  disabled={!guests}
                  aria-label="Remove guest"
                  onClick={() => setGuests(Math.max(0, guests - 1))}
                >
                  −
                </button>
                <b>{guests}</b>
                <button
                  aria-label="Add guest"
                  onClick={() => setGuests(guests + 1)}
                >
                  +
                </button>
                <button onClick={() => setPanel("")}>Done</button>
              </div>
            )}
          </section>
        )}
      </div>
    </header>
  );
}
