import { industryWorkflows } from './industry-workflows.mjs';
import { erpCompanies, retired } from './iteration.mjs';
import { canonicalOrigin } from './brand-config.mjs';
import { canList, inquiryEndpoint, render, robots } from './brand-render.mjs';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createGunzip, gunzipSync } from 'node:zlib';
import { pipeline } from 'node:stream/promises';

const relative = (name) => new URL(name, import.meta.url);
const { files } = JSON.parse(await readFile(relative('./snapshot/index.json'), 'utf8'));
const brandAssets = new Set([
  'leanforceai-share.jpg',
  'toronto-cn-tower-hero.webp', 'dallas-skyline-hero.webp', 'dubai-skyline-hero.webp', 'riyadh-skyline-hero.webp',
  'lf-wordmark-dark.png', 'lf-wordmark-white.png', 'lf-symbol-white.png', 'lf-favicon.png', 'lf-favicon.ico', 'lf-favicon-16.png', 'lf-favicon-32.png',
  'footer-abyss.webp', 'automation-delivery.webp', ...industryWorkflows.map(workflow => workflow.image),
  ...erpCompanies.map(([, , , key]) => 'erp-' + key + (['pacific','bulmann','eaton'].includes(key) ? '.png' : '.svg')),
]);
const faviconAliases = new Map([
  ['/favicon.ico', 'lf-favicon.ico'],
  ['/favicon-16x16.png', 'lf-favicon-16.png'],
  ['/favicon-32x32.png', 'lf-favicon-32.png'],
  ['/apple-touch-icon.png', 'lf-favicon.png'],
  ['/brand/favicon.png', 'lf-favicon.png'],
]);
export const publicAssets = [
  '/__review/client.js', '/__review/polish.css', '/hero-calgary.webp', '/hero-calgary-sm.webp',
  ...faviconAliases.keys(), ...Array.from(brandAssets, name => '/brand/' + name),
];
const routes = Object.keys(files).filter(path => files[path].route && path !== '/404.html' && !retired(path));
const production = process.env.LEANFORCE_SITE_MODE === 'production';
const palette = new Map([
  ['#2d5dff','#316b70'], ['#5e83ff','#81bcc0'], ['#8aa6ff','#a9cfd0'], ['#1736b8','#0a1e22'],
  ['#4060ff','#4b878b'], ['#0f1530','#10272b'], ['#14213d','#18363a'],
  ['#2d5bff','#316b70'], ['#2f5bff','#316b70'], ['#2955ff','#316b70'], ['#2d55ff','#316b70'],
  ['#3d5afe','#316b70'], ['#0a1128','#0a1e22'], ['#07091a','#071518'], ['#0a1228','#0a1e22'],
  ['#0b1228','#0a1e22'], ['#4f6fff','#81bcc0'], ['#5b7cff','#81bcc0'],
]);
const cssCache = new Map();
export const browserPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  "connect-src 'self'",
  "frame-src 'none'",
  "form-action 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type });
  res.end(body);
}

function keyFor(url) {
  const path = url.pathname;
  if (files[path + url.search]) return path + url.search;
  if (files[path]) return path;
  if (!path.endsWith('/') && files[path + '/']) return path + '/';
  return undefined;
}

async function streamAsset(req, res, file, type, compressed = false) {
  const info = await stat(file);
  const range = !compressed && req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
  const headers = { 'Content-Type': type };
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, info.size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(info.size - 1, Number(range[2])) : info.size - 1;
    if (start > end || start >= info.size) {
      res.writeHead(416, { ...headers, 'Content-Range': 'bytes */' + info.size });
      res.end();
      return;
    }
    res.writeHead(206, { ...headers, 'Content-Range': 'bytes ' + start + '-' + end + '/' + info.size, 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes' });
    if (req.method === 'HEAD') res.end();
    else await pipeline(createReadStream(file, { start, end }), res);
    return;
  }
  const acceptGzip = compressed && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
  if (acceptGzip) headers['Content-Encoding'] = 'gzip';
  if (!compressed) headers['Accept-Ranges'] = 'bytes';
  if (acceptGzip || !compressed) headers['Content-Length'] = info.size;
  res.writeHead(200, headers);
  if (req.method === 'HEAD') res.end();
  else if (compressed && !acceptGzip) await pipeline(createReadStream(file), createGunzip(), res);
  else await pipeline(createReadStream(file), res);
}

export const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    const path = url.pathname;
    const routePath = path.endsWith('/') ? path : path + '/';
    const robotDirective = robots(routePath);
    if (robotDirective) res.setHeader('X-Robots-Tag', robotDirective);
    res.setHeader('Content-Security-Policy', browserPolicy);
    if (req.method === 'POST' && path === '/api/leanforce-inquiry' && inquiryEndpoint) {
      if (!['http://127.0.0.1:' + port, canonicalOrigin].includes(req.headers.origin) ||
          !req.headers['content-type']?.startsWith('application/x-www-form-urlencoded')) {
        return send(res, 403, 'application/json', '{}');
      }
      let body = '';
      for await (const chunk of req) {
        body += chunk.toString();
        if (body.length > 24_000) return send(res, 413, 'application/json', '{}');
      }
      const input = new URLSearchParams(body);
      const fields = Object.fromEntries([...input].filter(([key]) => /^(name|email|company|role|phone|website|message|budget|service|interest)$/.test(key)));
      if (!fields.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email ?? '') || !fields.message?.trim() ||
          fields.name.length > 120 || fields.email.length > 254 || fields.message.length > 4000) return send(res, 400, 'application/json', '{}');
      try {
        const delivery = await fetch(inquiryEndpoint, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(fields), signal:AbortSignal.timeout(8000), redirect:'error' });
        return send(res, delivery.ok ? 200 : 502, 'application/json', '{}');
      } catch { return send(res, 502, 'application/json', '{}'); }
    }
    if (!['GET','HEAD'].includes(req.method) || path.startsWith('/api/')) {
      return send(res, 405, 'application/json; charset=utf-8', JSON.stringify({ error: 'Submissions are disabled in this local review.' }));
    }
    if (path === '/robots.txt') return send(res, 200, 'text/plain', production ? 'User-agent: *\nAllow: /\nSitemap: ' + canonicalOrigin + '/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n');
    if (path === '/sitemap.xml') {
      const origin = production ? canonicalOrigin : 'http://127.0.0.1:' + port;
      const locations = routes.filter(canList).map(name => '<url><loc>' + origin + name + '</loc></url>').join('');
      return send(res, 200, 'application/xml; charset=utf-8', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + locations + '</urlset>');
    }
    if (path === '/__review/client.js') {
      await streamAsset(req, res, relative('./preview-client.js'), 'text/javascript; charset=utf-8');
      return;
    }
    if (path === '/__review/polish.css') {
      await streamAsset(req, res, relative('./polish.css'), 'text/css; charset=utf-8');
      return;
    }
    const brandAsset = faviconAliases.get(path) ?? path.slice(7);
    if (path.startsWith('/brand/') && brandAssets.has(brandAsset) || faviconAliases.has(path)) {
      const type = brandAsset.endsWith('.ico') ? 'image/x-icon' : brandAsset.endsWith('.png') ? 'image/png'
        : brandAsset.endsWith('.svg') ? 'image/svg+xml' : brandAsset.endsWith('.jpg') ? 'image/jpeg' : 'image/webp';
      await streamAsset(req, res, relative('./brand/' + brandAsset), type);
      return;
    }
    if (['/hero-calgary.webp', '/hero-calgary-sm.webp'].includes(path)) {
      await streamAsset(req, res, relative('./brand/toronto-cn-tower-hero.webp'), 'image/webp');
      return;
    }
    if (retired(path)) return send(res, 410, 'text/html; charset=utf-8', '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page unavailable | LeanForceAI</title><main><h1>This page is unavailable.</h1><a href="/">Back to LeanForceAI</a></main></html>');
    const key = keyFor(url);
    if (req.headers.rsc === '1' || url.searchParams.has('_rsc')) {
      res.writeHead(204);
      res.end();
      return;
    }
    const record = files[key];
    if (record && !record.route) {
      const source = relative('./snapshot/data/' + record.file);
      if (key.endsWith('.css')) {
        if (!cssCache.has(key)) {
          const bytes = await readFile(source);
          const css = (record.gzip ? gunzipSync(bytes) : bytes).toString()
            .replace(/#[\da-f]{6}(?:[\da-f]{2})?(?![\da-f])/gi, color => {
              const base = palette.get(color.slice(0, 7).toLowerCase());
              return base ? base + color.slice(7) : color;
            });
          cssCache.set(key, css);
        }
        return send(res, 200, record.type, req.method === 'HEAD' ? undefined : cssCache.get(key));
      }
      await streamAsset(req, res, source, record.type, record.gzip);
      return;
    }
    const added = !production && routePath === '/__review/routes/';
    const candidate = added ? files['/about/'] : record ?? files['/404.html'];
    if (!candidate || (!record && !added && /\.[a-z\d]+$/i.test(path) && !req.headers.accept?.includes('text/html'))) {
      return send(res, 404, 'text/plain', 'This resource is unavailable in the local snapshot.');
    }
    const status = (record && key !== '/404.html' || added) ? 200 : 404;
    if (req.method === 'HEAD') return send(res, status, 'text/html; charset=utf-8');
    const original = gunzipSync(await readFile(relative('./snapshot/data/' + candidate.file))).toString();
    const markup = render(original, routePath, status, routes);
    send(res, status, 'text/html; charset=utf-8', markup);
  } catch (error) {
    if (!res.headersSent) send(res, 500, 'text/plain; charset=utf-8', 'Local preview could not read this resource.');
    else if (!res.destroyed) res.end();
    if (error?.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error(error);
  }
});

const port = Number(process.env.PORT ?? 4192);
server.listen(port, '127.0.0.1', () => {
  console.log('LeanForce remake at http://127.0.0.1:' + server.address().port + '/');
});
