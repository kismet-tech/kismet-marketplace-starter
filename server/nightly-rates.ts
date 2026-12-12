import { createKismetClient } from "@kismet-tech/sdk/server";

export async function publishedNights(homeId: string) {
  const apiKey = process.env.KISMET_SERVER_KEY;
  const collection = process.env.KISMET_COLLECTION;
  if (!apiKey || !collection) return null;
  const client = createKismetClient({ apiKey, collection, baseUrl: "https://api.ksmt.app/v1" });
  const calendar = await client.vacationRental.calendar.get(homeId, { view: "published" });
  return calendar.data.map(day => {
    const price = day.nightlyRate;
    const nightlyRate = price
      ? new Intl.NumberFormat("en", { style: "currency", currency: price.currency }).format(price.amountMinor / 100)
      : "Price unavailable";
    return { date: day.date, availability: day.available ? "Available" : "Unavailable", nightlyRate: day.available ? nightlyRate : "—" };
  });
}
