// The interior and exterior occupy the same world coordinates.
// Fixtures define both their walk-around footprint and their action.
const roomNames = {
  home: 'Pinewater farmhouse',
  cabin: 'Cabin',
  lodge: 'Hill lodge',
  mill: 'Windmill',
  shop: 'Market',
  garage: 'Garage',
  barn: 'Barn',
  coop: 'Henhouse',
  tower: 'Relay station',
}
const isRoom = (o) => o && Object.hasOwn(roomNames, o.k)
const inRoom = (o, x, y) => {
  let [w, h] = bounds(o)
  return abs(x - o.x) < w && y < o.y && y > o.y - h
}
function insideBuilding() {
  return currentCar() ? null : objects.find((o) => isRoom(o) && inRoom(o, p.x, p.y))
}
function roomAt(x, y) {
  return objects.find((o) => isRoom(o) && inRoom(o, x, y))
}
function doorWidth(o) {
  return o.k === 'garage' || o.k === 'barn' ? 13 : 8
}
function blocksDoor(o, item) {
  if (!isRoom(o) || !sizes[item.k]) return false
  let [w, h] = bounds(item)
  return abs(o.x - item.x) < w + 9 && item.y >= o.y && item.y - h < o.y + 19
}
function doorOpen(o) {
  return abs(p.x - o.x) < doorWidth(o) + 12 && abs(p.y - o.y) < 28 && !currentCar()
}
const furnishings = new WeakMap()
function fixtures(o) {
  let result = furnishings.get(o)
  if (result) return result
  result = []
  let [w, h] = bounds(o)
  function add(kind, x, y, width, d, action, title) {
    result.push({
      k: 'station',
      kind,
      x: o.x + x,
      y: o.y + y,
      w: width / 2,
      h: d / 2,
      building: o,
      action,
      title,
    })
  }
  switch (o.k) {
    case 'home':
    case 'lodge':
    case 'cabin':
      add('bed', -w + 12, -h + 16, 15, 24, 'home', 'Rest & furnish')
      add('stove', w - 10, -h + 10, 13, 13, 'kitchen', 'Cook a meal')
      add('desk', 3, -h + 6, 23, 7, 'home', 'Home & furnishings')
      add('table', w - 15, -11, 16, 10, 'craft', 'Craft')
      break
    case 'shop':
      add('shelf', -w + 6, -h / 2, 7, h - 11, 'market', 'Shop')
      add('shelf', w - 6, -h / 2, 7, h - 11, 'market', 'Shop')
      add('counter', 0, -h + 15, w, 8, 'market', 'Trade & contracts')
      break
    case 'garage':
      add('tools', w - 12, -h + 9, 18, 10, 'garage', 'Motor works')
      add('wheels', -w + 11, -h / 2, 14, 15, 'garage', 'Vehicle delivery')
      add('desk', 0, -h + 6, 24, 7, 'garage', 'Choose vehicle')
      break
    case 'barn':
      add('hay', -w + 12, -h + 15, 18, 23, 'market', 'Trade produce')
      add('hay', w - 12, -h + 15, 18, 23, 'kitchen', 'Barn kitchen')
      add('desk', 0, -h + 7, 17, 8, 'ranch', 'Animal care')
      break
    case 'mill':
      add('millstone', 0, -h + 9, 18, 11, 'kitchen', 'Mill kitchen')
      break
    case 'coop':
      add('nest', -w + 7, -h / 2, 8, h - 6, 'eggs', 'Gather eggs')
      add('nest', w - 7, -h / 2, 8, h - 6, 'eggs', 'Gather eggs')
      break
    case 'tower':
      add('radio', 0, -h + 3.5, 22, 4, 'relay', 'Operate radio')
      break
  }
  furnishings.set(o, result)
  return result
}
function roomCollision(o, x, y, d, vehicle) {
  let [w, h] = bounds(o),
    u = abs(x - o.x),
    v = o.y - y
  if (u > w + d || v < -d || v > h + d) return false
  if (vehicle) return true
  if (u > w - d - 1.1 || v > h - d - 1.1) return true
  if (v < d + 1 && u > doorWidth(o) - d + 0.1) return true
  for (let a of fixtures(o)) if (abs(x - a.x) < a.w + d - 0.55 && abs(y - a.y) < a.h + d - 0.55) return true
  return false
}
function walkBuilding(o) {
  if (currentCar()) return
  let exit = inRoom(o, p.x, p.y),
    point = Pt(o.x, o.y + (exit ? 12 : -min(9, bounds(o)[1] * 0.4)))
  stopPath()
  // Use the doorway center as an intermediate point for short corridors.
  let approach = Pt(o.x, o.y + (exit ? -6 : 7))
  walkTo(approach, null)
  if (!path.length && hypot(p.x - o.x, p.y - o.y) > 16) {
    say('Approach the front door')
    return
  }
  path.push(approach, Pt(o.x, o.y), point)
  pathView = {
    angle: exit ? PI / 2 : -PI / 2,
    tilt: exit ? -0.068 : o.k === 'tower' ? -0.77 : o.k === 'coop' ? -0.5 : -0.22,
  }
  S.tutorial = false
}
function operate(a) {
  target = a.building
  wait = 0.26
  if (a.action === 'eggs') {
    let laid = collectCoop(target)
    if (target.collected >= day())
      say(laid ? 'Collected ' + laid + ' eggs from your hens' : 'More eggs tomorrow')
    else {
      inv.egg += 3
      target.collected = day()
      say('Collected ' + (3 + laid) + ' fresh eggs')
      sound('pluck')
      inc('eggs', 3, 12)
    }
  } else openMenu(a.action)
}
function localStation(o) {
  let a = fixtures(o),
    best,
    d = Infinity
  for (let v of a) {
    let t = dist(p, v),
      s = cos(heading) * (v.x - p.x) + sin(heading) * (v.y - p.y),
      score = t - s * 0.51
    if (score < d && t < 36) {
      best = v
      d = score
    }
  }
  return best
}
let classic = false,
  pathView = null,
  pitch = -0.075,
  drivingLook = 0,
  lookDrag = null,
  arrivedRoom = null
function restoreView() {
  let a = S.view
  classic = a?.style === 'classic'
  if (!a && p.x === 0 && p.y === 0 && S.tutorial && !currentCar()) {
    p.x = 4
    p.y = 133
  }
  heading = currentCar()?.a ?? (Number.isFinite(a?.angle) ? a.angle : -PI / 2 - 0.048)
  pitch = clamp(Number.isFinite(a?.tilt) ? a.tilt : -0.064, -1.32, 1.26)
  drivingLook = 0
  if (classic) faceClassic(heading)
  arrivedRoom = null
  stopPath()
  dog.x = p.x - 20
  dog.y = p.y - 32
  loadScene()
  // Saves from the overhead edition may start within a newly solid car.
  nudgeToFreeGround()
}
function nudgeToFreeGround() {
  if (!currentCar() && blocked(p.x, p.y)) {
    for (let r = 2; r <= 70; r += 2)
      for (let i = 0; i < 16; i++) {
        let x = p.x + sin((i * PI) / 8) * r,
          y = p.y + cos((i * PI) / 8) * r
        if (!blocked(x, y)) {
          p.x = x
          p.y = y
          return
        }
      }
  }
}
function storeView() {
  S.view = { angle: heading, tilt: pitch, style: classic ? 'classic' : 'firstPerson' }
}
function lookBy(x, y) {
  pathView = null
  if (currentCar()) {
    drivingLook = clamp(drivingLook + x, -1.5, 1.5)
    heading = currentCar().a + drivingLook
  } else heading += x
  pitch = clamp(pitch + y, currentCar() ? -0.46 : -1.32, currentCar() ? 0.52 : 1.26)
  S.tutorial = false
}
function updateLook(dt) {
  if (classic && pathView && !path.length) {
    heading = pathView.angle
    pitch = pathView.tilt
    faceClassic(heading)
    pathView = null
  }
  if (pathView && !classic) {
    let d = pathView.angle - heading,
      t = 1 - Math.exp(-dt * 9)
    heading += atan2(sin(d), cos(d)) * t
    pitch += (pathView.tilt - pitch) * t
    if (!path.length && abs(sin(d)) < 0.001 && cos(d) > 0) pathView = null
  }
  let k = Number(!!keys.arrowright) - Number(!!keys.arrowleft),
    v = Number(!!keys.arrowup) - Number(!!keys.arrowdown)
  if (!classic && !currentCar() && (k || v)) lookBy(k * dt * 2, v * dt * 1.34)
  if (currentCar() && !lookDrag) {
    drivingLook *= max(0, 1 - 3 * dt)
    pitch += (-0.09 - pitch) * min(1, 4 * dt)
  }
  let inside = insideBuilding()
  if (inside?.id !== arrivedRoom?.id) {
    if (inside) {
      say(
        roomNames[inside.k] +
          '  ·  ' +
          (isTouch()
            ? 'Tap furnishings'
            : classic
              ? 'Click furnishings or press E'
              : 'Look at furnishings and press E'),
      )
    }
    arrivedRoom = inside
  }
}
function inRange(o) {
  if (!o) return false
  if (o.k === 'station') return inRoom(o.building, p.x, p.y) && dist(p, o) < 45
  if (isRoom(o)) return near(o, p.x, p.y) < 35
  return near(o, p.x, p.y) < 36
}
function focused() {
  let a = classic ? null : pickAt().object,
    room = insideBuilding()
  if (room) {
    if (a?.k === 'station' && a.building === room) return a
    if ((a?.k === 'pet' || a?.k === 'animal') && inRoom(room, a.x, a.y) && inRange(a)) return a
    if (sin(heading) > 0.52 && abs(p.x - room.x) < 19) return room
    return localStation(room) || room
  }
  if (classic) return getTarget()
  if (a && inRange(a) && !['drone', 'station'].includes(a.k)) return a
  let best = null,
    score = 40
  for (let o of objects) {
    if (['drone', 'lamp', 'fence'].includes(o.k)) continue
    let d = near(o, p.x, p.y)
    if (d > 28) continue
    let t = atan2(o.y - p.y, o.x - p.x) - heading,
      k = cos(t)
    if (k < 0.1 && d > 9) continue
    let priority = d + 14 * (1 - k) + (o.k === 'pet' ? 8 : 0)
    if (priority < score) {
      score = priority
      best = o
    }
  }
  return best
}
function actionHint(o) {
  if (!o) return ''
  if (o.k === 'station') return o.title
  if (isRoom(o)) return (inRoom(o, p.x, p.y) ? 'Leave ' : 'Enter ') + roomNames[o.k].toLowerCase()
  if (o.k === 'trader') return 'Talk to ' + villagers[o.v][0]
  if (o.k === 'pet') return 'Pet ' + ranch().pet.name + (ranch().pet.petted === day() ? '' : ' ♥')
  if (o.k === 'animal') {
    if (o.wild) return 'Pet the yard hen'
    let what = o.ready ? 'Collect ' + goods[livestock[o.kind][3]].toLowerCase() : 'Pet'
    return what + ' · ' + o.name + (o.petted === day() ? '' : ' ♥')
  }
  if (o.k === 'plot') {
    if (o.crop == null) return 'Plant'
    if (o.grow >= times[o.crop])
      return 'Harvest · ' + gradeName(cuttingInfo(o).grade) + ' ' + cropName(o.crop)
    return (!o.wet ? 'Water' : 'Check') + ' ' + cropName(o.crop) + (o.charm ? ' ✦' : '')
  }
  return objActions[o.k] || ''
}
function aimAtGround(x = cx, y = cy) {
  let v = unproject(x, y, 1),
    dz = eyeZ - v.z
  if (dz <= 0.001) return null
  return unproject(x, y, eyeZ / dz)
}
function tapView(u, v) {
  if (mode || currentCar() || wait > 0) return
  let hit = pickAt(u, v),
    o = hit.object,
    a = hit.where || unproject(u, v, 85),
    point = aimAtGround(u, v)
  S.tutorial = false
  if (ghost) {
    if (o?.k === 'lot') {
      place(Pt(o.x, o.y), ghost)
      return
    }
    if (ghost === 'salvage' && o && S.built.includes(o)) {
      target = o
      openMenu('remove')
      return
    }
    if (point && dist(p, point) < 158) mouse = point
    else mouse = null
    useTool()
    mouse = null
    return
  }
  if (slot === 2) {
    shoot(Pt(a.x, a.y - 12))
    return
  }
  if (slot === 5 || slot === 6) {
    useTool()
    return
  }
  if (o?.k === 'station' && inRange(o)) {
    operate(o)
    return
  }
  if (o?.k === 'station' && !slot && o.building !== insideBuilding()) {
    walkBuilding(o.building)
    return
  }
  if (isRoom(o) && !slot) {
    if (inRoom(o, p.x, p.y) && !(abs(a.x - o.x) < doorWidth(o) + 3 && a.y > o.y - 3)) {
      if (point && inRoom(o, point.x, point.y)) {
        walkTo(point, null)
        if (!blocked(point.x, point.y) && dist(path.at(-1) || p, point) < 9) path.push(point)
      }
      return
    }
    walkBuilding(o)
    return
  }
  if (
    o &&
    o.k !== 'station' &&
    o.k !== 'drone' &&
    (!slot ||
      (slot === 1 && ['rock', 'bush', 'tree', 'stump'].includes(o.k)) ||
      (slot === 3 && o.k === 'plot'))
  ) {
    if (near(o, p.x, p.y) < 41) interact(o)
    else walkTo(o, o)
    return
  }
  if (slot === 3 && point && dist(p, point) < 56) {
    mouse = point
    place(getPoint(), 'plot')
    mouse = null
    return
  }
  if (!slot && point && dist(point, p) < 360) {
    walkTo(point, null)
    return
  }
  if (slot) useTool()
}
