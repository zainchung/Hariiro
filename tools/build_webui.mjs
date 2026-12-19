// Web UI prototype: node tools/build_webui.mjs [target folder] [--language zh-CN] [--serve [port]]
// --language: the language until the page has its own setting (the skin's is in Panels UI's variables).
// Puts webui/, the dictionary and the pictures it uses into one template folder (default dist/webui/hariiro).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), serve = args.indexOf('--serve');
const out = path.resolve(args[0] && !args[0].startsWith('--') ? args[0] : path.join(root, 'dist/webui/hariiro'));
const language = args.includes('--language') ? args[args.indexOf('--language') + 1] : '';
// Every accent (with its light/ icons) and every wallpaper: the ☰ menu offers them.
export const EXTRA = ['js/hariiro_i18n.js', 'js/hariiro_lyric_tools.js', 'js/hariiro_theme.js', 'js/hariiro_share_links.js', 'js/hariiro_share_card.js', 'images/wallpapers', 'images/controls'];

fs.mkdirSync(out, { recursive: true });
fs.cpSync(path.join(root, 'webui'), out, { recursive: true, filter: s => !['package.json', 'README.md'].includes(path.basename(s)) });
for (const f of EXTRA) fs.cpSync(path.join(root, f), path.join(out, f), { recursive: true, filter: s => path.basename(s) !== 'README.md' });
fs.writeFileSync(path.join(out, 'js/defaults.js'), `globalThis.HARIIRO_DEFAULTS = ${JSON.stringify(language ? { 'hariiro.language': language } : {})};\n`);
console.log('built ' + out);

if (serve >= 0) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
  const port = Number(args[serve + 1]) || 8123;
  http.createServer((q, r) => {
    const f = path.join(out, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    if (!f.startsWith(out) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'Content-Type': (types[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(r);
  }).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
}
