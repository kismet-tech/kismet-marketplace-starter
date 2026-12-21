import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const sdk = '@kismet-tech/sdk';
export function checkSdkPin(manifest, lock) {
  const pin = manifest.dependencies?.[sdk];
  assert.ok(typeof pin === 'string' && /^\d+\.\d+\.\d+(?:-[\w-]+(?:\.[\w-]+)*)?$/.test(pin),
    'Pin @kismet-tech/sdk to an exact public npm version, not a local archive, range or tag.');
  assert.equal(lock.packages?.['']?.dependencies?.[sdk], pin, 'Regenerate the SDK lockfile pin.');
  const entry = lock.packages['node_modules/' + sdk];
  assert.equal(entry?.version, pin, 'Installed SDK lock entry does not match the manifest.');
  assert.equal(entry.resolved, 'https://registry.npmjs.org/' + sdk + '/-/sdk-' + pin + '.tgz',
    'The SDK must resolve from public npm.');
  assert.match(entry.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/, 'Missing SDK integrity.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const read = name => JSON.parse(readFileSync(new URL('../' + name, import.meta.url), 'utf8'));
  checkSdkPin(read('package.json'), read('package-lock.json'));
}
