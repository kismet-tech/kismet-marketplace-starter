import { createKismetClient } from "@kismet-tech/sdk/server";
import { toHome, type Home } from "../src/model";
import { sample } from "../src/sample";
export async function listHomes(): Promise<Home[]> {
  const collection = process.env.KISMET_COLLECTION;
  if (!collection) return sample;
  if (!process.env.KISMET_SERVER_KEY) throw Error("Configure the collection's catalog credential");
  const client = createKismetClient({ collection, apiKey: process.env.KISMET_SERVER_KEY, baseUrl: "https://api.ksmt.app/v1" });
  const homes: Home[] = [];
  const seen = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await client.vacationRental.list({limit:50, cursor, view:"published"});
    homes.push(...page.data.map(toHome));
    cursor = page.page.nextCursor || undefined;
    if (cursor && seen.has(cursor)) throw Error("Repeated catalog cursor");
    if (cursor) seen.add(cursor);
  } while (cursor);
  return homes;
}
