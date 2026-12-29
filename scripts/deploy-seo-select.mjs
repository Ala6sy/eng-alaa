/**
 * Upload only SEO / public HTML assets (never data.json or config.php).
 * Run after: npm run build:hostinger
 * Usage: node scripts/deploy-seo-select.mjs
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import SftpClient from 'ssh2-sftp-client';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const localRoot = path.join(root, 'hostinger_upload');
const backupDir = path.join(root, '_deploy_backups', new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19));

const REL_FILES = [
  'index.html',
  'robots.txt',
  'alaa-sitemap.xml',
  'profile.html',
  'student-projects.html',
  'opengraph.jpg',
  'favicon.svg',
];

function loadEnvLocal() {
  const env = {};
  for (const line of readFileSync(path.join(root, '.env.local'), 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i < 0) continue;
    let v = t.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    env[t.slice(0, i).trim()] = v;
  }
  return env;
}

const env = loadEnvLocal();
const remoteBase = (env.SFTP_REMOTE_PATH || '/public_html').replace(/\/$/, '');
const keyPath = path.resolve(root, env.SFTP_PRIVATE_KEY || '.deploy-keys/id_ed25519');

if (!existsSync(path.join(localRoot, 'index.html'))) {
  console.error('Run npm run build:hostinger first.');
  process.exit(1);
}

mkdirSync(backupDir, { recursive: true });

/** Hashed bundles referenced by index.html */
const indexHtml = readFileSync(path.join(localRoot, 'index.html'), 'utf8');
const assetRefs = [...indexHtml.matchAll(/\/assets\/([^"'\s>]+)/g)].map((m) => m[1]);
for (const a of assetRefs) {
  const rel = `assets/${a}`;
  if (!REL_FILES.includes(rel)) REL_FILES.push(rel);
}

const sftp = new SftpClient();
await sftp.connect({
  host: env.SFTP_HOST,
  port: Number(env.SFTP_PORT || 65002),
  username: env.SFTP_USER,
  privateKey: readFileSync(keyPath),
  readyTimeout: 120000,
});

console.log('Backup folder:', backupDir);
const uploaded = [];

for (const rel of REL_FILES) {
  const local = path.join(localRoot, rel);
  if (!existsSync(local)) {
    console.warn('  skip (missing locally):', rel);
    continue;
  }
  const remote = `${remoteBase}/${rel.replace(/\\/g, '/')}`;
  try {
    const buf = await sftp.get(remote);
    const backupPath = path.join(backupDir, rel);
    mkdirSync(path.dirname(backupPath), { recursive: true });
    writeFileSync(backupPath, buf);
  } catch {
    console.warn('  no remote backup (new file?):', rel);
  }
  await sftp.mkdir(path.posix.dirname(remote), true);
  await sftp.fastPut(local, remote);
  uploaded.push(rel);
  console.log('  ✓', rel);
}

await sftp.end();
console.log(`Uploaded ${uploaded.length} files. Backup: ${backupDir}`);