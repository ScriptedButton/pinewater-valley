// Only shared terrain and poses cross the network. Keep the solo world in memory.
let joining = false
const roomKey = (o) => id(o.x, o.y)
const signature = (o) => JSON.stringify([o.k, o.crop, !!o.wet, o.sown, o.charm, o.echo, o.boost])
function coopPage() {
  if (!onlineFarm) {
    let last = ''
    try {
      last = localStorage.getItem('pine-last') || ''
    } catch {}
    return (
      card(
        'Farm with friends',
        'Start a separate valley for up to four players. Share crops, buildings and the clock. Your bag, animals and quests stay personal. Your solo save stays here.' +
          '<label>Farmer name<input id="farmerName" maxlength="16" placeholder="Farmer" autocomplete="off"></label>',
        btn('mpHost', 'Create room', 'primary') +
          (/^[A-Z2-9]{8}$/.test(last) ? btn('mpReturn:' + last, 'Return to ' + last) : ''),
      ) +
      card(
        'Join a friend',
        '<label>Room code<input id="farmCode" maxlength="10" placeholder="8 letters or numbers" autocapitalize="characters" autocomplete="off"></label>Rooms can expire after 24 hours empty.',
        btn('mpJoin', 'Join room', 'primary'),
      )
    )
  }
  return (
    card(
      'Room <span class="invite">' + onlineFarm.code + '</span>',
      'Anyone with the code can join and edit the farm. Time keeps moving while menus are open.',
      btn('mpCopy', 'Copy code', 'primary') + btn('mpLeave', 'Return to solo'),
    ) +
    '<div id="farmList"></div>' +
    card(
      'Say something',
      '<input id="farmChat" aria-label="Message" maxlength="55" placeholder="Meet me at the bridge!">',
      btn('mpSend', 'Send', 'primary'),
    )
  )
}
function roster() {
  const r = onlineFarm,
    list = $('farmList')
  if (!r || !list || mode !== 'coop') return
  list.innerHTML =
    row('face', r.name + ' · You', r.offline ? 'Reconnecting…' : r.players.length + 1 + ' / 4 online', '') +
    r.players
      .map((a) => row('face', a.name, round(dist(p, a)) + ' steps away', btn('mpFind:' + a.id, 'Track')))
      .join('')
}
function coopAction(k, v) {
  const r = onlineFarm
  if (k === 'mpHost' || k === 'mpReturn' || k === 'mpJoin') {
    const code = k === 'mpHost' ? '' : v || $('farmCode').value.trim().toUpperCase()
    if (k !== 'mpHost' && !/^[A-Z2-9]{8}$/.test(code)) return say('Enter the eight-character code')
    return enterFarm(code, $('farmerName').value)
  }
  if (!r) return
  if (k === 'mpCopy')
    return (
      navigator.clipboard?.writeText(r.code).then(
        () => say('Code copied'),
        () => say(r.code),
      ) ?? say(r.code)
    )
  if (k === 'mpFind') {
    const a = r.players.find((a) => a.id === v)
    if (a) {
      S.way = { x: a.x, y: a.y, name: a.name, friend: v }
      closeMenu()
    }
  }
  if (k === 'mpSend') {
    r.note = $('farmChat').value.trim()
    r.until = Date.now() + 8000
    closeMenu()
    say('You · ' + r.note)
  }
  if (k === 'mpLeave') leaveFarm()
}
function poseData(r) {
  return {
    code: r.code,
    token: r.token,
    name: r.name,
    x: p.x,
    y: p.y,
    angle: heading,
    dir,
    left: face < 0,
    car: !!currentCar(),
    note: Date.now() < r.until ? r.note : '',
  }
}
async function exchange(data) {
  const res = await fetch('/room', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(8000),
  })
  const reply = await res.json()
  if (!res.ok) throw new Error(reply.error || 'Room unavailable')
  return reply
}
async function enterFarm(code, name) {
  if (joining || onlineFarm) return
  joining = true
  try {
    say(code ? 'Joining farm…' : 'Preparing farm…')
    const r = {
      code,
      token: crypto.randomUUID(),
      name:
        name
          .replace(/[<>&"']/g, '')
          .trim()
          .slice(0, 16) || 'Farmer',
      players: [],
      rewards: new Map(),
    }
    const data = await exchange({
      ...poseData(r),
      x: 4,
      y: 133,
      create: !code,
      start: code ? undefined : fresh(1).built,
    })
    if (mode !== 'coop') {
      exchange({ ...poseData(r), code: data.code, leave: true }).catch(() => {})
      return
    }
    save()
    r.solo = S
    r.code = data.code
    r.saveKey = SAVE + '-farm-' + r.code
    let s = fresh(data.seed)
    s.view = S.view
    s.x = 4 + data.peers.length * 19
    s.y = 133
    try {
      localStorage.setItem('pine-last', r.code)
      const old = JSON.parse(localStorage.getItem(r.saveKey))
      if (old?.seed === data.seed && old.v === 4) s = old
    } catch {}
    onlineFarm = r
    s.time = data.time
    s.clock = 480 + 3 * s.time
    s.built = Object.values(data.farm.tiles).map((o) => restoreTile(o, s.time))
    s.removed = { ...data.farm.removed }
    r.base = data.farm
    r.revision = data.revision
    replaceWorld(s)
    syncPlayers(r, data.peers)
    openMenu('coop')
    syncFarm(r)
  } catch (e) {
    say(e.message || 'Could not connect')
  } finally {
    joining = false
  }
}
function restoreTile(o, time) {
  const a = { ...o, initialGrowth: o.grow, id: roomKey(o) + o.k }
  if (o.crop != null && o.at != null) a.grow += max(0, time - o.at) * o.rate
  return a
}
function syncPlayers(r, peers) {
  r.players = peers.map((a) => {
    const old = r.players.find((b) => b.id === a.id)
    if (!old) say(a.name + ' joined the farm')
    if (a.note && a.note !== old?.note) say(a.name + ' · ' + a.note)
    if (S.way?.friend === a.id) S.way = { x: a.x, y: a.y, name: a.name, friend: a.id }
    return { ...a, k: 'friend', tx: a.x, ty: a.y, x: old?.x ?? a.x, y: old?.y ?? a.y }
  })
  roster()
}
function moveFriends(dt) {
  for (const a of onlineFarm.players) {
    a.walking = hypot(a.tx - a.x, a.ty - a.y) > 0.7
    const t = 1 - Math.exp(-dt * 10)
    a.x += (a.tx - a.x) * t
    a.y += (a.ty - a.y) * t
  }
}
function farmChanges(r) {
  const changes = [],
    seen = new Set()
  for (const o of S.built) {
    const k = roomKey(o),
      prev = r.base.tiles[k]
    seen.add(k)
    if (prev && signature(prev) === signature(o)) continue
    changes.push({
      o: { ...o, at: S.time, rate: o.crop == null ? 0 : growth(o.crop) * (o.wet ? 1 : 0.41) },
      rev: prev?.rev ?? -1,
    })
  }
  for (const [k, o] of Object.entries(r.base.tiles))
    if (!seen.has(k)) changes.push({ o, del: true, rev: o.rev })
  for (const [resource, until] of Object.entries(S.removed))
    if (until > S.time && until !== r.base.removed[resource]) changes.push({ resource, until })
  return changes
}
function applyFarm(r, data, changes) {
  S.time = data.time
  S.clock = 480 + 3 * S.time
  if (!data.farm) return
  const next = data.farm,
    local = new Map(S.built.map((o) => [roomKey(o), o]))
  const sent = new Map()
  for (const [i, a] of changes.entries()) {
    if (a.resource) continue
    const k = roomKey(a.o),
      ok = data.accepted.includes(i)
    sent.set(k, ok)
    const reward = r.rewards.get(k)
    if (reward && a.o.crop == null) {
      r.rewards.delete(k)
      if (ok) reward()
    }
    if (!ok) say('Another farmer changed that spot first')
  }
  // Keep edits made during a round trip, including rapid planting after harvest.
  for (const k of new Set([...Object.keys(r.base.tiles), ...Object.keys(next.tiles)])) {
    const old = r.base.tiles[k],
      o = next.tiles[k],
      here = local.get(k)
    if (!sent.has(k) && old?.rev === o?.rev) continue
    if (sent.get(k) && (!here || !o || signature({ ...here, boost: undefined }) !== signature(o))) continue
    if (!sent.has(k) && here && (!old || signature(here) !== signature(old))) {
      r.rewards.delete(k)
      say('Another farmer changed that spot first')
    }
    if (!o) local.delete(k)
    else {
      const freshTile = restoreTile(o, S.time)
      if (here && here.k === o.k) {
        for (const field of ['crop', 'wet', 'sown', 'echo', 'charm', 'boost']) delete here[field]
        Object.assign(here, freshTile)
      } else local.set(k, freshTile)
    }
  }
  S.built = [...local.values()]
  Object.assign(S.removed, next.removed)
  r.base = next
  r.revision = data.revision
  loadScene()
}
async function syncFarm(r) {
  if (r !== onlineFarm || r.busy) return
  r.busy = true
  try {
    const changes = farmChanges(r).slice(0, 100)
    const data = await exchange({ ...poseData(r), revision: r.revision, changes })
    if (r !== onlineFarm) return
    if (!data.retry) {
      if (r.offline) say('Back online')
      r.offline = false
      applyFarm(r, data, changes)
      syncPlayers(r, data.peers)
    }
  } catch (e) {
    if (r === onlineFarm && !r.offline) say('Connection interrupted · Reconnecting')
    r.offline = true
  } finally {
    r.busy = false
    if (r === onlineFarm) {
      if (r.leaving) leaveFarm()
      else
        r.timer = setTimeout(
          () => syncFarm(r),
          r.offline ? 2500 : document.hidden ? 5000 : moving || r.players.length ? 220 : 850,
        )
    }
  }
}
function leaveFarm() {
  const r = onlineFarm
  if (!r) return
  clearTimeout(r.timer)
  if (!r.offline && (r.busy || (!r.leaving && farmChanges(r).length))) {
    r.leaving = true
    if (!r.busy) syncFarm(r)
    return
  }
  save()
  exchange({ ...poseData(r), leave: true }).catch(() => {})
  onlineFarm = null
  replaceWorld(r.solo)
  say('Back in your solo valley')
}
function paintFriend(a, x, y) {
  oval(x, y - 1, 10, 3, '#39263788')
  if (a.car) flip('car00', x, y, a.left)
  else flip('hero' + a.dir + (a.walking ? floor(elapsed * 9) % 4 : 0), x, y, a.left, 1.05)
  textAt(a.name, x, y - 34, '#80fff1', 13)
}
