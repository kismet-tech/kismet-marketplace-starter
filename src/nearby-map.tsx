import { ManagedLocationMap } from "../vendor/kismet-map/managed-map";
import { useEffect, useRef, useState } from "react";
import type { VacationRentalDetail } from "@kismet-tech/sdk/entities";
import { BookableProductLocationMap } from "../vendor/kismet-fixtures/maps.js";
import "../vendor/kismet-fixtures/styles.css";
import { branding } from "./branding";
import { basemapUrl } from "./site";

export default function NearbyMap({
  detail,
}: {
  detail: VacationRentalDetail;
}) {
  const [selected, select] = useState<number | null>(null);
  const section = useRef<HTMLElement>(null);
  const [inRange, setInRange] = useState(false);
  useEffect(() => {
    if (!section.current) return;
    if (!("IntersectionObserver" in window)) {
      setInRange(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInRange(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  const places = detail.nearbyAttractions || [];
  if (!detail.location?.geo && !places.length) return null;
  return (
    <section ref={section} className="property-nearby">
      <h2>{places.length ? "What’s nearby" : "Location"}</h2>
      {detail.location?.geo ? (
        <div className="kismet-scope">
          {inRange ? (
            <ManagedLocationMap
              product={detail}
              onAttractionSelect={select}
              testOrigin={process.env.NEXT_PUBLIC_KISMET_MAP_TEST_ORIGIN}
            >
              <BookableProductLocationMap
                product={detail}
                basemapUrl={basemapUrl}
                showHeading={false}
                showNearbyList
                activeAttractionIndex={selected}
                onAttractionSelect={select}
                locationMapStyle={{ pinColor: branding.onPrimary || "#285548" }}
              />
            </ManagedLocationMap>
          ) : (
            <div className="nearby-placeholder" aria-hidden="true" />
          )}
        </div>
      ) : (
        <ul>
          {places.map((p, i) => (
            <li key={i}>{p.name}</li>
          ))}
        </ul>
      )}
      {detail.location?.geo && (
        <p className="muted" aria-live="polite">
          {selected === null
            ? "Approximate home location"
            : places[selected]?.name}
        </p>
      )}
    </section>
  );
}
