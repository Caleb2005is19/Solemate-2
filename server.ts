import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import apiRouter, { buildSeoMetadata } from './api/[...path].ts';

dotenv.config();

function escapeHtmlText(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function injectSeoIntoHtmlShell(template: string, meta: Awaited<ReturnType<typeof buildSeoMetadata>>): string {
  if (!meta) return template;

  const escapedTitle = escapeHtmlText(meta.title);
  const escapedDesc = escapeHtmlText(meta.description);
  const escapedCanonical = escapeHtmlText(meta.canonicalUrl);
  const escapedImg = escapeHtmlText(meta.ogImage);
  const robotsValue = meta.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';

  let out = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`)
    .replace(/<meta name="description"[^>]*>/i, `<meta name="description" content="${escapedDesc}" />`)
    .replace(/<meta name="robots"[^>]*>/i, `<meta name="robots" content="${robotsValue}" />`)
    .replace(/<meta property="og:type"[^>]*>/i, `<meta property="og:type" content="${meta.ogType}" />`)
    .replace(/<meta property="og:url"[^>]*>/i, `<meta property="og:url" content="${escapedCanonical}" />`)
    .replace(/<meta property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapedTitle}" />`)
    .replace(/<meta property="og:description"[^>]*>/i, `<meta property="og:description" content="${escapedDesc}" />`)
    .replace(/<meta property="og:image"[^>]*>/i, `<meta property="og:image" content="${escapedImg}" />`)
    .replace(/<meta name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${escapedTitle}" />`)
    .replace(/<meta name="twitter:description"[^>]*>/i, `<meta name="twitter:description" content="${escapedDesc}" />`)
    .replace(/<meta name="twitter:image"[^>]*>/i, `<meta name="twitter:image" content="${escapedImg}" />`);

  const extraHeadTags: string[] = [];
  if (!meta.noindex) {
    extraHeadTags.push(`<link rel="canonical" href="${escapedCanonical}" data-ssr-seo="true" />`);
  }
  for (const schema of meta.schemas) {
    const safeJson = JSON.stringify(schema)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026');
    extraHeadTags.push(`<script type="application/ld+json" data-ssr-seo="true">${safeJson}</script>`);
  }

  if (extraHeadTags.length > 0) {
    out = out.replace('</head>', `  ${extraHeadTags.join('\n  ')}\n  </head>`);
  }

  if (meta.bodyHtml) {
    out = out.replace('<div id="root">', `<div id="root">\n    <div id="ssr-seo-fallback">${meta.bodyHtml}</div>`);
  }

  return out;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use the API router for /api/*, /sitemap.xml, and /merchant-feed.xml routes
  app.use(apiRouter);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    // Inject Firestore product/collection SEO metadata on initial HTML GET before Vite SPA fallback
    app.get(['/product/:id', '/shop', '/shop/:collectionSlug'], async (req, res, next) => {
      try {
        const meta = await buildSeoMetadata(req.path);
        if (!meta) return next();
        const rawTemplate = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const enriched = injectSeoIntoHtmlShell(transformed, meta);
        return res.status(meta.statusCode).set({ 'Content-Type': 'text/html' }).end(enriched);
      } catch {
        return next();
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));

    app.get(['/product/:id', '/shop', '/shop/:collectionSlug'], async (req, res, next) => {
      try {
        const meta = await buildSeoMetadata(req.path);
        if (!meta) return next();
        const distHtml = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8');
        const enriched = injectSeoIntoHtmlShell(distHtml, meta);
        return res.status(meta.statusCode).set({ 'Content-Type': 'text/html' }).end(enriched);
      } catch {
        return next();
      }
    });

    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Only listen if not in a serverless environment (like Vercel)
  if (!process.env.VERCEL) {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }

  return app;
}

const appPromise = startServer();
export default appPromise;
