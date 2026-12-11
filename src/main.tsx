"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { branding } from "./branding";
import { GoogleReturn, savesConfig } from "./guest/account";
import { FoldingMap } from "./FoldingMap";

import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  BrowseState,
  useBrowseState,
  useQuickView,
  useVacationRentalCard,
  useStayQuery,
  useGuestSaves,
} from "@kismet-tech/sdk/react";
import { catalog, search, connected } from "./catalog";
import { price, type Home } from "./model";
import { brand, region, collection } from "./site";
import { Articles, ArticleBody, articleRegion, useArticles } from "./articles";
import { SearchHeader, queryKey, townKey } from "./header";
import { Property } from "./property";
import { installTracking, trackEvent } from "./tracking";
import type { Line } from "./catalog-line";
import { PlanningContext, PlanWith, type PlanningEntry } from "./agent-components";
import { ResultsLayout } from "./layout";
import "./theme.css";
import "./site.css";
import "./market.css";
import "./manager-strip.css";

const MapView = lazy(() => import("./map"));

function fullPage(home: Home) {
  const p = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  p.delete("sheet");
  return "/stays/" + encodeURIComponent(home.slug) + (p.size ? "?" + p : "");
}
function Drawer({ homes }: { homes: Home[] }) {
  const browse = useBrowseState(),
    home = homes.find((h) => h.slug === browse.openSlug);
  const quick = useQuickView({ vacationRental: home }),
    ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!quick.isOpen || !home || !ref.current) return;
    const d = ref.current,
      last = document.activeElement as HTMLElement,
      old = document.body.style.overflow;
    d.showModal();
    d.scrollTop = 0;
    document.body.style.overflow = "hidden";
    return () => {
      for (const motion of d.getAnimations()) motion.cancel();
      delete d.dataset.closing;
      d.close();
      document.body.style.overflow = old;
      last?.focus({ preventScroll: true });
    };
  }, [quick.isOpen, home]);
  function closeDrawer() {
    const dialog = ref.current;
    if (!dialog?.open || dialog.dataset.closing) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      quick.closeButtonProps.onClick();
      return;
    }
    dialog.dataset.closing = "true";
    const motion = dialog.animate(
      [
        { transform: getComputedStyle(dialog).transform },
        { transform: "translateX(100%)" },
      ],
      { duration: 195, easing: "cubic-bezier(.4,0,.8,.5)" },
    );
    motion.onfinish = () => {
      delete dialog.dataset.closing;
      if (dialog.open) quick.closeButtonProps.onClick();
    };
  }
  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-label={home?.name || "Home details"}
      onCancel={(e) => {
        if (e.target === ref.current) {
          e.preventDefault();
          closeDrawer();
        }
      }}
      onClick={(e) => {
        if (
          e.target === ref.current &&
          e.clientX < ref.current!.getBoundingClientRect().left
        )
          closeDrawer();
      }}
    >
      {home && (
        <>
          <button
            className="close"
            {...quick.closeButtonProps}
            onClick={closeDrawer}
            autoFocus
          >
            ×
          </button>
          <Property key={home.id} home={home} listingLink={fullPage}>
            <RelatedHomes home={home} homes={homes} />
          </Property>
        </>
      )}
    </dialog>
  );
}
function Card({ home, priority = false }: { home: Home; priority?: boolean }) {
  const browse = useBrowseState(),
    card = useVacationRentalCard({
      summary: { ...home, media: { hero: home.hero } },
    });
  const { guestSavesStore, guestSavesSnapshot } = useGuestSaves(savesConfig);
  const saved = guestSavesSnapshot.slugs.includes(home.slug);
  return (
    <div className="card" {...card.contractAttributes} data-kismet-entity-label={home.name}>
      <a
        {...card.canonicalLinkProps}
        href={fullPage(home)}
        onClick={(e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          browse.emitVacationRentalCardClick(home.slug);
        }}
      >
        <div className="cover">
          {home.hero ? (
            <img
              src={home.hero.url}
              alt={home.hero.alt || home.name}
              loading={priority ? "eager" : "lazy"}
            />
          ) : (
            <span>Photo unavailable</span>
          )}
        </div>
        <strong {...card.nameFieldAttributes}>{home.name}</strong>
        <span className="muted">
          {home.town}
          {home.capacity?.bedrooms != null &&
            " · " + home.capacity.bedrooms + " bedrooms"}
        </span>
        {price(home) && (
          <span className="rate" {...card.priceFieldAttributes}>
            From <b>{price(home)}</b> / night
          </span>
        )}
      </a>
      <button
        className="heart"
        aria-label={(saved ? "Unsave " : "Save ") + home.name}
        aria-pressed={saved}
        onClick={() => {
          guestSavesStore.toggle(home.slug);
          if (!saved)
            trackEvent("Product Saved", {
              vacationRentalSlug: home.slug,
              productId: home.id,
              surface: "property_card",
            });
        }}
      >
        {saved ? "♥" : "♡"}
      </button>
    </div>
  );
}
function Rail({
  title,
  children,
  href,
  planning = false,
}: {
  planning?: boolean;
  title: string;
  children: ReactNode;
  href?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <section className="rail">
      <div className={"section-title" + (planning ? " planning-heading" : "")}>
        <h2>
          {href ? (
            <a href={href}>
              {title} <span>›</span>
            </a>
          ) : (
            title
          )}
        </h2>
        {planning && <PlanWith />}
        <div className="rail-arrows">
          {[-1, 1].map((dir) => (
            <button
              key={dir}
              aria-label={(dir < 0 ? "Previous " : "Next ") + title}
              onClick={() =>
                ref.current?.scrollBy({
                  left: dir * ref.current.clientWidth * 0.88,
                  behavior: matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
                })
              }
            >
              {dir < 0 ? "‹" : "›"}
            </button>
          ))}
        </div>
      </div>
      <div className="rail-track" ref={ref}>
        {children}
      </div>
    </section>
  );
}
function RelatedHomes({ home, homes }: { home: Home; homes: Home[] }) {
  const [stay] = useStayQuery();
  const guests = stay.guests ?? 1;
  const bedrooms = home.capacity?.bedrooms;
  const related = homes
    .filter((candidate) => candidate.id !== home.id && candidate.slug !== home.slug &&
      (candidate.capacity?.maxGuests ?? Infinity) >= guests)
    .map((candidate) => ({
      home: candidate,
      sameTown: Boolean(home.town && candidate.town === home.town),
      bedroomDifference: bedrooms != null && candidate.capacity?.bedrooms != null
        ? Math.abs(candidate.capacity.bedrooms - bedrooms)
        : Infinity,
    }))
    .sort((a, b) => Number(b.sameTown) - Number(a.sameTown) ||
      a.bedroomDifference - b.bedroomDifference)
    .slice(0, 8);
  if (!related.length) return null;
  return (
    <Rail title="You might also like">
      {related.map(({ home: suggestion }) => <Card key={suggestion.id} home={suggestion} />)}
    </Rail>
  );
}
function Stories({ heading = true }: { heading?: boolean }) {
  const stories = useArticles();
  return (
    <section className="journal">
      {heading && (
        <div className="section-title">
          <h2>From the guidebook</h2>
          <a href="/blog">All stories ›</a>
        </div>
      )}
      <div className="stories">
        {stories.map((s) => (
          <a href={"/blog/" + s.slug} key={s.slug}>
            {s.hero && (
              <img
                src={s.hero.url}
                alt={s.hero.alt || s.title}
                loading="lazy"
              />
            )}
            <div>
              <small>{articleRegion(s)}</small>
              <h2>{s.title}</h2>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
function Journal({ homes }: { homes: Home[] }) {
  const stories = useArticles();
  const path = usePathname() || "/";
  const slug = path.split("/")[2],
    story = stories.find((s) => s.slug === slug);
  if (!slug)
    return (
      <>
        <div className="page-intro">
          <p>{region}</p>
          <h1>The guidebook</h1>
          <PlanWith />
        </div>
        <Stories heading={false} />
      </>
    );
  if (!story)
    return (
      <p>
        Story unavailable. <a href="/blog">Back to the guidebook</a>
      </p>
    );
  const local = homes.filter(
    (h) => h.town.toLowerCase() === (story.categories[0] || "").toLowerCase(),
  );
  return (
    <>
      <article className="story">
        <a href="/blog">‹ Guidebook</a>
        <p>{articleRegion(story)}</p>
        <h1>{story.title}</h1>
        <PlanWith />
        {story.hero && (
          <img src={story.hero.url} alt={story.hero.alt || story.title} />
        )}
        <p className="intro">{story.excerpt}</p>
        <ArticleBody article={story} homes={homes} />
      </article>
      {local.length > 0 && (
        <Rail
          title={"Stay in " + story.categories[0]}
          href={
            "/search?" + townKey + "=" + encodeURIComponent(story.categories[0])
          }
        >
          {local.slice(0, 9).map((h) => (
            <Card home={h} key={h.id} />
          ))}
        </Rail>
      )}
    </>
  );
}
function HomePage({ homes, lines }: { homes: Home[]; lines: Line[] }) {
  const towns = [...new Set(homes.map((h) => h.town).filter(Boolean))].sort(
    (a, b) =>
      homes.filter((h) => h.town === b).length -
      homes.filter((h) => h.town === a).length,
  );
  return (
    <>
      <h1 className="sr-only">
        {brand} homes in {region}
      </h1>
      <Rail planning title={"Explore homes in " + region} href="/search">
        {homes.slice(0, 12).map((h, i) => (
          <Card home={h} key={h.id} priority={i < 6} />
        ))}
      </Rail>
      {(['DESTINATION','THEME'] as const).map(kind=>{
        const items=lines.filter(g=>g.line.type===kind);
        if (!items.length) return null;
        return <section className="rail" key={kind}><div className="section-title"><h2>{kind==='DESTINATION'?'Destinations':'Collections'}</h2></div>
          <div className="towns">{items.map(g=><a key={g.id} href={'/groups/'+encodeURIComponent(g.slug)}>
            {g.media.hero && <img src={g.media.hero.url} alt="" loading="lazy"/>}
            <span>{g.name}<small>{g.memberCount} homes</small></span></a>)}</div></section>;
      })}
      {!lines.some(g=>g.line.type==='DESTINATION') && towns.length > 0 && (
        <section className="destinations">
          <div className="section-title">
            <h2>Explore by destination</h2>
          </div>
          <div className="towns">
            {towns.map((t) => {
              const local = homes.filter((h) => h.town === t);
              return (
                <a
                  href={"/search?" + townKey + "=" + encodeURIComponent(t)}
                  key={t}
                >
                  {local[0].hero && <img src={local[0].hero.url} alt="" />}
                  <div>
                    <b>{t}</b>
                    <small>
                      {local.length} {local.length === 1 ? "home" : "homes"}
                    </small>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}
      {towns
        .filter((t) => homes.slice(12).some((h) => h.town === t))
        .slice(0, 2)
        .map((t) => (
          <Rail
            key={t}
            title={"Places to stay in " + t}
            href={"/search?" + townKey + "=" + encodeURIComponent(t)}
          >
            {homes
              .filter((h) => h.town === t && !homes.slice(0, 12).includes(h))
              .slice(0, 12)
              .map((h) => (
                <Card home={h} key={h.id} />
              ))}
          </Rail>
        ))}
      <Stories />
    </>
  );
}
function Results({ homes }: { homes: Home[] }) {
  const [stay] = useStayQuery(),
    browse = useBrowseState(),
    { guestSavesSnapshot } = useGuestSaves(savesConfig);
  const params = useSearchParams() || new URLSearchParams();
  const town = params.get(townKey) || params.get("town") || "",
    q = params.get(queryKey) || params.get("q") || "",
    saved = params.has("saved");
  const guestFilter = saved && !params.has("guests") ? 0 : stay.guests;
  const request = [
    q,
    connected && stay.checkIn && stay.checkOut
      ? "stays from " + stay.checkIn + " to " + stay.checkOut
      : "",
  ]
    .filter(Boolean)
    .join(" ");
  const [slugs, setSlugs] = useState<string[] | null>(null),
    [error, setError] = useState(false);
  useEffect(() => {
    if (!request) return;
    const c = new AbortController();
    search(request, c.signal)
      .then(setSlugs)
      .catch(() => {
        if (!c.signal.aborted) setError(true);
      });
    return () => c.abort();
  }, [request]);
  const filtered = (
    slugs ? slugs.flatMap((s) => homes.find((h) => h.slug === s) || []) : homes
  ).filter(
    (h) =>
      (!town || h.town === town) &&
      (!guestFilter || (h.capacity?.maxGuests || 0) >= guestFilter) &&
      (!saved || guestSavesSnapshot.slugs.includes(h.slug)),
  );
  const busy = !!request && !slugs && !error;
  const map = stay.layout === "map";
  const listPosition = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (!map && listPosition.current !== null) {
      window.scrollTo({ top: listPosition.current, behavior: "instant" });
      listPosition.current = null;
    }
  }, [map]);
  function toggleMap() {
    if (!map && matchMedia("(max-width: 760px)").matches)
      listPosition.current = window.scrollY;
    browse.emitLayoutToggle(map ? "grid" : "map");
  }
  useEffect(() => {
    if (!busy && !error && collection)
      trackEvent("Content Viewed", {
        collectionSlug: collection,
        surface: "results_grid",
        resultCount: filtered.length,
        pricedCount: filtered.filter((h) => price(h)).length,
        query: q || undefined,
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        guests: stay.guests,
      });
  }, [
    busy,
    error,
    filtered.length,
    q,
    stay.checkIn,
    stay.checkOut,
    stay.guests,
  ]);
  return (
    <ResultsLayout
      title={saved ? "Saved homes" : "Homes in " + (town || region)}
      detail={<>
        <p role="status">
          {busy
            ? "Searching…"
            : error
              ? "Search is unavailable. Try again."
              : filtered.length + " homes"}
          {q && " · " + q}
        </p>
        <PlanWith />
      </>}
      controls={
        <button
          className="map-button"
          data-map-active={map || undefined}
          onClick={toggleMap}
          aria-pressed={map}
        >
          <FoldingMap src="/objects/folding-map.webp" size={32} />
          {map ? "Show list" : "Show map"}
        </button>
      }
      feature={
        filtered[0]?.hero
          ? {
              photo: filtered[0].hero.url,
              name: filtered[0].name,
              href: fullPage(filtered[0]),
            }
          : undefined
      }
    >
      {!busy && !error && (
        <div className={map ? "results mapped" : "results"}>
          <div className="grid">
            {filtered.map((h, i) => (
              <Card home={h} key={h.id} priority={i < 6} />
            ))}
          </div>
          {map && (
            <Suspense
              fallback={
                <div className="map map-loading" role="status">
                  Opening map…
                </div>
              }
            >
              <MapView
                homes={filtered}
                open={browse.emitVacationRentalCardClick}
              />
            </Suspense>
          )}
          {!filtered.length && (
            <p>
              {saved
                ? "Tap the heart on a home to save it here."
                : "No homes match this search."}{" "}
              <a href="/search">Browse all homes</a>
            </p>
          )}
        </div>
      )}
    </ResultsLayout>
  );
}
function App({homes,lines,selectedLine}: {homes: Home[]; lines:Line[]; selectedLine?:Line}) {
  const stories = useArticles();
  const path = (usePathname() || "/").replace(/\/$/, "");
  const home = homes.find((h) => "/stays/" + h.slug === path);
  const isBlog = path === "/blog" || path.startsWith("/blog/");
  useEffect(() => {
    document.title =
      (selectedLine?.name || home?.name ||
        (isBlog
          ? stories.find((s) => "/blog/" + s.slug === path)?.title ||
            "Guidebook"
          : path === "/search"
            ? "Search homes"
            : "Vacation homes in " + region)) +
      " | " +
      brand;
  }, [home, isBlog, stories, selectedLine]);
  return (
    <>
      <SearchHeader
        towns={[...new Set(homes.map((h) => h.town).filter(Boolean))].sort()}
      />
      <main>
        <BrowseState
          resultVacationRentals={homes}
          openableVacationRentals={homes}
        >
          {selectedLine ? <section className="wrap line-landing">
            <header>{selectedLine.media.hero && <img className="line-hero" src={selectedLine.media.hero.url} alt={selectedLine.media.hero.alt || ''}/>}
              <h1>{selectedLine.name}</h1><p>{selectedLine.description}</p><PlanWith /></header>
            {selectedLine.content?.bodyHtml && <div className="line-story" dangerouslySetInnerHTML={{__html:selectedLine.content.bodyHtml}}/>}
            <h2>{homes.length} {homes.length===1?'home':'homes'}</h2>
            <div className="grid">{homes.map(h=><div data-line-home-id={h.id} key={h.id}><Card home={h}/></div>)}</div>
            {selectedLine.content?.faqs.map(f=><details key={f.question}><summary>{f.question}</summary><div dangerouslySetInnerHTML={{__html:f.answerHtml}}/></details>)}
            {selectedLine.stories?.length ? <section><h2>From the guidebook</h2>{selectedLine.stories.map(s=><a key={s.slug} href={'/blog/'+encodeURIComponent(s.slug)}>{s.title}</a>)}</section> : null}
          </section> : isBlog ? (
            <Journal homes={homes} />
          ) : path === "/search" ? (
            <Results homes={homes} />
          ) : !path ? (
            <HomePage homes={homes} lines={lines} />
          ) : home ? (
            <Property key={home.id} home={home}>
              <RelatedHomes home={home} homes={homes} />
            </Property>
          ) : (
            <p>
              Page unavailable. <a href="/">Browse homes</a>
            </p>
          )}
          <Drawer homes={homes} />
        </BrowseState>
      </main>

    </>
  );
}
export default function Storefront({ homes, planning, lines = [], selectedLine }: { homes: Home[]; planning: PlanningEntry | null; lines?:Line[]; selectedLine?:Line }) {
  const isReturn = usePathname() === "/auth/google/return";
  const [fragment,setFragment] = useState<URLSearchParams | null>(null);
  useEffect(() => {
    if (branding.primary) document.documentElement.style.setProperty("--search-primary", branding.primary);
    if (branding.onPrimary) document.documentElement.style.setProperty("--search-ink", branding.onPrimary);
    if (isReturn) {
      setFragment(new URLSearchParams(location.hash.slice(1)));
      history.replaceState(null, "", location.pathname);
    } else installTracking();
  }, [isReturn]);
  if (isReturn) return fragment ? <GoogleReturn fragment={fragment}/> : null;
  return <PlanningContext.Provider value={planning}><Articles><App homes={homes} lines={lines} selectedLine={selectedLine}/></Articles></PlanningContext.Provider>;
}
