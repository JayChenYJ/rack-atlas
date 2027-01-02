import { execFileSync } from 'node:child_process';
/* Builds docs/, the folder a static host serves, from app/ (the same files as the claude.ai page) and src/. */
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync as rd, writeFileSync as wr, mkdirSync, copyFileSync as cp, rmSync, readdirSync } from 'node:fs';
const out = process.env.OUT || 'docs', cfg = process.env.CONFIG || 'src/config.js';
/* A file that doesn't parse would take the app down for everyone, so stop here instead. */
for (const f of ['app/app.js', 'src/site.js', 'src/sw.js', 'push/worker.js']) execFileSync(process.execPath, ['--check', f], { stdio: 'inherit' });
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
await build({ entryPoints: ['src/cloud.js'], bundle: true, minify: true, format: 'iife', target: 'es2021', outfile: out + '/cloud.js', legalComments: 'none' });
for (const f of ['app.css', 'app.js', 'outlets.json', 'map.json', 'postal.json']) cp('app/' + f, out + '/' + f);
for (const f of readdirSync('icons')) cp('icons/' + f, out + '/' + f);
cp(cfg, out + '/config.js'); cp('src/site.js', out + '/site.js');
wr(out + '/manifest.webmanifest', JSON.stringify({ name: 'Rack Atlas', short_name: 'Rack Atlas', description: 'Find an Anytime Fitness in Singapore and track your lifts.', start_url: './', scope: './', display: 'standalone', background_color: '#4f2396', theme_color: '#ffd60a', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }));
const h = createHash('sha256'); for (const f of readdirSync(out).sort()) h.update(rd(out + '/' + f)); h.update(rd('app/index.html')); h.update(rd('src/sw.js')); const v = h.digest('hex').slice(0, 12);
const html = rd('app/index.html', 'utf8').replace('<html lang="en">', `<html lang="en" data-version="${v}">`).replace(/<meta name="claude:search"[^>]*>\n/, '<meta name="description" content="Find the nearest Anytime Fitness in Singapore and track your lifts. Unofficial.">\n<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="theme-color" content="#ffd60a"><meta name="apple-mobile-web-app-title" content="Rack Atlas">\n')
  .replace('href="app.css"', `href="app.css?v=${v}"`).replace('<script src="app.js"></script>', ['config', 'cloud', 'app', 'site'].map(n => `<script src="${n}.js?v=${v}"></script>`).join('\n'));
if (!html.includes('site.js')) throw new Error('index.html changed shape');
wr(out + '/index.html', html); wr(out + '/version.json', JSON.stringify({ v })); wr(out + '/.nojekyll', '');
wr(out + '/sw.js', rd('src/sw.js', 'utf8').replace('VERSION', v).replace('CORELIST', JSON.stringify(['./', ...['app.css', 'config.js', 'cloud.js', 'app.js', 'site.js', 'outlets.json', 'map.json', 'postal.json'].map(f => f + '?v=' + v), 'manifest.webmanifest'])));
console.log('built', out, v);
