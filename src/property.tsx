import { PlanWith } from "./agent-components";
import { SonnyIcon } from "./sonny-icon";
import { ManagerTrust } from "./manager-trust";
import { brand, collection } from "./site";
import { branding } from "./branding";
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  type ReactNode,
  useRef,
  useState,
} from "react";
import type {
  VacationRentalCalendar,
  VacationRentalDetail,
} from "@kismet-tech/sdk/entities";
import {
  evaluateVacationRentalStaySelection,
  useStayQuery,
} from "@kismet-tech/sdk/react";
import { Calendar, dateLabel, dateKey, type Dates } from "./calendar";
import { DemoCheckout, stayRates } from "./checkout";
import { connected } from "./catalog";
import { price, type Home } from "./model";
import { openedListing, viewed } from "./tracking";

const SampleLocation = lazy(() => import("./sample-location"));
const NearbyMap = lazy(() => import("./nearby-map"));
const details = new Map<string, VacationRentalDetail>();
type Photo = { url: string; caption?: string | null; alt?: string | null };
export function Property({
  home,
  listingLink,
  children,
}: {
  home: Home;
  listingLink?: (home: Home) => string;
  children?: ReactNode;
}) {
  const drawer = Boolean(listingLink);
  const [detail, setDetail] = useState(details.get(home.id));
  const [calendar, setCalendar] = useState<VacationRentalCalendar | undefined>(
    () => {
      if (connected) return undefined;
      const today = new Date();
      const data = Array.from({ length: 365 }, (_, offset) => ({
        date: dateKey(
          new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() + offset,
          ),
        ),
        available: true,
        checkInAllowed: true,
        checkOutAllowed: true,
        minStay: 1,
        nightlyRate: home.pricing?.nightlyFrom ?? null,
      }));
      return {
        data,
        meta: {
          start: data[0].date,
          end: data[data.length - 1].date,
          lastSyncedAt: null,
        },
      };
    },
  );
  const [detailError, setDetailError] = useState(false),
    [calError, setCalError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [stay, setStay] = useStayQuery();
  const guests = stay.guests || 1;
  const guestLimit = Math.min(home.capacity?.maxGuests || 16, 99);
  const [draft, setDraft] = useState<Dates | null>(null);
  const dates = draft ?? stay;
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const calendarArea = useRef<HTMLDivElement>(null);
  const checkoutTrigger = useRef<HTMLButtonElement>(null);
  useEffect(() => setDraft(null), [stay.checkIn, stay.checkOut]);
  function changeDates(value: Dates) {
    // The SDK URL represents a complete range. Keep an unfinished choice on the page.
    if (value.checkIn && !value.checkOut) {
      setDraft(value);
      return;
    }
    setDraft(null);
    setStay(value);
  }
  function editDates(departure = false) {
    setDraft(departure && dates.checkIn ? { checkIn: dates.checkIn } : {});
    requestAnimationFrame(() =>
      calendarArea.current
        ?.querySelector<HTMLButtonElement>(
          ".days button[aria-pressed=true]:enabled, .days button:enabled",
        )
        ?.focus(),
    );
  }
  function closeCheckout() {
    setCheckoutOpen(false);
    requestAnimationFrame(() =>
      checkoutTrigger.current?.focus({ preventScroll: true }),
    );
  }
  const sheet = useRef<HTMLDialogElement>(null);
  const [tour, setTour] = useState<number | null>(null);
  const galleryTrigger = useRef<HTMLElement | null>(null);
  const galleryMotion = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const dialog = sheet.current;
    if (tour === null || !dialog) return;
    dialog.showModal();
    const scroller = dialog.querySelector<HTMLElement>(".tour-photos");
    const photo = scroller?.querySelectorAll("figure")[tour];
    if (scroller && photo && tour > 0) {
      scroller.scrollTop =
        photo.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top;
    }
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      galleryMotion.current = dialog.animate(
        [{ transform: "translate3d(0, 100%, 0)" }, { transform: "none" }],
        { duration: 340, easing: "cubic-bezier(.2,.75,.2,1)" },
      );
    }
    return () => galleryMotion.current?.cancel();
  }, [tour]);
  function closeGallery() {
    const dialog = sheet.current;
    if (!dialog?.open || dialog.dataset.closing) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      return;
    }
    const from = getComputedStyle(dialog).transform;
    galleryMotion.current?.cancel();
    dialog.dataset.closing = "true";
    const exit = dialog.animate(
      [{ transform: from }, { transform: "translate3d(0, 100%, 0)" }],
      { duration: 225, easing: "cubic-bezier(.4,0,.8,.5)", fill: "forwards" },
    );
    galleryMotion.current = exit;
    exit.onfinish = () => dialog.close();
  }
  useEffect(() => {
    viewed(home, drawer ? "quickview" : "full");
  }, [home.id, drawer]);
  useEffect(() => {
    if (!connected) return;
    const c = new AbortController(),
      base = "/api/catalog?home=" + encodeURIComponent(home.id);
    const read = async (url: string) => {
      const r = await fetch(url, { signal: c.signal });
      if (!r.ok) throw Error();
      return r.json();
    };
    setCalError(false);
    setDetailError(false);
    if (!details.has(home.id))
      read(base)
        .then((v: { data: VacationRentalDetail }) => v.data)
        .then((v) => {
          details.set(home.id, v);
          setDetail(v);
        })
        .catch(() => {
          if (!c.signal.aborted) setDetailError(true);
        });
    read(base + "&calendar=1")
      .then(setCalendar)
      .catch(() => {
        if (!c.signal.aborted) setCalError(true);
      });
    return () => c.abort();
  }, [home.id, retry]);
  const media: Photo[] = [home.hero, ...(detail?.media.gallery || [])].filter(
    (v): v is NonNullable<typeof v> => !!v,
  );
  const photos = [...new Map(media.map((p) => [p.url, p])).values()];
  const summary =
    detail?.description?.long || home.shortSummary || home.tagline;
  const selected =
    calendar && dates.checkIn && dates.checkOut
      ? evaluateVacationRentalStaySelection(
          calendar,
          {
            checkIn: dates.checkIn,
            checkOut: dates.checkOut,
            guests: stay.guests || 1,
          },
          home.capacity?.maxGuests,
          { today: dateKey(new Date()) },
        )
      : null;
  const rates =
    selected?.valid && calendar && dates.checkIn && dates.checkOut
      ? stayRates(calendar, dates.checkIn, dates.checkOut)
      : null;
  const currency =
    selected?.valid && selected.indicativeRatesComplete
      ? selected.currency
      : null;
  const reserveAmount =
    rates && currency
      ? new Intl.NumberFormat(undefined, {
          style: "currency",
          currency,
          minimumFractionDigits: rates.totalMinor % 100 === 0 ? 0 : undefined,
        }).format(rates.totalMinor / 100)
      : null;
  function bookingAction() {
    if (selected?.valid) setCheckoutOpen(true);
    else {
      calendarArea.current?.scrollIntoView({ block: "center" });
      editDates(Boolean(dates.checkIn && !dates.checkOut));
    }
  }
  const info = [
    home.capacity?.maxGuests && home.capacity.maxGuests + " guests",
    home.capacity?.bedrooms != null && home.capacity.bedrooms + " bedrooms",
    home.capacity?.bathrooms != null && home.capacity.bathrooms + " baths",
  ]
    .filter(Boolean)
    .join(" · ");
  const openGallery = (trigger: HTMLButtonElement, index = 0) => {
    galleryTrigger.current = trigger;
    setTour(index);
  };
  const article = (
    <article className={drawer ? "property preview" : "property"}>
      <div className="prop-title">
        <p>{[home.town, home.location?.region].filter(Boolean).join(", ")}</p>
        <h1>{home.name}</h1>
        <PlanWith homeName={home.name} />
      </div>
      {photos.length > 0 && (
        <div className={"mosaic size-" + Math.min(photos.length, 5)}>
          {photos.slice(0, drawer ? 1 : 5).map((p, i) => (
            <button
              key={p.url}
              aria-label={"Open photo " + (i + 1)}
              onClick={(event) => openGallery(event.currentTarget, i)}
            >
              <img src={p.url} alt={p.caption || p.alt || home.name} />
            </button>
          ))}
          <button
            className="all-photos"
            onClick={(event) => openGallery(event.currentTarget)}
          >
            <SonnyIcon name="camera" />
            <span>Show photos{detail && " (" + photos.length + ")"}</span>
          </button>
        </div>
      )}
      <dialog
        className="photo-sheet"
        ref={sheet}
        onCancel={(event) => {
          event.preventDefault();
          closeGallery();
        }}
        onClose={() => {
          if (sheet.current) delete sheet.current.dataset.closing;
          setTour(null);
          galleryTrigger.current?.focus({ preventScroll: true });
        }}
        aria-label="Photo tour"
      >
        {tour !== null && (
          <>
            <div className="tour-head">
              <button
                autoFocus
                aria-label="Close photo tour"
                onClick={closeGallery}
              >
                ‹
              </button>
              <b>Photo tour</b>
              <span>{photos.length} photos</span>
            </div>
            <div
              className="tour-photos"
              role="region"
              aria-label="Property photos"
              tabIndex={0}
            >
              <section>
                {photos.map((p, i) => (
                  <figure key={p.url}>
                    <img
                      src={p.url}
                      decoding="async"
                      loading={i === tour || i === 0 ? "eager" : "lazy"}
                      alt={
                        p.caption || p.alt || home.name + " photo " + (i + 1)
                      }
                    />
                    {p.caption && <figcaption>{p.caption}</figcaption>}
                  </figure>
                ))}
              </section>
            </div>
          </>
        )}
      </dialog>
      <div className="prop-columns">
        <div>
          <h2>{home.town ? "Stay in " + home.town : "About this home"}</h2>
          <p>{info}</p>
          {home.tagline && <p className="intro">{home.tagline}</p>}
          {summary && (
            <details open={!drawer}>
              <summary>About this home</summary>
              <p className="description">{summary}</p>
            </details>
          )}
          {!!home.amenityHighlights?.length && (
            <section className="amen">
              <h2>What this place offers</h2>
              <ul>
                {home.amenityHighlights.slice(0, 10).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          {detailError && (
            <button onClick={() => setRetry((x) => x + 1)}>
              Retry full property details
            </button>
          )}
        </div>
        <aside className="book">
          <h2>
            {price(home) ? (
              <>
                {price(home)} <small>from / night</small>
              </>
            ) : (
              "Stay dates"
            )}
          </h2>
          <div className="book-dates">
            <button
              type="button"
              disabled={!calendar}
              onClick={() => editDates()}
            >
              <small>Check-in</small>
              {dateLabel(dates.checkIn) || "Add date"}
            </button>
            <button
              type="button"
              disabled={!calendar}
              onClick={() => editDates(true)}
            >
              <small>Checkout</small>
              {dateLabel(dates.checkOut) || "Add date"}
            </button>
          </div>
          {calendar ? (
            <div ref={calendarArea}>
              <Calendar
                calendar={calendar}
                dates={dates}
                change={changeDates}
              />
            </div>
          ) : calError ? (
            <p>
              Nightly availability is unavailable.{" "}
              <button onClick={() => setRetry((x) => x + 1)}>
                Retry calendar
              </button>
            </p>
          ) : (
            <p role="status">Loading nightly rates…</p>
          )}
          <div className="book-guests" role="group" aria-label="Guests">
            <strong>Guests</strong>
            <div className="guest-stepper">
              <button type="button" aria-label="Remove one guest"
                disabled={guests <= 1} onClick={() => setStay({ guests: guests - 1 })}>
                −
              </button>
              <output aria-label="Guest count">{guests}</output>
              <button type="button" aria-label="Add one guest"
                disabled={guests >= guestLimit} onClick={() => setStay({ guests: guests + 1 })}>
                +
              </button>
            </div>
          </div>
          {selected && (
            <p role="status">
              {selected.valid
                ? selected.nights + " nights available · before taxes and fees"
                : "Choose another stay. These dates do not meet this home's availability or stay rules."}
            </p>
          )}
          {!drawer && (
            <button
              className="primary"
              ref={checkoutTrigger}
              type="button"
              disabled={!calendar}
              onClick={bookingAction}
            >
              {selected?.valid
                ? "Continue to checkout"
                : dates.checkIn && !dates.checkOut
                  ? "Choose checkout date"
                  : "Choose stay dates"}
            </button>
          )}
          {checkoutOpen &&
            rates &&
            selected?.valid &&
            dates.checkIn &&
            dates.checkOut && (
              <DemoCheckout
                home={home}
                rates={rates}
                checkIn={dates.checkIn}
                checkOut={dates.checkOut}
                guests={stay.guests || 1}
                currency={currency}
                close={closeCheckout}
              />
            )}
        </aside>
      </div>
      {!connected && home.point && (
        <Suspense fallback={null}>
          <SampleLocation point={home.point} town={home.town} />
        </Suspense>
      )}
      {detail && (
        <Suspense fallback={null}>
          <NearbyMap key={detail.id} detail={detail} />
        </Suspense>
      )}
      {collection && (
        <ManagerTrust
          slug={collection}
          name={brand}
          logo={branding.logo}
          description={branding.managerDescription}
          browseHref="/search"
        />
      )}
      {children}
    </article>
  );
  return (
    <>
      {article}
      {listingLink && (
        <footer className="drawer-foot">
          <a
            className="primary listing-link"
            href={listingLink(home)}
            onClick={() => openedListing(home)}
          >
            See full listing
          </a>
          <button
            className="primary reserve-action"
            type="button"
            ref={checkoutTrigger}
            onClick={bookingAction}
            disabled={!calendar}
          >
            {selected?.valid ? (
              reserveAmount ? (
                <>
                  Reserve · <span>{reserveAmount} total + tax</span>
                </>
              ) : (
                "Reserve"
              )
            ) : (
              "Enter dates"
            )}
          </button>
        </footer>
      )}
    </>
  );
}
