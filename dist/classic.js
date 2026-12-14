// The original north-up sprite renderer, using the same world and simulation as the 3D camera.
let camX = 0,
  camY = 0,
  roomFooter = 0
function resizeClassic() {
  let ratio = clamp(min(innerWidth / 545, innerHeight / 312), 1.35, 4) * S.zoom
  if (innerWidth < 640 && innerHeight > innerWidth) ratio = clamp(innerWidth / 308, 1.18, 2.2) * S.zoom
  worldW = screenCanvas.width = round(innerWidth / ratio)
  worldH = screenCanvas.height = round(innerHeight / ratio)
  // Reserve the toolbar and interaction label below the exit. Use the
  // computed bottom inset so the home indicator is accounted for on phones.
  const compact = innerWidth <= 810 || innerHeight <= 510
  const medium = innerWidth <= 1050 || innerHeight <= 640
  const inset = parseFloat(getComputedStyle($('bar')).bottom) || 0
  roomFooter = (min(innerHeight * 0.48, inset + (compact ? 105 : medium ? 115 : 127)) * worldH) / innerHeight
  ctx.imageSmoothingEnabled = false
  loadScene()
}
function flip(name, x, y, left, s = 1) {
  if (left) {
    c.save()
    c.translate(round(x), round(y))
    c.scale(-1, 1)
    draw(name, 0, 0, s)
    c.restore()
  } else draw(name, x, y, s)
}
function arrow(x, y, col) {
  let v = round(y + sin(elapsed * 4) * 1.6)
  for (let i = 0; i < 7; i++) {
    box(x - 6 + i, v + i, 13 - 2 * i, 1, ink)
    if (i > 0 && i < 6) box(x - 5 + i, v + i, 11 - 2 * i, 1, col)
  }
}
function groundObjects() {
  for (let a of area) {
    const { X, Y } = a
    if (X > camX + worldW || X + C < camX || Y > camY + worldH || Y + C < camY) continue
    c.drawImage(a.g || (a.g = drawGround(X, Y)), X, Y)
  }
  riverShoals()
  for (let y = camY - 6; y < camY + worldH; y += 3) {
    let i = round((p.x - 194) / GRID),
      rx = river(y, i),
      w = width(y)
    if (rx + w < camX || rx - w > camX + worldW || abs(y - roadY(i * GRID + 194, round(y / GRID))) < 25)
      continue
    for (let n = 0; n < 2; n++) {
      let j = hash(y - (y % 3), n + 91)
      if (j < 0.35) continue
      let x = rx + sin(elapsed * 1.9 + j * 300) * 4 + (((j * 13) % 1) - 0.5) * (w * 2 - 14)
      box(x, y, 3 + sin(elapsed * 3 + j * 100) * 3, 1, j > 0.68 ? '#deffea' : '#7aefda99')
    }
  }
  for (let o of objects) {
    let { x, y, k } = o
    if (k === 'plot') {
      border(x - 10, y - 15, 20, 20, o.wet ? '#864329' : '#aa6236', o.wet ? '#653527' : '#824331')
      for (let i = 0; i < 3; i++) {
        box(x - 8, y - 12 + i * 6, 16, 3, o.wet ? '#683224' : '#904426')
        box(x - 7, y - 10 + i * 6, 15, 1, o.wet ? '#b46235' : '#d38646')
      }
    }
  }
  for (let o of objects) {
    let { x, y, k } = o,
      w = bounds(o)[0]
    if (x < camX - 90 || x > camX + worldW + 90 || y < camY - 16 || y > camY + worldH + 32) continue
    if (k === 'tree') {
      oval(x + 9, y - 1, 30, 10, '#1645374d')
      oval(x + 3, y - 2, 18, 6, '#193d3844')
    } else if (k === 'bush' || k === 'rock') oval(x + 3, y - 2, 14, 5, '#23463266')
    else if (k === 'drone') oval(x, y + 3, 12, 4, '#27203466')
    else if (k === 'car') oval(x + 3, y - 4, w + 9, 9, '#48242c77')
    else if (w > 0) {
      oval(x + 5, y - 2, w + 6, 5, '#35233154')
      if (w > 16) box(x - w + 3, y - 15, w * 2 + 9, 16, '#43243936')
    }
  }
}
function drawActor(o) {
  let { x, y, k, v } = o
  if (k === 'friend') return paintFriend(o, x, y)
  if (o.shake > 0) x += sin(elapsed * 70) * 1.7
  let fade =
    p.y < y - 4 &&
    p.y > y - (k === 'tree' ? 86 : 82) &&
    abs(p.x - x) < (k === 'tree' ? 32 : bounds(o)[0] + 3) &&
    ['tree', 'home', 'cabin', 'lodge', 'barn', 'shop', 'garage', 'mill', 'tower', 'silo'].includes(k)
  if (fade) c.globalAlpha = 0.42
  if (k === 'tree') {
    let t = floor(v / 10)
    if (season() === 2 && t < 3) t = v % 2 ? 3 : 5
    if (season() === 3) t = 4
    draw('tree' + t + (v % 10), x, y, v % 4 === 1 ? 0.85 : 1)
  } else if (k === 'bush' || k === 'rock') draw(k + v, x, y)
  else if (k === 'plot') {
    if (o.crop != null) {
      let stage = o.grow >= times[o.crop] ? 2 : o.grow > times[o.crop] / 2 ? 1 : 0
      draw('crop' + o.crop + stage, x, y + 1)
      if (o.charm || o.echo)
        glint(x + 4, y - 22 + sin(elapsed * 3) * 2, o.echo ? '#ff98d7' : o.charm === 2 ? rune : amethyst)
      if (!o.wet && stage < 2) box(x + 5, y, 3, 2, '#89e7ff')
    }
  } else if (k === 'car') {
    let side = abs(cos(o.a)) > 0.7,
      bob = 0
    if (o === currentCar() && abs(velocity) > 3) {
      bob = round(sin(elapsed * 22) * 0.7)
      if (!side && sin(o.a) < 0) draw('back', x, y + 4 + bob)
    }
    if (side || sin(o.a) >= 0) flip('car' + o.model + (side ? 0 : 1), x, y + bob, cos(o.a) < 0)
    else if (o !== currentCar() || abs(velocity) <= 3) draw('back', x, y + 4)
  } else if (k === 'player') {
    oval(x, y - 2, 11, 4, '#3b28326b')
    if (damage < 0 || floor(elapsed * 10) % 2 === 0) {
      let d = moving ? floor(walking) % 4 : 0
      flip('hero' + dir + d, x, y, face < 0, 1.08)
      if (slot === 2) {
        let t = mouse ? atan2(mouse.y - y + 13, mouse.x - x) : heading
        c.save()
        c.translate(round(x), round(y - 12))
        c.rotate(t + PI / 4)
        draw('gun', 8, 1, 0.9)
        if (flash > 0.1) box(17, -20, 4, 4, gold)
        c.restore()
      } else if (slot === 6 || slot === 3 || slot === 1 || slot === 5 || ghost || flash > 0) {
        c.save()
        c.translate(round(x) + face * 8, round(y - 11))
        c.scale(face, 1)
        c.rotate(flash > 0 ? 0.65 : -0.25)
        draw(ghost ? 'build' : slot === 0 ? 'axe' : slot === 6 ? 'wand' : toolArt[slot], 4, 5, 0.84)
        c.restore()
      }
    }
    if (S.tutorial) arrow(x, y - 49, white)
  } else if (k === 'trader') {
    drawVisitor(o)
  } else if (k === 'mill') {
    draw(k, x, y)
    c.save()
    c.translate(x, y - 70)
    c.rotate(elapsed * 0.43)
    draw('sail', 0, 49)
    c.restore()
  } else if (k === 'drone') {
    let h = sin(elapsed * 4 + o.ax) * 2
    draw('drone', x, y + h - 4, [1, 0.84, 1.28][o.rank])
    if (o.rank === 1) box(x - 5, y - 17 + h, 9, 2, '#60f3ff')
    if (o.rank === 2) {
      box(x - 6, y - 32 + h, 12, 3, gold)
      box(x - 2, y - 35 + h, 4, 3, gold)
    }
    for (let f of [-1, 1]) box(x + f * 11 - 6, y - 25 + h, 9 + sin(elapsed * 55) * 6, 1, stone[3])
    if (dist(p, o) < 166) {
      border(x - 11, y - 36, 23, 5, ink)
      box(x - 10, y - 35, (21 * o.hp) / o.life, 3, '#fa4c32')
    }
  } else if (k === 'pet' || k === 'animal') {
    drawCreature(o, x, y)
  } else {
    draw(k, x, y)
    if (homeKinds.includes(k) || ['garage', 'shop'].includes(k)) {
      for (let i = 0; i < 5; i++) {
        let a = (elapsed * 0.32 + i * 0.2) % 1
        c.globalAlpha = (1 - a) * 0.62
        oval(
          x + art[k].width / 2 - 31 + a * 20 + sin(6 * a) * 3,
          y - art[k].height + 13 - a * 36,
          3 + a * 5,
          3 + floor(a * 5),
          '#fff4da',
        )
      }
      c.globalAlpha = 1
    }
    if (k === 'fire') {
      for (let n = 0; n < 5; n++) {
        let t = (elapsed * 0.9 + n * 0.2) % 1
        box(x + sin(n * 5 + t * 4) * 6, y - 12 - 22 * t, 1, 2, t < 0.65 ? gold : '#f89031')
      }
    }
    if (k === 'tower') {
      let col = S.relays[o.id] ? '#5efeff' : '#ff5835'
      if (sin(elapsed * 5) > 0) {
        box(x - 2, y - 94, 4, 4, col)
        glow(x, y - 92, 13, col)
      }
    }
  }
  if (fade) c.globalAlpha = 1
}
function drawCreature(o, x, y, s = 1) {
  let q = pose(o),
    name = o.k === 'pet' ? 'dog' : o.kind === 'chicken' ? 'hen' : o.kind,
    big = o.kind === 'cow' || o.kind === 'sheep',
    hop = q.happy > 0 ? abs(sin(elapsed * 12)) * 3 : q.walking ? abs(sin(elapsed * 10 + x)) * 0.8 : 0,
    face = o.k === 'pet' ? o.face : (q.face ?? (cos(q.a || 0) < 0 ? -1 : 1))
  oval(x, y - 1, (big ? 13 : 9) * s, 3 * s, '#46343a55')
  flip(name, x, y - hop * s, face < 0, s)
  let top = y - (art[name].height + 3) * s
  if (q.happy > 0) draw('heart', x, top - (1.7 - q.happy) * 9 * s, 0.42 * s)
  else if (o.ready) draw(livestock[o.kind][3], x, top + sin(elapsed * 3) * 1.5, 0.5 * s)
}
function lighting() {
  let h = (S.clock / 60) % 24,
    sun = clamp(min((h - 5) / 2, (21 - h) / 3), 0, 1)
  night = 1 - sun
  let warm = max(0, 1 - min(abs(h - 6.6), abs(h - 18.4)) / 2.1)
  if (warm) box(camX, camY, worldW, worldH, 'rgba(255,121,51,' + warm * 0.22 + ')')
  if (night) box(camX, camY, worldW, worldH, 'rgba(15,20,68,' + night * 0.67 + ')')
  if (raining()) {
    box(camX, camY, worldW, worldH, '#18254855')
    if (season() !== 3)
      for (let j = 0; j < 180; j++)
        line(
          camX + ((j * 417.5 + elapsed * 70) % worldW),
          camY + ((j * 57.2 + elapsed * 220) % worldH),
          camX + ((j * 417.5 + elapsed * 70) % worldW) + 2,
          camY + ((j * 57.2 + elapsed * 220) % worldH) + 6,
          '#d3f5ff72',
        )
  }
  for (let o of objects) {
    let { k, x, y } = o
    if (x < camX - 110 || x > camX + worldW + 110 || y < camY - 80 || y > camY + worldH + 110) continue
    if (k === 'fire') {
      glow(x, y - 12, 29 + sin(elapsed * 5) * 3, '#ffb21ea1')
      if (night) glow(x, y - 10, 75, '#ffb22c97')
    }
    if (night || raining()) {
      if (k === 'lamp') glow(x, y - 22, 77, dist(p, o) < 55 ? '#ffb93263' : '#ffb932b0')
      if (homeKinds.includes(k) || k === 'shop' || k === 'garage')
        for (let i of [-1, 1]) {
          let xx = x + (art[k].width - 30) * 0.31 * i
          box(xx - 6, y - 29, 12, 11, '#ffdf74ac')
          glow(xx, y - 22, 37, '#ffb9328c')
        }
    }
  }
  if (night || raining()) glow(p.x, p.y - 10, currentCar() ? 95 : 60, '#ffe6a63e')
  else {
    for (let j = 0; j < 5; j++) {
      let t = elapsed * 0.75 + j * 2.41,
        x = 100 + cos(t) * 43 + j * 4,
        y = -45 + sin(t * 1.6) * 18
      box(x, y, 1, 2, ink)
      let a = sin(elapsed * 14 + j)
      for (let q of [-1, 1]) box(x + q * (1 + abs(a)), y + a, 1, 2, j % 2 ? '#fff397' : '#fffefa')
    }
  }
  let fly = (elapsed + 12) % 51
  if (fly < 9 && !night && !raining())
    for (let j = 0; j < 6; j++) {
      let x = camX + ((worldW + 160) * fly) / 9 - 90 - abs(j - 3) * 22,
        y = camY + worldH * 0.7 - fly * 17 + j * 14
      let v = sin(elapsed * 6 + j) * 3
      for (let d of [-1, 1]) {
        line(x, y, x + d * 5, y - v, '#19243568', 2)
        line(x + d * 5, y - v, x + d * 8, y - v + 1, '#19243568')
      }
    }
  let g = c.createRadialGradient(p.x, p.y, worldH * 0.16, p.x, p.y, hypot(worldW, worldH) * 0.59)
  g.addColorStop(0, '#24203400')
  g.addColorStop(0.63, '#24353308')
  g.addColorStop(1, '#1c213266')
  box(camX, camY, worldW, worldH, g)
  for (let i = 0; i < 42; i++) {
    let x = ((i * 173.7 + elapsed * 9) % (worldW + 15)) + camX,
      y = ((i * 57.3 + sin(i + elapsed) * 5 + elapsed * 3) % worldH) + camY
    if (sin(elapsed * 1.6 + i) > -0.15) {
      if (night) glow(x, y, 6, '#efff5277')
      box(x, y, i % 3 ? 1 : 2, 1, night ? '#ffff7e' : '#fff2aba8')
    }
  }
}
function paintClassic() {
  c = ctx
  let room = insideBuilding()
  camX = round(p.x - worldW * 0.5)
  // Show the yard ahead when arriving on the south path.
  let offset = clamp((p.y - 12) / 115, 0, 1) * clamp((183 - p.y) / 48, 0, 1) * clamp(1 - abs(p.x) / 110, 0, 1)
  camY = round(p.y - worldH * (0.53 + 0.15 * offset))
  c.save()
  c.translate(-camX, -camY)
  groundObjects()
  if (path.length) {
    for (let i = 0; i < path.length; i += 2) oval(path[i].x, path[i].y, 1, 1, '#fff8c0cc')
    let t = path[path.length - 1]
    border(t.x - 3, t.y - 3, 7, 7, '#fff5b276', white)
  }
  const visibleSprite = (o) =>
    o.x > camX - 110 && o.x < camX + worldW + 110 && o.y > camY - 12 && o.y < camY + worldH + 140
  let list = objects.filter((o) => o !== room && visibleSprite(o))
  if (!room && !currentCar()) list.push({ x: p.x, y: p.y, k: 'player' })
  if (onlineFarm && !room) list.push(...onlineFarm.players.filter(a => !roomAt(a.x, a.y)))
  list.sort((a, b) => a.y - b.y)
  for (let o of list) if (visibleSprite(o)) drawActor(o)
  lighting()
  if (!room) {
    seasonalBreeze(camX, camY, worldW, worldH)
    if (riverNight()) floatLamps(true)
  }
  if (!room)
    for (let o of objects)
      if (o.k === 'trader' && dist(p, o) < 185) {
        let e = effectOf(o),
          h = e === 4 ? 17 : e === 0 ? 18 : 36
        textAt(visitorTag(o), o.x, o.y - lift(e) - h - 5, e >= 0 ? brews[e][7] : white, 13)
      }
  for (let r of rounds) {
    line(r.x, r.y, r.x - r.dx * 0.04, r.y - r.dy * 0.04, r.hostile ? '#ff5637' : gold, 2)
    box(r.x, r.y, 2, 2, white)
  }
  for (let v of particles)
    if (!v.str) box(v.x, v.y, 2, 2, v.col)
    else {
      textAt(v.str, v.x, v.y, v.col, 12)
    }
  if (ghost && !room) {
    if (['cabin', 'barn', 'lodge', 'coop'].includes(ghost)) {
      for (let { x, y } of lots()) {
        border(x - 3, y - 3, 7, 7, '#d8ff7c', '#488b42')
        box(x - 1, y - 1, 3, 3, '#77b448')
      }
    }
    let pos = getPoint(),
      o = { ...pos, k: ghost },
      ok = placeOK(o) || ghost === 'salvage',
      w = bounds(o)[0] || 10
    c.globalAlpha = 0.72
    if (ghost !== 'plot' && ghost !== 'salvage') draw(ghost, o.x, o.y)
    c.globalAlpha = 1
    border(o.x - w, o.y - 6, w * 2, 12, ok ? '#60ff8566' : '#fb34348f', ok ? '#eaff9f' : '#ffeab0')
  }
  if (S.way && !room) {
    let a = atan2(S.way.y - p.y, S.way.x - p.x),
      r = min(85, worldW * 0.29, worldH * 0.3, dist(p, S.way)),
      x = p.x + cos(a) * r,
      y = p.y + sin(a) * r
    c.save()
    c.translate(x, y)
    c.rotate(a - PI / 2)
    arrow(0, -4, gold)
    c.restore()
    textAt(round(dist(S.way, p)) + '', x, y + 14, gold, 12)
  }
  c.restore()
  if (room) drawClassicRoom(room)
}

// Project classic touches into the same coordinates used by the 3D simulation.
function faceClassic(angle) {
  const x = cos(angle),
    y = sin(angle)
  if (abs(x) > 0.05) face = x > 0 ? 1 : -1
  dir = abs(x) > abs(y) * 0.6 ? 1 : y > 0 ? 0 : 2
}
function classicPoint(e) {
  let x = (e.clientX * worldW) / innerWidth,
    y = (e.clientY * worldH) / innerHeight
  let room = insideBuilding()
  if (!room) return Pt(camX + x, camY + y)
  const a = roomTransform(room)
  return Pt(room.x + (x - a.x) / (a.zoom * a.unit), room.y + (y - a.y) / (a.zoom * a.unit))
}
function useClassicPoint(pt) {
  let kind = slot === 1 ? 'axe' : slot === 3 ? 'farm' : ''
  let o = getTarget(pt.x, pt.y, kind, kind === 'farm' ? 12 : 10)
  if (kind !== 'farm') {
    // Match the frontmost drawn sprite, including tall roofs and tree crowns.
    let sprite = objects
      .filter((t) => {
        if (t.k === 'drone' || (kind && !['tree', 'bush', 'rock', 'stump'].includes(t.k))) return false
        // Animals answer to taps on their bodies, so a dog by the door never hides the door.
        if (t.k === 'pet' || t.k === 'animal') {
          let big = t.kind === 'cow' || t.kind === 'sheep'
          return abs(pt.x - t.x) < (big ? 13 : 7) && pt.y <= t.y + 3 && pt.y > t.y - (big ? 17 : 12)
        }
        let w = max(t.k === 'tree' ? 25 : 10, bounds(t)[0])
        let h =
          t.k === 'tree'
            ? 82
            : t.k === 'car'
              ? 36
              : t.k === 'plot'
                ? 18
                : t.k === 'trader'
                  ? 36
                  : art[t.k]?.height || 24
        return abs(pt.x - t.x) < w && pt.y <= t.y + 4 && pt.y > t.y - h
      })
      .sort((a, b) => b.y - a.y)[0]
    if (sprite) o = sprite
    // A pet can stop on the threshold. Keep the front door clickable.
    if (o?.k === 'pet' || o?.k === 'animal') {
      const door = objects.find(
        (t) => isRoom(t) && abs(pt.x - t.x) < doorWidth(t) && pt.y >= t.y - 18 && pt.y <= t.y + 1,
      )
      if (door) o = door
    }
  }
  if (o && isRoom(o)) return walkBuilding(o)
  if (o) {
    if (near(o, p.x, p.y) < 41) {
      stopPath()
      interact(o)
    } else if (o !== destination) walkTo(pt, o)
  } else if (kind === 'farm') {
    if (dist(p, pt) > 56) return say('Move closer to the soil')
    place(getPoint(), 'plot')
  } else if (kind === 'axe') {
    flash = 0.22
    sound('chop')
    say('Stand near a tree or rock')
  } else walkTo(pt, null)
}

// Rooms open as enlarged cutaways. Their doors, walls, player and stations
// all use the same world footprints as their first-person counterparts.
function roomTransform(o) {
  let [w, h] = bounds(o),
    unit = w < 24 ? 3.3 : 2.4
  w = round(w * unit)
  h = round(h * unit)
  // The rear wall rises 49 units and the stairs extend 16 below the floor.
  const bottom = worldH - roomFooter,
    top = worldH * 0.065
  const zoom = min(2.25, worldW / (2 * w + 44), (bottom - top) / (h + 65))
  const y = min(bottom - 16 * zoom, worldH * 0.48 + (h / 2 + 11) * zoom)
  return { unit, zoom, w, h, x: round(worldW * 0.5), y: round(y) }
}
function useRoomPoint(o, pt) {
  const dx = abs(pt.x - o.x),
    dy = pt.y - o.y
  if (dx <= doorWidth(o) + 4 && dy >= -2 && dy < 22) {
    walkBuilding(o)
    return
  }
  let pal = objects.find(
    (t) =>
      (t.k === 'animal' || t.k === 'pet') &&
      inRoom(o, t.x, t.y) &&
      abs(pt.x - t.x) < 6 &&
      abs(pt.y - t.y + 4) < 6,
  )
  if (pal) {
    stopPath()
    if (dist(pal, p) < 40) interact(pal)
    else walkTo(pal, pal)
    return
  }
  let a = fixtures(o)
    .filter((t) => abs(pt.x - t.x) < t.w + 1.5 && pt.y > t.y - t.h - 6 && pt.y < t.y + t.h + 1)
    .sort((a, b) => b.y - a.y)[0]
  if (a) {
    stopPath()
    operate(a)
    return
  }
  if (!inRoom(o, pt.x, pt.y)) return
  walkTo(pt, null)
  if (!blocked(pt.x, pt.y) && dist(path.at(-1) || p, pt) < 9) path.push(pt)
}
function drawClassicRoom(o) {
  const { x, y, unit, zoom, w, h } = roomTransform(o)
  const door = round(doorWidth(o) * unit),
    d = S.decor?.[o.id] || [],
    home = homeKinds.includes(o.k),
    oak = d.includes(0)
  const workshop = ['garage', 'tower'].includes(o.k)
  const floorColors = workshop
    ? ['#666171', '#767582', '#7c7886']
    : oak
      ? ['#ac6238', '#cb8242', '#d88f54']
      : ['#995734', '#a6643c', '#b26d43']
  c.save()
  box(0, 0, worldW, worldH, '#151627b5')
  c.translate(x, y)
  c.scale(zoom, zoom)
  // The rear wall rises above the walkable floor.
  border(-w - 6, -h - 49, 2 * w + 12, h + 56, woods[0], ink, 3)
  box(-w, -h, 2 * w, h, workshop ? stone[1] : woods[1])
  for (let j = 0; j < 6; j++) {
    box(
      -w,
      -h - 43 + j * 7,
      2 * w,
      6,
      workshop ? '#416673' : o.k === 'barn' ? '#9a4433' : oak ? '#c5854b' : '#92503a',
    )
    box(-w, -h - 43 + j * 7, 2 * w, 1, workshop ? '#66909a' : oak ? '#e8b65c' : '#bb7a4d')
  }
  const width = workshop ? 18 : 30,
    height = workshop ? 18 : 9
  for (let j = 0; j < h; j += height)
    for (let i = -w - (j % (2 * height) ? 13 : 0); i < w; i += width) {
      let left = max(-w, i),
        right = min(w, i + width - 1),
        hh = min(h - j, height - 1)
      box(left, -h + j, right - left, hh, floorColors[(i + j * 7 + w + 150) % 3])
      if (!workshop && right - left >= 16) {
        box(left + 2, -h + j + 2, 9, 1, '#ffcd833d')
        box(right - 6, -h + j + 4, 5, 1, '#4819274d')
      }
    }
  for (let side of [-1, 1]) {
    let xx = side * (w + 1) - 3
    border(xx, -h - 46, 7, h + 53, woods[1])
    box(xx + 2, -h - 45, 2, h + 46, woods[3])
    let edge = side === 1 ? door : -w - 4
    border(edge, -2, w + 4 - door, 8, woods[1])
    box(edge + 1, -1, w + 2 - door, 2, woods[3])
    const wx = round(w * 0.68) * side
    border(wx - 14, -h - 37, 28, 28, woods[2], ink, 2)
    border(wx - 11, -h - 34, 22, 21, night > 0.45 ? '#324167' : raining() ? '#7fabc0' : '#82d4dd', woods[0])
    box(wx - 10, -h - 19, 20, 5, night > 0.45 ? '#294545' : moss)
    box(wx - 8, -h - 31, 4, 4, night > 0.45 ? '#fff2ac' : '#fff8cf')
    box(wx - 1, -h - 34, 2, 21, woods[0])
    box(wx - 11, -h - 25, 22, 2, woods[0])
    border(wx - 16, -h - 14, 32, 5, woods[3])
    if (d.includes(3)) {
      draw('bush3', wx, -h - 11, 0.67)
      border(wx - 7, -h - 14, 14, 6, woods[2])
    }
  }
  border(-w - 5, -h - 49, 2 * w + 10, 6, woods[1])
  box(-w - 4, -h - 48, 2 * w + 8, 1, woods[3])
  if (home) {
    const ry = -round(h * 0.5)
    border(-39, ry - 14, 78, 31, d.includes(1) ? '#a22c33' : '#285755', woods[1], 2)
    border(-36, ry - 11, 72, 25, d.includes(1) ? '#ba3834' : '#296d70', d.includes(1) ? gold : '#6faaa1')
    for (let i = -2; i <= 2; i++)
      for (let j = -4; j <= 4; j++)
        box(
          i * 13 - 4 + abs(j),
          ry + 1 + j,
          9 - abs(j) * 2,
          1,
          d.includes(1) ? (i % 2 ? white : gold) : '#83bcb1',
        )
    if (d.includes(2)) {
      border(19, -h - 42, 25, 45, stone[2], ink, 2)
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 3; j++) box(21 + j * 7, -h - 39 + i * 5, 6, 4, stone[((i + j) % 2) + 1])
      border(17, -h - 19, 29, 5, woods[3])
      border(22, -h - 14, 19, 16, ink, stone[1])
      draw('fire', 31, -h + 2, 0.61)
      glow(31, -h - 6, 28, '#ff921b85')
    }
    border(-16, -h - 39, 32, 25, woods[1], ink, 2)
    draw(d.includes(4) ? 'fish' : 'map', 0, -h - 16, 0.94)
  } else {
    textAt(roomNames[o.k], 0, -h - 23, white, w < 75 ? 13 : 16)
  }
  // Threshold and walkway.
  for (let i = 0; i < 4; i++) border(-door, i * 4, 2 * door, 5, i % 2 ? woods[2] : woods[3], woods[0])
  arrow(0, 6, gold)
  if (path.length)
    for (let a of path) if (inRoom(o, a.x, a.y)) oval((a.x - o.x) * unit, (a.y - o.y) * unit, 1, 1, white)
  const actors = fixtures(o)
    .concat(
      { k: 'player', x: p.x, y: p.y },
      (onlineFarm?.players || []).filter(a => inRoom(o, a.x, a.y)),
      objects.filter((a) => (a.k === 'animal' || a.k === 'pet') && inRoom(o, a.x, a.y)),
    )
    .sort((a, b) => a.y - b.y)
  for (let a of actors) {
    const xx = round((a.x - o.x) * unit),
      yy = round((a.y - o.y) * unit)
    if (a.k === 'animal' || a.k === 'pet') drawCreature(a, xx, yy, 0.9)
    else if (a.k === 'friend') paintFriend(a, xx, yy)
    else if (a.k === 'player') {
      oval(xx, yy - 1, 9, 3, '#45262b88')
      flip('hero' + dir + (moving ? floor(walking) % 4 : 0), xx, yy, face < 0, 0.91)
    } else drawClassicFixture(a, xx, yy, unit, d)
  }
  for (let j of [-1, 1]) {
    let xx = j * round(w * 0.42)
    border(xx - 2, -h - 41, 4, 13, woods[1])
    border(xx - 4, -h - 32, 8, 11, '#e17c1d', ink, 1)
    box(xx - 2, -h - 31, 4, 7, '#ffec83')
    glow(xx, -h - 27, 24 + sin(elapsed * 3), '#ffb24272')
  }
  c.restore()
}
function drawClassicFixture(a, x, y, unit, d) {
  const w = round(a.w * unit),
    h = round(a.h * unit)
  const b = x - w,
    t = y - h
  box(b + 2, t + 2, 2 * w, 2 * h, '#341a355b')
  switch (a.kind) {
    case 'bed':
      border(b, t - 6, 2 * w, 2 * h + 6, woods[1], ink, 2)
      border(b + 2, t - 1, 2 * w - 4, 2 * h - 1, '#b83337')
      border(b + 3, t, 2 * w - 6, 14, white, woods[1])
      box(b + 4, t + 14, 2 * w - 8, 2 * h - 19, '#d64335')
      box(b + 4, t + 14, 2 * w - 8, 5, '#f89343')
      box(b + 4, t + 20, 2 * w - 8, 2, white)
      break
    case 'stove':
      border(b, t - 9, 2 * w, 2 * h + 9, stone[1], ink, 2)
      border(b + 2, t - 6, 2 * w - 4, 2 * h - 7, steel)
      oval(x, y - 7, w * 0.54, h * 0.45, ink)
      oval(x, y - 7, w * 0.39, h * 0.31, '#cc471e')
      border(x - 9, y + h - 11, 18, 8, '#fa611d', ink, 2)
      box(x - 5, y + h - 7, 10, 2, gold)
      glow(x, y + h - 8, 15, '#f6771570')
      break
    case 'shelf':
      border(b, t - 8, 2 * w, 2 * h + 8, woods[1], ink, 2)
      for (let j = 0; j < 4; j++) {
        draw(['tomato', 'pumpkin', 'carrot', 'wheat'][j], x, t + j * round(h * 0.5) + 9, 0.68)
        box(b + 1, t + j * round(h * 0.5) + 9, 2 * w - 2, 2, woods[4])
      }
      break
    case 'hay':
      for (let j = 0; j < 3; j++) {
        let u = t - 5 + j * round((2 * h) / 3)
        border(b, u, 2 * w, round((2 * h) / 3) + 4, '#dc8f28', woods[1], 2)
        box(b + 3, u + 2, 2 * w - 6, 5, '#ffcb42')
        for (let k of [-1, 1]) box(x + k * round(w / 2), u + 1, 2, round((2 * h) / 3) + 2, woods[1])
      }
      break
    case 'nest':
      border(b, t, 2 * w, 2 * h, woods[3], woods[1], 2)
      draw('hen', x, y - 1, 0.93)
      draw('egg', x, y + 12, 0.67)
      break
    case 'radio':
      border(b, t - 11, 2 * w, 2 * h + 11, stone[2], ink, 2)
      border(b + 3, t - 8, 2 * w - 6, 11, '#16353d')
      for (let j = -8; j <= 8; j++) box(x + 3 * j, t - 5, 2, 3 + sin(elapsed * 3 + j) * 2, '#7ef4c7')
      for (let j = 0; j < 6; j++) box(b + 6 + j * 9, y + 1, 4, 3, j % 2 ? gold : '#dd4d2e')
      break
    case 'millstone':
      border(b, t, 2 * w, 2 * h, woods[2], ink, 2)
      oval(x, y - 6, w - 2, h, stone[0])
      oval(x, y - 10, w - 3, h, stone[2])
      oval(x, y - 11, 5, 4, ink)
      draw('wheat', x + 12, y + 11, 0.66)
      break
    case 'wheels':
      for (let i = 0; i < 4; i++) {
        oval(x, y + 10 - i * 9, 15, 8, ink)
        oval(x, y + 8 - i * 9, 15, 7, stone[0])
        oval(x, y + 8 - i * 9, 7, 4, ink)
      }
      break
    default:
      if (a.kind === 'counter') draw('hero00', x, t + 6, 0.88)
      border(b, t - 5, 2 * w, 2 * h + 5, a.kind === 'tools' ? '#c44131' : woods[1], ink, 2)
      border(b, t - 8, 2 * w, 2 * h + 1, woods[3])
      box(b + 1, t - 7, 2 * w - 2, 2, woods[4])
      if (a.kind === 'tools' || a.kind === 'table') draw('axe', x, y + 5, 0.84)
      else if (d.includes(5)) {
        border(x - 13, t - 14, 26, 15, stone[2], ink, 2)
        border(x - 9, t - 11, 17, 8, '#5bc8a1')
      } else {
        draw('lamp', x - round(w * 0.54), y + 5, 0.63)
        draw(a.kind === 'counter' ? 'coin' : 'bush3', x + round(w * 0.32), y + 5, 0.52)
      }
  }
}
