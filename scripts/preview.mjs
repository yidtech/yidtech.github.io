import http from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '..', 'dist')
const port = Number(process.env.PORT || 4173)

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
}

if (!existsSync(distDir)) {
  console.error('dist/ not found. Run `npm run build` first.')
  process.exit(1)
}

function resolveFile(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split('?')[0])
  const safePath = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, '')
  const fullPath = path.join(distDir, safePath)

  const candidates = [
    fullPath,
    path.join(fullPath, 'index.html'),
    `${fullPath}.html`,
  ]

  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return candidate
    }
  }
  return null
}

const server = http.createServer((req, res) => {
  const reqUrl = req.url || '/'
  const filePath = resolveFile(reqUrl)

  if (filePath) {
    const ext = path.extname(filePath).toLowerCase()
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' })
    res.end(readFileSync(filePath))
    return
  }

  // Fallback 404 (check sub-portal 404.html first, then root 404.html)
  const segments = reqUrl.split('?')[0].split('/').filter(Boolean)
  const subNotFound = segments.length > 0 ? path.join(distDir, segments[0], '404.html') : null
  const rootNotFound = path.join(distDir, '404.html')

  if (subNotFound && existsSync(subNotFound)) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(readFileSync(subNotFound))
  } else if (existsSync(rootNotFound)) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(readFileSync(rootNotFound))
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('404 Not Found')
  }
})

server.listen(port, () => {
  console.log(`YIDTech Portal preview running at http://localhost:${port}/`)
  console.log(`Invitation Docs preview at        http://localhost:${port}/invitation-portal/`)
})
