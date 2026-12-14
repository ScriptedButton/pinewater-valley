let miniBase = null,
  miniX = 1e6,
  miniY = 1e6,
  handDepth,
  handPick
function grass(a) {
  if (!visible(a.X + 80, a.Y + 80, 95) || hypot(a.X + 80 - p.x, a.Y + 80 - p.y) > 273) return
  if (!a.details) {
    let r = rng(hash(a.X, a.Y, 110) * 1e9),
      items = []
    for (let j = 0; j < 365; j++) {
      let x = a.X + r() * 160,
        y = a.Y + r() * 160,
        t = terrain(x, y)
      if (t.path < 1 || t.bank < 6) continue
      let b = region(x, y).b
      if (b === 3 || b === 2 || season() === 3) {
        if (r() < 0.92) continue
      }
      items.push({ x, y, t: r(), l: r(), b })
    }
    a.details = items
  }
  for (let { x, y, l, t, b } of a.details) {
    let d = (x - p.x) ** 2 + (y - p.y) ** 2
    if (d > (t < 0.08 ? 35000 : 11300) || !visible(x, y, 2) || insideBuildingGrass(x, y)) continue
    model(x, y)
    if (t < 0.08) {
      let col = t < 0.03 ? '#fffad5' : t < 0.052 ? '#ff5934' : t < 0.067 ? '#ffd72d' : '#c078f4'
      flower(0, 0, 0, col, 0.67 + l * 0.7)
      if (d < 14000) flower(1.7, 1, 0, col, 0.67 + l * 0.43)
    } else {
      let col =
        b === 1 || season() === 2 ? '#e0b33a' : l > 0.64 ? '#bcdf45' : l < 0.36 ? '#529839' : '#89b933'
      cub(0, 0, 0, 0.4, 0.56, 1.1 + 2.2 * l, col)
      cub(0.6, 0.3, 0, 0.5, 0.7, 1 + l, col)
    }
  }
}
let nearbyHouses = []
function insideBuildingGrass(x, y) {
  for (let o of nearbyHouses) if (inRoom(o, x, y)) return true
  return false
}
function bridge() {
  let i = round((p.x - 206) / GRID),
    j = round(p.y / GRID),
    y = roadY(i * GRID + 194, j),
    w = width(y) + 19,
    x = river(y, i)
  if (!visible(x, y, w)) return
  model(x, y)
  for (let k of [-18.7, 18.7]) {
    for (let l = -w; l <= w; l += 15) {
      plank(l, k, 0, 3, 3, 12, beam)
      plank(l, k, 11, 4, 4, 1.7, cedar)
    }
    plank(0, k, 9, w * 2, 2, 2, board)
  }
  for (let t = 0; t < 55; t++) {
    let q = p.y - 95 + ((t * 74 + elapsed * 5) % 192),
      u = river(q, i) - x + ((t * 131) % 50) - 24
    if (abs(q - y) > 24) cub(u, q - y, 0.1, 3 + 2 * sin(t + elapsed * 2), 0.5, 0.09, '#7cead7', 5)
  }
}
function buildMark() {
  if (!ghost) return
  let pos = getPoint(),
    o = { ...pos, k: ghost },
    ok = placeOK(o) || ghost === 'salvage',
    [w, h] = bounds(o)
  if (['cabin', 'lodge', 'barn', 'coop'].includes(ghost)) {
    for (let v of lots()) {
      model(v.x, v.y, 0, 0, { ...v, k: 'lot' })
      cub(0, 0, 0, 4, 4, 0.7, '#83ed42', 5)
      cub(0, 0, 1, 1.2, 1.2, 6, '#e5ff73', 5)
    }
  }
  w = w || 10
  h = h || 13
  model(o.x, o.y)
  let tint = ok ? '#caff62' : '#ff5945'
  for (let s of [-1, 1]) {
    cub(s * w, -h * 0.5, 0, 1.1, h, 2, tint, 5)
    cub(0, (s - 1) * 0.5 * h, 0, 2 * w, 1.1, 2, tint, 5)
    for (let v of [0, -h]) cub(s * w, v, 0, 1.2, 1.2, isRoom(o) ? 25 : 6, tint, 5)
  }
}

// The rearview glass is a texture produced by a second camera behind the cab.
const mirrorFrame = new Uint32Array(160 * 48),
  mirrorDepth = new Float32Array(160 * 48),
  mirrorIDs = new Uint16Array(160 * 48)
let lastMirror = -1
function reflectRoad(car) {
  if (elapsed - lastMirror < 1 / 18) return
  lastMirror = elapsed
  const main = [W, H, fx, cx, cy, pixels, depth, pickIds]
  W = 160
  H = 48
  fx = 97
  cx = 80
  cy = 24
  pixels = mirrorFrame
  depth = mirrorDepth
  pickIds = mirrorIDs
  camera(p.x, p.y, 19, car.a + PI, -0.135)
  drawLayer(car, true)
  ;[W, H, fx, cx, cy, pixels, depth, pickIds] = main
}
function mirrorGlass() {
  cameraPoint(vs[0], 10.53, 4.8, 4.5)
  cameraPoint(vs[1], 10.53, 1.2, 4.5)
  cameraPoint(vs[2], 10.53, 1.2, 3.4)
  cameraPoint(vs[3], 10.53, 4.8, 3.4)
  mapSource = mirrorFrame
  quad(0, 1, 2, 3, 159.99, 47.99)
  mapSource = null
}
function heldModel() {
  // Render the equipment on a separate first-person depth layer.
  if (!handDepth || handDepth.length !== depth.length) {
    handDepth = new Float32Array(depth.length)
    handPick = new Uint16Array(depth.length)
  }
  let oldZ = depth,
    oldPick = pickIds,
    prev = [eyeX, eyeY, eyeZ, heading, pitch]
  depth = handDepth
  pickIds = handPick
  depth.fill(0)
  held = true
  let a = S.cars[S.driving],
    bob = moving ? sin(walking) * 0.18 : sin(elapsed * 2) * 0.045
  camera(0, 0, 0, a ? drivingLook : 0, a ? pitch : 0)
  if (a) {
    let paint = vehicles[a.model]
    model(0, 0, 0)
    cub(16, 2, -6, 16, 19, 1.5, paint[2])
    cub(22, 2, -4.7, 2, 18, 0.5, paint[3])
    cub(10, 2, -9, 5, 22, 5, iron)
    cub(11, 2, -4, 2.5, 22, 0.3, ink)
    for (let j of [-1, 1]) {
      cub(10, j * 10 + 2, -8, 1.1, 1, 18, ink)
      cub(8, j * 12 + 2, -4, 1, 4, 3, iron)
      cub(7.4, j * 12 + 2, -3.6, 0.22, 3.4, 2.2, glass)
      cub(7, 2 + j * 10, -10, 14, 1, 6, paint[1])
    }
    cub(6, 2, 5, 10, 23, 1.2, iron)
    cub(11, 3, 3.2, 0.6, 4, 1.5, ink)
    mirrorGlass()
    for (let i = -7; i <= 7; i++)
      cub(7.3, i * 0.25, -3.97, 0.15, 0.15, 0.27, i < abs(velocity) / 13 - 7 ? brass : '#3c5265', 5)
    for (let i = 0; i < 28; i++) {
      let k = (TAU * i) / 28
      cub(6.4, 2.1 * sin(k), -4.24 + 2.05 * cos(k), 0.44, 0.56, 0.54, ink)
    }
    for (let i = -6; i <= 6; i++)
      cub(6.4, i * 0.3 * cos(steering), -4.35 - i * 0.3 * sin(steering), 0.54, 0.39, 0.45, beam)
    cub(6.24, 0, -4.55, 0.51, 0.89, 0.8, iron)
    for (let j of [-1, 1]) {
      let y = j * 2 * cos(steering),
        z = -4.1 - j * 2 * sin(steering)
      cub(6.17, y, z, 1, 0.77, 1.2, '#d88443')
      cub(6.17, y, z - 2, 1, 1, 2.2, '#285372', 1)
    }
  } else {
    let swing = flash > 0 ? sin(PI * min(1, flash / 0.26)) : 0
    let u = slot === 2 ? 2.3 : 4.25
    let k = (0.45 * W) / fx,
      vertical = (H * 0.5) / fx
    model(0, 0, 0)
    let y = min(u, k * 5.4),
      z = -6 * vertical + bob + 1.08
    if (!slot) z -= 0.16
    cub(4.7, y, z - 2.05, 4.5, 1.7, 1.9, '#285372', 1)
    cub(6, y, z - 1.33, 1.05, 1.84, 1.74, '#52889a')
    cub(6.7, y, z - 0.96, 1.2, 1.72, 1.66, '#844327', 1)
    cub(7.24, y, z - 0.62, 1.6, 1.58, 1.68, '#d98545')
    cub(7.3, y - 0.79, z - 0.32, 0.94, 0.58, 1.09, '#ffc16e')
    cub(7.24, y, z + 0.62, 1.3, 1.5, 0.34, '#e99958')
    if (slot === 1 || slot === 3 || slot === 4 || slot === 5 || slot === 6) {
      let h = slot === 5 ? 7 : 3.45
      for (let j = -3; j < h * 4; j++) {
        let t = j * 0.25
        cub(
          7.7 + t * (0.32 + swing * 0.63),
          y - t * 0.12,
          z + t - swing * t * 0.45,
          0.56,
          0.52,
          0.34,
          board,
          1,
        )
      }
      let tx = 7.7 + h * (0.32 + swing * 0.63),
        ty = y - h * 0.12,
        tz = z + h - swing * h * 0.45
      if (slot === 6) {
        cub(tx, ty, tz - 0.42, 1, 1, 0.45, gold)
        cub(tx, ty, tz, 0.88, 0.88, 1, spells[magic().spell][4], 5, elapsed)
        cub(tx, ty, tz + 1, 0.4, 0.4, 0.22, white, 5)
      } else if (slot === 5) {
        cub(tx, ty, tz, 0.4, 0.5, 0.45, brass)
        cub(8, y - 0.5, z + 0.6, 0.7, 0.5, 0.75, steel)
      } else {
        cub(tx, ty, tz - 1, 1.2, 1.4, 1, shale)
        cub(tx, ty, tz - 0.3, 1.3, 1.5, 0.49, steel)
        if (slot === 1) {
          cub(tx, ty - 0.84, tz - 1.12, 1.6, 1, 1.29, iron)
          cub(tx, ty - 1.44, tz - 1.28, 1.8, 0.53, 1.57, steel)
        }
        if (slot === 3) cub(tx, ty - 0.7, tz - 1, 2.25, 1.3, 0.35, steel)
        if (slot === 4) cub(tx, ty + 0.85, tz - 1, 1.6, 0.7, 1.2, iron)
      }
    } else if (slot === 2) {
      let r = flash > 0 ? 0.3 : 0
      cub(8 - r, y, z + 0.39, 5, 1.55, 1.7, beam, 1)
      cub(10 - r, y, z + 1.72, 6, 1.53, 0.8, iron)
      cub(13 - r, y, z + 1.94, 6, 0.66, 0.68, S.gunType === 2 ? glass : shale)
      cub(9 - r, y, z + 2.52, 1, 0.47, 0.35, ink)
      if (flash > 0.11) cub(16, y, z + 1.54, 1.5, 1.6, 1.6, gold, 5)
    }
  }
  depth = oldZ
  pickIds = oldPick
  held = false
  camera(...prev)
}
function paint() {
  if (classic) return paintClassic()
  c = ctx
  let car = currentCar(),
    walkBob = moving && !car ? sin(walking * 1.5) * 0.34 : 0
  if (car) reflectRoad(car)
  else lastMirror = -1
  camera(p.x, p.y, car ? 17.8 : 17.2 + walkBob, heading, pitch)
  drawLayer(car, false)
  let horizon = cy + (st * fx) / ct
  heldModel()
  ctx.putImageData(imageFrame, 0, 0)
  overlays(horizon)
}
function drawLayer(car, reflection) {
  depth.fill(0)
  pickIds.fill(0)
  sequence = [null]
  objectID = 0
  lamps.length = 0
  atmosphere()
  shadowState = [day(), S.built.length, stat('wood'), stat('stone'), stat('berries'), stat('loot')].join('/')
  nearbyHouses = objects.filter(isRoom)
  for (let a of area) patch(a)
  bridge()
  if (riverNight()) floatLamps(false)
  for (let o of objects) {
    if (o === car) continue
    let { x, y, k } = o,
      r = dist(p, o)
    if (r > 510 || !visible(x, y, isRoom(o) ? 68 : k === 'tree' || k === 'silo' ? 40 : 28)) continue
    if (k === 'pet' || k === 'animal') {
      if (r < 330) creature(o)
      continue
    }
    let tremble = o.shake > 0 ? sin(elapsed * 80) * 0.9 : 0
    model(x + tremble, y, 0, 0, o)
    if (isRoom(o)) cottage(o, r)
    else if (k === 'tree') plantTree(o, r)
    else if (k === 'plot') garden(o, r)
    else if (k === 'bush') berry(o, r)
    else if (k === 'drone') {
      model(x, y, 14 + sin(elapsed * 3 + x) * 1.5, atan2(p.y - y, p.x - x), o)
      rotor(o)
    } else if (k === 'car') {
      contactShadow(x + 2, y - 2, 49, 22, o.a)
      model(x, y, 0, o.a, o)
      vehicle(o)
    } else detail(o, r)
  }
  for (const a of onlineFarm?.players || []) {
    if (dist(a, p) > 410 || !visible(a.x, a.y, 28)) continue
    model(a.x, a.y, a.walking ? abs(sin(elapsed * 10)) : 0, a.angle - PI / 2)
    if (a.car) vehicle({ model: 0 })
    else person(0, 0, '#329e98')
  }
  if (!reflection) for (let a of area) grass(a)
  buildMark()
  for (let r of rounds) {
    model(r.x, r.y + 12, 15, atan2(r.dy, r.dx))
    cub(0, 0, 0, 5, 0.8, 0.8, r.hostile ? '#fa4325' : gold, 5)
  }
  for (let a of particles)
    if (!a.str) {
      model(a.x, a.y + 5, 1 + a.t * 10)
      cub(0, 0, 0, 1, 1, 1, a.col)
    }
  lampGlow()
}
function overlays(horizon) {
  for (const a of onlineFarm?.players || []) {
    const tag = project(a.x, a.y, 29)
    if (tag.d > 4 && tag.d < 320) textAt(a.name, tag.x, tag.y, '#80fff1', 16)
  }
  if (!insideBuilding()) {
    seasonalBreeze(0, 0, W, H)
    if (rainy && season() !== 3) {
      c.fillStyle = '#ceefffa1'
      for (let j = 0; j < 180; j++) {
        let x = floor((j * 141 + elapsed * 60) % W),
          y = floor((j * 57 + elapsed * 268) % H)
        if (!handDepth[y * W + x]) c.fillRect(x, y, 1, 4)
      }
    } else
      for (let j = 0; j < 55; j++) {
        let x = (j * 117 + elapsed * 5) % W,
          y = (j * 73 + sin(j + elapsed) * 3 + H) % H
        if (y < horizon || handDepth[(x | 0) + (y | 0) * W] || depth[(x | 0) + (y | 0) * W] > 0.025) continue
        if (sin(elapsed * 1.3 + j) > 0.46) {
          if (night > 0.3) glow(x, y, 5, '#ffff6166')
          box(x, y, 1, 1, '#fff1ab')
        }
      }
  }
  for (let o of objects)
    if (o.k === 'drone' && dist(p, o) < 165) {
      let a = project(o.x, o.y, 27)
      if (
        a.d > 5 &&
        a.x > 5 &&
        a.x < W - 5 &&
        a.y > 0 &&
        a.y < H &&
        depth[floor(a.x) + W * floor(a.y)] < 1 / (a.d - 3)
      ) {
        border(a.x - 13, a.y, 26, 4, ink)
        box(a.x - 12, a.y + 1, (24 * o.hp) / o.life, 2, '#ff572d')
      }
    }
  for (let o of objects)
    if (o.k === 'trader' && dist(o, p) < 146) {
      let e = effectOf(o)
      let a = project(o.x, o.y, (e === 0 ? 13 : e === 4 ? 16 : o.v === 0 && e !== 5 ? 36 : 30) + lift(e))
      if (
        a.d > 6 &&
        a.x > 3 &&
        a.x < W - 3 &&
        a.y > 4 &&
        a.y < H &&
        depth[floor(a.x) + W * floor(a.y)] < 1 / (a.d - 3)
      )
        textAt(visitorTag(o), a.x, a.y, e >= 0 ? brews[e][7] : white, 14)
    }
  // Produce waiting on an animal floats above it, like the bubbles in a barn.
  for (let o of objects)
    if (o.k === 'animal' && o.ready && dist(o, p) < 130) {
      let a = project(o.x, o.y, creatureHeight(o) + 5)
      if (
        a.d > 6 &&
        a.x > 3 &&
        a.x < W - 3 &&
        a.y > 4 &&
        a.y < H &&
        depth[floor(a.x) + W * floor(a.y)] < 1 / (a.d - 3)
      )
        draw(livestock[o.kind][3], a.x, a.y + sin(elapsed * 3) * 1.5, clamp(38 / a.d, 0.3, 0.7))
    }
  let g = c.createRadialGradient(cx, cy, H * 0.26, cx, cy, hypot(W, H) * 0.6)
  g.addColorStop(0, '#1b162c00')
  g.addColorStop(0.69, '#1b162c09')
  g.addColorStop(1, damage > 1 ? '#ff4436bc' : '#21173057')
  box(0, 0, W, H, g)
  if (S.way) {
    let a = atan2(S.way.y - p.y, S.way.x - p.x) - heading,
      turn = atan2(sin(a), cos(a)),
      x = clamp(cx + turn * fx, 29, W - 29),
      y = H * 0.29
    c.save()
    c.translate(round(x), round(y))
    c.rotate(turn)
    for (let j = 0; j < 7; j++) box(-j, -4 + j, 2 * j + 1, 1, gold)
    c.restore()
    textAt(round(dist(p, S.way)) + '', x, y + 15, gold, 14)
  }
  for (let a of particles) if (a.str) textAt(a.str, cx, cy - 24 - (1.45 - a.t) * 19, a.col, 15)
}
function glow(x, y, w, color) {
  let g = c.createRadialGradient(x, y, 1, x, y, w)
  g.addColorStop(0, color)
  g.addColorStop(1, '#ffac2600')
  box(x - w, y - w, w * 2, w * 2, g)
}

function textAt(t, x, y, col = white, size = 12) {
  c.textAlign = 'center'
  c.font = size + 'px Jersey'
  c.lineWidth = 2.5
  c.strokeStyle = '#211f2c'
  c.strokeText(t, round(x), round(y))
  c.fillStyle = col
  c.fillText(t, round(x), round(y))
}
function miniMap() {
  let old = c
  c = $('mini').getContext('2d')
  if (!miniBase || hypot(p.x - miniX, p.y - miniY) > 72) {
    miniBase = canvas(148, 148)
    let m = c
    c = miniBase.getContext('2d')
    miniX = p.x
    miniY = p.y
    for (let i = 0; i < 148; i++)
      for (let j = 0; j < 148; j++) {
        let x = p.x + (i - 74) * 6,
          y = p.y + (j - 74) * 6,
          t = terrain(x, y)
        box(
          i,
          j,
          1,
          1,
          t.water
            ? '#419fb6'
            : t.path < 3 || t.bridge
              ? '#fbd285'
              : t.bank < 9
                ? '#e8cc7a'
                : noise(x / 90, y / 90) > 0.42
                  ? '#67a049'
                  : '#8eb94f',
        )
      }
    for (let j of loadArea(p.x, p.y, 455, 455))
      for (let o of j.objs)
        if (o.k === 'tree' && !(S.removed[o.id] > S.time))
          oval(74 + (o.x - p.x) / 6, 74 + (o.y - p.y) / 6, 2, 2, '#367342')
    c = m
  }
  c.drawImage(miniBase, -16 - round((p.x - miniX) / 6), -16 - round((p.y - miniY) / 6))
  let a = region(p.x, p.y)
  for (let o of [...POIs(a.i, a.j), ...S.cars, ...S.built]) {
    let x = 58 + (o.x - p.x) / 6,
      y = 58 + (o.y - p.y) / 6
    if (homeKinds.includes(o.k) || o.k === 'shop' || o.k === 'garage') {
      border(x - 5, y - 9, 11, 10, white)
      box(x - 4, y - 8, 9, 4, '#ec522d')
      box(x - 1, y - 4, 3, 4, ink)
    } else if (o.k === 'tower') {
      border(x - 2, y - 3, 6, 6, S.relays[o.id] ? '#80ffff' : '#ffbd31')
    } else if (o.k === 'trader') continue
    else if (o.k === 'car' && o !== currentCar()) border(x - 3, y, 7, 4, '#ff6b35')
  }
  for (let o of objects)
    if (o.k === 'trader') border(56 + (o.x - p.x) / 6, 55 + (o.y - p.y) / 6, 6, 6, amethyst)
  for (let o of objects)
    if (o.k === 'drone') oval(58 + (o.x - p.x) / 6, 58 + (o.y - p.y) / 6, 2, 2, '#ed3627')
    else if ((o.k === 'animal' && !o.wild) || o.k === 'pet')
      box(57 + (o.x - p.x) / 6, 57 + (o.y - p.y) / 6, 2, 2, o.k === 'pet' ? '#ffa24a' : white)
  for (const a of onlineFarm?.players || []) {
    const scale = min(1 / 6, 49 / dist(p, a))
    oval(58 + (a.x - p.x) * scale, 58 + (a.y - p.y) * scale, 4, 4, '#5ffff3')
  }
  if (S.way) {
    let z = min(1 / 6, 49 / dist(p, S.way))
    oval(58 + (S.way.x - p.x) * z, 58 + (S.way.y - p.y) * z, 4, 4, gold)
  }
  c.save()
  c.translate(58, 58)
  c.rotate(heading + PI / 2)
  for (let i = 0; i < 12; i++) {
    box(-i * 0.5, i - 7, i + 1, 1, ink)
    if (i >= 3 && i < 10) box(-i * 0.5 + 1, i - 7, i - 1, 1, white)
  }
  c.restore()
  c = old
}
let lotCache = { key: '', choices: [] }
function lots() {
  let key = [
    grid(p.x),
    grid(p.y),
    ghost,
    S.built.length,
    stat('wood'),
    stat('stone'),
    stat('berries'),
    stat('distance'),
    day(),
  ].join(':')
  if (key === lotCache.key) return lotCache.choices
  let choices = []
  for (let x = grid(p.x) - 140; x <= p.x + 140; x += 20)
    for (let y = grid(p.y) - 130; y <= p.y + 140; y += 20) {
      if (placeOK({ x, y, k: ghost })) choices.push({ x, y })
    }
  lotCache = { key, choices }
  return choices
}
let last = performance.now(),
  lastHUD = 0
function loop(now) {
  let dt = clamp((now - last) / 1000, 0.001, 0.15)
  last = now
  if (onlineFarm) moveFriends(dt)
  if (!mode && !document.hidden) {
    while (dt > 0.042 && !mode) {
      simulate(0.042)
      dt -= 0.042
    }
    if (!mode) simulate(dt)
    paint()
    if (fishing) paintFishing()
    if (now - lastHUD > 100) {
      hud()
      miniMap()
      lastHUD = now
    }
  }
  requestAnimationFrame(loop)
}
window.addEventListener('resize', () => {
  resize()
  if (mode) paint()
})
document.fonts.load('20px Jersey').then(() => {
  houses()
  paint()
})
window.addEventListener('pagehide', save)
restoreView()
resize()
updateBar()
hud()
paint()
miniMap()
requestAnimationFrame(loop)
