import { spawnSync } from 'node:child_process';

if (process.env.KISMET_INSTALLATION_ENVIRONMENT === 'TEST') {
  const npm = process.env.npm_execpath;
  if (!npm) throw new Error('Run npm run build to prepare Marketplace Poppy discovery.');
  const result = spawnSync(process.execPath, [npm, 'run', 'install:poppy'], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = result.status ?? 1;
}
