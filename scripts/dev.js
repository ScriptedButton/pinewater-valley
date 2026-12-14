import {database} from "./local-db.mjs"
import {rooms} from "../worker/rooms.js"
const db=database()
// Local dev server for Pinewater Valley. Serves dist/ and reloads the page when
// a file changes. Stylesheets are swapped in place. The game saves on reload.
// Usage: npm run dev [-- --open] [-- --port 8080]
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { watch } from 'node:fs'
import { join, extname, normalize, sep } from 'node:path'
import { exec } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../dist/', import.meta.url))
const args = process.argv.slice(2)
const port = Number(args[args.indexOf('--port') + 1]) || Number(process.env.PORT) || 8000
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}
const client = `<script>
new EventSource('/__reload').onmessage = (e) => {
  if (e.data.endsWith('.css'))
    for (const l of document.querySelectorAll('link[rel=stylesheet]')) l.href = l.href.split('?')[0] + '?' + Date.now()
  else location.reload()
}
</script>`
const listeners = new Set()

const server = createServer(async (req, res) => {
  let path
  try {
    path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  } catch {
    return send(res, 400, 'Bad request')
  }
  if(path === "/room"){
    const result=await rooms(new Request("http://localhost/room",{method:req.method,headers:req.headers,body:req.method==="POST"?req:null,duplex:"half"}),db)
    res.writeHead(result.status,Object.fromEntries(result.headers))
    return res.end(await result.text())
  }
  if (path === '/__reload') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    })
    res.write(': connected\n\n')
    listeners.add(res)
    req.on('close', () => listeners.delete(res))
    return
  }
  const file = normalize(join(root, path === '/' ? '/index.html' : path))
  if (!file.startsWith(root.replace(/[\\/]$/, '') + sep)) return send(res, 403, 'Forbidden')
  try {
    if (!(await stat(file)).isFile()) throw 0
    let body = await readFile(file)
    if (extname(file) === '.html') body = body.toString().replace('</body>', client + '\n</body>')
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    res.end(body)
  } catch {
    send(res, 404, 'Not found')
  }
})
function send(res, code, text) {
  res.writeHead(code, { 'Content-Type': 'text/plain' })
  res.end(text)
}

// Editors often write a file several times in a row, so wait for a quiet moment.
let timer, changed
watch(root, { recursive: true }, (event, name) => {
  if (!name) return
  changed = name
  clearTimeout(timer)
  timer = setTimeout(() => {
    console.log(new Date().toLocaleTimeString(), 'changed', changed)
    for (const res of listeners) res.write('data: ' + changed.replaceAll('\\', '/') + '\n\n')
  }, 120)
})

server.listen(port, '127.0.0.1', () => {
  const address = 'http://localhost:' + port + '/'
  console.log('Pinewater dev server ready at ' + address)
  console.log('Watching dist/ for changes. Press Ctrl+C to stop.')
  if (args.includes('--open'))
    exec(
      (process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open') +
        ' ' +
        address,
    )
})
server.on('error', (e) => {
  console.error(
    e.code === 'EADDRINUSE' ? 'Port ' + port + ' is busy. Try: npm run dev -- --port 8080' : e.message,
  )
  process.exit(1)
})
