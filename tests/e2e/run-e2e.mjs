import { spawn } from 'node:child_process'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'

const root = resolve('.output/public')
const port = Number(process.env.PORT || 4173)

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
}

const server = createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0] || '/'
  const safePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
  let filePath = join(root, safePath)

  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    filePath = join(root, '200.html')
  }

  const ext = extname(filePath)
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' })
  createReadStream(filePath).pipe(res)
})

await new Promise((resolveListen) => {
  server.listen(port, '127.0.0.1', resolveListen)
})

const pwBin = resolve('node_modules/.bin/playwright' + (process.platform === 'win32' ? '.cmd' : ''))
const child = spawn(pwBin, ['test', ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, E2E_MANAGED: '1' }
})

child.on('exit', (code) => {
  server.closeAllConnections?.()
  server.close(() => process.exit(code ?? 1))
  setTimeout(() => process.exit(code ?? 1), 200).unref()
})
