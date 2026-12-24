// Fails the build when a page references an Astro component script chunk that was
// not emitted (withastro/astro#17366 dropped such scripts on some 7.2.x builds), or
// when no page ships a module script at all. Small bundled scripts are inlined by
// Astro, so zero chunk references is fine as long as module scripts are present.
// Runs after `astro build`; the client output lives in dist/client.
import { readdir, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

const clientDir = process.argv[2] ?? 'dist/client';
const assetsDir = join(clientDir, '_astro');
const referencePattern = /[\w.-]*_astro_type_script_[^"'\s)]+\.js/g;

async function listFiles(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

const files = await listFiles(clientDir);
const emitted = new Set(
  files.filter((file) => file.startsWith(assetsDir)).map((file) => basename(file))
);

const references = new Map();
let moduleScripts = 0;
for (const file of files.filter((path) => /\.(html|js)$/.test(path))) {
  const content = await readFile(file, 'utf8');
  if (file.endsWith('.html')) {
    moduleScripts += content.match(/<script[^>]*type="module"/g)?.length ?? 0;
  }
  for (const [match] of content.matchAll(referencePattern)) {
    const name = basename(match);
    if (!references.has(name)) references.set(name, file);
  }
}

const missing = [...references].filter(([name]) => !emitted.has(name));

if (moduleScripts === 0) {
  console.error(`check-built-scripts: no page in ${clientDir} ships a module script.`);
  process.exit(1);
}

if (missing.length > 0) {
  for (const [name, file] of missing) {
    console.error(`check-built-scripts: ${file} references ${name}, which was not emitted.`);
  }
  process.exit(1);
}

process.stdout.write(
  `check-built-scripts: ${moduleScripts} module script(s), ${references.size} external chunk(s), none missing.\n`
);
