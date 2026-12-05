// Serves the production build in dist/ (after `npm run build`), e.g. to share
// through a tunnel such as ngrok. Usage: node scripts/serve-dist.mjs [port]
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'

const ROOT = resolve('dist')
const PORT = Number(process.argv[2]) || 4173
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
}

async function find(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^([/\\])+/, '')
  const file = join(ROOT, clean)
  if (!file.startsWith(ROOT)) return null // no path traversal
  for (const f of [file, join(file, 'index.html'), `${file}.html`]) {
    try {
      if ((await stat(f)).isFile()) return f
    } catch {
      /* try the next candidate */
    }
  }
  return null
}

createServer(async (req, res) => {
  const file = await find(req.url || '/')
  const target = file ?? join(ROOT, '404.html')
  try {
    const body = await readFile(target)
    res.writeHead(file ? 200 : 404, {
      'Content-Type': TYPES[extname(target)] ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': target.endsWith('.html') ? 'no-cache' : 'public, max-age=3600',
    })
    res.end(body)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found')
  }
}).listen(PORT, () => console.log(`Serving dist/ on http://localhost:${PORT}`))
