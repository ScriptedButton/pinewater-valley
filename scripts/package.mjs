import { readFileSync as read, writeFileSync, mkdirSync, cpSync, readdirSync } from 'node:fs'
const assets = {}
for (const name of readdirSync('dist')) {
  const type = {
    html: 'text/html',
    css: 'text/css',
    js: 'text/javascript',
    woff2: 'font/woff2',
    txt: 'text/plain',
  }[name.split('.').pop()]
  if (type) assets['/' + name] = [type, read('dist/' + name, 'base64')]
}
mkdirSync('dist/server', { recursive: true })
cpSync('.openai', 'dist/.openai', { recursive: true })
cpSync('drizzle', 'dist/drizzle', { recursive: true })
writeFileSync(
  'dist/server/index.js',
  read('worker/rooms.js', 'utf8').replace('export async', 'async') +
    `
const assets=${JSON.stringify(assets)}
export default {async fetch(req,env){
  const path=new URL(req.url).pathname
  if(path==='/room')return rooms(req,env.DB)
  const item=assets[path==='/'?'/index.html':path]
  if(!item)return new Response('Not found',{status:404})
  return new Response(Uint8Array.from(atob(item[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':item[0],'Cache-Control':'no-cache'}})
}}
`,
)
