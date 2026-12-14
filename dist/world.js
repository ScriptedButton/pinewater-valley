const C = 160,
  GRID = 960,
  SAVE = 'pinewater4',
  crops = ['tomato', 'wheat', 'pumpkin', 'carrot'],
  times = [170, 115, 310, 78],
  prices = [12, 8, 24, 6],
  vnames = ['Redwood pickup', 'Bluebird coupe', 'Honeybee 4x4']
const goods = {
  wood: 'Timber',
  stone: 'Stone',
  ore: 'Copper',
  core: 'Flux crystal',
  fish: 'Trout',
  egg: 'Egg',
  tomato: 'Tomato',
  wheat: 'Wheat',
  pumpkin: 'Pumpkin',
  carrot: 'Carrot',
  coin: 'Crowns',
  seed: 'Seed',
  heart: 'Trail meal',
  gun: 'Rounds',
  box: 'Cargo',
  milk: 'Milk',
  wool: 'Wool',
  hay: 'Hay',
}
const values = {
  wood: 2,
  stone: 3,
  ore: 14,
  core: 35,
  fish: 20,
  egg: 15,
  tomato: 12,
  wheat: 8,
  pumpkin: 24,
  carrot: 6,
  milk: 30,
  wool: 55,
}
const id = (x, y) => x + ',' + y,
  dist = (a, b) => hypot(a.x - b.x, a.y - b.y),
  Pt = (x, y) => ({ x, y }),
  grid = (n) => round(n / 20) * 20
const slotNames = [
    'Interact',
    'Axe & pick',
    'Ranger rifle',
    'Farm',
    'Build',
    'Fishing rod',
    'Grimoire · Spells, potions & crops',
  ],
  toolArt = ['hand', 'axe', 'gun', 'hoe', 'build', 'rod', 'grimoire']
const starts = [
    'Ember',
    'Juniper',
    'Willow',
    'Fern',
    'Marble',
    'Whisper',
    'Briar',
    'Cliff',
    'Laurel',
    'Fox',
    'Silver',
    'Cobalt',
    'Alder',
    'Lark',
    'Cedar',
    'Cinder',
    'Maple',
    'Aspen',
    'Snow',
    'Copper',
    'Honey',
    'Elk',
  ],
  ends = [
    ' Hollow',
    ' Springs',
    ' Run',
    ' Falls',
    ' Bay',
    ' Crossing',
    ' Bend',
    ' Hill',
    ' Creek',
    ' Ridge',
    ' Reach',
    ' Grove',
    ' Pass',
    ' Landing',
  ]
const districts = ['Greenwood', 'Amber Hills', 'Frostwood', 'Copper Basin', 'Fir Country']
function fresh(seed) {
  let plots = []
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++)
      plots.push({
        x: 40 + 20 * i,
        y: -70 + 20 * j,
        k: 'plot',
        crop: [1, 0, 2, 3, 0][i],
        grow: j === 2 && i === 4 ? 0 : 400,
        wet: 1,
      })
  return {
    v: 4,
    seed: seed || floor(Math.random() * 2147483646) + 1,
    x: 0,
    y: 0,
    hp: 100,
    en: 100,
    clock: 480,
    time: 0,
    inv: {
      coin: 125,
      wood: 24,
      stone: 15,
      ore: 2,
      core: 0,
      heart: 4,
      gun: 60,
      seed: 16,
      egg: 0,
      fish: 0,
      carrot: 0,
      wheat: 0,
      tomato: 0,
      pumpkin: 0,
    },
    cars: [{ x: -74, y: 28, a: 0, k: 'car', model: 0 }],
    removed: {},
    built: plots,
    stats: {},
    up: {},
    quests: 0,
    xp: 0,
    relays: {},
    visited: {},
    way: null,
    jobs: [],
    done: {},
    badges: {},
    driving: -1,
    spawn: Pt(0, 0),
    seedType: 0,
    gunType: 0,
    decor: {},
    catchLog: {},
    sound: true,
    zoom: 1,
    skin: 0,
    hat: 0,
    tutorial: true,
  }
}
function readSave() {
  try {
    let s = JSON.parse(localStorage.getItem(SAVE))
    if (s?.v === 4) return s
  } catch {}
  return fresh()
}
let onlineFarm = null
let S = readSave(),
  chunks = new Map(),
  p = S,
  inv = S.inv
function hash(x, y = 0, m = 0) {
  let a = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) ^ S.seed ^ Math.imul(m, 1013904223)
  a = Math.imul(a ^ (a >>> 13), 1274126177)
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296
}
function noise(x, y, m = 0) {
  let a = floor(x),
    b = floor(y),
    i = x - a,
    j = y - b
  i = i * i * (3 - 2 * i)
  j = j * j * (3 - 2 * j)
  return (
    (hash(a, b, m) * (1 - i) + hash(a + 1, b, m) * i) * (1 - j) +
    (hash(a, b + 1, m) * (1 - i) + hash(a + 1, b + 1, m) * i) * j
  )
}
function day() {
  return floor(S.clock / 1440) + 1
}
function rainingOn(d) {
  return d > 1 && hash(d, 2, 13) < 0.24
}
function raining() {
  return rainingOn(day())
}
function seasonOn(d) {
  return floor((d - 1) / 8) % 4
}
function season() {
  return seasonOn(day())
}
function biome(i, j) {
  return !i && !j
    ? 0
    : i === 1 && !j
      ? 1
      : !i && j === -1
        ? 2
        : i === -1 && !j
          ? 3
          : !i && j === 1
            ? 4
            : floor(hash(i, j, 3) * 5)
}
function town(i, j) {
  if (!i && !j) return 'Pinewater Farm'
  let u = (i * 7 + j * 103 + S.seed) % (starts.length * ends.length)
  if (u < 0) u += starts.length * ends.length
  return starts[u % starts.length] + ends[floor(u / starts.length)]
}
function region(x, y) {
  let i = round(x / GRID),
    j = round(y / GRID)
  return { i, j, x: i * GRID, y: j * GRID, name: town(i, j), b: biome(i, j) }
}
function river(y, i = 0) {
  let z = y - round(y / GRID) * GRID
  return round(
    i * GRID +
      206 +
      sin((z / GRID) * TAU) * 29 +
      sin((z / GRID) * TAU * 3) * 4 +
      sin((z / GRID) * TAU) ** 2 * (hash(i, round(y / GRID), 88) - 0.4) * 83,
  )
}
function width(y) {
  return round(38 + sin(y / 41) * 3 + sin(y / 110) * 9)
}
function roadY(x, j = 0) {
  let d = x - round(x / GRID) * GRID
  return (
    j * GRID +
    round(
      sin((d / GRID) * TAU * 2) * 6 +
        sin((d / GRID) * TAU) ** 2 * 18 +
        sin((d / GRID) * TAU) ** 2 * 16 * sin(j),
    )
  )
}
function roadX(y, i = 0) {
  let z = y - round(y / GRID) * GRID
  return i * GRID + round(sin((z / GRID) * TAU * 2) * 13 + sin((z / GRID) * TAU) ** 2 * 22 * cos(i))
}
function terrain(x, y) {
  let i = round(x / GRID),
    j = round(y / GRID),
    dx = abs(x - roadX(y, i)),
    dy = abs(y - roadY(x, j))
  let bank = abs(x - river(y, round((x - 194) / GRID))) - width(y)
  let bridge = bank < 9 && abs(y - roadY(194 + round((x - 194) / GRID) * GRID, j)) < 21
  let path = min(dx, dy) - 16
  if (abs(x) < 160 && abs(y) < 80)
    path = min(path, abs(x + 85) - 12 + max(0, -51 - y, y - 25), abs(x + 72) - 28 + max(0, -y, y - 31) * 3)
  return { bank, bridge, path, water: bank < 0 && !bridge }
}
const meadow = [
  ['#69ae48', '#7fb947', '#90c648', '#a0cd50', '#abd45a', '#bdd85c', '#deea77', '#4b993d'],
  ['#a79c39', '#bdac3f', '#d4b54a', '#deb94b', '#ebc75b', '#f3d163', '#ffed8c', '#928936'],
  ['#99c0c3', '#accfce', '#c1dcda', '#cbe4df', '#d7eae2', '#e3f6ef', '#ffffff', '#71a9a9'],
  ['#b77442', '#c58045', '#d38e49', '#dc974e', '#e5a257', '#edb360', '#ffdb79', '#9d603c'],
  ['#478b4d', '#519d4b', '#65ad50', '#73b44e', '#84be55', '#93c452', '#cce86c', '#337957'],
]
function drawGround(X, Y) {
  let a = canvas(C, C),
    old = c
  c = a.getContext('2d')
  let r = rng(hash(X, Y, 451) * 1e9),
    i = round((X + 80) / GRID),
    j = round((Y + 80) / GRID),
    b = biome(i, j),
    L = meadow[b]
  if (season() === 2 && b === 0) L = meadow[1]
  if (season() === 3 && b !== 3) L = meadow[2]
  let beds = ['#b98548', '#cf9950', '#dea658', '#e7b464', '#edbf70', '#f3cb7e', '#f9d78c']
  for (let y = 0; y < C; y += 2) {
    let gy = Y + y,
      rx = river(gy, round((X + 80 - 194) / GRID)) - X,
      rw = width(gy),
      ox = roadX(gy, i) - X
    for (let x = 0; x < C; x += 2) {
      let gx = X + x,
        d = abs(x - rx) - rw + r() * 1.5,
        path = min(abs(x - ox), abs(gy - roadY(gx, j))) - 16
      if (!i && !j && abs(gx) < 160 && abs(gy) < 80)
        path = min(
          path,
          abs(gx + 85) - 12 + max(0, -51 - gy, gy - 25),
          abs(gx + 72) - 28 + max(0, -gy, gy - 31) * 3,
        )
      let u = noise(gx / 57, gy / 52) * 0.6 + noise(gx / 17, gy / 16) * 0.27 + r() * 0.13,
        pathD = path + noise(gx / 10, gy / 10, 88) * 6 + r() * 3 - 4
      let color = L[clamp(floor(u * 7), 0, 5)]
      if (d < 0)
        color =
          d > -2
            ? '#a4f4cf'
            : d > -5
              ? '#54cbb4'
              : d > -9
                ? '#31b7ad'
                : d > -15
                  ? '#22a7a9'
                  : d > -21 - u * 8
                    ? '#1596aa'
                    : u < 0.42
                      ? '#15859f'
                      : '#198baa'
      else if (d < 5) color = d < 2 ? '#9d6141' : '#c78849'
      else if (pathD < 1)
        color = pathD > -2 ? (pathD > 0 ? beds[0] : beds[2]) : beds[clamp(floor(u * 5 + 2), 3, 5)]
      else if (d < 8) color = '#efd77a'
      else if (pathD < 4) color = pick(r, [L[4], L[5], '#d2c860'])
      box(x, y, 2, 2, color)
    }
  }
  for (let t = 0; t < 1100; t++) {
    let x = floor(r() * C),
      y = floor(r() * C),
      gx = X + x,
      gy = Y + y,
      { bank, path } = terrain(gx, gy)
    if (bank < 0) {
      if (t % 4 === 0) box(x, y, 2 + r() * 9, 1, bank > -10 ? '#a8f2cd94' : '#6cead260')
      if (t % 93 === 2 && bank > -16) {
        oval(x, y, 4, 2, '#197652')
        oval(x, y - 1, 3, 1, '#82c73e')
        box(x, y - 3, 2, 2, '#ffbedd')
      }
    } else if (path < 0 || bank < 6) {
      let u = pick(r, ['#cf914b', '#f5d086', '#ffe2a0', '#dca15a'])
      box(x, y, 1 + r() * 3, 1, u)
      if (r() < 0.08) {
        box(x, y, 4, 2, '#bf864c')
        box(x + 1, y - 1, 3, 2, '#ffdc91')
      }
    } else {
      let col = r() < 0.45 ? L[6] : r() < 0.55 ? L[1] : L[7]
      if (t % 3) box(x, y, 1 + r() * 3, 1, col)
      else {
        box(x, y, 3, 1, col)
        box(x - 1, y - 1, 1, 1, col)
        box(x + 2, y - 2, 1, 2, col)
        if (t % 4 === 0) box(x + 4, y - 1, 1, 1, col)
      }
      if (r() < 0.026) {
        let f = pick(r, ['#fffae0', '#ffe729', '#fffbcc', '#ff8351', '#ffda2a', '#ebebff'])
        for (let k = 0; k < 2 + r() * 4; k++) {
          let x1 = x + r() * 13,
            y1 = y + r() * 10
          box(x1, y1, 1, 3, L[7])
          box(x1 - 1, y1, 3, 1, f)
          box(x1, y1 - 1, 1, 3, f)
          box(x1, y1, 1, 1, '#ff9d14')
        }
      }
    }
  }
  // Timber bridge across each river
  let by = roadY(i * GRID + 194, j),
    cx = river(by, i),
    w = width(by) + 19
  if (abs(Y + 80 - by) < 114 && abs(X + 80 - cx) < 170) {
    let l = cx - w - X,
      m = by - Y
    box(l, m - 20, w * 2, 46, '#2c283f7f')
    for (let x = 0; x < 2 * w; x += 6) {
      let v = hash(cx + x, by, 78)
      box(l + x, m - 21, 6, 42, woods[1])
      box(l + x, m - 20, 5, 40, v < 0.45 ? '#bd7641' : '#d48b4e')
      box(l + x + 1, m - 20, 1, 40, '#ebb463')
      box(l + x + 3, m - 16 + 28 * v, 1, 7, woods[2])
      for (let h of [-15, 15]) box(l + x + 2, m + h, 1, 1, ink)
    }
    for (let h of [-26, 14]) {
      border(l, m + h, w * 2, 5, woods[2])
      box(l + 1, m + h + 1, w * 2 - 2, 1, woods[4])
      for (let k = 0; k <= w * 2; k += 15) {
        border(l + k, m + h - 4, 6, 11, woods[2])
        box(l + k + 1, m + h - 3, 4, 3, woods[4])
      }
    }
  }
  c = old
  return a
}
const sizes = {
  home: [51, 45],
  cabin: [38, 39],
  lodge: [54, 47],
  barn: [46, 45],
  shop: [51, 45],
  garage: [51, 45],
  tree: [6, 7],
  rock: [10, 8],
  bush: [0, 0],
  sign: [3, 4],
  mail: [3, 4],
  mill: [21, 35],
  bench: [17, 10],
  tower: [20, 15],
  coop: [21, 17],
  fence: [10, 4],
  well: [15, 14],
  lamp: [3, 3],
  box: [10, 8],
  fire: [8, 5],
  car: [27, 15],
  stump: [5, 4],
  bin: [10, 11],
  silo: [12, 20],
  sprinkler: [3, 3],
}
function POIs(i, j) {
  let x = i * GRID,
    y = j * GRID,
    R = rng(hash(i, j, 77) * 1e8),
    out = []
  function add(k, a, b, v = 0) {
    out.push({ k, x: a + x, y: b + y, v, id: id(a + x, b + y) + k })
  }
  if (!i && !j) {
    add('home', -86, -43)
    add('mail', -33, -26)
    add('mill', 102, -112)
    add('box', -154, -45)
    add('fire', 77, 60)
    add('bench', 108, 74)
    add('well', 148, -48)
    add('sign', 35, 49)
    add('trader', -20, -65, 0)
    add('trader', 64, 28, 1)
    add('trader', -28, 94, 2)
    for (let h = 0; h < 6; h++) add('fence', 30 + h * 20, -87)
    for (let h = 0; h < 4; h++) add('fence', -166 + h * 20, 65)
    for (let [a, b, v] of [
      [-167, -51, 11],
      [-197, -81, 21],
      [-166, 42, 0],
      [-145, 120, 12],
      [-121, 159, 15],
      [152, 99, 1],
      [177, 148, 20],
      [44, 202, 25],
      [-20, -127, 15],
      [42, -122, 11],
      [-149, -130, 14],
      [300, 62, 1],
      [-214, 62, 15],
      [-232, -23, 4],
      [301, -58, 10],
      [324, 103, 12],
      [-41, 177, 11],
    ])
      add('tree', a, b, v)
    for (let [a, b] of [
      [-127, 68],
      [-149, 41],
      [121, 96],
      [148, 98],
      [-190, -30],
      [-56, -107],
      [83, 175],
      [-143, -32],
      [124, -107],
      [-197, 56],
      [279, 55],
    ])
      add('bush', a, b, 3 + floor(R() * 6))
    for (let [a, b] of [
      [144, 62],
      [-116, 92],
      [-176, -25],
      [145, 77],
      [-205, 50],
      [-73, -112],
      [296, 75],
    ])
      add('rock', a, b, floor(R() * 6))
  } else {
    let style = biome(i, j)
    add('shop', -92, -40)
    add('garage', 81, -49)
    add(['barn', 'mill', 'lodge', 'bench', 'cabin'][style], -112, 125)
    add('mail', -31, -25)
    add('well', 54, 63)
    add('lamp', -43, 29)
    add('lamp', 31, -31)
    add('sign', 36, 26)
    // Preserve the random sequence for pre-magic maps.
    R()
    add('trader', -63, -20, 3 + style)
    add('trader', 88, 37, (style + 1) % 3)
    add('box', -170, 104)
    for (let n = 0; n < 4; n++) add('fence', 71 + n * 20, 109)
    for (let n = 0; n < 6; n++) add('bush', -175 + n * 21, -110 - floor(R() * 16), 3 + floor(R() * 6))
    for (let n = 0; n < 4; n++)
      add('tree', -168 + n * 17, 35 + n * 23, [0, 3, 4, 5, 2][style] * 10 + floor(R() * 6))
    add('fire', 104, 76)
    add('bench', -55, 51)
  }
  let tx = round(-280 + R() * 121),
    ty = round((R() < 0.5 ? 1 : -1) * (246 + R() * 111))
  add('tower', tx, ty)
  add('box', tx + 44, ty + 14)
  for (let n = 0; n < 4; n++) {
    add('drone', tx + round(68 * cos(n * 1.57)), ty + round(69 * sin(n * 1.57)), n)
    out[out.length - 1].base = id(tx + x, ty + y) + 'tower'
  }
  return out
}
function chunk(i, j) {
  let key = id(i, j)
  if (chunks.has(key)) return chunks.get(key)
  let X = i * C,
    Y = j * C,
    objs = [],
    r = rng(hash(i, j, 3013) * 1e9),
    a = region(X + 80, Y + 80)
  const sites = POIs(a.i, a.j)
  for (let o of sites) if (floor(o.x / C) === i && floor(o.y / C) === j) objs.push(o)
  for (let n = 0; n < 36; n++) {
    let x = X + floor(r() * C),
      y = Y + floor(r() * C),
      { bank, path } = terrain(x, y)
    if (
      (abs(x - a.x) < (a.i || a.j ? 188 : 220) && abs(y - a.y) < (a.i || a.j ? 152 : 168)) ||
      path < 13 ||
      bank < 12 ||
      objs.some((o) => hypot(o.x - x, o.y - y) < 24)
    )
      continue
    if (!a.i && !a.j && x > 35 && x < 174 && y > 91 && y < 195) continue
    if (noise(x / 180, y / 180, 142) < 0.26) continue
    let forest = noise(x / 140, y / 140, 13),
      v = r()
    let k = v < 0.51 ? 'tree' : v < 0.72 ? 'rock' : v < 0.93 ? 'bush' : v < 0.968 ? 'box' : 'drone'
    if ((n > 9 && (k !== 'tree' || forest < 0.41)) || (k === 'tree' && forest < 0.19)) continue
    let col = pick(
        r,
        [
          [0, 1, 1, 2],
          [0, 3, 3, 5],
          [4, 4, 4, 2],
          [3, 5, 5, 1],
          [2, 1, 2, 2],
        ][a.b],
      ),
      version =
        k === 'tree'
          ? col * 10 + (a.b === 2 || a.b === 4 ? 4 + floor(r() * 2) : floor(r() * 6))
          : floor(r() * 9)
    objs.push({ x, y, k, v: version, id: id(x, y) + k })
  }
  // Keep generated ground cover clear of a station even across chunk edges.
  // Filter after generation so the seed still yields the same nearby forest.
  const station = sites.find((o) => o.k === 'tower')
  objs = objs.filter(
    (o) =>
      !['rock', 'tree', 'bush', 'box'].includes(o.k) ||
      abs(o.x - station.x) > 32 ||
      o.y < station.y - 25 ||
      o.y > station.y + 27,
  )
  let o = { X, Y, objs }
  chunks.set(key, o)
  return o
}
function loadArea(x, y, w, h) {
  let list = []
  for (let j = floor((y - h) / C); j <= floor((y + h) / C); j++)
    for (let i = floor((x - w) / C); i <= floor((x + w) / C); i++) list.push(chunk(i, j))
  if (chunks.size > 115)
    for (let [q, a] of chunks) if (abs(a.X - x) > w + 400 || abs(a.Y - y) > h + 400) chunks.delete(q)
  return list
}
function bounds(o) {
  if (o.k === 'car' && abs(sin(o.a)) > 0.7) return [16, 20]
  return sizes[o.k] || [0, 0]
}
function near(o, x, y) {
  let [w, h] = bounds(o)
  return hypot(max(0, abs(o.x - x) - w), max(0, o.y - y - h, y - o.y))
}
function blocked(x, y, d = 4, except) {
  let t = terrain(x, y)
  if (t.water) return true
  return solids.some((o) => {
    if (o === except || abs(o.x - x) > 80 || abs(o.y - y) > 80) return false
    if (isRoom(o)) return roomCollision(o, x, y, d, !!except)
    if (o.k === 'car') {
      let dx = x - o.x,
        dy = y - o.y
      return abs(dx * cos(o.a) + dy * sin(o.a)) < 25 + d && abs(dy * cos(o.a) - dx * sin(o.a)) < 10 + d
    }
    return near(o, x, y) < d
  })
}
function tryMove(o, x, y, d = 4, skip) {
  if (abs(x) > 6 || abs(y) > 6) {
    tryMove(o, x / 2, y / 2, d, skip)
    tryMove(o, x / 2, y / 2, d, skip)
    return
  }
  if (!blocked(o.x + x, o.y, d, skip)) o.x += x
  if (!blocked(o.x, o.y + y, d, skip)) o.y += y
}
function resetMap() {
  chunks.clear()
  bots.clear()
  stumps.clear()
  particles = []
  rounds = []
  p = S
  inv = S.inv
  loadScene()
}
let objects = [],
  solids = [],
  area = [],
  bots = new Map(),
  animals = [],
  particles = [],
  rounds = [],
  worldW = 600,
  worldH = 350
let constructionIndex = new Set(),
  indexedCount = -1,
  indexedBuilds = null
function indexStructures() {
  if (indexedCount === S.built.length && indexedBuilds === S.built) return
  indexedCount = S.built.length
  indexedBuilds = S.built
  constructionIndex.clear()
  for (let o of S.built) {
    if (o.k === 'plot') continue
    let [w, h] = bounds(o)
    for (let i = floor((o.x - w - 6) / 16); i <= floor((o.x + w + 6) / 16); i++)
      for (let j = floor((o.y - h - 6) / 16); j <= floor((o.y + (isRoom(o) ? 24 : 6)) / 16); j++)
        constructionIndex.add(id(i, j))
  }
}
// Chopped trees leave a solid stump until it is cleared or the tree regrows.
// A stump keeps its hit count between frames, so it stays its own object.
const stumps = new Map()
const stumpGone = (o) => S.removed[o.id + '~'] > S.time
function stumpOf(o) {
  let s = stumps.get(o.id)
  if (!s) stumps.set(o.id, (s = { ...o, k: 'stump', tree: o.id }))
  return s
}
function loadScene() {
  ranch()
  indexStructures()
  // Keep the same playable area loaded when changing camera or zoom.
  // Leave extra space for the top-down camera looking ahead on the south path.
  const radiusX = max(460, worldW / 2),
    radiusY = max(460, worldH * (classic ? 0.68 : 0.5))
  area = loadArea(p.x, p.y, radiusX + 110, radiusY + 140)
  objects = []
  for (let { objs } of area)
    for (let o of objs) {
      if (o.base && S.relays[o.base]) continue
      // Ground cleared for a building leaves nothing behind.
      if (
        !o.base &&
        ['tree', 'rock', 'bush', 'box'].includes(o.k) &&
        constructionIndex.has(id(floor(o.x / 16), floor(o.y / 16))) &&
        S.built.some((a) => a.k !== 'plot' && (near(a, o.x, o.y) < 6 || blocksDoor(a, o)))
      )
        continue
      if (S.removed[o.id] > S.time) {
        if (o.k === 'tree' && !stumpGone(o)) objects.push(stumpOf(o))
        continue
      }
      stumps.delete(o.id)
      if (o.k === 'drone') {
        if (!bots.has(o.id)) {
          let rank = o.v === 3 && o.base ? 2 : o.v % 3 === 2 ? 1 : 0,
            life = [3, 2, 6][rank] + min(5, floor(hypot(o.x, o.y) / 2400))
          bots.set(o.id, { ...o, ax: o.x, ay: o.y, rank, hp: life, life, delay: 1.4 })
        }
        o = bots.get(o.id)
      }
      objects.push(o)
    }
  for (let [k, o] of bots) if (dist(o, p) > 1200 || o.hp <= 0) bots.delete(k)
  objects.push(
    ...S.built.filter((o) => abs(o.x - p.x) < radiusX + 90 && abs(o.y - p.y) < radiusY + 115),
    ...S.cars.filter((o) => dist(o, p) < 2 * (radiusX + radiusY)),
    ...S.ranch.animals.filter((o) => abs(o.x - p.x) < radiusX + 90 && abs(o.y - p.y) < radiusY + 115),
  )
  if (!currentCar()) objects.push(dog)
  if (hypot(p.x, p.y) < 420) objects.push(...yardHens)
  solids = objects.filter((o) => sizes[o.k])
  for (let o of objects) if (o.k === 'trader') positionVisitor(o)
}
