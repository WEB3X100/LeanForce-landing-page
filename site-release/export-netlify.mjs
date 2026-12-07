import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const publishDir = fileURLToPath(new URL('./dist', import.meta.url));
const manifest = JSON.parse(await readFile(new URL('./snapshot/index.json', import.meta.url), 'utf8'));
process.env.LEANFORCE_SITE_MODE = process.env.CONTEXT && process.env.CONTEXT !== 'production' ? 'preview' : 'production';
process.env.LEANFORCE_INQUIRY_ENDPOINT = '';
process.env.LEANFORCE_NETLIFY_FORMS = process.env.LEANFORCE_SITE_MODE === 'production' ? '1' : '';
process.env.PORT = '0';
const { browserPolicy, publicAssets, server } = await import('./preview.mjs');

try {
  if (!server.listening) await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const paths = [...new Set([...Object.keys(manifest.files), ...publicAssets, '/robots.txt', '/sitemap.xml'])];
  for (let index = 0; index < paths.length; index += 16) {
    await Promise.all(paths.slice(index, index + 16).map(async path => {
      const isPage = manifest.files[path]?.route;
      const name = decodeURIComponent(path.slice(1)) + (isPage && path.endsWith('/') ? 'index.html' : '');
      const destination = resolve(publishDir, name);
      if (!destination.startsWith(publishDir + sep)) throw new Error('Invalid export path: ' + path);
      const response = await fetch(origin + path, { headers: { accept: isPage ? 'text/html' : '*/*' } });
      if (!response.ok && !(path === '/404.html' && response.status === 404)) {
        throw new Error(path + ' returned ' + response.status);
      }

      await mkdir(dirname(destination), { recursive: true });
      if (!isPage) {
        await writeFile(destination, Buffer.from(await response.arrayBuffer()));
        return;
      }
      const robots = response.headers.get('x-robots-tag');
      const html = (await response.text()).replace(/<meta\b[^>]*\bname="robots"[^>]*>/gi, '');
      await writeFile(destination, robots ? html.replace('</head>', '<meta name="robots" content="' + robots + '"></head>') : html);
    }));
  }
  await writeFile(resolve(publishDir, '_headers'), '/*\n  Content-Security-Policy: ' + browserPolicy + '\n  X-Content-Type-Options: nosniff\n');
  if (process.env.LEANFORCE_NETLIFY_FORMS) {
    await writeFile(resolve(publishDir, 'inquiry-form.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>Inquiry form | LeanForceAI</title><a href="/contact/">Contact LeanForceAI</a>
<form name="leanforce-inquiry" method="post" data-netlify="true" netlify-honeypot="bot-field" hidden>
<input type="hidden" name="form-name" value="leanforce-inquiry"><input name="bot-field">
<input name="name"><input name="email" type="email"><input name="company"><input name="phone" type="tel">
<input name="topic"><textarea name="message"></textarea></form></html>`);
  }
  console.log('Exported ' + paths.length + ' pages and assets to ' + publishDir);
} finally {
  server.close();
}
