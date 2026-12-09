// Copies the built single-file game into web/index.html, the folder Tauri packages.
// Keeps the desktop shell independent of game code: it only needs ../dist/elsewhere.html.
import {copyFile, mkdir} from 'node:fs/promises';
await mkdir(new URL('web/', import.meta.url), {recursive: true});
await copyFile(new URL('../dist/elsewhere.html', import.meta.url), new URL('web/index.html', import.meta.url));
console.log('web/index.html ready');
