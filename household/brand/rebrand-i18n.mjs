// Says "Photos" wherever the English texts say "Immich" (values only, never keys).
//   node household/brand/rebrand-i18n.mjs
// Safe to run again. After rebasing onto a new Immich release, take upstream's i18n/en.json as it
// comes and run this, instead of resolving the many one-line conflicts by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../i18n/en.json');
const before = readFileSync(file, 'utf8');
const after = before
  .replaceAll('Immich Photo Server', 'Photos')
  .replaceAll("Immich's", "Photos'")
  .replaceAll('Immich', 'Photos');
if (after === before) {
  console.log('nothing to change');
} else {
  JSON.parse(after); // still valid JSON
  writeFileSync(file, after);
  console.log(`${(before.match(/Immich/g) ?? []).length} replaced in ${file}`);
}
