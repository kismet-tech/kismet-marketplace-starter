import { createKismetClient } from "@kismet-tech/sdk/server";
export async function readReviews(slug: string) {
  const collection = process.env.KISMET_COLLECTION;
  if (!collection) return {data: []};
  const apiKey = process.env.KISMET_SERVER_KEY;
  if (!apiKey) throw Error("Missing catalog credential");
  return createKismetClient({collection, apiKey, baseUrl: "https://api.ksmt.app/v1"}).vacationRental.reviews.list(slug, {limit: 12});
}
