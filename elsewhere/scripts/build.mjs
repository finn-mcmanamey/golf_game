import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const root = new URL('../', import.meta.url);
const source = (file) => new URL(file, root);
const pkg = JSON.parse(await readFile(source('node_modules/three/package.json'), 'utf8'));
const license = await readFile(source('node_modules/three/LICENSE'), 'utf8');
if (pkg.license !== 'MIT' || !license.includes('Permission is hereby granted')) {
  throw new Error('Unexpected Three.js license');
}
const compiled = await build({
  entryPoints: [fileURLToPath(source('src/main.ts'))],
  bundle: true,
  format: 'iife',
  minify: !process.env.DEBUG, // DEBUG=1 keeps names readable for profiling
  legalComments: 'inline',
  target: 'es2022',
  define: {THREE_VERSION: JSON.stringify(pkg.version)},
  write: false,
});
const shell = await readFile(source('src/shell.html'), 'utf8');
const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const bundle = compiled.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = shell.replace('__LICENSE__', () => escapeHtml(license)).replace('__BUNDLE__', () => bundle);
await mkdir(source('dist/'), {recursive: true});
await writeFile(source('dist/elsewhere.html'), html);
await writeFile(source('THREE_LICENSE.txt'), license);
console.log(`dist/elsewhere.html  ${createHash('sha256').update(html).digest('hex')}`);

// Last Train greybox: a second, separate page
const lt = await build({entryPoints: [fileURLToPath(source('src/lasttrain/main.ts'))], bundle: true, format: 'iife', minify: !process.env.DEBUG, legalComments: 'inline', target: 'es2022', write: false});
const ltShell = await readFile(source('src/lasttrain/shell.html'), 'utf8');
const ltHtml = ltShell.replace('__BUNDLE__', () => lt.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'));
await writeFile(source('dist/lasttrain.html'), ltHtml);
console.log(`dist/lasttrain.html  ${(ltHtml.length / 1024).toFixed(0)} KB`);
