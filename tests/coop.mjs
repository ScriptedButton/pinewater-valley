import { createRequire } from 'node:module'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import { rooms } from '../worker/rooms.js'
import { database } from '../scripts/local-db.mjs'
const require = createRequire(import.meta.url)
const db = database()
const api = async (path, opts) => rooms(new Request('http://localhost' + path, opts), db)
function player() {
  delete require.cache[require.resolve('./browser.cjs')]
  const env = require('./browser.cjs')
  Object.assign(env, { fetch: api, crypto, AbortSignal })
  return (script) => vm.runInContext(script, env)
}
const a = player(),
  b = player()
for (const run of [a, b]) run("save(); const original=S; openMenu('coop')")
await a('enterFarm("", "Rowan")')
const code = a('onlineFarm.code')
await b('enterFarm("' + code + '","Willow")')
const sync = 'syncFarm(onlineFarm)'
await a(sync)
await b(sync)
assert.equal(a('S.seed'), b('S.seed'))
assert.equal(a('onlineFarm.players[0].name'), 'Willow')
for (const run of [a, b])
  run('closeMenu();moveFriends(.05);paint();switchCamera();paint();miniMap();farm(S.built[0])')
await Promise.all([a(sync), b(sync)])
for (const run of [a, b]) await run(sync)
assert.equal(a("stat('harvest')") + b("stat('harvest')"), 1)
a('farm(S.built[0]); p.x=91; S.removed["20,20tree"]=S.time+800; S.built.push({x:340,y:10,k:"lamp"})')
await a(sync)
await b(sync)
assert.equal(b('onlineFarm.players[0].tx'), 91)
assert.equal(b('S.built[0].crop'), 0)
assert(b('S.removed["20,20tree"]>S.time'))
assert(b("S.built.some(o=>o.k==='lamp')"))
for (const run of [a, b]) {
  run('leaveFarm()')
  assert(run('S===original&&readSave().seed===original.seed'))
}
console.log('Two-player co-op passed')
const join = async (token) =>
  api('/room', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, token, name: 'Visitor', x: 0, y: 0, angle: 0 }),
  })
const tokens = Array.from({ length: 5 }, () => crypto.randomUUID())
for (const token of tokens.slice(0, 4)) assert.equal((await join(token)).status, 200)
assert.equal((await join(tokens[4])).status, 409)
assert.equal((await join(tokens[0])).status, 200)
console.log('Room capacity and reconnect passed')
