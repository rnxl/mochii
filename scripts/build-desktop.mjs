import { build } from 'esbuild';
import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { staticFiles } from './build-static.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stage = path.join(root, '.desktop-build');
if (path.dirname(stage) !== root) throw new Error('Invalid staging directory');
await rm(stage, { recursive: true, force: true });
await mkdir(path.join(stage, 'runtime'), { recursive: true });
await build({ entryPoints: [path.join(root, 'server.mjs')], outfile: path.join(stage, 'runtime/server.mjs'), bundle: true, platform: 'node', format: 'esm', target: 'node22', banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, external: ['bufferutil', 'utf-8-validate'] });
for (const file of [...staticFiles, 'browser-tools/liquid-glass.css', 'browser-tools/desktop-ui.js']) {
  const target = path.join(stage, 'site', file);
  await mkdir(path.dirname(target), { recursive: true }); await cp(path.join(root, file), target);
}
for (const name of ['@fontsource/inter','@fortawesome/fontawesome-free','@mercuryworkshop/bare-mux','@mercuryworkshop/epoxy-transport','@ruffle-rs/ruffle','codemirror','jszip','material-symbols']) {
  await cp(path.join(root, 'node_modules', name), path.join(stage, 'site/vendor-packages', name), { recursive: true, dereference: true, filter: source => !source.endsWith('.map') });
}
for (const name of ['main.cjs','preload.cjs']) await cp(path.join(root, 'desktop', name), path.join(stage, name));
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
await writeFile(path.join(stage, 'package.json'), JSON.stringify({ name: 'mochii-desktop', productName: 'Mochii', version: pkg.version, description: 'Your browser, hosted on your computer.', author: 'Mochii contributors', main: 'main.cjs', license: 'SEE LICENSE IN site/LICENSE' }, null, 2));
console.log('Desktop package staged with bundled server and local assets.');
