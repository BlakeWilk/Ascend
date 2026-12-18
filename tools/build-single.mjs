// Builds dist/ascend.html: one self-contained file with all CSS and JavaScript inlined,
// for publishing inside Claude. The service worker and install tags are left out.
// Usage: node tools/build-single.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let html = readFileSync(join(root, 'index.html'), 'utf8');

// Drop the install-only tags.
html = html
  .replace(/<link rel="manifest"[^>]*>\n?/, '')
  .replace(/<link rel="icon"[^>]*>\n?/, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>\n?/, '');

// Inline the stylesheet.
// Inline every local stylesheet (css/app.css and the feature css/x-*.css files).
html = html.replace(/<link rel="stylesheet" href="(css\/[^"]+\.css)">/g, (_, f) => '<style>\n' + readFileSync(join(root, f), 'utf8') + '</style>');

// Inline the scripts in order, as one script so they share scope exactly as they do in the browser.
const srcs = [...html.matchAll(/<script src="([^"]+)"><\/script>\n?/g)].map((m) => m[1]);
const code = srcs.map((s) => '// ---- ' + s + ' ----\n' + readFileSync(join(root, s), 'utf8')).join('\n');
html = html.replace(/(<script src="[^"]+"><\/script>\n?)+/, () => '<script>\n' + code.replace(/<\/script/gi, '<\\/script') + '\n</script>\n');

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/ascend.html'), html);
console.log('Wrote dist/ascend.html (' + Math.round(html.length / 1024) + ' KB) from ' + srcs.length + ' scripts');
