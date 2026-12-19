// Bumps expo.version in app.json (the Play Store's versionName). The versionCode is kept on EAS
// (appVersionSource: "remote", autoIncrement), so it is not touched here.
// Usage: node scripts/bump-version.mjs [patch|minor|major|<x.y.z>]   (default: patch)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'app.json');
const source = readFileSync(file, 'utf8');
const current = JSON.parse(source).expo.version;

function nextVersion(version, how = 'patch') {
  if (/^\d+\.\d+\.\d+$/.test(how)) return how;
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) throw new Error(`expo.version "${version}" is not x.y.z`);
  const [major, minor, patch] = match.slice(1).map(Number);
  if (how === 'major') return `${major + 1}.0.0`;
  if (how === 'minor') return `${major}.${minor + 1}.0`;
  if (how === 'patch') return `${major}.${minor}.${patch + 1}`;
  throw new Error(`Unknown bump "${how}". Use patch, minor, major or x.y.z.`);
}

const next = nextVersion(current, process.argv[2]);
// Replace the text, not the parsed JSON, so the rest of app.json keeps its formatting.
const updated = source.replace(`"version": "${current}"`, `"version": "${next}"`);
if (JSON.parse(updated).expo.version !== next) throw new Error('Could not update expo.version in app.json');
writeFileSync(file, updated);
console.log(`expo.version ${current} -> ${next}`);
