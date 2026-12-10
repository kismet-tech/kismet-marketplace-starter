import { useMemo } from "react";
import { ResultsMap } from "../vendor/kismet-fixtures/maps.js";
import "../vendor/kismet-fixtures/styles.css";
import type { Home } from "./model";
import { basemapUrl, collection } from "./site";

export default function MarketplaceResultsMap({
  homes,
  open,
}: {
  homes: Home[];
  open: (slug: string) => void;
}) {
  const properties = useMemo(
    () =>
      homes.flatMap((h) =>
        h.point
          ? [
              {
                id: h.id,
                slug: h.slug,
                name: h.name,
                collectionSlug: collection,
                geo: { latitude: h.point[0], longitude: h.point[1] },
                heroImageUrl: h.hero?.url,
                anchorPrice: h.pricing?.nightlyFrom?.amountMinor,
                anchorCurrency: h.pricing?.nightlyFrom?.currency,
              },
            ]
          : [],
      ),
    [homes],
  );
  return (
    <div className="map kismet-scope" aria-label="Map of matching homes">
      <ResultsMap
        properties={properties}
        onOpenProperty={open}
        basemapUrl={basemapUrl}
        showMapNotice={false}
      />
    </div>
  );
}
