// Fails when Immich's own name or logo has crept back into what people see (run by household-guard.yml).
//   node household/brand/check-brand.mjs
// Checks the sources, not the build: the logo comes from @immich/ui, so a file that imports Logo or
// immichLogo from there would put Immich's logo back on a page.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const problems = [];

function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.svelte-kit' || name === 'build') continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) yield* files(full);
    else if (/\.(svelte|ts)$/.test(name)) yield full;
  }
}

const uiImport = /import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*['"]@immich\/ui['"]/g;
for (const file of files(path.join(root, 'web/src'))) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(uiImport)) {
    const names = match[1].split(',').map((n) => n.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]);
    for (const bad of ['Logo', 'immichLogo']) {
      if (names.includes(bad)) problems.push(`${path.relative(root, file)}: imports ${bad} from @immich/ui (use $lib/household/brand/Logo.svelte)`);
    }
  }
}

const en = readFileSync(path.join(root, 'i18n/en.json'), 'utf8');
if (/Immich/.test(en)) problems.push('i18n/en.json still says "Immich" (run: node household/brand/rebrand-i18n.mjs)');

const html = readFileSync(path.join(root, 'web/src/app.html'), 'utf8');
if (/Immich/i.test(html.replace(/immich-ui-theme/g, ''))) problems.push('web/src/app.html mentions Immich');

const manifest = JSON.parse(readFileSync(path.join(root, 'web/static/manifest.json'), 'utf8'));
if (manifest.name !== 'Photos' || manifest.short_name !== 'Photos') problems.push('web/static/manifest.json must be named "Photos"');

for (const name of ['favicon.ico', 'favicon-32.png', 'apple-icon-180.png', 'manifest-icon-512.png', 'manifest-icon-512.maskable.png']) {
  try {
    statSync(path.join(root, 'web/static', name));
  } catch {
    problems.push(`web/static/${name} is missing (run: node household/brand/make-icons.mjs)`);
  }
}

if (problems.length) {
  for (const p of problems) console.error(`brand: ${p}`);
  process.exit(1);
}
console.log('brand: OK, no Immich name or logo in the web app sources');
