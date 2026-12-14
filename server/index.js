import 'dotenv/config';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const dev = process.argv.includes('--dev');
const app = createApp({ dev });
const redirects = { '/contact.html': '/#contact', '/education.html': '/#journey', '/experiences.html': '/#work', '/index.html': '/' };
for (const [from, to] of Object.entries(redirects)) app.get(from, (_req, res) => res.redirect(301, to));
if (dev) {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
} else {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  app.use(express.static(dist, { dotfiles: 'deny' }));
  app.get('/{*path}', (_req, res) => res.sendFile(`${dist}index.html`));
}
const port = Number(process.env.PORT || 4174);
const host = process.env.HOST || '127.0.0.1';
app.listen(port, host, () => console.log(`Portfolio: http://${host}:${port}`));
