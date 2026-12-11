import 'server-only';
import { readPublishedGroups } from './published-groups';
import {cache} from 'react';
import {createKismetClient} from '@kismet-tech/sdk/server';
import {isLine, type Line} from '../src/catalog-line';
import {toHome} from '../src/model';

function catalog() {
  const collection = process.env.KISMET_COLLECTION;
  if (!collection) return null;
  if (!process.env.KISMET_SERVER_KEY) throw Error('Configure the collection catalog credential.');
  return createKismetClient({collection, apiKey:process.env.KISMET_SERVER_KEY, baseUrl:'https://api.ksmt.app/v1'});
}
async function allPages<T>(read:(cursor?:string)=>Promise<{data:T[];page:{nextCursor?:string|null}}>) {
  const rows:T[] = [], seen = new Set<string>();
  let cursor:string|undefined;
  do {
    const page=await read(cursor);
    rows.push(...page.data);
    cursor=page.page.nextCursor || undefined;
    if(cursor && seen.has(cursor)) throw Error('Repeated catalog cursor');
    if(cursor) seen.add(cursor);
  } while(cursor);
  return rows;
}
export const listLines=cache(async ():Promise<Line[]>=>{
  const c=catalog();
  if(!c) return [];
  const access = { collection: process.env.KISMET_COLLECTION!, apiKey: process.env.KISMET_SERVER_KEY!, baseUrl: 'https://api.ksmt.app/v1' };
  return (await allPages(cursor => readPublishedGroups(access, cursor))).filter(isLine);
});
export const readLine=cache(async (slug:string)=>{
  const c=catalog();
  if (!c) return undefined;
  const listed = (await listLines()).find(g => g.slug === slug);
  if (!listed) return undefined;
  const detail = await c.bookableProductGroup.get(slug, { view: 'published' });
  if (detail.id !== listed.id) return undefined;
  const group = { ...detail, line: listed.line };
  return {group, homes:(await allPages(cursor=>c.vacationRental.list({group:group.slug,cursor,limit:50}))).map(toHome)};
});
