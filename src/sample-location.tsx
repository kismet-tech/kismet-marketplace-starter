import { ManagedLocationMap } from "../vendor/kismet-map/managed-map";

// Only synthetic sample catalog rows use this projection.
export default function SampleLocation({ point, town }: { point: [number, number]; town?: string }) {
  const [latitude, longitude] = point;
  const product = {
    location: { geo: { latitude, longitude } },
    nearbyAttractions: [
      { name: "Riverfront Park", geo: { latitude: 47.431, longitude: -120.308 } },
    ],
  };
  return (
    <section className="property-nearby">
      <h2>What’s nearby</h2>
      <p>{town} · Sample location</p>
      <ManagedLocationMap product={product} testOrigin={process.env.NEXT_PUBLIC_KISMET_MAP_TEST_ORIGIN}>
        <p>Riverfront Park</p>
      </ManagedLocationMap>
    </section>
  );
}
