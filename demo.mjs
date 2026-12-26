// Local preview of the unpacked release. Only serve files from the production build.
import { readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname } from 'node:path'

const dist = new URL('./dist/', import.meta.url)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

const assets = readdirSync(new URL('assets/', dist)).map((name) => 'assets/' + name)
const files = new Map()
for (const path of ['index.html', 'miningly.svg', 'licenses.txt', ...assets]) {
  const type = types[extname(path)]
  if (!type) throw new Error('Unsupported file in the demo build: ' + path)
  files.set('/' + path, { type, body: readFileSync(new URL(path, dist)) })
}

const port = Number(process.env.PORT ?? 4173)
createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const path = request.url.split('?')[0]
  // React Router handles unknown page URLs. Never substitute HTML for missing assets.
  const isPage = !path.startsWith('/assets/') && !path.includes('.')
  const file = files.get(isPage ? '/index.html' : path)
  if (!file) {
    response.writeHead(404).end()
    return
  }
  response.writeHead(200, {
    'Content-Type': file.type,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  })
  response.end(file.body)
}).listen(port, '127.0.0.1', () => console.log(`Miningly · http://127.0.0.1:${port}/`))
