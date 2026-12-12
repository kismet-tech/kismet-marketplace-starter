// Run against the exact TEST deployment and one published property with dated rates.
// No credentials, booking requests or guest sessions are needed.
import assert from 'node:assert/strict';
const listing = new URL(process.argv[2]);
assert.match(listing.pathname, /^\/stays\/[\w-]+\/?$/);
assert.ok(listing.protocol === 'https:' || listing.hostname === 'localhost');
const dateCell = /<t[hd]\b[^>]*>\s*(\d{4}-\d{2}-\d{2})\s*<\/t[hd]>/i;
const load = async (url, ua, accept) => {
  const res = await fetch(url, {headers:{'User-Agent':ua, Accept:accept},redirect:'manual'});
  assert.equal(res.status,200, ua+' '+accept+' '+res.status);
  return [res.headers.get('content-type') || '', await res.text()];
};
const [, rates] = await load(listing.href.replace(/\/$/,'')+'/rates.md','Mozilla/5.0','text/markdown');
const [, twin] = await load(listing.href.replace(/\/$/,'')+'.md','Mozilla/5.0','text/markdown');
for (const mode of ['browser','agent','markdown','google','markdown','agent','browser']) {
  const ua = {browser:'Mozilla/5.0',agent:'ChatGPT-User',markdown:'Mozilla/5.0',google:'Googlebot'}[mode];
  const [type, body] = await load(listing,ua,mode==='markdown'?'text/markdown':'text/html');
  if (mode==='markdown') {
    assert.match(type,/^text\/markdown\b/i);
    assert.equal(body.trim(),twin.trim(),'canonical Markdown differs from property twin');
  } else {
    assert.match(type,/^text\/html\b/i);
    assert.match(body,/application\/ld\+json/i);
    const date = body.match(dateCell)?.[1];
    if (mode==='agent') { assert.ok(date,'no dated cell in agent HTML'); assert.ok(rates.includes(date),'agent date missing from rates twin'); }
    else assert.ok(!date,'agent calendar was served to '+mode);
  }
  console.log('PASS', mode, type);
}
