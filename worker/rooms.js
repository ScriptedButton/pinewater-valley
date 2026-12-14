const reply = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const random = () => crypto.getRandomValues(new Uint32Array(1))[0]
const kinds = 'plot sprinkler coop barn silo bin well cabin lodge bench fence lamp fire'.split(' ')
function tile(o) {
  if (!kinds.includes(o.k) || ![o.x, o.y].every((n) => Number.isFinite(n) && Math.abs(n) < 1e7)) throw Error()
  const t = { x: o.x, y: o.y, k: o.k }
  for (const key of ['crop', 'grow', 'wet', 'sown', 'charm', 'echo', 'rate', 'at']) {
    if (o[key] != null) {
      if (!Number.isFinite(o[key]) || o[key] < 0 || o[key] > 1e10) throw Error()
      t[key] = o[key]
    }
  }
  if (t.crop != null && (![0, 1, 2, 3].includes(t.crop) || t.grow == null)) throw Error()
  return t
}
function key(o) {
  return o.x + ',' + o.y
}
const clean = (s, n) =>
  String(s || '')
    .replace(/[<>\x00-\x1f&"']/g, '')
    .trim()
    .slice(0, n)
export async function rooms(request, db) {
  if (request.method !== 'POST' || request.headers.get('content-type') !== 'application/json')
    return reply({ error: 'Use JSON' }, 400)
  const raw = await request.text()
  if (raw.length > 64000) return reply({ error: 'Update too large' }, 413)
  const sql = (q, ...params) => db.prepare(q).bind(...params)
  const now = Date.now()
  let b, code, token, pose, changes, farm
  try {
    b = JSON.parse(raw)
    code = b.code
    token = b.token
    if (!/^[a-f0-9-]{36}$/.test(token) || typeof token !== 'string') throw Error()
    if (b.create) {
      code = Array.from({ length: 8 }, () => alphabet[random() % 32]).join('')
      farm = { tiles: {}, removed: {} }
      if (b.start.length !== 15) throw Error()
      for (const item of b.start) {
        const o = tile(item)
        farm.tiles[key(o)] = { ...o, rev: 0, at: 0, rate: 1.12 }
      }
    }
    if (typeof code !== 'string' || !/^[A-Z2-9]{8}$/.test(code)) throw Error()
    if (![b.x, b.y, b.angle].every((n) => Number.isFinite(n) && Math.abs(n) < 1e7)) throw Error()
    pose = JSON.stringify({
      id: token.slice(0, 8),
      name: clean(b.name, 16) || 'Farmer',
      x: b.x,
      y: b.y,
      angle: b.angle,
      dir: [0, 1, 2].includes(b.dir) ? b.dir : 0,
      left: !!b.left,
      car: !!b.car,
      note: clean(b.note, 55),
    })
    changes = (b.changes || []).map((a) => {
      if (a.resource) {
        if (!/^-?[\d.]+,-?[\d.]+[a-zA-Z]+~?$/.test(a.resource) || !Number.isFinite(a.until)) throw Error()
        return { resource: a.resource, until: a.until }
      }
      return { o: tile(a.o), del: !!a.del, rev: a.rev }
    })
  } catch {
    return reply({ error: 'Check the room code and try again.' }, 400)
  }
  if (b.create) {
    await sql(
      'INSERT INTO valleys(code,seed,born,farm) VALUES(?,?,?,?)',
      code,
      (random() % 2147483646) + 1,
      now,
      JSON.stringify(farm),
    ).run()
    await sql(
      'DELETE FROM valleys WHERE max(born,active)<? AND NOT EXISTS (SELECT 1 FROM visitors WHERE visitors.code=valleys.code AND seen>?)',
      now - 86400000,
      now - 86400000,
    ).run()
  }
  if (b.leave) {
    await db.batch([
      sql(
        'UPDATE valleys SET active=? WHERE code=? AND EXISTS (SELECT 1 FROM visitors WHERE code=? AND token=?)',
        now,
        code,
        code,
        token,
      ),
      sql('DELETE FROM visitors WHERE code=? AND token=?', code, token),
    ])
    return reply({})
  }
  // Admission and heartbeat share a transaction. Never expose another player's session token.
  const since = now - 20000
  const [room, write, peers] = await db.batch([
    sql(
      'SELECT seed,born,revision,CASE WHEN revision=? THEN NULL ELSE farm END AS farm FROM valleys WHERE code=?',
      changes.length ? -1 : (b.revision ?? -1),
      code,
    ),
    sql(
      `INSERT INTO visitors(code,token,seen,pose) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM valleys WHERE code=?)
      AND (SELECT count(*) FROM visitors WHERE code=? AND token<>? AND seen>?)<4
      ON CONFLICT(code,token) DO UPDATE SET seen=excluded.seen,pose=excluded.pose`,
      code,
      token,
      now,
      pose,
      code,
      code,
      token,
      since,
    ),
    sql('SELECT pose FROM visitors WHERE code=? AND token<>? AND seen>?', code, token, since),
  ])
  const r = room.results[0]
  if (!r) return reply({ error: 'Room not found. Check your code.' }, 404)
  if (!write.meta.changes) return reply({ error: 'All four farmhands are here. Try again later.' }, 409)
  const time = (now - r.born) / 1000
  const accepted = []
  farm = r.farm ? JSON.parse(r.farm) : null
  if (changes.length) {
    for (const [i, a] of changes.entries()) {
      if (a.resource)
        farm.removed[a.resource] = Math.max(farm.removed[a.resource] || 0, Math.min(time + 1600, a.until))
      else {
        const k = key(a.o)
        if ((farm.tiles[k]?.rev ?? -1) !== a.rev) continue
        if (a.del) delete farm.tiles[k]
        else farm.tiles[k] = { ...a.o, rev: r.revision + 1 }
      }
      accepted.push(i)
    }
    for (const k in farm.removed) if (farm.removed[k] <= time) delete farm.removed[k]
    const json = JSON.stringify(farm)
    if (json.length > 700000) return reply({ error: 'Farm is full.' }, 413)
    const saved = await sql(
      'UPDATE valleys SET farm=?,revision=revision+1 WHERE code=? AND revision=?',
      json,
      code,
      r.revision,
    ).run()
    if (!saved.meta.changes) return reply({ retry: true })
    r.revision++
  }
  return reply({
    code,
    time,
    seed: r.seed,
    revision: r.revision,
    farm,
    accepted,
    peers: peers.results.map((a) => JSON.parse(a.pose)),
  })
}
